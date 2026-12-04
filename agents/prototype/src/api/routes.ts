/**
 * HTTP API (Express). Localhost only — the server binds to 127.0.0.1.
 *
 *  POST /api/tasks                 create a task (validated type + inputs)
 *  GET  /api/tasks                 list tasks (newest first)
 *  GET  /api/tasks/:id             one task
 *  POST /api/tasks/:id/cancel      cancel a task
 *  GET  /api/tasks/:id/report      full execution report (task + audit + approvals + artifacts)
 *  GET  /api/approvals             pending approval gates
 *  POST /api/approvals/:id/approve founder approves (body: { decidedBy })
 *  POST /api/approvals/:id/reject  founder rejects
 *  GET  /api/registry              active pilot agents
 *  GET  /api/health                Ollama + DB status
 */
import express from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { config } from "../config";
import { createTask, getTaskById } from "../worker/queue";
import { decideApproval, getPendingApprovals } from "./approvals";
import { getActiveAgents } from "../agents/registry";
import { ollamaHealth } from "../model/ollama";
import { classifyText } from "../orchestrator/router";
import { TASK_TYPES } from "../agents/generated";
import { voiceRouter } from "../voice/routes";
import type { TaskType } from "../types";
import { audit } from "../audit";

export const router = express.Router();

/** Voice: POST /api/voice/command (push-to-talk), GET /api/voice/status, ... */
router.use("/voice", voiceRouter);

const CreateTaskSchema = z
  .object({
    type: z.enum(TASK_TYPES as [string, ...string[]]).optional(),
    /** Free text; classified only when `type` is absent. Ambiguous → 400. */
    text: z.string().min(1).optional(),
    prompt: z.string().min(1),
    inputIds: z.array(z.string().min(1)).default([]),
    /** website_audit only: the founder-supplied URL. Never invented by an agent. */
    targetUrl: z.string().url().optional(),
    context: z.string().optional(),
    emailDraft: z.object({ to: z.string().email(), subject: z.string().min(1) }).optional(),
    idempotencyKey: z.string().min(1).optional(),
  })
  .refine((b) => b.inputIds.length > 0 || b.targetUrl !== undefined, {
    message: "At least one approved input ID or a targetUrl is required.",
  });

router.post("/tasks", async (req, res) => {
  const parsed = CreateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid task request.",
      issues: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    });
    return;
  }
  const body = parsed.data;
  let type = body.type as TaskType | undefined;
  if (!type) {
    const decision = classifyText(body.text ?? body.prompt);
    if (!decision.ok) {
      res.status(400).json({ error: decision.reason, needsClarification: true });
      return;
    }
    type = decision.taskType;
  }
  const key = body.idempotencyKey ?? `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    const task = await createTask(
      type,
      { prompt: body.prompt, inputIds: body.inputIds, context: body.context, targetUrl: body.targetUrl, emailDraft: body.emailDraft },
      key,
    );
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

router.get("/tasks", async (_req, res) => {
  const r = await pool.query(
    `SELECT id, type, state, input, idempotency_key, assigned_agent_id,
            delegation_chain, delegation_depth, result, evaluation, error,
            attempts, claim_token, lease_until, created_at, updated_at
     FROM agent_tasks ORDER BY created_at DESC LIMIT 100`,
  );
  res.json(r.rows);
});

router.get("/tasks/:id", async (req, res) => {
  const task = await getTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found." });
    return;
  }
  res.json(task);
});

router.post("/tasks/:id/cancel", async (req, res) => {
  const task = await getTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found." });
    return;
  }
  if (task.state === "COMPLETED" || task.state === "FAILED" || task.state === "CANCELLED") {
    res.status(400).json({ error: `Task is already ${task.state}.` });
    return;
  }
  await pool.query("UPDATE agent_tasks SET state='CANCELLED', updated_at=now() WHERE id=$1", [task.id]);
  await audit(task.id, "founder", "task.cancelled", {});
  res.json({ ...task, state: "CANCELLED" });
});

router.get("/tasks/:id/report", async (req, res) => {
  const task = await getTaskById(req.params.id);
  if (!task) {
    res.status(404).json({ error: "Task not found." });
    return;
  }
  const [events, approvals, artifacts] = await Promise.all([
    pool.query(
      "SELECT id, actor, event_type, detail, created_at FROM audit_logs WHERE task_id=$1 ORDER BY id ASC",
      [task.id],
    ),
    pool.query(
      "SELECT id, actor, action, payload_hash, status, expires_at, decided_at, decided_by, created_at FROM approval_gates WHERE task_id=$1 ORDER BY created_at ASC",
      [task.id],
    ),
    pool.query(
      "SELECT id, kind, title, content, created_at FROM artifacts WHERE task_id=$1 ORDER BY created_at ASC",
      [task.id],
    ),
  ]);
  res.json({
    task,
    acceptanceChecklist: "See README.md — 15 criteria, 0/15 executed so far.",
    events: events.rows,
    approvals: approvals.rows,
    artifacts: artifacts.rows,
  });
});

router.get("/approvals", async (_req, res) => {
  res.json(await getPendingApprovals());
});

const DecideSchema = z.object({ decidedBy: z.string().min(1).default(config.founderActor) });

router.post("/approvals/:id/approve", async (req, res) => {
  const parsed = DecideSchema.safeParse(req.body ?? {});
  const decidedBy = parsed.success ? parsed.data.decidedBy : config.founderActor;
  const gate = await decideApproval(req.params.id, "APPROVED", decidedBy);
  if (!gate) {
    res.status(404).json({ error: "Approval not found or no longer pending." });
    return;
  }
  res.json(gate);
});

router.post("/approvals/:id/reject", async (req, res) => {
  const parsed = DecideSchema.safeParse(req.body ?? {});
  const decidedBy = parsed.success ? parsed.data.decidedBy : config.founderActor;
  const gate = await decideApproval(req.params.id, "REJECTED", decidedBy);
  if (!gate) {
    res.status(404).json({ error: "Approval not found or no longer pending." });
    return;
  }
  res.json(gate);
});

router.get("/registry", async (_req, res) => {
  res.json(await getActiveAgents());
});

router.get("/health", async (_req, res) => {
  const ollama = await ollamaHealth();
  let db = false;
  let pgvector = false;
  try {
    await pool.query("SELECT 1");
    db = true;
    const r = await pool.query("SELECT 1 FROM pg_extension WHERE extname='vector'");
    pgvector = (r.rowCount ?? 0) > 0;
  } catch {
    db = false;
  }
  res.json({
    ok: db && ollama.up,
    database: db ? "connected" : "unavailable",
    pgvector: pgvector ? "installed" : "not installed (JSONB fallback active)",
    ollama: { up: ollama.up, model: ollama.model, loadedModels: ollama.loadedModels, error: ollama.error ?? null },
    model: config.ollamaModel,
    noCloud: config.ollamaNoCloud === "1",
  });
});
