/**
 * TTS adapter interface + local Sherpa-ONNX adapter.
 *
 * Local-first only: the adapter shells out to a Sherpa-ONNX offline-TTS
 * binary on the founder's own machine (env SHERPA_ONNX_BIN /
 * SHERPA_TTS_MODEL). No cloud TTS, no Google services, no network call.
 * Synthesised audio is written to a local file and never uploaded.
 *
 * The adapter is NEVER executed in this VM — code + mocked tests only.
 * The binaries do not exist here, so any real call fails with a clear
 * "binary not found" error naming the env var to set.
 *
 * Sherpa-ONNX offline-TTS CLI used (sherpa-onnx-offline-tts build):
 *   sherpa-onnx-offline-tts --model=<model.onnx> [--tokens=<tokens.txt>]
 *     [--data-dir=<dir>] --text="<text>" --output-filename=<out.wav>
 * The exact flags vary slightly between Sherpa-ONNX builds — run
 * `sherpa-onnx-offline-tts --help` on the installed build and adjust
 * via the `extraArgs` option if needed; the interface stays the same.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";
import type { ExecFn } from "./stt";

export interface TtsResult {
  /** Local path of the written audio file. */
  outputPath: string;
  engine: string;
  /** Seconds synthesis took (null when unknown). */
  durationSeconds: number | null;
}

export interface TtsAdapter {
  readonly engine: string;
  /** Synthesise text to a local audio file. Never uploads anything. */
  synthesize(text: string, outputPath: string): Promise<TtsResult>;
  isAvailable(): boolean;
}

const execFileAsync = promisify(execFile);

export interface SherpaOnnxAdapterOptions {
  binaryPath: string;
  modelPath: string;
  tokensPath?: string;
  dataDir?: string;
  extraArgs?: string[];
  execFn?: ExecFn;
  existsFn?: (p: string) => boolean;
}

export class SherpaOnnxAdapter implements TtsAdapter {
  readonly engine = "sherpa-onnx";
  private readonly binaryPath: string;
  private readonly modelPath: string;
  private readonly tokensPath: string;
  private readonly dataDir: string;
  private readonly extraArgs: string[];
  private readonly execFn: ExecFn;
  private readonly existsFn: (p: string) => boolean;

  constructor(opts: SherpaOnnxAdapterOptions) {
    this.binaryPath = opts.binaryPath;
    this.modelPath = opts.modelPath;
    this.tokensPath = opts.tokensPath ?? "";
    this.dataDir = opts.dataDir ?? "";
    this.extraArgs = opts.extraArgs ?? [];
    this.execFn =
      opts.execFn ??
      (async (file, args, options) => {
        const { stdout, stderr } = await execFileAsync(file, args, options);
        return { stdout: String(stdout), stderr: String(stderr) };
      });
    this.existsFn = opts.existsFn ?? fs.existsSync;
  }

  isAvailable(): boolean {
    if (!this.binaryPath || !this.existsFn(this.binaryPath)) return false;
    if (this.modelPath && !this.existsFn(this.modelPath)) return false;
    return true;
  }

  /** Build the CLI args for one synthesis (unit-testable). */
  buildArgs(text: string, outputPath: string): string[] {
    const args = [`--model=${this.modelPath}`];
    if (this.tokensPath) args.push(`--tokens=${this.tokensPath}`);
    if (this.dataDir) args.push(`--data-dir=${this.dataDir}`);
    args.push(`--text=${text}`, `--output-filename=${outputPath}`, ...this.extraArgs);
    return args;
  }

  async synthesize(text: string, outputPath: string): Promise<TtsResult> {
    if (!text.trim()) throw new Error("Cannot synthesise empty text.");
    if (!this.binaryPath) {
      throw new Error(
        "Sherpa-ONNX binary not configured: set SHERPA_ONNX_BIN to the local sherpa-onnx-offline-tts binary path.",
      );
    }
    if (!this.existsFn(this.binaryPath)) {
      throw new Error(
        `Sherpa-ONNX binary not found at "${this.binaryPath}". Install Sherpa-ONNX on this machine and set SHERPA_ONNX_BIN (see voice-readme-section.md).`,
      );
    }
    if (!this.modelPath) {
      throw new Error(
        "Sherpa-ONNX TTS model not configured: set SHERPA_TTS_MODEL to a local TTS model file.",
      );
    }
    if (!this.existsFn(this.modelPath)) {
      throw new Error(
        `Sherpa-ONNX TTS model not found at "${this.modelPath}". Download a TTS model and set SHERPA_TTS_MODEL (see voice-readme-section.md).`,
      );
    }
    const started = Date.now();
    await this.execFn(this.binaryPath, this.buildArgs(text, outputPath), {
      timeout: 120_000,
      maxBuffer: 10 * 1024 * 1024,
    });
    return {
      outputPath,
      engine: this.engine,
      durationSeconds: (Date.now() - started) / 1000,
    };
  }
}

/** Build the default adapter from a voice config (binary/model from env). */
export function createTtsAdapter(config: {
  sherpaOnnxBin: string;
  sherpaTtsModel: string;
  sherpaTtsTokens: string;
  sherpaTtsDataDir: string;
}): TtsAdapter {
  return new SherpaOnnxAdapter({
    binaryPath: config.sherpaOnnxBin,
    modelPath: config.sherpaTtsModel,
    tokensPath: config.sherpaTtsTokens,
    dataDir: config.sherpaTtsDataDir,
  });
}

/**
 * Speak one reply through an adapter. Text fallback: when the engine is
 * missing the caller shows the text instead of failing the whole task —
 * the error message says exactly what is missing.
 */
export async function speakText(
  adapter: TtsAdapter,
  text: string,
  outputPath: string,
): Promise<TtsResult> {
  return adapter.synthesize(text, outputPath);
}
