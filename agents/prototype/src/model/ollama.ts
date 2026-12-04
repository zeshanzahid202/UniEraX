/**
 * Local Ollama client. The ONLY model runtime in this prototype.
 * No cloud, no paid API, no external LLM. Talks to
 * http://127.0.0.1:11434 only.
 *
 * Guards (research G1/G2):
 *  - One active inference request at a time (promise mutex). On a 4-8 GB
 *    machine a second concurrent request can OOM the box.
 *  - Fixed context window (default 4096), fixed timeout, temperature 0
 *    for deterministic structured output.
 *  - Structured JSON output requested via format:"json" and validated
 *    by the caller with Zod (see model/validator.ts).
 */
import { config } from "../config";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  numPredict?: number;
}

export class OllamaUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OllamaUnavailableError";
  }
}

/** Simple promise-chain mutex: at most one inference at a time. */
class Mutex {
  private tail: Promise<unknown> = Promise.resolve();

  run<T>(fn: () => Promise<T>): Promise<T> {
    const result = this.tail.then(fn, fn);
    // Keep the chain alive even if this call fails.
    this.tail = result.catch(() => undefined);
    return result;
  }
}

const inferenceMutex = new Mutex();

async function postJson(
  url: string,
  body: Record<string, unknown>,
  timeoutMs: number,
): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new OllamaUnavailableError(
        `Ollama HTTP ${res.status}: ${await res.text().catch(() => "")}`,
      );
    }
    const data: unknown = await res.json();
    if (typeof data !== "object" || data === null) {
      throw new OllamaUnavailableError("Ollama returned a non-object response.");
    }
    return data as Record<string, unknown>;
  } catch (err) {
    if (err instanceof OllamaUnavailableError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new OllamaUnavailableError(
        `Ollama request timed out after ${timeoutMs} ms.`,
      );
    }
    throw new OllamaUnavailableError(
      `Cannot reach Ollama at ${config.ollamaBaseUrl}. Is Ollama running? ` +
        `(${err instanceof Error ? err.message : String(err)})`,
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * One chat completion, JSON mode. Returns the raw text of the assistant
 * message — the caller must validate it (model/validator.ts).
 */
export async function chatJson(
  messages: ChatMessage[],
  options: ChatOptions = {},
): Promise<{ text: string; model: string; evalCount?: number; evalDurationNs?: number }> {
  return inferenceMutex.run(async () => {
    const data = await postJson(
      `${config.ollamaBaseUrl}/api/chat`,
      {
        model: config.ollamaModel,
        messages,
        stream: false,
        think: false,
        format: "json",
        options: {
          num_ctx: config.ollamaNumCtx,
          num_predict: options.numPredict ?? 1024,
          temperature: options.temperature ?? 0,
        },
      },
      config.ollamaTimeoutMs,
    );
    const message = data["message"] as { content?: unknown } | undefined;
    const text = typeof message?.content === "string" ? message.content : "";
    if (!text) {
      throw new OllamaUnavailableError("Ollama returned an empty message.");
    }
    return {
      text,
      model: typeof data["model"] === "string" ? data["model"] : config.ollamaModel,
      evalCount: typeof data["eval_count"] === "number" ? data["eval_count"] : undefined,
      evalDurationNs:
        typeof data["eval_duration"] === "number" ? data["eval_duration"] : undefined,
    };
  });
}

/** Health check: is Ollama up, and is the configured model loaded? */
export async function ollamaHealth(): Promise<{
  up: boolean;
  model: string;
  loadedModels: string[];
  error?: string;
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5_000);
    try {
      const res = await fetch(`${config.ollamaBaseUrl}/api/ps`, {
        signal: controller.signal,
      });
      if (!res.ok) return { up: false, model: config.ollamaModel, loadedModels: [], error: `HTTP ${res.status}` };
      const data = (await res.json()) as { models?: { name?: string }[] };
      const loaded = (data.models ?? []).map((m) => m.name ?? "").filter(Boolean);
      return { up: true, model: config.ollamaModel, loadedModels: loaded };
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    return {
      up: false,
      model: config.ollamaModel,
      loadedModels: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/** Tokens/sec from Ollama eval metrics (eval_count x 1e9 / eval_duration). */
export function tokensPerSecond(evalCount?: number, evalDurationNs?: number): number | null {
  if (!evalCount || !evalDurationNs || evalDurationNs <= 0) return null;
  return (evalCount * 1e9) / evalDurationNs;
}
