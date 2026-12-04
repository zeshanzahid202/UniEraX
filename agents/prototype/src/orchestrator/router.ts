/**
 * Deterministic routing. Validated task types map to EXACT agent IDs
 * (C1 fix #6). Ambiguous requests are clarified, never guessed.
 * The routing table (24 types) is generated from the registry by
 * scripts/generate-agents.ts — see src/agents/generated/index.ts.
 */
import type { TaskType } from "../types";
import { TASK_TYPE_ROUTES, TASK_TYPES } from "../agents/generated";

/** The routing table. One task type → one worker. No fallbacks, no guessing. */
export const ROUTING_TABLE: Record<TaskType, string> = TASK_TYPE_ROUTES as Record<TaskType, string>;

/** All valid task types. */
export const VALID_TASK_TYPES: string[] = TASK_TYPES;

export type RouteDecision =
  | { ok: true; agentId: string; taskType: TaskType }
  | { ok: false; reason: string; needsClarification: true };

/**
 * Route a validated task type to its worker.
 * Anything that is not a known, validated type is rejected with a
 * clarification request — the orchestrator never invents a route.
 */
export function routeTask(taskType: string): RouteDecision {
  if ((TASK_TYPES as string[]).includes(taskType)) {
    return { ok: true, agentId: ROUTING_TABLE[taskType as TaskType], taskType: taskType as TaskType };
  }
  return {
    ok: false,
    reason:
      `Unknown task type "${taskType}". Valid types are: ${TASK_TYPES.join(", ")}. ` +
      `Please clarify what the task is before it can be routed.`,
    needsClarification: true,
  };
}

/** Keyword signals per task type, for the free-text classification endpoint. */
const CLASSIFY_SIGNALS: Record<TaskType, string[]> = {
  research: ["research", "paper", "document", "summar", "evidence", "cite", "analy"],
  lead_finder: ["lead", "prospect", "client", "company", "companies", "outreach", "icp"],
  knowledge_organise: ["knowledge", "organise", "organize", "curat", "tag"],
  website_audit: ["website audit", "audit my website", "audit the website", "site audit"],
  code_frontend: ["react", "frontend", "front-end", "next.js"],
  code_backend: ["backend", "back-end", "api", "node.js", "express"],
  ai_model: ["llm", "model", "prompt engineering", "fine-tun"],
  automation: ["automat", "workflow"],
  infra_ops: ["server", "deploy", "devops", "infrastructure"],
  security_review: ["security", "vulnerab", "penetration"],
  crypto_research: ["post-quantum", "quantum", "cryptograph", "pqc"],
  data_analysis: ["data", "analytics", "dashboard"],
  product_plan: ["product", "roadmap", "requirement"],
  design_ui: ["design", "ui", "ux", "figma"],
  marketing_content: ["marketing", "campaign", "seo"],
  sales_outreach: ["cold email", "outreach email"],
  ops_strategy: ["operations", "strategy"],
  finance_report: ["finance", "invoice", "budget", "report"],
  legal_review: ["legal", "contract", "compliance"],
  learning_content: ["course", "curriculum", "lesson", "learn"],
  creator_content: ["video", "script", "caption", "short"],
  marketplace_listing: ["marketplace", "listing", "template"],
  qa_test: ["test", "qa", "bug", "defect"],
  support_reply: ["support", "customer service", "ticket"],
};

/**
 * Classify free text into a task type, or ask for clarification.
 * This is a keyword heuristic for the API convenience endpoint only.
 * It NEVER routes on a weak match: if no type wins clearly, it asks.
 */
export function classifyText(text: string): RouteDecision {
  const t = text.toLowerCase();
  let best: TaskType | null = null;
  let bestScore = 0;
  let tied = false;
  for (const type of TASK_TYPES as TaskType[]) {
    const score = CLASSIFY_SIGNALS[type].filter((s) => t.includes(s)).length;
    if (score > bestScore) {
      best = type;
      bestScore = score;
      tied = false;
    } else if (score === bestScore && score > 0) {
      tied = true;
    }
  }
  if (best !== null && !tied && bestScore > 0) {
    return { ok: true, agentId: ROUTING_TABLE[best], taskType: best };
  }
  return {
    ok: false,
    reason:
      "Could not tell which kind of task this is. Valid types are: " +
      TASK_TYPES.join(", ") +
      ". Please name the task type explicitly.",
    needsClarification: true,
  };
}
