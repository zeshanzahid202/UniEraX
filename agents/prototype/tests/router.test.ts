/** Router tests — deterministic routing, no guessing. Runs without any services. */
import test from "node:test";
import assert from "node:assert/strict";
import { routeTask, classifyText, ROUTING_TABLE } from "../src/orchestrator/router";
import { PILOT_RESEARCH_ID, PILOT_SALES_ID } from "../src/agents/registry";

test("routing table maps research to AIX-RND-S01", () => {
  assert.equal(ROUTING_TABLE["research"], PILOT_RESEARCH_ID);
});

test("routing table maps lead_finder to AIX-SAL-S01", () => {
  assert.equal(ROUTING_TABLE["lead_finder"], PILOT_SALES_ID);
});

test("routeTask accepts research", () => {
  const d = routeTask("research");
  assert.equal(d.ok, true);
  if (d.ok) assert.equal(d.agentId, PILOT_RESEARCH_ID);
});

test("routeTask rejects unknown types with clarification", () => {
  const d = routeTask("write_a_novel");
  assert.equal(d.ok, false);
  if (!d.ok) {
    assert.equal(d.needsClarification, true);
    assert.match(d.reason, /Valid types/);
  }
});

test("classifyText routes clear research text", () => {
  const d = classifyText("Summarize these research papers and cite evidence");
  assert.equal(d.ok, true);
  if (d.ok) assert.equal(d.taskType, "research");
});

test("classifyText routes clear lead text", () => {
  const d = classifyText("Find new client leads from these companies");
  assert.equal(d.ok, true);
  if (d.ok) assert.equal(d.taskType, "lead_finder");
});

test("classifyText asks for clarification on ambiguous text", () => {
  const d = classifyText("do something useful");
  assert.equal(d.ok, false);
  if (!d.ok) assert.equal(d.needsClarification, true);
});

test("classifyText asks for clarification when both signals appear", () => {
  const d = classifyText("research companies and find leads from papers");
  assert.equal(d.ok, false);
});
