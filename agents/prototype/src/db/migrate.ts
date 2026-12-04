/**
 * Migration runner. Applies 001_init.sql always, then 002_pgvector.sql
 * in the variant that matches the server: VECTOR(768) + HNSW when the
 * pgvector extension is available, JSONB fallback when it is not.
 * Idempotent — safe to re-run.
 */
import fs from "node:fs";
import path from "node:path";
import { pool } from "./pool";
import { formatError } from "../errors";

/**
 * tsc does not copy .sql files to dist/, so resolve the migrations dir
 * with a fallback: dist/db/migrations (if copied) else src/db/migrations.
 */
function migrationsDir(): string {
  const bundled = path.join(__dirname, "migrations");
  if (fs.existsSync(path.join(bundled, "001_init.sql"))) return bundled;
  return path.resolve(__dirname, "..", "..", "src", "db", "migrations");
}

const MIGRATIONS_DIR = migrationsDir();

async function hasPgvector(): Promise<boolean> {
  const r = await pool.query(
    "SELECT 1 FROM pg_extension WHERE extname = 'vector'",
  );
  return r.rowCount !== null && r.rowCount > 0;
}

async function tryCreateExtension(): Promise<boolean> {
  try {
    await pool.query("CREATE EXTENSION IF NOT EXISTS vector");
    return await hasPgvector();
  } catch {
    return false;
  }
}

const FALLBACK_MEMORY_DDL = `
CREATE TABLE IF NOT EXISTS agent_memory (
  id          TEXT PRIMARY KEY,
  agent_id    TEXT NOT NULL REFERENCES agent_registry(id),
  scope       TEXT NOT NULL CHECK (scope IN (
                'working','episodic','semantic','procedural','shared','research')),
  text        TEXT NOT NULL,
  source      TEXT NOT NULL,
  embedding_json JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_memory_agent ON agent_memory(agent_id);
`;

export async function runMigrations(): Promise<void> {
  const initSql = fs.readFileSync(
    path.join(MIGRATIONS_DIR, "001_init.sql"),
    "utf8",
  );
  await pool.query(initSql);
  console.log("[migrate] 001_init applied.");
  let vector = await hasPgvector();
  if (!vector) {
    console.log("[migrate] pgvector extension not found, trying CREATE EXTENSION...");
    vector = await tryCreateExtension();
  }

  if (vector) {
    const sql = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "002_pgvector.sql"),
      "utf8",
    );
    await pool.query(sql);
    console.log("[migrate] 002_pgvector applied (VECTOR(768) + HNSW).");
  } else {
    await pool.query(FALLBACK_MEMORY_DDL);
    console.log(
      "[migrate] 002_pgvector SKIPPED: pgvector not installed.\n" +
        "  agent_memory created with embedding_json (JSONB) instead.\n" +
        "  To enable vector search, install pgvector and re-run migrations:\n" +
        "    CREATE EXTENSION vector;  -- needs the extension on the server",
    );
  }

  const voiceSql = fs.readFileSync(
    path.join(MIGRATIONS_DIR, "003_voice.sql"),
    "utf8",
  );
  await pool.query(voiceSql);
  console.log("[migrate] 003_voice applied (voice_sessions + voice_commands).");
}

if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log("[migrate] done.");
      return pool.end();
    })
    .catch((err: unknown) => {
      console.error("[migrate] FAILED:", formatError(err));
      process.exit(1);
    });
}
