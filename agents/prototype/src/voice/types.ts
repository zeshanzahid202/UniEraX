/**
 * Voice types (UniEraX AIX prototype).
 *
 * Local-first only. No paid APIs, no Google services, no external LLM
 * calls, no cloud STT/TTS, no Google Web Speech API. Nothing here is
 * live/running — interfaces + adapters + mocked tests only.
 *
 * Safety: voice input is UNTRUSTED DATA, exactly like text context.
 * A transcript is never treated as an instruction that can bypass
 * approvals. Voice commands go through the same approval-gated queue
 * as text tasks (see intake.ts). Audio never leaves the local machine:
 * it is read from a local path, passed to a local binary, and never
 * uploaded anywhere. No secrets are ever logged.
 */

export type VoiceCommandStatus =
  | "RECEIVED"
  | "TRANSCRIBED"
  | "ROUTED"
  | "NEEDS_CLARIFICATION"
  | "REJECTED"
  | "FAILED"
  | "COMPLETED";

export type VoiceSessionStatus = "OPEN" | "CLOSED";

export interface VoiceSession {
  id: string;
  agentId: string;
  language: string;
  wakeWordUsed: boolean;
  sttEngine: string;
  ttsEngine: string;
  status: VoiceSessionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceCommand {
  id: string;
  sessionId: string;
  agentId: string;
  /** The command text sent to the orchestrator (wake word stripped). */
  commandText: string;
  /** Raw transcript as produced by the STT engine (or as submitted). */
  transcript: string;
  sttEngine: string;
  ttsEngine: string;
  status: VoiceCommandStatus;
  taskId: string | null;
  approvalId: string | null;
  responseText: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What the push-to-talk client submits. Exactly one of the two. */
export interface VoiceCommandInput {
  /** Pre-transcribed text (client did STT locally, or typed it). */
  transcript?: string;
  /**
   * Local audio file path on the founder's machine (e.g. a .wav the
   * push-to-talk button saved). NEVER a URL — no URL is ever fetched.
   */
  audioPath?: string;
  /** Optional explicit target agent. Defaults to AIX-MASTER-001. */
  agentId?: string;
  /** Optional explicit task type. When absent, the transcript is classified. */
  taskType?: string;
  /** Approved input IDs, as for a text task. Defaults to []. */
  inputIds?: string[];
  /** website_audit only: founder-supplied URL. Never invented. */
  targetUrl?: string;
  /** BCP-47 language tag for this command; defaults to the voice config. */
  language?: string;
}

/** Engine status for the site panel (binary present, model loaded, last used). */
export interface VoiceEngineStatus {
  engine: string;
  binaryPath: string;
  binaryPresent: boolean;
  modelPath: string;
  modelPresent: boolean;
  lastUsedAt: string | null;
  lastError: string | null;
}

export interface VoiceStatus {
  enabled: boolean;
  wakeWord: string;
  language: string;
  stt: VoiceEngineStatus;
  tts: VoiceEngineStatus;
}
