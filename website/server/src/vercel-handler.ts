import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { Actions } from "./actions";
import { dispatchRpcAction } from "./admin-auth";
import { PersistentStorageNotConfiguredError, resolveServerDb } from "./db";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import type { Ctx } from "./sdk-shim";

const TMP_DB = path.join(os.tmpdir(), "unierax-app.db");
const BUNDLED_DB_PATHS = [
  path.resolve(import.meta.dir, "..", "..", "app.db"),
  path.resolve(import.meta.dir, "..", "website", "app.db"),
  path.resolve(process.cwd(), "website", "app.db"),
  path.resolve(process.cwd(), "app.db"),
];

function getDb() {
  const custom = process.env.DATABASE_PATH?.trim();
  const target = custom || TMP_DB;
  if (!custom && process.env.VERCEL !== "1" && !fs.existsSync(target)) {
    const src = BUNDLED_DB_PATHS.find((p) => fs.existsSync(p));
    if (src) fs.copyFileSync(src, target);
  }
  return resolveServerDb({
    localPath: target,
    journalMode: "DELETE",
    isServerless: true,
  });
}

function createCtx(isAdminAuthenticated: boolean, clientIp?: string): Ctx {
  const db = getDb();
  return {
    db<TSchema extends Record<string, unknown>>() {
      return db as unknown as BunSQLiteDatabase<TSchema>;
    },
    blobs: {
      async put() {
        throw new Error("Blob uploads require persistent storage configuration.");
      },
      async getUrl(key: string) {
        return `/uploads/${key.replace(/\\/g, "/").replace(/^\/+/, "")}`;
      },
      async delete() {},
    },
    inference: {
      async complete() {
        throw new Error("Local inference engine is not connected on public cloud hosting.");
      },
    },
    invalidateQueries() {},
    isAdminAuthenticated,
    clientIp,
  };
}

export async function handleVercelAction(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => ({}))) as {
    action?: unknown;
    args?: unknown;
  };
  const actionName = typeof body?.action === "string" ? body.action : "";
  const url = new URL(request.url);
  const isHttps = url.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "serverless";
  try {
    const out = await dispatchRpcAction({
      actions: Actions,
      createCtx,
      actionName,
      rawArgs: body?.args,
      cookieHeader: request.headers.get("cookie") ?? undefined,
      isHttps,
      clientIp,
    });
    const headers = new Headers();
    if (out.setCookie) {
      headers.set("Set-Cookie", out.setCookie);
    }
    if (out.empty) {
      return new Response(null, { status: out.status, headers });
    }
    return Response.json(out.body, { status: out.status, headers });
  } catch (err) {
    if (err instanceof PersistentStorageNotConfiguredError) {
      return Response.json({ error: err.message }, { status: 503 });
    }
    return Response.json(
      { error: err instanceof Error ? err.message : "Service unavailable." },
      { status: 500 },
    );
  }
}
