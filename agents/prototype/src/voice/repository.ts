/**
 * Voice session / command log repository (Postgres).
 *
 * Tables live in src/db/migrations/003_voice.sql. Every function takes an
 * optional PoolLike (default: the real pool) so tests can pass a fake
 * pool — no live database is needed to test this module.
 *
 * No secrets are stored here. Transcripts and command text are the
 * founder's own voice input, stored locally in his own database.
 */
import crypto from "node:crypto";
import { pool } from "../db/pool";
import type { VoiceCommand, VoiceCommandStatus, VoiceSession } from "./types";

export interface PoolLike {
  query(
    text: string,
    values?: unknown[],
  ): Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
}

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function rowToSession(row: Record<string, unknown>): VoiceSession {
  return {
    id: String(row["id"]),
    agentId: String(row["agent_id"]),
    language: String(row["language"]),
    wakeWordUsed: row["wake_word_used"] === true,
    sttEngine: String(row["stt_engine"]),
    ttsEngine: String(row["tts_engine"]),
    status: row["status"] as VoiceSession["status"],
    createdAt: new Date(String(row["created_at"])).toISOString(),
    updatedAt: new Date(String(row["updated_at"])).toISOString(),
  };
}

function rowToCommand(row: Record<string, unknown>): VoiceCommand {
  return {
    id: String(row["id"]),
    sessionId: String(row["session_id"]),
    agentId: String(row["agent_id"]),
    commandText: String(row["command_text"]),
    transcript: String(row["transcript"]),
    sttEngine: String(row["stt_engine"]),
    ttsEngine: String(row["tts_engine"]),
    status: row["status"] as VoiceCommand["status"],
    taskId: row["task_id"] === null ? null : String(row["task_id"]),
    approvalId: row["approval_id"] === null ? null : String(row["approval_id"]),
    responseText: row["response_text"] === null ? null : String(row["response_text"]),
    error: row["error"] === null ? null : String(row["error"]),
    createdAt: new Date(String(row["created_at"])).toISOString(),
    updatedAt: new Date(String(row["updated_at"])).toISOString(),
  };
}

export async function createVoiceSession(
  input: {
    agentId: string;
    language: string;
    wakeWordUsed: boolean;
    sttEngine: string;
    ttsEngine: string;
  },
  db: PoolLike = pool,
): Promise<VoiceSession> {
  const id = newId("vsess");
  const r = await db.query(
    `INSERT INTO voice_sessions
       (id, agent_id, language, wake_word_used, stt_engine, tts_engine, status)
     VALUES ($1,$2,$3,$4,$5,$6,'OPEN')
     RETURNING id, agent_id, language, wake_word_used, stt_engine, tts_engine,
               status, created_at, updated_at`,
    [id, input.agentId, input.language, input.wakeWordUsed, input.sttEngine, input.ttsEngine],
  );
  return rowToSession(r.rows[0]);
}

export async function createVoiceCommand(
  input: {
    sessionId: string;
    agentId: string;
    commandText: string;
    transcript: string;
    sttEngine: string;
    ttsEngine: string;
    status?: VoiceCommandStatus;
  },
  db: PoolLike = pool,
): Promise<VoiceCommand> {
  const id = newId("vcmd");
  const r = await db.query(
    `INSERT INTO voice_commands
       (id, session_id, agent_id, command_text, transcript, stt_engine, tts_engine, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id, session_id, agent_id, command_text, transcript, stt_engine,
               tts_engine, status, task_id, approval_id, response_text, error,
               created_at, updated_at`,
    [
      id,
      input.sessionId,
      input.agentId,
      input.commandText,
      input.transcript,
      input.sttEngine,
      input.ttsEngine,
      input.status ?? "RECEIVED",
    ],
  );
  return rowToCommand(r.rows[0]);
}

export async function updateVoiceCommand(
  commandId: string,
  patch: {
    status?: VoiceCommandStatus;
    taskId?: string | null;
    approvalId?: string | null;
    responseText?: string | null;
    error?: string | null;
  },
  db: PoolLike = pool,
): Promise<VoiceCommand | null> {
  const sets: string[] = ["updated_at = now()"];
  const values: unknown[] = [commandId];
  const push = (sql: string, v: unknown): void => {
    values.push(v);
    sets.push(`${sql} = $${values.length}`);
  };
  if (patch.status !== undefined) push("status", patch.status);
  if (patch.taskId !== undefined) push("task_id", patch.taskId);
  if (patch.approvalId !== undefined) push("approval_id", patch.approvalId);
  if (patch.responseText !== undefined) push("response_text", patch.responseText);
  if (patch.error !== undefined) push("error", patch.error);
  const r = await db.query(
    `UPDATE voice_commands SET ${sets.join(", ")} WHERE id = $1
     RETURNING id, session_id, agent_id, command_text, transcript, stt_engine,
               tts_engine, status, task_id, approval_id, response_text, error,
               created_at, updated_at`,
    values,
  );
  if (r.rowCount === 0 || r.rows.length === 0) return null;
  return rowToCommand(r.rows[0]);
}

export async function listVoiceCommands(
  sessionId: string,
  db: PoolLike = pool,
): Promise<VoiceCommand[]> {
  const r = await db.query(
    `SELECT id, session_id, agent_id, command_text, transcript, stt_engine,
            tts_engine, status, task_id, approval_id, response_text, error,
            created_at, updated_at
     FROM voice_commands WHERE session_id = $1 ORDER BY created_at ASC`,
    [sessionId],
  );
  return r.rows.map(rowToCommand);
}

export async function listVoiceSessions(
  limit = 50,
  db: PoolLike = pool,
): Promise<VoiceSession[]> {
  const r = await db.query(
    `SELECT id, agent_id, language, wake_word_used, stt_engine, tts_engine,
            status, created_at, updated_at
     FROM voice_sessions ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
  return r.rows.map(rowToSession);
}

export async function closeVoiceSession(
  sessionId: string,
  db: PoolLike = pool,
): Promise<boolean> {
  const r = await db.query(
    "UPDATE voice_sessions SET status = 'CLOSED', updated_at = now() WHERE id = $1",
    [sessionId],
  );
  return (r.rowCount ?? 0) > 0;
}
