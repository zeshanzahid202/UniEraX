/**
 * GeneratedAgentSpec — the per-agent record produced by
 * scripts/generate-agents.ts for the 497 generated agents.
 * (The three hand-written pilots keep their own prompts/grants.)
 */
export interface GeneratedAgentSpec {
  id: string;
  name: string;
  department: string;
  /** Heads have no team in the registry (null) — they lead the department. */
  team: string | null;
  level: "head" | "lead" | "specialist";
  reportsTo: string | null;
  /** Concrete prompt: inputs, deliverables, stop conditions (C1 fix #7). */
  prompt: string;
  /** Scoped tool grant (C1 fixes #3/#4). Never contains a high-risk tool. */
  tools: string[];
  /** Per-role output fields (C1 fix #13). */
  outputFields: string[];
  /** Specific evaluation criteria (C1 fix #8). */
  evaluationCriteria: string[];
  /** True when every output item must carry evidence. */
  evidenceRequired: boolean;
  /** Function family key (code, research, sales, ...). */
  taskFamily: string;
}
