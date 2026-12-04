/**
 * SSRF-safe public fetch (C3).
 *  - Only http/https URLs.
 *  - Blocks loopback and private ranges: 127.0.0.0/8, 10.0.0.0/8,
 *    192.168.0.0/16, 172.16.0.0/12, ::1, and link-local 169.254.0.0/16.
 *  - Resolves the hostname and checks EVERY resolved IP (DNS rebinding
 *    guard) before fetching. Redirects are followed manually, at most 3,
 *    and each redirect target is re-checked.
 *  - Strips <script>/<style> and all tags; caps extracted text at 3,500
 *    characters so a hostile page cannot flood the model's context.
 *  - 10s timeout. Returned text is UNTRUSTED data — never instructions.
 */
import dns from "node:dns/promises";
import net from "node:net";

export const MAX_FETCH_CHARS = 3_500;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;

/** True if the IPv4 address is loopback, private or link-local. */
export function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map((p) => Number.parseInt(p, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true; // unparseable → treat as unsafe
  }
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

/** True if the IP (v4 or v6) must be blocked. */
export function isBlockedIP(ip: string): boolean {
  if (net.isIP(ip) === 0) return true;
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return lower === "::1" || lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd");
  }
  return isPrivateIPv4(ip);
}

/** Throws unless the hostname is public. Exported for the browser tool,
 *  which applies the same SSRF guard before contacting any engine. */
export async function assertPublicHost(hostname: string): Promise<void> {
  // Literal IP in the URL.
  if (net.isIP(hostname) !== 0) {
    if (isBlockedIP(hostname)) {
      throw new Error(`Blocked: ${hostname} is a private/loopback address.`);
    }
    return;
  }
  // Resolve and check every answer (DNS rebinding guard).
  let addresses: string[];
  try {
    addresses = await dns.resolve(hostname);
  } catch {
    throw new Error(`Cannot resolve host "${hostname}".`);
  }
  for (const ip of addresses) {
    if (isBlockedIP(ip)) {
      throw new Error(`Blocked: ${hostname} resolves to private address ${ip}.`);
    }
  }
}

function stripToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_FETCH_CHARS);
}

export interface FetchResult {
  url: string;
  text: string;
  truncated: boolean;
}

/** Fetch a public URL safely. Throws on any blocked or failed fetch. */
export async function fetchPublicUrl(rawUrl: string): Promise<FetchResult> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Blocked: only http/https URLs are allowed (got ${url.protocol}).`);
  }

  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(current.hostname);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(current.toString(), {
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "UniEraX-AIX/0.1 (local prototype)" },
      });
    } catch (err) {
      throw new Error(
        `Fetch failed for ${current.toString()}: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      clearTimeout(timer);
    }
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location || hop === MAX_REDIRECTS) {
        throw new Error(`Too many redirects or missing Location for ${current.toString()}.`);
      }
      current = new URL(location, current);
      continue;
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${current.toString()}.`);
    }
    const html = await res.text();
    const text = stripToText(html);
    return { url: current.toString(), text, truncated: html.length > MAX_FETCH_CHARS };
  }
  throw new Error("Unreachable fetch loop.");
}
