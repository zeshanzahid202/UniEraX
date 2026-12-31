import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import type { ActionsModule, Ctx } from "./sdk-shim";
import * as schema from "./schema";

export const ADMIN_SESSION_COOKIE = "unierax_admin_session";
export const ADMIN_SESSION_TTL_SECS = 12 * 60 * 60;

/** Six admin LIST/stats RPCs gated behind the founder session cookie (§R2). */
export const ADMIN_AUTH_REQUIRED_ACTIONS = new Set<string>([
  "adminListResearchFields",
  "adminListCollaborators",
  "adminListResearchSubmissions",
  "adminListInquiries",
  "adminListWaitlist",
  "getAdminStats",
]);

const SESSION_ISSUING_ACTIONS = new Set<string>([
  "verifyFounderPasscode",
  "setFounderPasscode",
]);

export class AdminUnauthorizedError extends Error {
  readonly status = 401;
  constructor(message = "Admin session required") {
    super(message);
    this.name = "AdminUnauthorizedError";
  }
}

/** Enforces a verified founder admin session inside gated action handlers. */
export function requireAdminSession(ctx: Ctx): void {
  if (!ctx.isAdminAuthenticated) {
    throw new AdminUnauthorizedError();
  }
}

let warnedDevSessionSecret = false;

export class AdminSecretMissingError extends Error {
  readonly status = 401;
  constructor() {
    super("Admin session secret is not configured in production.");
    this.name = "AdminSecretMissingError";
  }
}

function isProductionEnv(): boolean {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

function deriveSigningKey(passcodeHash: string): Buffer {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim() || "";
  if (!envSecret) {
    if (isProductionEnv()) {
      console.error("[admin-auth] ADMIN_SESSION_SECRET is unset in production; failing closed (401).");
      throw new AdminSecretMissingError();
    }
    if (!warnedDevSessionSecret) {
      warnedDevSessionSecret = true;
      console.warn("[admin-auth] ADMIN_SESSION_SECRET unset — using local dev-only fallback salt.");
    }
    return createHmac("sha256", "unierax-admin-session-v1")
      .update(`${passcodeHash}:unierax-local-dev-only-salt`)
      .digest();
  }
  return createHmac("sha256", "unierax-admin-session-v1")
    .update(`${passcodeHash}:${envSecret}`)
    .digest();
}

function extractCookie(cookieHeader: string | undefined, name: string): string {
  if (!cookieHeader) return "";
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    if (trimmed.slice(0, eqIdx).trim() === name) {
      return trimmed.slice(eqIdx + 1).trim();
    }
  }
  return "";
}

async function getActiveFounderPasscodeHash(ctx: Ctx): Promise<string> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.settings).limit(1);
  const row = rows[0];
  if (!row) return "";
  if (
    row.pendingPasscodeHash !== "" &&
    row.pendingPasscodeEffectiveAt > 0 &&
    row.pendingPasscodeEffectiveAt <= Date.now()
  ) {
    await db
      .update(schema.settings)
      .set({
        founderPasscodeHash: row.pendingPasscodeHash,
        pendingPasscodeHash: "",
        pendingPasscodeEffectiveAt: 0,
        updatedAt: new Date(),
      })
      .where(eq(schema.settings.id, row.id));
    return row.pendingPasscodeHash;
  }
  return row.founderPasscodeHash ?? "";
}

function signSessionToken(passcodeHash: string, nowMs = Date.now()): string {
  const expMs = nowMs + ADMIN_SESSION_TTL_SECS * 1000;
  const nonce = randomBytes(12).toString("hex");
  const payload = `${nowMs}.${expMs}.${nonce}`;
  const sig = createHmac("sha256", deriveSigningKey(passcodeHash))
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string, passcodeHash: string): boolean {
  if (!token || !passcodeHash) return false;
  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [issuedStr, expStr, nonceStr, sigStr] = parts;
  if (!issuedStr || !expStr || !nonceStr || !sigStr) return false;
  const issuedMs = Number(issuedStr);
  const expMs = Number(expStr);
  const now = Date.now();
  if (!Number.isFinite(issuedMs) || !Number.isFinite(expMs)) return false;
  if (expMs <= now || issuedMs > now + 60_000) return false;

  const expectedSig = createHmac("sha256", deriveSigningKey(passcodeHash))
    .update(`${issuedStr}.${expStr}.${nonceStr}`)
    .digest();
  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigStr, "base64url");
  } catch {
    return false;
  }
  return providedSig.length === expectedSig.length && timingSafeEqual(providedSig, expectedSig);
}

function buildSessionCookieHeader(passcodeHash: string, isHttps: boolean): string {
  const token = signSessionToken(passcodeHash);
  const attrs = [
    `${ADMIN_SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${ADMIN_SESSION_TTL_SECS}`,
  ];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

export interface RpcDispatchResponse {
  status: number;
  body?: unknown;
  empty?: boolean;
  setCookie?: string;
}

/** Shared HTTP RPC dispatcher for both Express (`server.ts`) and Vercel (`vercel-handler.ts`). */
export async function dispatchRpcAction(opts: {
  actions: ActionsModule;
  createCtx: (isAdminAuthenticated: boolean, clientIp?: string) => Ctx;
  actionName: string;
  rawArgs: unknown;
  cookieHeader: string | undefined;
  isHttps: boolean;
  clientIp?: string;
}): Promise<RpcDispatchResponse> {
  const { actions, createCtx, actionName, rawArgs, cookieHeader, isHttps, clientIp } = opts;
  if (!actionName || !Object.prototype.hasOwnProperty.call(actions, actionName)) {
    return { status: 404, body: { error: `Unknown action: ${actionName}` } };
  }

  try {
    const token = extractCookie(cookieHeader, ADMIN_SESSION_COOKIE);
    const probeCtx = createCtx(false, clientIp);
    const needsAuth = ADMIN_AUTH_REQUIRED_ACTIONS.has(actionName);
    let isAuthenticated = false;
    if (token || needsAuth) {
      const storedHash = await getActiveFounderPasscodeHash(probeCtx);
      try {
        isAuthenticated = verifySessionToken(token, storedHash);
      } catch (err) {
        if (err instanceof AdminSecretMissingError) {
          return { status: 401, empty: true };
        }
        throw err;
      }
    }

    if (needsAuth && !isAuthenticated) {
      return { status: 401, empty: true };
    }

    const def = actions[actionName]!;
    const parsedArgs = def.request.parse(rawArgs ?? {});
    const ctx = createCtx(isAuthenticated, clientIp);
    const result = await def.handler(ctx, parsedArgs as never);

    let setCookie: string | undefined;
    if (
      SESSION_ISSUING_ACTIONS.has(actionName) &&
      result &&
      typeof result === "object" &&
      (result as { ok?: unknown }).ok === true
    ) {
      const storedHash = await getActiveFounderPasscodeHash(ctx);
      if (storedHash) {
        setCookie = buildSessionCookieHeader(storedHash, isHttps);
      }
    }

    return { status: 200, body: result, setCookie };
  } catch (err) {
    if (err instanceof AdminUnauthorizedError || err instanceof AdminSecretMissingError) {
      return { status: 401, empty: true };
    }
    const message = err instanceof Error ? err.message : "Request failed.";
    return { status: 400, body: { error: message } };
  }
}
