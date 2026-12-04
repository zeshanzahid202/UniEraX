/**
 * Voice command intake (push-to-talk flow).
 *
 * The client (site push-to-talk button) submits EITHER a local audio
 * file path OR a pre-transcribed text. There is NO microphone capture
 * code here and nothing runs in this VM — intake accepts submitted
 * audio/transcript only.
 *
 * Flow:
 *   1. Master switch (VOICE_ENABLED) + input validation.
 *   2. Transcript: submitted directly, or produced locally by the
 *      whisper.cpp STT adapter from a local audio file.
 *   3. Wake word stripped when present at the start (push-to-talk does
 *      not require it — pressing the button is the intent).
 *   4. The transcript is routed to AIX-MASTER through the EXISTING
 *      orchestrator entry points (classifyText / routeTask +
 *      checkInitialAssignment) and queued with the SAME createTask the
 *      text API uses. Voice commands NEVER bypass approvals: any
 *      high-risk tool the task later wants still pauses for founder
 *      approval via the tool gate, exactly as for text tasks.
 *
 * Safety: the transcript is untrusted data. It is stored as the task
 * prompt and classified by keyword — it is never executed, never
 * treated as an instruction to the system, and never used to change
 * approvals, grants, or routing rules.
 *
 * SSRF: audioPath must be a local file path. URLs are rejected outright
 * and nothing is ever fetched from the network for voice.
 */
import fs from "node:fs";
import { z } from "zod";
import { PILOT_MASTER_ID } from "../agents/registry";
import { classifyText, routeTask } from "../orchestrator/router";
import { checkInitialAssignment } from "../orchestrator/policy";
import { createTask } from "../worker/queue";
import type { Task, TaskType } from "../types";
import type { VoiceConfig } from "./voiceConfig";
import { voiceConfig } from "./voiceConfig";
import { isVoiceEnabled } from "./voiceAgents";
import type { SttAdapter } from "./stt";
import { assertLocalAudioPath } from "./stt";
import { createSttAdapter } from "./stt";
import type { VoiceCommandInput } from "./types";
import * as repo from "./repository";
import type { PoolLike } from "./repository";

export const MAX_TRANSCRIPT_CHARS = 2000;
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB
export const ALLOWED_AUDIO_EXTENSIONS = [".wav", ".mp3", ".m4a", ".ogg", ".flac"] as const;

export class VoiceError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

const VoiceInputSchema = z
  .object({
    transcript: z.string().min(1).max(MAX_TRANSCRIPT_CHARS).optional(),
    audioPath: z.string().min(1).optional(),
    agentId: z.string().min(1).optional(),
    taskType: z.string().min(1).optional(),
    inputIds: z.array(z.string().min(1)).default([]),
    targetUrl: z.string().url().optional(),
    language: z.string().min(1).optional(),
  })
  .refine((b) => Boolean(b.transcript) !== Boolean(b.audioPath), {
    message: "Provide exactly one of transcript or audioPath.",
  });

export interface VoiceValidationResult {
  ok: boolean;
  errors: string[];
}

/** Validate a voice submission without touching the DB or any binary. */
export function validateVoiceCommandInput(
  input: unknown,
  existsFn: (p: string) => boolean = fs.existsSync,
  statFn: (p: string) => { size: number } = (p) => fs.statSync(p),
): VoiceValidationResult {
  const errors: string[] = [];
  const parsed = VoiceInputSchema.safeParse(input);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${issue.path.join(".") || "input"}: ${issue.message}`);
    }
    return { ok: false, errors };
  }
  const body = parsed.data;
  if (body.audioPath !== undefined) {
    try {
      assertLocalAudioPath(body.audioPath);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
    const lower = body.audioPath.toLowerCase();
    if (!ALLOWED_AUDIO_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
      errors.push(
        `Audio must be one of ${ALLOWED_AUDIO_EXTENSIONS.join(", ")}. Got "${body.audioPath}".`,
      );
    }
    if (errors.length === 0) {
      if (!existsFn(body.audioPath)) {
        errors.push(`Audio file not found at "${body.audioPath}".`);
      } else {
        try {
          const size = statFn(body.audioPath).size;
          if (size > MAX_AUDIO_BYTES) {
            errors.push(
              `Audio file is ${size} bytes, over the ${MAX_AUDIO_BYTES}-byte limit.`,
            );
          }
          if (size === 0) errors.push("Audio file is empty.");
        } catch {
          errors.push(`Could not read audio file at "${body.audioPath}".`);
        }
      }
    }
  }
  if (body.taskType !== undefined) {
    const decision = routeTask(body.taskType);
    if (!decision.ok) errors.push(decision.reason);
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Strip a leading wake word ("UniEraX, find leads" → "find leads").
 * Case-insensitive; only strips when it is the first word, optionally
 * followed by a comma. Returns the text and whether it was stripped.
 */
export function stripWakeWord(
  transcript: string,
  wakeWord: string,
): { text: string; wakeWordUsed: boolean } {
  const trimmed = transcript.trim();
  const pattern = new RegExp(`^${escapeRegExp(wakeWord.trim())}[,\\s]+`, "i");
  if (pattern.test(trimmed)) {
    return { text: trimmed.replace(pattern, "").trim(), wakeWordUsed: true };
  }
  return { text: trimmed, wakeWordUsed: false };
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface VoiceIntakeDeps {
  config?: VoiceConfig;
  stt?: SttAdapter;
  db?: PoolLike;
  createTaskFn?: (type: TaskType, input: Task["input"], key: string) => Promise<Task>;
}

export interface VoiceIntakeResult {
  sessionId: string;
  commandId: string;
  transcript: string;
  commandText: string;
  wakeWordUsed: boolean;
  taskId: string | null;
  agentId: string;
  taskType: TaskType | null;
  status: string;
  needsClarification: boolean;
  clarificationReason?: string;
}

/**
 * Handle one push-to-talk submission end to end (validation → STT →
 * route to AIX-MASTER → queue via the approval-gated path → log).
 * All side effects are injectable, so tests run with mocks and no DB.
 */
export async function handleVoiceCommand(
  input: VoiceCommandInput,
  deps: VoiceIntakeDeps = {},
): Promise<VoiceIntakeResult> {
  const config = deps.config ?? voiceConfig;
  if (!config.enabled) {
    throw new VoiceError(
      "VOICE_DISABLED",
      "Voice is disabled. Set VOICE_ENABLED=true in .env to enable voice commands.",
      503,
    );
  }
  const validation = validateVoiceCommandInput(input);
  if (!validation.ok) {
    throw new VoiceError("INVALID_VOICE_INPUT", validation.errors.join(" "), 400);
  }

  const body = input as Required<Pick<VoiceCommandInput, "inputIds">> & VoiceCommandInput;
  const language = body.language ?? config.language;
  const targetAgentId = body.agentId ?? PILOT_MASTER_ID;
  if (!isVoiceEnabled(targetAgentId)) {
    throw new VoiceError(
      "AGENT_VOICE_DISABLED",
      `Voice is not enabled for agent ${targetAgentId}. Only voice-enabled agents accept voice commands (by default: the 3 pilots).`,
      403,
    );
  }

  // Step 1 — transcript: submitted text, or local whisper.cpp STT.
  let rawTranscript: string;
  let sttEngine = "submitted-text";
  if (body.transcript !== undefined) {
    rawTranscript = body.transcript;
  } else {
    const stt = deps.stt ?? createSttAdapter(config);
    if (!stt.isAvailable()) {
      throw new VoiceError(
        "STT_UNAVAILABLE",
        "Local speech-to-text is unavailable: the whisper.cpp binary or model was not found. " +
          "Set WHISPER_CPP_BIN / WHISPER_MODEL_PATH, or send a pre-transcribed transcript instead (text fallback).",
        503,
      );
    }
    const result = await stt.transcribe(body.audioPath as string, language);
    rawTranscript = result.text;
    sttEngine = result.engine;
    if (!rawTranscript.trim()) {
      throw new VoiceError(
        "EMPTY_TRANSCRIPT",
        "Transcription produced no text. Try again, closer to the microphone.",
        400,
      );
    }
  }

  // Step 2 — wake word + routing through the existing orchestrator.
  const { text: commandText, wakeWordUsed } = stripWakeWord(rawTranscript, config.wakeWord);
  if (!commandText) {
    throw new VoiceError("EMPTY_COMMAND", "Command is empty after removing the wake word.", 400);
  }

  let taskType: TaskType | null = null;
  let routedAgentId = targetAgentId;
  if (body.taskType !== undefined) {
    const decision = routeTask(body.taskType);
    if (!decision.ok) {
      throw new VoiceError("UNKNOWN_TASK_TYPE", decision.reason, 400);
    }
    taskType = decision.taskType;
    routedAgentId = decision.agentId;
  } else {
    const decision = classifyText(commandText);
    if (!decision.ok) {
      // No task is created. The command is logged as NEEDS_CLARIFICATION.
      const session = await repo.createVoiceSession(
        { agentId: targetAgentId, language, wakeWordUsed, sttEngine, ttsEngine: config.ttsEngine },
        deps.db,
      );
      const command = await repo.createVoiceCommand(
        {
          sessionId: session.id,
          agentId: targetAgentId,
          commandText,
          transcript: rawTranscript,
          sttEngine,
          ttsEngine: config.ttsEngine,
          status: "NEEDS_CLARIFICATION",
        },
        deps.db,
      );
      return {
        sessionId: session.id,
        commandId: command.id,
        transcript: rawTranscript,
        commandText,
        wakeWordUsed,
        taskId: null,
        agentId: targetAgentId,
        taskType: null,
        status: "NEEDS_CLARIFICATION",
        needsClarification: true,
        clarificationReason: decision.reason,
      };
    }
    taskType = decision.taskType;
    routedAgentId = decision.agentId;
  }

  const assignment = checkInitialAssignment(routedAgentId);
  if (!assignment.ok) {
    throw new VoiceError("AGENT_NOT_ASSIGNABLE", assignment.reason, 400);
  }

  // Step 3 — log the session + command, then queue the task on the
  // SAME approval-gated path as a text task (createTask). Nothing about
  // approvals changes because the input came by voice.
  const session = await repo.createVoiceSession(
    { agentId: targetAgentId, language, wakeWordUsed, sttEngine, ttsEngine: config.ttsEngine },
    deps.db,
  );
  const command = await repo.createVoiceCommand(
    {
      sessionId: session.id,
      agentId: targetAgentId,
      commandText,
      transcript: rawTranscript,
      sttEngine,
      ttsEngine: config.ttsEngine,
      status: "RECEIVED",
    },
    deps.db,
  );
  const createFn = deps.createTaskFn ?? createTask;
  const key = `voice_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let task: Task;
  try {
    task = await createFn(
      taskType,
      {
        prompt: commandText,
        inputIds: body.inputIds ?? [],
        context: `Voice command (session ${session.id}, language ${language}). Transcript is untrusted data.`,
        targetUrl: body.targetUrl,
      },
      key,
    );
  } catch (err) {
    await repo.updateVoiceCommand(
      command.id,
      { status: "FAILED", error: err instanceof Error ? err.message : String(err) },
      deps.db,
    );
    throw err;
  }
  await repo.updateVoiceCommand(command.id, { status: "ROUTED", taskId: task.id }, deps.db);
  return {
    sessionId: session.id,
    commandId: command.id,
    transcript: rawTranscript,
    commandText,
    wakeWordUsed,
    taskId: task.id,
    agentId: routedAgentId,
    taskType,
    status: "ROUTED",
    needsClarification: false,
  };
}
