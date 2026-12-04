/**
 * Worker loop. Single worker, sequential execution (v1):
 *  - reclaim stale leases,
 *  - expire stale approvals,
 *  - claim one QUEUED task and execute it,
 *  - resume AWAITING_APPROVAL tasks whose gate was APPROVED.
 * Polls every 5 seconds. Stops cleanly on SIGINT/SIGTERM.
 */
import { pool } from "../db/pool";
import { claimNextTask, releaseStaleTasks, getTaskById } from "./queue";
import { executeTask, resumeApprovedTask } from "./executor";
import { expireStaleApprovals } from "../api/approvals";
import { chatJson } from "../model/ollama";
import { audit } from "../audit";

const POLL_MS = 5_000;

async function resumeApprovedTasks(): Promise<void> {
  const r = await pool.query(
    `SELECT t.id, g.id AS approval_id, g.actor
     FROM agent_tasks t
     JOIN approval_gates g ON g.task_id = t.id
     WHERE t.state = 'AWAITING_APPROVAL' AND g.status = 'APPROVED'
     ORDER BY g.created_at ASC`,
  );
  for (const row of r.rows) {
    const taskId = String(row["id"]);
    const approvalId = String(row["approval_id"]);
    const actor = String(row["actor"]);
    const task = await getTaskById(taskId);
    if (!task) continue;
    const res = await resumeApprovedTask(taskId, approvalId, actor, { chat: chatJson });
    if (!res.ok) {
      await audit(taskId, "worker", "task.resume_failed", { approvalId, reason: res.reason });
    }
  }
}

async function tick(): Promise<void> {
  try {
    await releaseStaleTasks();
    await expireStaleApprovals();
    await resumeApprovedTasks();
    const task = await claimNextTask();
    if (task) {
      await executeTask(task, { chat: chatJson });
    }
  } catch (err) {
    console.error("[worker] tick error:", err instanceof Error ? err.message : err);
  }
}

export function startWorkerLoop(): NodeJS.Timeout {
  console.log("[worker] starting (poll every 5s, sequential, one worker).");
  void tick();
  return setInterval(() => void tick(), POLL_MS);
}
