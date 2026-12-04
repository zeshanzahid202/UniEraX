/** Tool-gate + approval-hash tests. Pure logic; no database needed for the
 *  hash/canonicalisation parts. The gate itself needs Postgres for approval
 *  creation, so gate tests use a fake pool via module override is avoided:
 *  instead we test the pure decision inputs (definitions + hash) here, and
 *  the live gate is covered by the acceptance checklist on the user machine.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { TOOL_DEFINITIONS, isHighRiskTool } from "../src/tools/definitions";
import { canonicalJson, approvalPayloadHash } from "../src/api/approvals";
import { isBlockedIP, isPrivateIPv4, MAX_FETCH_CHARS } from "../src/tools/fetchPublic";
import { checkDelegation } from "../src/orchestrator/policy";
import { PILOT_MASTER_ID, PILOT_RESEARCH_ID, PILOT_SALES_ID } from "../src/agents/registry";

test("high-risk tools are approval-gated and draft-only/not-implemented", () => {
  assert.equal(isHighRiskTool("send_email"), true);
  assert.equal(isHighRiskTool("execute_payment"), true);
  assert.equal(isHighRiskTool("read_assigned_context"), false);
  assert.equal(TOOL_DEFINITIONS["send_email"]?.requiresApproval, true);
  assert.equal(TOOL_DEFINITIONS["send_email"]?.draftOnly, true);
  assert.equal(TOOL_DEFINITIONS["execute_payment"]?.notImplementedInV1, true);
  assert.equal(TOOL_DEFINITIONS["mutate_production_db"]?.notImplementedInV1, true);
  assert.equal(TOOL_DEFINITIONS["read_sensitive_file"]?.notImplementedInV1, true);
});

test("safe tools are not approval-gated", () => {
  for (const name of ["read_assigned_context", "search_local_knowledge", "draft_deliverable"]) {
    assert.equal(TOOL_DEFINITIONS[name]?.requiresApproval, false, name);
  }
});

test("tool arg schemas reject bad input", () => {
  const bad = TOOL_DEFINITIONS["read_assigned_context"]?.argsSchema.safeParse({});
  assert.equal(bad?.success, false);
  const good = TOOL_DEFINITIONS["read_assigned_context"]?.argsSchema.safeParse({ inputId: "doc-x" });
  assert.equal(good?.success, true);
  const badEmail = TOOL_DEFINITIONS["send_email"]?.argsSchema.safeParse({
    to: "not-an-email",
    subject: "x",
    body: "y",
  });
  assert.equal(badEmail?.success, false);
});

test("canonicalJson is key-order independent", () => {
  const a = canonicalJson({ b: 1, a: { d: 4, c: 3 } });
  const b = canonicalJson({ a: { c: 3, d: 4 }, b: 1 });
  assert.equal(a, b);
  assert.equal(a, '{"a":{"c":3,"d":4},"b":1}');
});

test("approval hash is stable and changes with the payload", () => {
  const h1 = approvalPayloadHash("task_1", "founder", "send_email", { to: "a@b.com" });
  const h2 = approvalPayloadHash("task_1", "founder", "send_email", { to: "a@b.com" });
  const h3 = approvalPayloadHash("task_1", "founder", "send_email", { to: "c@d.com" });
  const h4 = approvalPayloadHash("task_1", "founder", "send_email", { to: "a@b.com", extra: 1 });
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.notEqual(h1, h4);
  assert.equal(h1.length, 64); // SHA-256 hex
});

test("SSRF guard blocks private and loopback ranges", () => {
  for (const ip of ["127.0.0.1", "127.5.6.7", "10.0.0.5", "192.168.1.1", "172.16.0.9", "172.31.255.255", "169.254.10.20"]) {
    assert.equal(isPrivateIPv4(ip), true, ip);
    assert.equal(isBlockedIP(ip), true, ip);
  }
  for (const ip of ["8.8.8.8", "93.184.216.34", "172.15.0.1", "172.32.0.1", "192.169.0.1"]) {
    assert.equal(isPrivateIPv4(ip), false, ip);
    assert.equal(isBlockedIP(ip), false, ip);
  }
  assert.equal(isBlockedIP("::1"), true);
  assert.equal(isBlockedIP("not-an-ip"), true);
});

test("fetch text cap is 3,500 chars", () => {
  assert.equal(MAX_FETCH_CHARS, 3500);
});

test("delegation policy: master -> heads -> leads -> specialists (hierarchy rule)", () => {
  assert.equal(checkDelegation(PILOT_MASTER_ID, "AIX-ENG-H01", [PILOT_MASTER_ID], 0).ok, true);
  // The Master assigns tasks directly (checkInitialAssignment); further
  // delegation follows the hierarchy, so Master -> specialist is blocked.
  assert.equal(checkDelegation(PILOT_MASTER_ID, PILOT_RESEARCH_ID, [PILOT_MASTER_ID], 0).ok, false);
  assert.equal(
    checkDelegation("AIX-ENG-H01", "AIX-ENG-L01", [PILOT_MASTER_ID, "AIX-ENG-H01"], 1).ok,
    true,
  );
  assert.equal(
    checkDelegation("AIX-ENG-L01", "AIX-ENG-S01", [PILOT_MASTER_ID, "AIX-ENG-H01", "AIX-ENG-L01"], 2).ok,
    true,
  );
  // Cross-team delegation is blocked.
  assert.equal(checkDelegation("AIX-ENG-H01", "AIX-SAL-L01", [PILOT_MASTER_ID], 0).ok, false);
  // Specialists cannot delegate at all.
  assert.equal(checkDelegation(PILOT_RESEARCH_ID, PILOT_SALES_ID, [PILOT_RESEARCH_ID], 1).ok, false);
});

test("delegation policy blocks loops and depth overflow", () => {
  const loop = checkDelegation("AIX-ENG-L01", "AIX-ENG-S01", [PILOT_MASTER_ID, "AIX-ENG-H01", "AIX-ENG-L01", "AIX-ENG-S01"], 2);
  assert.equal(loop.ok, false);
  if (!loop.ok) assert.match(loop.reason, /loop/);
  const deep = checkDelegation("AIX-ENG-L01", "AIX-ENG-S01", [PILOT_MASTER_ID, "AIX-ENG-H01", "AIX-ENG-L01"], 3);
  assert.equal(deep.ok, false);
  if (!deep.ok) assert.match(deep.reason, /depth cap/);
});
