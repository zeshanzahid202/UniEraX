// Local Bun + Express backend for the merged UniEraX website.
// Serves:
//   POST /actions    — typed RPC endpoint dispatching to server/src/actions.ts
//   GET  /api/health — health check
//   GET  /uploads/*  — uploaded research submission attachments
//   GET  /*          — static production client bundle (client/dist)

import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import express from "express";
import * as fs from "node:fs";
import * as path from "node:path";
import { Actions } from "./actions";
import type { Ctx } from "./sdk-shim";
import * as schema from "./schema";

const WEBSITE_ROOT = path.resolve(import.meta.dir, "..", "..");
const CLIENT_DIST = path.join(WEBSITE_ROOT, "client", "dist");
const UPLOADS_DIR = path.join(WEBSITE_ROOT, "uploads");
const DB_PATH = path.resolve(
  WEBSITE_ROOT,
  process.env.DATABASE_PATH?.trim() || "app.db",
);
const PORT = Number(process.env.PORT?.trim() || "3000");

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const sqlite = new Database(DB_PATH);
sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec("PRAGMA foreign_keys = ON;");

const db = drizzle(sqlite, { schema });

function safeUploadPath(key: string): string {
  const clean = key.replace(/\\/g, "/").replace(/^\/+/, "");
  const resolved = path.resolve(UPLOADS_DIR, clean);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) && resolved !== UPLOADS_DIR) {
    throw new Error("Invalid blob key");
  }
  return resolved;
}

const ctx: Ctx = {
  db<TSchema extends Record<string, unknown>>() {
    return db as unknown as ReturnType<Ctx["db"]> & ReturnType<typeof drizzle<TSchema>>;
  },
  blobs: {
    async put(key: string, data: Uint8Array) {
      const target = safeUploadPath(key);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, data);
    },
    async getUrl(key: string) {
      const clean = key.replace(/\\/g, "/").replace(/^\/+/, "");
      return `/uploads/${clean}`;
    },
    async delete(key: string) {
      const target = safeUploadPath(key);
      if (fs.existsSync(target)) fs.unlinkSync(target);
    },
  },
  inference: {
    async complete() {
      throw new Error("Local inference engine is not connected in independent mode.");
    },
  },
  invalidateQueries() {
    // Client-side React Query invalidates on mutation success.
  },
};

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "6mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    status: "healthy",
    runtime: "bun",
    database: path.basename(DB_PATH),
  });
});

app.use("/uploads", express.static(UPLOADS_DIR));

app.post("/actions", async (req, res) => {
  try {
    const body = req.body as { action?: unknown; args?: unknown } | undefined;
    const actionName = typeof body?.action === "string" ? body.action : "";
    if (!actionName || !Object.prototype.hasOwnProperty.call(Actions, actionName)) {
      res.status(404).json({ error: `Unknown action: ${actionName}` });
      return;
    }
    const def = Actions[actionName as keyof typeof Actions];
    const parsedArgs = def.request.parse(body?.args ?? {});
    const result = await def.handler(ctx, parsedArgs as never);
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Request failed.";
    res.status(400).json({ error: message });
  }
});

if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.use((req, res, next) => {
    if (
      req.method !== "GET" ||
      req.path.startsWith("/api") ||
      req.path.startsWith("/uploads") ||
      req.path.startsWith("/assets")
    ) {
      return next();
    }
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
}

app.listen(PORT, "127.0.0.1", () => {
  console.log(`UniEraX server listening on http://127.0.0.1:${PORT}`);
});
