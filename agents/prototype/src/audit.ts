/** Append-only audit log. Every execution, decision and rejection is recorded. */
import { pool } from "./db/pool";

/** Write one audit event. Never throws — audit failure must not break work. */
export async function audit(
  taskId: string | null,
  actor: string,
  eventType: string,
  detail: Record<string, unknown>,
): Promise<void> {
  try {
    await pool.query(
      "INSERT INTO audit_logs (task_id, actor, event_type, detail) VALUES ($1, $2, $3, $4)",
      [taskId, actor, eventType, JSON.stringify(detail)],
    );
  } catch (err) {
    console.error(
      "[audit] failed to record event",
      eventType,
      err instanceof Error ? err.message : err,
    );
  }
}
