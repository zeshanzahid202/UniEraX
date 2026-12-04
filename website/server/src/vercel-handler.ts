import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { Actions } from "./actions";
import type { Ctx } from "./sdk-shim";
import * as schema from "./schema";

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
  if (!custom && !fs.existsSync(target)) {
    const src = BUNDLED_DB_PATHS.find((p) => fs.existsSync(p));
    if (src) fs.copyFileSync(src, target);
  }
  const sqlite = new Database(target);
  sqlite.exec("PRAGMA journal_mode = DELETE;");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  return drizzle(sqlite, { schema });
}

function createCtx(): Ctx {
  const db = getDb();
  return {
    db<TSchema extends Record<string, unknown>>() {
      return db as unknown as ReturnType<Ctx["db"]> & ReturnType<typeof drizzle<TSchema>>;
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
  };
}

export async function handleVercelAction(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: unknown;
      args?: unknown;
    };
    const actionName = typeof body?.action === "string" ? body.action : "";
    if (!actionName || !Object.prototype.hasOwnProperty.call(Actions, actionName)) {
      return Response.json({ error: `Unknown action: ${actionName}` }, { status: 404 });
    }
    const def = Actions[actionName as keyof typeof Actions];
    const parsedArgs = def.request.parse(body?.args ?? {});
    const ctx = createCtx();
    const result = await def.handler(ctx, parsedArgs as never);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Request failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
