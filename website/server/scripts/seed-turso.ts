// One-time idempotent migration/seed helper: copies schema + rows from a local
// SQLite app.db into a Turso/libSQL database specified by TURSO_DATABASE_URL.
//
// Usage (run manually by the founder; NEVER runs automatically on deploy):
//   TURSO_DATABASE_URL="libsql://your-db.turso.io" TURSO_AUTH_TOKEN="..." \
//     bun run website/server/scripts/seed-turso.ts [path/to/app.db]
//
// Safety rules:
// - Uses CREATE TABLE IF NOT EXISTS and INSERT OR IGNORE (idempotent).
// - Prints ONLY table names and row counts — zero personal data or secret values.
// - Supports --dry-run to inspect table counts without writing.

import { createClient } from "@libsql/client";
import { Database } from "bun:sqlite";
import * as fs from "node:fs";
import * as path from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const positional = args.filter((a) => !a.startsWith("--"));
const sourcePath = path.resolve(
  positional[0] || path.join(import.meta.dir, "..", "..", "app.db"),
);

const targetUrl = process.env.TURSO_DATABASE_URL?.trim() || "";
const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

if (!targetUrl) {
  console.error("ERROR: TURSO_DATABASE_URL is required.");
  process.exit(1);
}
if (/^libsql:|^https?:/i.test(targetUrl) && !authToken) {
  console.error("ERROR: TURSO_AUTH_TOKEN is required for a remote Turso URL.");
  process.exit(1);
}
if (!fs.existsSync(sourcePath)) {
  console.error(`ERROR: Source SQLite database not found: ${sourcePath}`);
  process.exit(1);
}

const src = new Database(sourcePath, { readonly: true });
const client = createClient({ url: targetUrl, authToken });

async function main() {
  const tables = src
    .query("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL ORDER BY name")
    .all() as Array<{ name: string; sql: string }>;

  console.log(`Source tables: ${tables.length} (dryRun=${dryRun})`);
  for (const t of tables) {
    const createSql = t.sql.replace(/^CREATE\s+TABLE\s+/i, "CREATE TABLE IF NOT EXISTS ");
    const rows = src.query(`SELECT * FROM "${t.name}"`).all() as Array<Record<string, unknown>>;
    if (!dryRun) {
      await client.execute(createSql);
    }
    let attempted = 0;
    if (!dryRun && rows.length > 0) {
      const cols = Object.keys(rows[0]!);
      const colList = cols.map((c) => `"${c}"`).join(", ");
      const placeholders = cols.map(() => "?").join(", ");
      const sql = `INSERT OR IGNORE INTO "${t.name}" (${colList}) VALUES (${placeholders})`;
      for (const row of rows) {
        const vals = cols.map((c) => row[c] as string | number | bigint | Uint8Array | null);
        await client.execute({ sql, args: vals });
        attempted++;
      }
    }
    console.log(`  ${t.name}: source_rows=${rows.length} inserted_or_ignored=${dryRun ? 0 : attempted}`);
  }
  const indexes = src
    .query("SELECT name, sql FROM sqlite_master WHERE type='index' AND name NOT LIKE 'sqlite_%' AND sql IS NOT NULL ORDER BY name")
    .all() as Array<{ name: string; sql: string }>;
  if (!dryRun) {
    for (const idx of indexes) {
      const idxSql = idx.sql.replace(/^CREATE\s+(UNIQUE\s+)?INDEX\s+/i, "CREATE $1INDEX IF NOT EXISTS ");
      await client.execute(idxSql);
    }
  }
  console.log(`Indexes ensured: ${indexes.length}`);
  src.close();
  client.close();
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
