/**
 * Configuration. All values come from environment variables; there are no
 * secrets and no paid API keys anywhere in this prototype.
 */
import path from "node:path";

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

function envStr(name: string, fallback: string): string {
  const raw = process.env[name];
  return raw === undefined || raw === "" ? fallback : raw;
}

/** Browser engine names for the dual-browser tool (Obscura / Chrome). */
export type BrowserEngine = "obscura" | "chrome";

/** BROWSER_PRIMARY parsing: "chrome" wins, anything else is obscura. */
export function resolveBrowserPrimary(raw: string | undefined): BrowserEngine {
  return (raw ?? "").trim().toLowerCase() === "chrome" ? "chrome" : "obscura";
}

export const config = {
  databaseUrl: envStr(
    "DATABASE_URL",
    "postgres://unierax:unierax@localhost:5432/unierax_aix",
  ),
  ollamaBaseUrl: envStr("OLLAMA_BASE_URL", "http://127.0.0.1:11434"),
  ollamaModel: envStr("OLLAMA_MODEL", "qwen3.5:2b-q4_K_M"),
  ollamaMaxParallel: envInt("OLLAMA_MAX_PARALLEL", 1),
  ollamaNumCtx: envInt("OLLAMA_NUM_CTX", 4096),
  ollamaTimeoutMs: envInt("OLLAMA_TIMEOUT_MS", 120_000),
  ollamaNoCloud: envStr("OLLAMA_NO_CLOUD", "1"),
  port: envInt("PORT", 3001),
  host: envStr("HOST", "127.0.0.1"),
  founderActor: envStr("FOUNDER_ACTOR", "founder"),
  approvalExpiryMinutes: envInt("APPROVAL_EXPIRY_MINUTES", 60),
  /** Max delegation hops. Prevents infinite agent delegation loops. */
  maxDelegationDepth: 3,
  /** Max tool calls per task execution. */
  maxToolCallsPerTask: 12,
  /** Max model calls per task execution (RAM/CPU guard). */
  maxModelCallsPerTask: 6,
  registryPath: envStr(
    "REGISTRY_PATH",
    path.resolve(
      __dirname,
      "..",
      "..",
      "..",
      "user",
      "files",
      "UniEraX_AIX_650_Agent_Registry__1.json",
    ),
  ),
  cacheEnabled: envStr("CACHE_ENABLED", "false").toLowerCase() === "true",
  /** Dual-browser web access (Obscura primary, real Chrome fallback). */
  obscuraCdpUrl: envStr("OBSCURA_CDP_URL", "ws://127.0.0.1:9222"),
  chromeCdpUrl: envStr("CHROME_CDP_URL", "ws://127.0.0.1:9223"),
  browserPrimary: resolveBrowserPrimary(envStr("BROWSER_PRIMARY", "obscura")),
  browserTimeoutMs: envInt("BROWSER_TIMEOUT_MS", 30_000),
  /** Keep false: private/loopback targets stay SSRF-blocked. */
  browserAllowPrivateNetwork: envStr("BROWSER_ALLOW_PRIVATE_NETWORK", "false").toLowerCase() === "true",
} as const;

/** Warn at startup if local-only mode is not requested. */
export function checkLocalOnly(): string[] {
  const warnings: string[] = [];
  if (config.ollamaNoCloud !== "1") {
    warnings.push(
      "OLLAMA_NO_CLOUD is not 1. Set OLLAMA_NO_CLOUD=1 in the Ollama " +
        "service environment and restart Ollama so no cloud inference or " +
        "web-search features are used.",
    );
  }
  if (!config.ollamaBaseUrl.startsWith("http://127.0.0.1")) {
    warnings.push(
      "OLLAMA_BASE_URL is not localhost. The prototype must only talk to a " +
        "local Ollama instance.",
    );
  }
  if (config.cacheEnabled) {
    warnings.push(
      "CACHE_ENABLED is true, but no cache is implemented in v1. " +
        "The flag is ignored.",
    );
  }
  return warnings;
}
