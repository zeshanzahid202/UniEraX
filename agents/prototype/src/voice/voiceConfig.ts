/**
 * Voice configuration — text config only, read from process.env directly.
 *
 * NOTE: src/config.ts is intentionally NOT edited. Voice settings live
 * here so the voice system can be developed and tested in isolation.
 *
 * Env vars:
 *   VOICE_ENABLED      master switch, "true"/"false" (default "false" —
 *                      voice is opt-in; the founder enables it in .env).
 *   VOICE_WAKE_WORD    default "UniEraX". Push-to-talk does NOT require
 *                      it (pressing the button is the intent); when the
 *                      transcript starts with it, it is stripped.
 *   VOICE_LANGUAGE     BCP-47 tag, default "en-US". Urdu "ur-PK" is
 *                      supported when the local whisper.cpp model supports
 *                      it (multilingual model); nothing here assumes it.
 *   VOICE_STT_ENGINE   default "whisper-cpp" (only supported value in v1).
 *   VOICE_TTS_ENGINE   default "sherpa-onnx" (only supported value in v1).
 *   WHISPER_CPP_BIN    path to the local whisper.cpp binary.
 *   WHISPER_MODEL_PATH path to the local whisper model file.
 *   SHERPA_ONNX_BIN    path to the local Sherpa-ONNX TTS binary.
 *   SHERPA_TTS_MODEL   path to the local Sherpa-ONNX TTS model file.
 *   SHERPA_TTS_TOKENS  optional tokens file for the TTS model.
 *   SHERPA_TTS_DATA_DIR optional data dir for the TTS model.
 *
 * No cloud, no Google Web Speech API, no paid APIs. Audio never leaves
 * the local machine.
 */

export interface VoiceConfig {
  enabled: boolean;
  wakeWord: string;
  language: string;
  sttEngine: string;
  ttsEngine: string;
  whisperCppBin: string;
  whisperModelPath: string;
  sherpaOnnxBin: string;
  sherpaTtsModel: string;
  sherpaTtsTokens: string;
  sherpaTtsDataDir: string;
  /** Non-fatal problems found while parsing (unknown engine, bad tag...). */
  warnings: string[];
}

export const DEFAULT_WAKE_WORD = "UniEraX";
export const DEFAULT_LANGUAGE = "en-US";
export const SUPPORTED_STT_ENGINES = ["whisper-cpp"] as const;
export const SUPPORTED_TTS_ENGINES = ["sherpa-onnx"] as const;
/** Urdu is supported when the local model supports it — config only. */
export const SUPPORTED_LANGUAGES_NOTE =
  "en-US is the default. ur-PK works only with a multilingual whisper.cpp model.";

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined || raw === "") return fallback;
  return raw.trim().toLowerCase() === "true";
}

function parseLanguage(raw: string | undefined, warnings: string[]): string {
  const value = (raw ?? "").trim();
  if (value === "") return DEFAULT_LANGUAGE;
  // BCP-47-ish: "en" or "en-US" / "ur-PK".
  if (/^[a-z]{2}(-[A-Z]{2})?$/.test(value)) return value;
  warnings.push(
    `VOICE_LANGUAGE "${value}" is not a valid BCP-47 tag; using ${DEFAULT_LANGUAGE}.`,
  );
  return DEFAULT_LANGUAGE;
}

/** Parse voice config from an env-like record (process.env by default). */
export function parseVoiceConfig(
  env: NodeJS.ProcessEnv | Record<string, string | undefined> = process.env,
): VoiceConfig {
  const warnings: string[] = [];
  const sttRaw = (env["VOICE_STT_ENGINE"] ?? "").trim() || "whisper-cpp";
  const ttsRaw = (env["VOICE_TTS_ENGINE"] ?? "").trim() || "sherpa-onnx";
  let sttEngine = sttRaw;
  let ttsEngine = ttsRaw;
  if (!(SUPPORTED_STT_ENGINES as readonly string[]).includes(sttRaw)) {
    warnings.push(
      `VOICE_STT_ENGINE "${sttRaw}" is not supported; using "whisper-cpp".`,
    );
    sttEngine = "whisper-cpp";
  }
  if (!(SUPPORTED_TTS_ENGINES as readonly string[]).includes(ttsRaw)) {
    warnings.push(
      `VOICE_TTS_ENGINE "${ttsRaw}" is not supported; using "sherpa-onnx".`,
    );
    ttsEngine = "sherpa-onnx";
  }
  return {
    enabled: parseBool(env["VOICE_ENABLED"], false),
    wakeWord: (env["VOICE_WAKE_WORD"] ?? "").trim() || DEFAULT_WAKE_WORD,
    language: parseLanguage(env["VOICE_LANGUAGE"], warnings),
    sttEngine,
    ttsEngine,
    whisperCppBin: (env["WHISPER_CPP_BIN"] ?? "").trim(),
    whisperModelPath: (env["WHISPER_MODEL_PATH"] ?? "").trim(),
    sherpaOnnxBin: (env["SHERPA_ONNX_BIN"] ?? "").trim(),
    sherpaTtsModel: (env["SHERPA_TTS_MODEL"] ?? "").trim(),
    sherpaTtsTokens: (env["SHERPA_TTS_TOKENS"] ?? "").trim(),
    sherpaTtsDataDir: (env["SHERPA_TTS_DATA_DIR"] ?? "").trim(),
    warnings,
  };
}

/** Live config, read from process.env at import time. */
export const voiceConfig: VoiceConfig = parseVoiceConfig(process.env);
