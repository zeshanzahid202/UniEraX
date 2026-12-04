/**
 * Durable task queue (pg-boss-style, original implementation).
 * PostgreSQL is authoritative. Claims use SELECT ... FOR UPDATE SKIP LOCKED
 * with a lease (lease_until) and a claim token, so a crashed worker's
 * tasks are reclaimed by the next worker after the lease expires.
 * No Redis in v1.
 */
import crypto from "node:crypto";
import type { PoolClient } from "pg";
import { pool } from "../db/pool";
import type { Task, TaskInput, TaskType } from "../types";
import { audit } from "../audit";

export const LEASE_SECONDS = 300; // 5 minutes per claim

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

/** Pure SQL builder (unit-testable without a live database). */
export function buildClaimSql(leaseSeconds: number): { text: string; values: unknown[] } {
  return {
    text: `UPDATE agent_tasks
           SET state = 'RUNNING',
               claim_token = $1,
               lease_until = now() + ($2 || ' seconds')::interval,
               attempts = attempts + 1,
               updated_at = now()
           WHERE id IN (
             SELECT id FROM agent_tasks
             WHERE state = 'QUEUED'
               AND (lease_until IS NULL OR lease_until < now())
             ORDER BY created_at ASC
             LIMIT 1
             FOR UPDATE SKIP LOCKED
           )
           RETURNING id, type, state, input, idempotency_key,
                     assigned_agent_id, delegation_chain, delegation_depth,
                     result, evaluation, error, attempts, claim_token,
                     lease_until, created_at, updated_at`,
    values: [newId("claim"), leaseSeconds],
  };
}

export function rowToTask(row: Record<string, unknown>): Task {
  return {
    id: String(row["id"]),
    type: row["type"] as TaskType,
    state: row["state"] as Task["state"],
    input: row["input"] as TaskInput,
    idempotencyKey: String(row["idempotency_key"]),
    assignedAgentId: row["assigned_agent_id"] === null ? null : String(row["assigned_agent_id"]),
    delegationChain: (row["delegation_chain"] as string[]) ?? [],
    delegationDepth: Number(row["delegation_depth"] ?? 0),
    result: (row["result"] as unknown) ?? null,
    evaluation: (row["evaluation"] as Task["evaluation"]) ?? null,
    error: row["error"] === null ? null : String(row["error"]),
    attempts: Number(row["attempts"] ?? 0),
    claimToken: row["claim_token"] === null ? null : String(row["claim_token"]),
    leaseUntil: row["lease_until"] === null ? null : new Date(String(row["lease_until"])).toISOString(),
    createdAt: new Date(String(row["created_at"])).toISOString(),
    updatedAt: new Date(String(row["updated_at"])).toISOString(),
  };
}

/** Create a task (CREATED → QUEUED). Idempotent on idempotency_key. */
export async function createTask(
  type: TaskType,
  input: TaskInput,
  idempotencyKey: string,
): Promise<Task> {
  const id = newId("task");
  const r = await pool.query(
    `INSERT INTO agent_tasks
       (id, type, state, input, idempotency_key)
     VALUES ($1,$2,'QUEUED',$3,$4)
     ON CONFLICT (idempotency_key) DO NOTHING
     RETURNING id, type, state, input, idempotency_key,
               assigned_agent_id, delegation_chain, delegation_depth,
               result, evaluation, error, attempts, claim_token,
               lease_until, created_at, updated_at`,
    [id, type, JSON.stringify(input), idempotencyKey],
  );
  if (r.rowCount === 0) {
    // Idempotency: return the existing task for this key.
    const existing = await pool.query(
      `SELECT id, type, state, input, idempotency_key,
              assigned_agent_id, delegation_chain, delegation_depth,
              result, evaluation, error, attempts, claim_token,
              lease_until, created_at, updated_at
       FROM agent_tasks WHERE idempotency_key = $1`,
      [idempotencyKey],
    );
    return rowToTask(existing.rows[0] as Record<string, unknown>);
  }
  const task = rowToTask(r.rows[0] as Record<string, unknown>);
  await audit(task.id, "founder", "task.created", { type, idempotencyKey });
  return task;
}

/** Claim the oldest QUEUED task (or a stale lease) for this worker. */
export async function claimNextTask(): Promise<Task | null> {
  const { text, values } = buildClaimSql(LEASE_SECONDS);
  const r = await pool.query(text, values as never[]);
  if (r.rowCount === 0) return null;
  return rowToTask(r.rows[0] as Record<string, unknown>);
}

/** Release a stale RUNNING task back to QUEUED (lease expired). */
export async function releaseStaleTasks(): Promise<number> {
  const r = await pool.query(
    `UPDATE agent_tasks
     SET state = 'QUEUED', claim_token = NULL, lease_until = NULL, updated_at = now()
     WHERE state = 'RUNNING' AND lease_until < now()`,
  );
  return r.rowCount ?? 0;
}

/** Set a task's state (+ optional result/evaluation/error) in one update. */
export async function setTaskState(
  client: PoolClient,
  taskId: string,
  state: Task["state"],
  patch: { result?: unknown; evaluation?: unknown; error?: string | null } = {},
): Promise<void> {
  await client.query(
    `UPDATE agent_tasks
     SET state = $2, result = COALESCE($3, result),
         evaluation = COALESCE($4, evaluation), error = $5,
         updated_at = now()
     WHERE id = $1`,
    [
      taskId,
      state,
      patch.result === undefined ? null : JSON.stringify(patch.result),
      patch.evaluation === undefined ? null : JSON.stringify(patch.evaluation),
      patch.error === undefined ? null : patch.error,
    ],
  );
}

/** Move a task to the dead-letter state (FAILED after max attempts). */
export async function deadLetterTask(taskId: string, reason: string): Promise<void> {
  await pool.query(
    "UPDATE agent_tasks SET state='FAILED', error=$2, updated_at=now() WHERE id=$1",
    [taskId, reason],
  );
  await audit(taskId, "worker", "task.dead_lettered", { reason });
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  const r = await pool.query(
    `SELECT id, type, state, input, idempotency_key,
            assigned_agent_id, delegation_chain, delegation_depth,
            result, evaluation, error, attempts, claim_token,
            lease_until, created_at, updated_at
     FROM agent_tasks WHERE id = $1`,
    [taskId],
  );
  if (r.rowCount === 0) return null;
  return rowToTask(r.rows[0] as Record<string, unknown>);
}
