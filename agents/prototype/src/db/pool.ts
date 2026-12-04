/** PostgreSQL connection pool. Single database for tasks, audit and memory. */
import { Pool } from "pg";
import { config } from "../config";

export const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (err) => {
  // Never crash the process on an idle-client error; log and continue.
  console.error("[db] idle client error:", err.message);
});

export async function closePool(): Promise<void> {
  await pool.end();
}
