/** Dual-browser (Obscura + Chrome) tests. All transports are mocked —
 *  no Obscura, no Chrome, no network needed. Literal public IPs are
 *  used for URLs so the SSRF guard needs no DNS resolution.
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  browsePage,
  defaultDrivers,
  normalizeCdpEndpoint,
  type BrowserDriver,
  type BrowserEngine,
  type BrowserTransport,
  type PageFetch,
} from "../src/tools/browser";
import { TOOL_DEFINITIONS } from "../src/tools/definitions";
import { resolveBrowserPrimary } from "../src/config";

/** Public literal IP (example.com) — passes the SSRF guard with no DNS. */
const PUBLIC_URL = "http://93.184.216.34/";

interface MockDriver extends BrowserDriver {
  calls: number;
}

function mockDriver(
  engine: BrowserEngine,
  transport: BrowserTransport,
  behaviour: { fail?: string; page?: PageFetch },
): MockDriver {
  const d: MockDriver = {
    engine,
    transport,
    calls: 0,
    async fetchPage(url: string): Promise<PageFetch> {
      d.calls += 1;
      if (behaviour.fail) throw new Error(behaviour.fail);
      return behaviour.page ?? { status: 200, finalUrl: url, title: "Example", text: "hello world from the page" };
    },
  };
  return d;
}

test("obscura CDP success records engine obscura and the attempt", async () => {
  const res = await browsePage(PUBLIC_URL, {
    drivers: [mockDriver("obscura", "cdp", {})],
  });
  assert.equal(res.engine, "obscura");
  assert.equal(res.status, 200);
  assert.equal(res.text, "hello world from the page");
  assert.equal(res.truncated, false);
  assert.deepEqual(res.attempts, [{ engine: "obscura", transport: "cdp", ok: true }]);
});

test("obscura CDP + CLI failures fall back to chrome", async () => {
  const res = await browsePage(PUBLIC_URL, {
    drivers: [
      mockDriver("obscura", "cdp", { fail: "connect ECONNREFUSED 127.0.0.1:9222" }),
      mockDriver("obscura", "cli", { fail: "spawn obscura ENOENT" }),
      mockDriver("chrome", "cdp", {}),
    ],
  });
  assert.equal(res.engine, "chrome");
  assert.equal(res.attempts.length, 3);
  assert.equal(res.attempts[0]?.ok, false);
  assert.equal(res.attempts[0]?.engine, "obscura");
  assert.equal(res.attempts[0]?.transport, "cdp");
  assert.equal(res.attempts[1]?.transport, "cli");
  assert.equal(res.attempts[2]?.ok, true);
  assert.equal(res.attempts[2]?.engine, "chrome");
});

test("all engines failing throws listing every attempt", async () => {
  await assert.rejects(
    () =>
      browsePage(PUBLIC_URL, {
        drivers: [
          mockDriver("obscura", "cdp", { fail: "CDP down" }),
          mockDriver("obscura", "cli", { fail: "CLI missing" }),
          mockDriver("chrome", "cdp", { fail: "Chrome down" }),
        ],
      }),
    (err: Error) => {
      assert.match(err.message, /All browser engines failed/);
      assert.match(err.message, /obscura\/cdp: CDP down/);
      assert.match(err.message, /obscura\/cli: CLI missing/);
      assert.match(err.message, /chrome\/cdp: Chrome down/);
      return true;
    },
  );
});

test("empty render from obscura falls back to chrome", async () => {
  const res = await browsePage(PUBLIC_URL, {
    drivers: [
      mockDriver("obscura", "cdp", {
        page: { status: 200, finalUrl: PUBLIC_URL, title: "", text: "   \n  " },
      }),
      mockDriver("chrome", "cdp", {}),
    ],
  });
  assert.equal(res.engine, "chrome");
  assert.match(res.attempts[0]?.error ?? "", /Empty render/);
});

test("non-2xx from obscura falls back to chrome", async () => {
  const res = await browsePage(PUBLIC_URL, {
    drivers: [
      mockDriver("obscura", "cdp", {
        page: { status: 404, finalUrl: PUBLIC_URL, title: "", text: "not found" },
      }),
      mockDriver("chrome", "cdp", {}),
    ],
  });
  assert.equal(res.engine, "chrome");
  assert.match(res.attempts[0]?.error ?? "", /HTTP 404/);
});

test("default driver order follows the primary engine", () => {
  const obscuraFirst = defaultDrivers("obscura");
  assert.deepEqual(
    obscuraFirst.map((d) => `${d.engine}/${d.transport}`),
    ["obscura/cdp", "obscura/cli", "chrome/cdp"],
  );
  const chromeFirst = defaultDrivers("chrome");
  assert.deepEqual(
    chromeFirst.map((d) => `${d.engine}/${d.transport}`),
    ["chrome/cdp", "obscura/cdp", "obscura/cli"],
  );
});

test("SSRF guard blocks private URLs before any driver runs", async () => {
  for (const bad of ["http://127.0.0.1:9222/", "http://10.0.0.5/", "http://192.168.1.1/x"]) {
    const driver = mockDriver("obscura", "cdp", {});
    await assert.rejects(() => browsePage(bad, { drivers: [driver] }), /Blocked/);
    assert.equal(driver.calls, 0, bad);
  }
});

test("non-http protocols are rejected before any driver runs", async () => {
  const driver = mockDriver("obscura", "cdp", {});
  await assert.rejects(() => browsePage("ftp://93.184.216.34/file", { drivers: [driver] }), /only http\/https/);
  assert.equal(driver.calls, 0);
});

test("long pages are capped at 3,500 chars", async () => {
  const res = await browsePage(PUBLIC_URL, {
    drivers: [
      mockDriver("obscura", "cdp", {
        page: { status: 200, finalUrl: PUBLIC_URL, title: "Long", text: "x".repeat(5000) },
      }),
    ],
  });
  assert.equal(res.text.length, 3500);
  assert.equal(res.truncated, true);
});

test("browse_page tool is defined, read-only and not approval-gated", () => {
  const def = TOOL_DEFINITIONS["browse_page"];
  assert.ok(def, "browse_page must be registered");
  assert.equal(def?.requiresApproval, false);
  assert.equal(def?.draftOnly, false);
  assert.equal(def?.notImplementedInV1, false);
  assert.equal(def?.argsSchema.safeParse({ url: "https://example.com" }).success, true);
  assert.equal(def?.argsSchema.safeParse({}).success, false);
  assert.equal(def?.argsSchema.safeParse({ url: "not-a-url" }).success, false);
});

test("resolveBrowserPrimary: chrome wins, anything else is obscura", () => {
  assert.equal(resolveBrowserPrimary("chrome"), "chrome");
  assert.equal(resolveBrowserPrimary("CHROME"), "chrome");
  assert.equal(resolveBrowserPrimary("obscura"), "obscura");
  assert.equal(resolveBrowserPrimary("bogus"), "obscura");
  assert.equal(resolveBrowserPrimary(""), "obscura");
  assert.equal(resolveBrowserPrimary(undefined), "obscura");
});

test("normalizeCdpEndpoint adds /devtools/browser when missing", () => {
  assert.equal(normalizeCdpEndpoint("ws://127.0.0.1:9222"), "ws://127.0.0.1:9222/devtools/browser");
  assert.equal(
    normalizeCdpEndpoint("ws://127.0.0.1:9222/devtools/browser"),
    "ws://127.0.0.1:9222/devtools/browser",
  );
  assert.throws(() => normalizeCdpEndpoint("not a url"), /Invalid CDP endpoint/);
});
