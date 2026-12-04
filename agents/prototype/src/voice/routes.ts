/**
 * Voice HTTP routes (Express).
 *
 * Mounted by src/api/routes.ts at /api/voice, so the intake endpoint is
 * POST /api/voice/command. The router is also usable standalone as
 * POST /voice/command when mounted at /voice.
 *
 *   POST /voice/command              push-to-talk submission (transcript or audioPath)
 *   GET  /voice/status               engine status (binary/model present, last used)
 *   GET  /voice/sessions             recent voice sessions (newest first)
 *   GET  /voice/sessions/:id/commands commands in one session
 *
 * All routes are localhost-only (the server binds 127.0.0.1). Voice
 * input is untrusted data and goes through the same approval-gated
 * queue as text tasks — see intake.ts. When the STT engine is missing
 * the endpoint returns 503 with a clear error and the client falls back
 * to sending a pre-transcribed transcript (text fallback).
 */
import express from "express";
import { voiceConfig } from "./voiceConfig";
import { handleVoiceCommand, VoiceError } from "./intake";
import type { VoiceIntakeDeps } from "./intake";
import { getVoiceStatus } from "./status";
import * as repo from "./repository";
import type { PoolLike } from "./repository";
import { pool } from "../db/pool";

export interface VoiceRouterDeps extends VoiceIntakeDeps {
  db?: PoolLike;
}

export function createVoiceRouter(deps: VoiceRouterDeps = {}): express.Router {
  const router = express.Router();
  const db: PoolLike = deps.db ?? pool;

  router.post("/command", async (req, res) => {
    try {
      const result = await handleVoiceCommand(req.body ?? {}, {
        config: deps.config ?? voiceConfig,
        stt: deps.stt,
        db,
        createTaskFn: deps.createTaskFn,
      });
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof VoiceError) {
        res.status(err.status).json({ error: err.message, code: err.code });
        return;
      }
      res.status(500).json({
        error: err instanceof Error ? err.message : String(err),
        code: "VOICE_INTERNAL_ERROR",
      });
    }
  });

  router.get("/status", (_req, res) => {
    res.json(getVoiceStatus(deps.config ?? voiceConfig));
  });

  router.get("/sessions", async (_req, res) => {
    try {
      res.json(await repo.listVoiceSessions(50, db));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  router.get("/sessions/:id/commands", async (req, res) => {
    try {
      res.json(await repo.listVoiceCommands(req.params.id, db));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  return router;
}

/** Default router with the real pool / adapters (used by src/api/routes.ts). */
export const voiceRouter = createVoiceRouter();
