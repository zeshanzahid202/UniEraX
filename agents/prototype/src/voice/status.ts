/**
 * Voice engine status for the site panel.
 *
 * Reports, per engine: binary present, model present (loaded = the file
 * exists locally; the binary is only ever run on the founder's machine),
 * and last used / last error. "Last used" is process-local in this
 * prototype — it resets on restart. Nothing here executes a binary or
 * touches the network; it only checks whether local files exist.
 */
import fs from "node:fs";
import type { VoiceConfig } from "./voiceConfig";
import { voiceConfig } from "./voiceConfig";
import type { VoiceEngineStatus, VoiceStatus } from "./types";

let lastSttUsedAt: string | null = null;
let lastSttError: string | null = null;
let lastTtsUsedAt: string | null = null;
let lastTtsError: string | null = null;

export function recordSttUse(error?: string): void {
  lastSttUsedAt = new Date().toISOString();
  lastSttError = error ?? null;
}

export function recordTtsUse(error?: string): void {
  lastTtsUsedAt = new Date().toISOString();
  lastTtsError = error ?? null;
}

export function resetEngineUsage(): void {
  lastSttUsedAt = null;
  lastSttError = null;
  lastTtsUsedAt = null;
  lastTtsError = null;
}

function engineStatus(
  engine: string,
  binaryPath: string,
  modelPath: string,
  lastUsedAt: string | null,
  lastError: string | null,
  existsFn: (p: string) => boolean,
): VoiceEngineStatus {
  return {
    engine,
    binaryPath,
    binaryPresent: binaryPath !== "" && existsFn(binaryPath),
    modelPath,
    modelPresent: modelPath !== "" && existsFn(modelPath),
    lastUsedAt,
    lastError,
  };
}

/** Current voice status (config + local engine file checks). */
export function getVoiceStatus(
  config: VoiceConfig = voiceConfig,
  existsFn: (p: string) => boolean = fs.existsSync,
): VoiceStatus {
  return {
    enabled: config.enabled,
    wakeWord: config.wakeWord,
    language: config.language,
    stt: engineStatus(
      config.sttEngine,
      config.whisperCppBin,
      config.whisperModelPath,
      lastSttUsedAt,
      lastSttError,
      existsFn,
    ),
    tts: engineStatus(
      config.ttsEngine,
      config.sherpaOnnxBin,
      config.sherpaTtsModel,
      lastTtsUsedAt,
      lastTtsError,
      existsFn,
    ),
  };
}
