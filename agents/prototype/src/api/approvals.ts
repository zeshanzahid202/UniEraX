/**
 * Approval binding (C3). A founder approval is bound to the task, the
 * actor, the exact action and a canonical SHA-256 hash of the payload,
 * plus an expiry. Before a high-risk tool executes, the gate revalidates
 * all of it — a changed payload invalidates the approval.
 */
import crypto from "node:crypto";
import { config } from "../config";
import type { ApprovalGate } from "../types";
import { pool } from "../db/pool";
import { audit } from "../audit";

/** Canonical JSON: sorted keys, no whitespace. Same input → same hash. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(",")}}`;
}

/** SHA-256 of the canonical approval binding. */
export function approvalPayloadHash(
  taskId: string,
  actor: string,
  action: string,
  payload: Record<string, unknown>,
): string {
  const binding = canonicalJson({ taskId, actor, action, payload });
  return crypto.createHash("sha256").update(binding, "utf8").digest("hex");
}

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

/** Create a PENDING approval gate for a high-risk tool call. */
export async function createApprovalGate(
  taskId: string,
  actor: string,
  action: string,
  payload: Record<string, unknown>,
): Promise<ApprovalGate> {
  const id = newId("appr");
  const payloadHash = approvalPayloadHash(taskId, actor, action, payload);
  const expiresAt = new Date(Date.now() + config.approvalExpiryMinutes * 60_000).toISOString();
  const r = await pool.query(
    `INSERT INTO approval_gates
       (id, task_id, actor, action, payload_hash, payload, status, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,'PENDING',$7)
     RETURNING id, task_id, actor, action, payload_hash, payload, status,
               expires_at, decided_at, decided_by, created_at`,
    [id, taskId, actor, action, payloadHash, JSON.stringify(payload), expiresAt],
  );
  const row = r.rows[0] as Record<string, unknown>;
  await audit(taskId, actor, "approval.requested", { approvalId: id, action });
  return rowToGate(row);
}

/**
 * Revalidate an approval before execution. Returns the gate only when:
 *  - it exists and belongs to this task,
 *  - status is APPROVED,
 *  - the payload hash still matches the exact payload (no tampering),
 *  - it has not expired and has not been used before.
 * On success the gate is marked USED inside the same transaction.
 */
export async function consumeApproval(
  approvalId: string,
  taskId: string,
  actor: string,
  action: string,
  payload: Record<string, unknown>,
): Promise<{ ok: true; gate: ApprovalGate } | { ok: false; reason: string }> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const r = await client.query(
      "SELECT * FROM approval_gates WHERE id = $1 FOR UPDATE",
      [approvalId],
    );
    if (r.rowCount === 0) {
      await client.query("ROLLBACK");
      return { ok: false, reason: `Approval ${approvalId} does not exist.` };
    }
    const gate = rowToGate(r.rows[0] as Record<string, unknown>);
    const expectedHash = approvalPayloadHash(taskId, actor, action, payload);
    if (gate.taskId !== taskId) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "Approval belongs to a different task." };
    }
    if (gate.status !== "APPROVED") {
      await client.query("ROLLBACK");
      return { ok: false, reason: `Approval is ${gate.status}, not APPROVED.` };
    }
    if (gate.payloadHash !== expectedHash) {
      await client.query("ROLLBACK");
      await audit(taskId, actor, "approval.payload_mismatch", {
        approvalId,
        action,
        reason: "payload changed after approval — approval invalidated",
      });
      return {
        ok: false,
        reason: "Payload changed after approval. The approval is invalidated — request a fresh approval.",
      };
    }
    if (new Date(gate.expiresAt).getTime() < Date.now()) {
      await client.query("UPDATE approval_gates SET status='EXPIRED' WHERE id=$1", [approvalId]);
      await client.query("COMMIT");
      return { ok: false, reason: "Approval expired." };
    }
    await client.query("UPDATE approval_gates SET status='USED' WHERE id=$1", [approvalId]);
    await client.query("COMMIT");
    return { ok: true, gate: { ...gate, status: "USED" } };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Founder decision on a pending approval. */
export async function decideApproval(
  approvalId: string,
  decision: "APPROVED" | "REJECTED",
  decidedBy: string,
): Promise<ApprovalGate | null> {
  const r = await pool.query(
    `UPDATE approval_gates
     SET status = $2, decided_at = now(), decided_by = $3
     WHERE id = $1 AND status = 'PENDING'
     RETURNING id, task_id, actor, action, payload_hash, payload, status,
               expires_at, decided_at, decided_by, created_at`,
    [approvalId, decision, decidedBy],
  );
  if (r.rowCount === 0) return null;
  const gate = rowToGate(r.rows[0] as Record<string, unknown>);
  await audit(gate.taskId, decidedBy, `approval.${decision.toLowerCase()}`, {
    approvalId,
    action: gate.action,
  });
  return gate;
}

/** Mark stale PENDING approvals as EXPIRED. Called by the worker loop. */
export async function expireStaleApprovals(): Promise<number> {
  const r = await pool.query(
    "UPDATE approval_gates SET status='EXPIRED' WHERE status='PENDING' AND expires_at < now()",
  );
  return r.rowCount ?? 0;
}

export async function getPendingApprovals(): Promise<ApprovalGate[]> {
  const r = await pool.query(
    `SELECT id, task_id, actor, action, payload_hash, payload, status,
            expires_at, decided_at, decided_by, created_at
     FROM approval_gates WHERE status='PENDING' ORDER BY created_at ASC`,
  );
  return r.rows.map((row) => rowToGate(row as Record<string, unknown>));
}

export async function getApprovalById(id: string): Promise<ApprovalGate | null> {
  const r = await pool.query(
    `SELECT id, task_id, actor, action, payload_hash, payload, status,
            expires_at, decided_at, decided_by, created_at
     FROM approval_gates WHERE id=$1`,
    [id],
  );
  if (r.rowCount === 0) return null;
  return rowToGate(r.rows[0] as Record<string, unknown>);
}

function rowToGate(row: Record<string, unknown>): ApprovalGate {
  return {
    id: String(row["id"]),
    taskId: String(row["task_id"]),
    actor: String(row["actor"]),
    action: String(row["action"]),
    payloadHash: String(row["payload_hash"]),
    payload: row["payload"] as Record<string, unknown>,
    status: row["status"] as ApprovalGate["status"],
    expiresAt: new Date(String(row["expires_at"])).toISOString(),
    decidedAt: row["decided_at"] === null ? null : new Date(String(row["decided_at"])).toISOString(),
    decidedBy: row["decided_by"] === null ? null : String(row["decided_by"]),
    createdAt: new Date(String(row["created_at"])).toISOString(),
  };
}
