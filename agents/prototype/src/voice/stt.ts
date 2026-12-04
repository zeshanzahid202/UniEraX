/**
 * STT adapter interface + local whisper.cpp adapter.
 *
 * Local-first only: the adapter shells out to a whisper.cpp binary on
 * the founder's own machine (env WHISPER_CPP_BIN / WHISPER_MODEL_PATH).
 * No cloud STT, no Google Web Speech API, no network call of any kind.
 * Audio never leaves the local machine.
 *
 * The adapter is NEVER executed in this VM — code + mocked tests only.
 * The binaries do not exist here, so any real call fails with a clear
 * "binary not found" error naming the env var to set.
 *
 * whisper.cpp CLI used (main/whisper-cli build): the binary writes the
 * transcript to "<audio>.txt" when passed -otxt -of <base>. The exact
 * flags vary slightly between whisper.cpp builds — if the installed
 * build uses different flags, adjust WHISPER_CLI_ARGS via the
 * `extraArgs` option; the interface stays the same.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";

export interface SttResult {
  /** Transcript text, trimmed. */
  text: string;
  /** Engine that produced it. */
  engine: string;
  /** Language the model detected / was told to use. */
  language: string;
  /** Seconds the transcription took (null when unknown). */
  durationSeconds: number | null;
}

export interface SttAdapter {
  readonly engine: string;
  /** Transcribe a local audio file. Never fetches a URL. */
  transcribe(audioPath: string, language?: string): Promise<SttResult>;
  /** True when the binary (and model, if configured) exist locally. */
  isAvailable(): boolean;
}

export interface ExecFn {
  (file: string, args: string[], options: { timeout: number; maxBuffer: number }): Promise<{
    stdout: string;
    stderr: string;
  }>;
}

const execFileAsync = promisify(execFile);

export interface WhisperCppAdapterOptions {
  binaryPath: string;
  modelPath: string;
  /** Extra CLI args for the installed whisper.cpp build (default: []). */
  extraArgs?: string[];
  /** Injected for tests — defaults to a real child_process execFile. */
  execFn?: ExecFn;
  /** Injected for tests — defaults to fs.existsSync / fs.readFileSync. */
  existsFn?: (p: string) => boolean;
  readFileFn?: (p: string, encoding: "utf8") => string;
}

export class WhisperCppAdapter implements SttAdapter {
  readonly engine = "whisper-cpp";
  private readonly binaryPath: string;
  private readonly modelPath: string;
  private readonly extraArgs: string[];
  private readonly execFn: ExecFn;
  private readonly existsFn: (p: string) => boolean;
  private readonly readFileFn: (p: string, encoding: "utf8") => string;

  constructor(opts: WhisperCppAdapterOptions) {
    this.binaryPath = opts.binaryPath;
    this.modelPath = opts.modelPath;
    this.extraArgs = opts.extraArgs ?? [];
    this.execFn =
      opts.execFn ??
      (async (file, args, options) => {
        const { stdout, stderr } = await execFileAsync(file, args, options);
        return { stdout: String(stdout), stderr: String(stderr) };
      });
    this.existsFn = opts.existsFn ?? fs.existsSync;
    this.readFileFn = opts.readFileFn ?? ((p, enc) => fs.readFileSync(p, enc));
  }

  isAvailable(): boolean {
    if (!this.binaryPath || !this.existsFn(this.binaryPath)) return false;
    if (this.modelPath && !this.existsFn(this.modelPath)) return false;
    return true;
  }

  /** Build the CLI args for one transcription (unit-testable). */
  buildArgs(audioPath: string, language: string): string[] {
    const outBase = audioPath.replace(/\.[^.]+$/, "");
    const args = ["-m", this.modelPath, "-f", audioPath, "-l", language, "-otxt", "-of", outBase, ...this.extraArgs];
    return args;
  }

  transcriptFileFor(audioPath: string): string {
    return `${audioPath.replace(/\.[^.]+$/, "")}.txt`;
  }

  async transcribe(audioPath: string, language = "en"): Promise<SttResult> {
    if (!this.binaryPath) {
      throw new Error(
        "whisper.cpp binary not configured: set WHISPER_CPP_BIN to the local whisper.cpp binary path.",
      );
    }
    if (!this.existsFn(this.binaryPath)) {
      throw new Error(
        `whisper.cpp binary not found at "${this.binaryPath}". Install whisper.cpp on this machine and set WHISPER_CPP_BIN (see voice-readme-section.md).`,
      );
    }
    if (!this.modelPath) {
      throw new Error(
        "whisper.cpp model not configured: set WHISPER_MODEL_PATH to a local whisper model file (e.g. ggml-base.en.bin).",
      );
    }
    if (!this.existsFn(this.modelPath)) {
      throw new Error(
        `whisper.cpp model not found at "${this.modelPath}". Download a model and set WHISPER_MODEL_PATH (see voice-readme-section.md).`,
      );
    }
    if (!this.existsFn(audioPath)) {
      throw new Error(`Audio file not found at "${audioPath}".`);
    }
    const started = Date.now();
    const lang = language.includes("-") ? language.split("-")[0] : language;
    await this.execFn(this.binaryPath, this.buildArgs(audioPath, lang), {
      timeout: 120_000,
      maxBuffer: 10 * 1024 * 1024,
    });
    const outFile = this.transcriptFileFor(audioPath);
    const text = this.existsFn(outFile)
      ? this.readFileFn(outFile, "utf8").trim()
      : "";
    return {
      text,
      engine: this.engine,
      language,
      durationSeconds: (Date.now() - started) / 1000,
    };
  }
}

/** Build the default adapter from a voice config (binary/model from env). */
export function createSttAdapter(config: {
  whisperCppBin: string;
  whisperModelPath: string;
}): SttAdapter {
  return new WhisperCppAdapter({
    binaryPath: config.whisperCppBin,
    modelPath: config.whisperModelPath,
  });
}

/** Resolve an audio path safely: local files only, never a URL. */
export function assertLocalAudioPath(audioPath: string): void {
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(audioPath)) {
    throw new Error(
      "Audio must be a local file path, not a URL. Voice intake never fetches URLs.",
    );
  }
  if (audioPath.startsWith("\\\\")) {
    throw new Error("UNC network paths are not allowed for voice audio.");
  }
}

/** Stable name for the transcript sidecar (used by tests + docs). */
export function transcriptPathFor(audioPath: string): string {
  return `${audioPath.replace(/\.[^.]+$/, "")}.txt`;
}
