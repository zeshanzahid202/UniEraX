/**
 * Generated-layer tests — the full 650-agent expansion.
 * Runs without Ollama or Postgres: everything here is pure data + pure
 * functions. Covers the generator output, routing, hierarchy policy and
 * generic evaluation.
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  GENERATED_AGENTS,
  GENERATED_AGENT_COUNT,
  TASK_TYPE_ROUTES,
  TASK_TYPES,
  DELEGATION_ALLOWLIST,
} from "../src/agents/generated";
import { PILOT_IDS, PILOT_RESEARCH_ID, PILOT_SALES_ID } from "../src/agents/registry";
import { TOOL_DEFINITIONS } from "../src/tools/definitions";
import { routeTask, classifyText } from "../src/orchestrator/router";
import { checkDelegation, checkInitialAssignment } from "../src/orchestrator/policy";
import { evaluateGeneric } from "../src/evaluation/generic";
import { GenericDeliverableSchema } from "../src/model/validator";

const FORBIDDEN = ["send_email", "execute_payment", "mutate_production_db", "read_sensitive_file"];

test("generated layer covers 648 agents (650 total with the 2 hand-written pilot specialists)", () => {
  assert.equal(GENERATED_AGENT_COUNT, 648);
  assert.equal(Object.keys(GENERATED_AGENTS).length, 648);
  // No overlap with the hand-written pilots.
  assert.equal(GENERATED_AGENTS[PILOT_RESEARCH_ID], undefined);
  assert.equal(GENERATED_AGENTS[PILOT_SALES_ID], undefined);
  // Every key matches its spec id.
  for (const [id, spec] of Object.entries(GENERATED_AGENTS)) {
    assert.equal(spec.id, id);
  }
});

test("level counts: 26 heads, 104 leads, 520 specialists across generated + pilots", () => {
  const levels = { head: 0, lead: 0, specialist: 0 };
  for (const spec of Object.values(GENERATED_AGENTS)) levels[spec.level] += 1;
  // The 2 hand-written pilots are specialists.
  levels.specialist += 2;
  assert.deepEqual(levels, { head: 26, lead: 104, specialist: 520 });
});

test("every generated agent has a complete prompt, grant, schema and criteria", () => {
  for (const spec of Object.values(GENERATED_AGENTS)) {
    for (const section of ["INPUT:", "DELIVERABLE:", "STOP CONDITIONS:", "HARD RULES:", "REGISTRY ROLE NOTE:"]) {
      assert.ok(spec.prompt.includes(section), `${spec.id} prompt is missing ${section}`);
    }
    assert.ok(spec.tools.length > 0, `${spec.id} has an empty tool grant`);
    for (const tool of spec.tools) {
      assert.ok(TOOL_DEFINITIONS[tool] !== undefined, `${spec.id} grants unknown tool ${tool}`);
      assert.ok(!FORBIDDEN.includes(tool), `${spec.id} grants forbidden tool ${tool}`);
    }
    assert.ok(spec.outputFields.length >= 3, `${spec.id} has too few output fields`);
    assert.ok(spec.evaluationCriteria.length >= 3, `${spec.id} has too few evaluation criteria`);
    assert.equal(typeof spec.evidenceRequired, "boolean");
  }
});

test("no generated agent has an empty grant or a disallowed tool", () => {
  for (const spec of Object.values(GENERATED_AGENTS)) {
    assert.ok(spec.tools.length >= 3, `${spec.id} grant is too small: ${spec.tools.join(",")}`);
    assert.ok(spec.tools.includes("read_assigned_context"), `${spec.id} cannot read its inputs`);
    assert.ok(spec.tools.includes("draft_deliverable"), `${spec.id} cannot draft a deliverable`);
    assert.ok(spec.tools.includes("request_review"), `${spec.id} cannot request review`);
  }
});

test("routing table covers 24 task types with valid agents", () => {
  assert.equal(TASK_TYPES.length, 24);
  assert.equal(Object.keys(TASK_TYPE_ROUTES).length, 24);
  for (const [type, agentId] of Object.entries(TASK_TYPE_ROUTES)) {
    const known =
      agentId === PILOT_RESEARCH_ID ||
      agentId === PILOT_SALES_ID ||
      GENERATED_AGENTS[agentId] !== undefined;
    assert.ok(known, `${type} routes to unknown agent ${agentId}`);
  }
  assert.equal(TASK_TYPE_ROUTES["research"], PILOT_RESEARCH_ID);
  assert.equal(TASK_TYPE_ROUTES["lead_finder"], PILOT_SALES_ID);
  assert.equal(TASK_TYPE_ROUTES["knowledge_organise"], "AIX-PPL-S16");
  assert.equal(TASK_TYPE_ROUTES["website_audit"], "AIX-ENG-S02");
});

test("routeTask accepts every task type and rejects unknown ones", () => {
  for (const type of TASK_TYPES) {
    const d = routeTask(type);
    assert.equal(d.ok, true, type);
    if (d.ok) assert.equal(d.agentId, TASK_TYPE_ROUTES[type]);
  }
  const bad = routeTask("write_a_novel");
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.equal(bad.needsClarification, true);
    assert.match(bad.reason, /Valid types/);
  }
});

test("classifyText routes clear cases and asks on ambiguous text", () => {
  const audit = classifyText("audit my website for speed and structure");
  assert.equal(audit.ok, true);
  if (audit.ok) assert.equal(audit.taskType, "website_audit");

  const code = classifyText("write React components for the homepage");
  assert.equal(code.ok, true);
  if (code.ok) assert.equal(code.taskType, "code_frontend");

  const vague = classifyText("do something useful");
  assert.equal(vague.ok, false);
  if (!vague.ok) assert.equal(vague.needsClarification, true);
});

test("hierarchy: every agent reaches the Master within 3 hops, no cycles", () => {
  const parent = new Map<string, string>();
  for (const spec of Object.values(GENERATED_AGENTS)) {
    parent.set(spec.id, spec.reportsTo === "AIX-MASTER" ? "AIX-MASTER-001" : (spec.reportsTo as string));
  }
  parent.set(PILOT_RESEARCH_ID, "AIX-RND-L01");
  parent.set(PILOT_SALES_ID, "AIX-SAL-L01");
  for (const [id] of parent) {
    let cur: string | undefined = id;
    let hops = 0;
    const seen = new Set<string>();
    while (cur !== "AIX-MASTER-001" && hops <= 5) {
      assert.ok(!seen.has(cur), `Cycle in hierarchy at ${cur}`);
      seen.add(cur);
      cur = parent.get(cur);
      hops += 1;
      assert.ok(cur !== undefined, `Broken chain at ${id}`);
    }
    assert.equal(cur, "AIX-MASTER-001", `${id} does not reach the Master`);
    assert.ok(hops <= 3, `${id} is ${hops} hops from the Master (max 3)`);
  }
});

test("delegation allowlist: Master -> 26 heads, heads -> 4 leads, leads -> 5 specialists", () => {
  assert.equal(DELEGATION_ALLOWLIST["AIX-MASTER-001"].length, 26);
  for (const spec of Object.values(GENERATED_AGENTS)) {
    const children = DELEGATION_ALLOWLIST[spec.id];
    if (spec.level === "head") assert.equal(children.length, 4, `${spec.id} should have 4 leads`);
    if (spec.level === "lead") assert.equal(children.length, 5, `${spec.id} should have 5 specialists`);
    if (spec.level === "specialist") assert.deepEqual(children, [], `${spec.id} must not delegate`);
  }
  // Pilots keep their hand-written delegation (Master -> the 2 pilot workers
  // is handled by checkInitialAssignment, not the hierarchy allowlist).
  assert.ok(PILOT_IDS.length === 3);
});

test("checkDelegation enforces the hierarchy, loops and depth cap", () => {
  assert.equal(checkDelegation("AIX-MASTER-001", "AIX-ENG-H01", ["AIX-MASTER-001"], 0).ok, true);
  assert.equal(checkDelegation("AIX-ENG-H01", "AIX-ENG-L01", ["AIX-MASTER-001", "AIX-ENG-H01"], 1).ok, true);
  assert.equal(checkDelegation("AIX-ENG-L01", "AIX-ENG-S01", ["AIX-MASTER-001", "AIX-ENG-H01", "AIX-ENG-L01"], 2).ok, true);
  // Cross-department delegation is blocked.
  assert.equal(checkDelegation("AIX-ENG-H01", "AIX-SAL-L01", ["AIX-MASTER-001"], 0).ok, false);
  // Specialists cannot delegate.
  assert.equal(checkDelegation("AIX-ENG-S01", "AIX-ENG-S02", ["AIX-MASTER-001"], 0).ok, false);
  // Loop blocked.
  assert.equal(
    checkDelegation("AIX-ENG-H01", "AIX-MASTER-001", ["AIX-MASTER-001", "AIX-ENG-H01"], 1).ok,
    false,
  );
  // Depth cap (3) blocked.
  assert.equal(
    checkDelegation("AIX-ENG-L01", "AIX-ENG-S01", ["AIX-MASTER-001", "AIX-ENG-H01", "AIX-ENG-L01"], 3).ok,
    false,
  );
});

test("checkInitialAssignment allows any active agent, rejects unknown ids", () => {
  assert.equal(checkInitialAssignment("AIX-QSF-S01").ok, true);
  assert.equal(checkInitialAssignment(PILOT_RESEARCH_ID).ok, true);
  assert.equal(checkInitialAssignment("AIX-UNKNOWN").ok, false);
});

test("generic evaluation: valid evidence-family output passes", () => {
  const spec = GENERATED_AGENTS["AIX-QSF-S01"];
  const output = {
    items: [
      {
        title: "ML-KEM claim",
        detail: "claims about ML-KEM with source doc-pqc and confidence high",
        evidence: "doc-pqc",
      },
    ],
    summary: "One claim, cited.",
  };
  const parsed = GenericDeliverableSchema.parse(output);
  const result = evaluateGeneric(parsed, spec, ["doc-pqc"]);
  assert.equal(result.passed, true, JSON.stringify(result.checks));
});

test("generic evaluation: missing evidence fails for evidence families", () => {
  const spec = GENERATED_AGENTS["AIX-QSF-S01"];
  const output = {
    items: [
      {
        title: "ML-KEM claim",
        detail: "claims about ML-KEM with source doc-pqc and confidence high",
      },
    ],
    summary: "One claim, uncited.",
  };
  const parsed = GenericDeliverableSchema.parse(output);
  const result = evaluateGeneric(parsed, spec, ["doc-pqc"]);
  assert.equal(result.passed, false);
  assert.ok(result.checks.some((c) => c.name === "evidence_present" && !c.passed));
});

test("generic evaluation: missing role output field fails", () => {
  const spec = GENERATED_AGENTS["AIX-SAL-S06"];
  const output = {
    items: [
      {
        title: "A lead",
        detail: "A company with no scoring information at all.",
        evidence: "co-acme",
      },
    ],
    summary: "One lead.",
  };
  const parsed = GenericDeliverableSchema.parse(output);
  const result = evaluateGeneric(parsed, spec, ["co-acme"]);
  assert.equal(result.passed, false);
  assert.ok(result.checks.some((c) => c.name === "role_output_fields_present" && !c.passed));
});

test("generic deliverable schema rejects empty items", () => {
  const res = GenericDeliverableSchema.safeParse({ items: [], summary: "x" });
  assert.equal(res.success, false);
});
