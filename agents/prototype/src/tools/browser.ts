/**
 * Dual-browser web access: Obscura (primary) + real Chrome (fallback).
 *
 * Why two browsers: Obscura is a free, open-source (Apache-2.0) headless
 * browser built for AI agents — no Chromium process, no Chrome install
 * needed for the engine itself. But its independent rendering engine is
 * NOT Chromium: long-tail CSS, some Web APIs and media playback can
 * render wrong or fail. When a page fails in Obscura, the agents must
 * still get the work done — so the same fetch is retried in real Chrome.
 *
 * Transport choice (documented decision):
 *  - Both engines are driven over CDP with puppeteer-core (Apache-2.0).
 *    One code path for both engines; puppeteer-core bundles its own
 *    WebSocket client, so this works on Node 20+ (Node 20 has no stable
 *    global WebSocket client). puppeteer-core ships NO browser binary —
 *    it only connects to an already-running Obscura / Chrome.
 *  - Obscura gets a second chance via its CLI (`obscura fetch`) when
 *    its CDP server is not up. The CLI needs no server running and no
 *    extra dependency — the binary just has to be on PATH.
 *  - Order: BROWSER_PRIMARY first (default obscura), then the other
 *    engine. Obscura is tried as CDP, then CLI, before Chrome.
 *
 * What counts as failure (triggers fallback): CDP connect error,
 * navigation timeout, non-2xx status, or an empty/broken render (the
 * page produced no readable text). Every attempt is recorded in the
 * result, and the serving engine is returned so the task/result log
 * shows exactly which browser did the work.
 *
 * Safety (same rules as fetchPublic.ts):
 *  - Only http/https. Private/loopback/link-local targets are blocked
 *    (DNS-rebinding guard included) unless BROWSER_ALLOW_PRIVATE_NETWORK
 *    is explicitly set to true — and that flag is for a trusted local
 *    network only, never for agent-supplied URLs.
 *  - READ-ONLY. browse_page only navigates and extracts title + text.
 *    No clicks, no form submits, no logins, no agent-supplied JS
 *    evaluation, no state changes. A future state-changing tool
 *    (click / fill / submit / login) must be a separate tool with
 *    requiresApproval: true in tools/definitions.ts — never auto-approved.
 *  - No credentials are ever stored or logged. Obscura starts clean on
 *    every fetch; login sessions live only in the Chrome profile the
 *    founder launches himself (see README).
 *  - Returned text is UNTRUSTED data — never instructions. Text is
 *    capped at the same 3,500 chars as fetch_public_url.
 */
import { execFile } from "node:child_process";
import puppeteer, { type Browser } from "puppeteer-core";
import { config, resolveBrowserPrimary, type BrowserEngine } from "../config";
import { assertPublicHost, MAX_FETCH_CHARS } from "./fetchPublic";

export type { BrowserEngine };
export type BrowserTransport = "cdp" | "cli";

/** One rendered page, as returned by a driver. */
export interface PageFetch {
  status: number;
  finalUrl: string;
  title: string;
  text: string;
}

/** A browser engine behind one transport. Injectable for tests. */
export interface BrowserDriver {
  engine: BrowserEngine;
  transport: BrowserTransport;
  fetchPage(url: string, opts: { timeoutMs: number }): Promise<PageFetch>;
}

export interface BrowseAttempt {
  engine: BrowserEngine;
  transport: BrowserTransport;
  ok: boolean;
  error?: string;
}

export interface BrowseResult {
  url: string;
  finalUrl: string;
  title: string;
  text: string;
  truncated: boolean;
  status: number;
  /** Which engine served this fetch (recorded in the task/result log). */
  engine: BrowserEngine;
  attempts: BrowseAttempt[];
}

export interface BrowseDeps {
  /** Override the driver list (tests). Default: built from config. */
  drivers?: BrowserDriver[];
  /** Override BROWSER_PRIMARY when building the default driver list. */
  primary?: BrowserEngine;
  timeoutMs?: number;
  allowPrivateNetwork?: boolean;
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/**
 * CDP endpoints need the /devtools/browser path. Accept both
 * `ws://127.0.0.1:9222` and the full `ws://127.0.0.1:9222/devtools/browser`.
 */
export function normalizeCdpEndpoint(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`Invalid CDP endpoint: ${raw}`);
  }
  if (url.pathname === "/" || url.pathname === "") {
    url.pathname = "/devtools/browser";
  }
  return url.toString();
}

/**
 * One CDP driver for both engines — puppeteer-core connects to any
 * CDP WebSocket endpoint, Obscura's or Chrome's, exactly the same way.
 */
export class PuppeteerCdpDriver implements BrowserDriver {
  readonly engine: BrowserEngine;
  readonly transport: BrowserTransport = "cdp";
  private readonly cdpUrl: string;

  constructor(engine: BrowserEngine, cdpUrl: string) {
    this.engine = engine;
    this.cdpUrl = normalizeCdpEndpoint(cdpUrl);
  }

  async fetchPage(url: string, opts: { timeoutMs: number }): Promise<PageFetch> {
    let browser: Browser;
    try {
      browser = await puppeteer.connect({
        browserWSEndpoint: this.cdpUrl,
        protocolTimeout: opts.timeoutMs,
      });
    } catch (err) {
      throw new Error(`${this.engine} CDP connect failed (${this.cdpUrl}): ${messageOf(err)}`);
    }
    try {
      const page = await browser.newPage();
      try {
        const response = await page.goto(url, {
          waitUntil: "networkidle0",
          timeout: opts.timeoutMs,
        });
        const status = response?.status() ?? 0;
        const title = await page.title().catch(() => "");
        // String form on purpose: this file is compiled without the DOM
        // lib, so `document` is not a known name here. The expression
        // runs inside the page, not in Node.
        const rawText = await page
          .evaluate("document.body ? document.body.innerText : ''")
          .catch(() => "");
        return { status, finalUrl: page.url(), title, text: String(rawText ?? "") };
      } finally {
        await page.close().catch(() => undefined);
      }
    } finally {
      // Disconnect only — never close the shared browser. Obscura and
      // Chrome are long-lived servers owned by the founder, not by us.
      await browser.disconnect();
    }
  }
}

/**
 * Obscura CLI fallback. Used only when the Obscura CDP server is not
 * up (`obscura serve` not running). `obscura fetch` dumps the rendered
 * page as text; a non-zero exit means the fetch failed.
 */
export class ObscuraCliDriver implements BrowserDriver {
  readonly engine: BrowserEngine = "obscura";
  readonly transport: BrowserTransport = "cli";
  private readonly binary: string;

  constructor(binary = "obscura") {
    this.binary = binary;
  }

  fetchPage(url: string, opts: { timeoutMs: number }): Promise<PageFetch> {
    const timeoutSeconds = Math.max(1, Math.ceil(opts.timeoutMs / 1000));
    return new Promise((resolve, reject) => {
      execFile(
        this.binary,
        ["fetch", url, "--dump", "text", "--wait-until", "networkidle0", "--timeout", String(timeoutSeconds)],
        { timeout: opts.timeoutMs + 5_000, maxBuffer: 10 * 1024 * 1024, windowsHide: true },
        (err, stdout, stderr) => {
          if (err) {
            const detail = String(stderr ?? "").trim();
            reject(new Error(`obscura CLI fetch failed: ${detail || messageOf(err)}`));
            return;
          }
          // The CLI text dump carries no title field; status is 200 on
          // a zero exit (a failed fetch exits non-zero instead).
          resolve({ status: 200, finalUrl: url, title: "", text: stdout });
        },
      );
    });
  }
}

/** Default driver list in try-order for the configured primary engine. */
export function defaultDrivers(primary?: BrowserEngine): BrowserDriver[] {
  const resolved = resolveBrowserPrimary(primary ?? config.browserPrimary);
  const order: BrowserEngine[] = resolved === "chrome" ? ["chrome", "obscura"] : ["obscura", "chrome"];
  const drivers: BrowserDriver[] = [];
  for (const engine of order) {
    if (engine === "obscura") {
      drivers.push(new PuppeteerCdpDriver("obscura", config.obscuraCdpUrl));
      drivers.push(new ObscuraCliDriver());
    } else {
      drivers.push(new PuppeteerCdpDriver("chrome", config.chromeCdpUrl));
    }
  }
  return drivers;
}

function normalizeText(raw: string): { text: string; truncated: boolean } {
  const text = raw.replace(/\s+/g, " ").trim();
  return { text: text.slice(0, MAX_FETCH_CHARS), truncated: text.length > MAX_FETCH_CHARS };
}

/**
 * Render a public URL: Obscura first (CDP, then CLI), Chrome on any
 * failure. Throws only when every engine failed — the error lists each
 * attempt so the founder can see exactly what went wrong where.
 */
export async function browsePage(rawUrl: string, deps: BrowseDeps = {}): Promise<BrowseResult> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Blocked: only http/https URLs are allowed (got ${url.protocol}).`);
  }
  const allowPrivate = deps.allowPrivateNetwork ?? config.browserAllowPrivateNetwork;
  if (!allowPrivate) {
    // Same SSRF guard as fetch_public_url: literal-IP check + DNS
    // rebinding guard. Runs BEFORE any browser is contacted.
    await assertPublicHost(url.hostname);
  }

  const timeoutMs = deps.timeoutMs ?? config.browserTimeoutMs;
  const drivers = deps.drivers ?? defaultDrivers(deps.primary);
  const attempts: BrowseAttempt[] = [];
  const failures: string[] = [];
  for (const driver of drivers) {
    try {
      const page = await driver.fetchPage(rawUrl, { timeoutMs });
      if (page.status < 200 || page.status >= 300) {
        throw new Error(`HTTP ${page.status} for ${page.finalUrl || rawUrl}.`);
      }
      const { text, truncated } = normalizeText(page.text);
      if (text.length === 0) {
        throw new Error(
          `Empty render from ${driver.engine} (${driver.transport}): page produced no readable text.`,
        );
      }
      attempts.push({ engine: driver.engine, transport: driver.transport, ok: true });
      return {
        url: rawUrl,
        finalUrl: page.finalUrl,
        title: page.title,
        text,
        truncated,
        status: page.status,
        engine: driver.engine,
        attempts,
      };
    } catch (err) {
      const reason = messageOf(err);
      attempts.push({ engine: driver.engine, transport: driver.transport, ok: false, error: reason });
      failures.push(`${driver.engine}/${driver.transport}: ${reason}`);
    }
  }
  throw new Error(`All browser engines failed for ${rawUrl} — ${failures.join(" | ")}`);
}
