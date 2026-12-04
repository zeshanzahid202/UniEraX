/**
 * Agent registry loader.
 * Loads the 650-agent registry JSON (UniEraX_AIX_650_Agent_Registry__1.json)
 * and imports ALL 650 agents as ACTIVE (founder decision, 1 Dec 2026:
 * total coverage, not the staged 3 → 10 → 500 rollout).
 *
 * Per-agent content comes from two sources:
 *  - Hand-written pilots (reference standard): AIX-MASTER-001, AIX-RND-S01,
 *    AIX-SAL-S01 — prompts from pilotPrompts.ts, grants from
 *    PILOT_TOOL_GRANTS below.
 *  - Generated agents (the other 648): concrete prompts, scoped tool
 *    grants, per-role output fields and specific evaluation criteria from
 *    src/agents/generated/ (scripts/generate-agents.ts, C1 fixes #3/#4/#7/#8/#13).
 *
 * Delegation (C1 fix #5): Master -> heads -> leads -> specialists, derived
 * from reports_to. Enforced in orchestrator/policy.ts. The Master's initial
 * task assignment may go to any active agent; further delegation follows
 * the hierarchy only.
 */
import fs from "node:fs";
import { z } from "zod";
import { config } from "../config";
import type { AgentDef } from "../types";
import { audit } from "../audit";
import { pool } from "../db/pool";
import { PILOT_PROMPTS } from "./pilotPrompts";
import { GENERATED_AGENTS } from "./generated";

export const PILOT_MASTER_ID = "AIX-MASTER-001";
export const PILOT_RESEARCH_ID = "AIX-RND-S01";
export const PILOT_SALES_ID = "AIX-SAL-S01";
export const PILOT_IDS = [PILOT_MASTER_ID, PILOT_RESEARCH_ID, PILOT_SALES_ID] as const;

/** All 650 registry agent IDs are active after import. */
export const ACTIVE_AGENT_COUNT = 650;

/**
 * Scoped tool grants for the hand-written pilots (C1 fix #3/#4). The
 * registry's granted_tools are EMPTY for every role; these grants (and
 * the generated grants for the other 648 agents) are the only tools an
 * agent may call. High-risk tools are NOT in any allowlist — they are
 * defined in tools/definitions.ts as approval-gated and draft-only.
 */
export const PILOT_TOOL_GRANTS: Record<string, string[]> = {
  [PILOT_MASTER_ID]: ["assign_task", "request_review", "read_assigned_context"],
  [PILOT_RESEARCH_ID]: [
    "read_assigned_context",
    "search_local_knowledge",
    "fetch_public_url",
    "draft_deliverable",
    "request_review",
  ],
  [PILOT_SALES_ID]: [
    "read_assigned_context",
    "read_company_record",
    "fetch_public_url",
    "draft_deliverable",
    "request_review",
  ],
};

const RegistryAgentSchema = z.object({
  id: z.string(),
  name: z.string(),
  department: z.string(),
  team: z.string(),
  level: z.enum(["head", "lead", "specialist"]),
  reports_to: z.string().nullable().optional(),
  system_prompt: z.string(),
  requested_tools: z.array(z.string()).default([]),
  granted_tools: z.array(z.string()).default([]),
  human_approval_required_for: z.array(z.string()).default([]),
  evaluation_criteria: z.array(z.string()).default([]),
  model_route: z.string().default(""),
});

const RegistryFileSchema = z.object({
  name: z.string().optional(),
  version: z.string().optional(),
  master_orchestrator: z
    .object({
      id: z.string(),
      system_prompt: z.string(),
      initial_worker_concurrency: z.number().optional(),
      status: z.string().optional(),
    })
    .optional(),
  agents: z.array(RegistryAgentSchema),
});

export interface RegistryLoadResult {
  totalImported: number;
  /** All 650 registry agents + the Master identity. */
  activatedCount: number;
  pilotActivated: string[];
  masterPrompt: string;
}

/** Load the registry file, validate it, and upsert it into agent_registry. */
export async function importRegistry(registryPath: string = config.registryPath): Promise<RegistryLoadResult> {
  const raw = fs.readFileSync(registryPath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  const file = RegistryFileSchema.parse(parsed);

  const masterPrompt =
    file.master_orchestrator?.system_prompt ??
    "Route user requests to the minimum necessary agents, enforce access control and human approvals, bound budgets and execution depth, consolidate reviewed evidence, and report uncertainties.";

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Master as a concrete pilot identity.
    await client.query(
      `INSERT INTO agent_registry
         (id, name, department, team, level, reports_to, system_prompt,
          allowed_tools, approval_categories, evaluation_criteria,
          model_route, is_active, is_pilot)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name, system_prompt = EXCLUDED.system_prompt,
         allowed_tools = EXCLUDED.allowed_tools,
         approval_categories = EXCLUDED.approval_categories,
         evaluation_criteria = EXCLUDED.evaluation_criteria,
         model_route = EXCLUDED.model_route,
         is_active = EXCLUDED.is_active, is_pilot = EXCLUDED.is_pilot`,
      [
        PILOT_MASTER_ID,
        "Main Orchestrator",
        "MASTER",
        "Orchestration",
        "master",
        null,
        masterPrompt,
        JSON.stringify(PILOT_TOOL_GRANTS[PILOT_MASTER_ID]),
        JSON.stringify([
          "external actions",
          "financial commitments",
          "production changes",
          "high-stakes decisions",
          "sensitive data access",
        ]),
        JSON.stringify(["routing correctness", "approval discipline", "evidence quality"]),
        "pilot_orchestrator",
        true,
        true,
      ],
    );

    let total = 1;
    for (const a of file.agents) {
      const isPilot = a.id === PILOT_RESEARCH_ID || a.id === PILOT_SALES_ID;
      // Hand-written pilots keep their prompts/grants; the other 648 use
      // the generated spec. A missing generated spec is a hard error —
      // never import an agent with an empty grant or a generic prompt.
      const generated = GENERATED_AGENTS[a.id];
      if (!isPilot && !generated) {
        throw new Error(`No generated spec for agent ${a.id} — regenerate with npm run generate:agents.`);
      }
      const systemPrompt = isPilot
        ? (PILOT_PROMPTS[a.id] ?? a.system_prompt)
        : (generated as NonNullable<typeof generated>).prompt;
      const allowed = isPilot
        ? (PILOT_TOOL_GRANTS[a.id] ?? [])
        : (generated as NonNullable<typeof generated>).tools;
      const criteria = isPilot
        ? a.evaluation_criteria
        : (generated as NonNullable<typeof generated>).evaluationCriteria;
      await client.query(
        `INSERT INTO agent_registry
           (id, name, department, team, level, reports_to, system_prompt,
            allowed_tools, approval_categories, evaluation_criteria,
            model_route, is_active, is_pilot)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name, department = EXCLUDED.department,
           team = EXCLUDED.team, level = EXCLUDED.level,
           reports_to = EXCLUDED.reports_to,
           system_prompt = EXCLUDED.system_prompt,
           allowed_tools = EXCLUDED.allowed_tools,
           approval_categories = EXCLUDED.approval_categories,
           evaluation_criteria = EXCLUDED.evaluation_criteria,
           model_route = EXCLUDED.model_route,
           is_active = EXCLUDED.is_active, is_pilot = EXCLUDED.is_pilot`,
        [
          a.id,
          a.name,
          a.department,
          a.team,
          a.level,
          a.reports_to ?? null,
          systemPrompt,
          JSON.stringify(allowed),
          JSON.stringify(a.human_approval_required_for),
          JSON.stringify(criteria),
          a.model_route,
          true,
          isPilot,
        ],
      );
      total += 1;
    }
    await client.query("COMMIT");
    await audit(null, "system", "registry.imported", {
      totalImported: total,
      activatedCount: ACTIVE_AGENT_COUNT,
      pilotActivated: [...PILOT_IDS],
      registryVersion: file.version ?? "unknown",
    });
    return { totalImported: total, activatedCount: ACTIVE_AGENT_COUNT, pilotActivated: [...PILOT_IDS], masterPrompt };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Read the active agents from the database. */
export async function getActiveAgents(): Promise<AgentDef[]> {
  const r = await pool.query(
    `SELECT id, name, department, team, level, reports_to, system_prompt,
            allowed_tools, approval_categories, evaluation_criteria,
            model_route, is_active, is_pilot
     FROM agent_registry WHERE is_active = TRUE ORDER BY id`,
  );
  return r.rows.map((row: Record<string, unknown>) => ({
    id: String(row["id"]),
    name: String(row["name"]),
    department: String(row["department"]),
    team: String(row["team"]),
    level: row["level"] as AgentDef["level"],
    reportsTo: row["reports_to"] === null ? null : String(row["reports_to"]),
    systemPrompt: String(row["system_prompt"]),
    allowedTools: (row["allowed_tools"] as string[]) ?? [],
    approvalCategories: (row["approval_categories"] as string[]) ?? [],
    evaluationCriteria: (row["evaluation_criteria"] as string[]) ?? [],
    modelRoute: String(row["model_route"] ?? ""),
    active: Boolean(row["is_active"]),
    isPilot: Boolean(row["is_pilot"]),
  }));
}
