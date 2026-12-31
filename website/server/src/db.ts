// Dual-mode SQLite database provider:
// - When TURSO_DATABASE_URL is set, uses @libsql/client + Drizzle libsql adapter
//   (works with remote libsql:// Turso databases AND local file:... libSQL URLs).
// - When unset:
//   - On Vercel serverless (VERCEL === "1"), throws an honest configuration error
//     instead of silently writing to ephemeral /tmp storage.
//   - Locally, keeps the existing bun:sqlite file database unchanged.

import { createClient, type Client } from "@libsql/client";
import { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import * as fs from "node:fs";
import * as path from "node:path";
import * as schema from "./schema";

export type AppDb = ReturnType<typeof drizzleLibsql<typeof schema>>;

export class PersistentStorageNotConfiguredError extends Error {
  constructor() {
    super(
      "Persistent database storage is not configured. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel before accepting submissions.",
    );
    this.name = "PersistentStorageNotConfiguredError";
  }
}

export function isTursoConfigured(): boolean {
  return Boolean(process.env.TURSO_DATABASE_URL?.trim());
}

let cachedLibsqlClient: Client | null = null;
let cachedLibsqlUrl = "";
let cachedLibsqlDb: AppDb | null = null;

export function getTursoDb(): AppDb {
  const url = process.env.TURSO_DATABASE_URL?.trim() || "";
  if (!url) {
    throw new PersistentStorageNotConfiguredError();
  }
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
  const isRemote = /^libsql:|^https?:/i.test(url);
  if (isRemote && !authToken) {
    throw new Error("TURSO_AUTH_TOKEN must be set when using a remote TURSO_DATABASE_URL.");
  }
  if (!cachedLibsqlClient || cachedLibsqlUrl !== url) {
    cachedLibsqlClient = createClient({ url, authToken });
    cachedLibsqlUrl = url;
    cachedLibsqlDb = drizzleLibsql(cachedLibsqlClient, { schema });
  }
  return cachedLibsqlDb!;
}

export function getLocalSqliteDb(dbPath: string, journalMode: "WAL" | "DELETE" = "WAL"): AppDb {
  // Dynamic import avoids bundling bun:sqlite when Turso remote path runs only.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Database } = require("bun:sqlite") as typeof import("bun:sqlite");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { drizzle } = require("drizzle-orm/bun-sqlite") as typeof import("drizzle-orm/bun-sqlite");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.exec(`PRAGMA journal_mode = ${journalMode};`);
  sqlite.exec("PRAGMA foreign_keys = ON;");
  return drizzle(sqlite, { schema }) as unknown as AppDb;
}

export function resolveServerDb(opts: {
  localPath: string;
  journalMode?: "WAL" | "DELETE";
  isServerless?: boolean;
}): AppDb {
  if (isTursoConfigured()) {
    return getTursoDb();
  }
  if (opts.isServerless && process.env.VERCEL === "1") {
    throw new PersistentStorageNotConfiguredError();
  }
  return getLocalSqliteDb(opts.localPath, opts.journalMode ?? "WAL");
}
