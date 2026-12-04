/**
 * Tool definitions. Every tool has a Zod schema for its arguments — the
 * gate validates arguments BEFORE execution (C3). Tools are the only way
 * an agent touches the outside world.
 *
 * High-risk tools are approval-gated AND draft-only in v1:
 *   send_email            — draft only, never sends. Approval still required
 *                           to create the draft.
 *   execute_payment       — not implemented in v1 (always rejected).
 *   mutate_production_db  — not implemented in v1 (always rejected).
 *   read_sensitive_file   — not implemented in v1 (always rejected).
 * None of them are in any pilot agent's allowlist.
 */
import { z } from "zod";

export interface ToolDefinition {
  name: string;
  description: string;
  argsSchema: z.ZodType<Record<string, unknown>>;
  /** True → execution pauses for founder approval first. */
  requiresApproval: boolean;
  /** True → even after approval, only a draft/artifact is produced. */
  draftOnly: boolean;
  /** True → not implemented in v1; the gate rejects the call outright. */
  notImplementedInV1: boolean;
}

export const HIGH_RISK_TOOLS = [
  "send_email",
  "execute_payment",
  "mutate_production_db",
  "read_sensitive_file",
] as const;

export const TOOL_DEFINITIONS: Record<string, ToolDefinition> = {
  read_assigned_context: {
    name: "read_assigned_context",
    description: "Read an approved input by ID (document or company record).",
    argsSchema: z.object({ inputId: z.string().min(1) }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  search_local_knowledge: {
    name: "search_local_knowledge",
    description: "Keyword search over approved local knowledge chunks.",
    argsSchema: z.object({ query: z.string().min(1), limit: z.number().int().min(1).max(10).default(5) }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  read_company_record: {
    name: "read_company_record",
    description: "Read one approved company record by ID.",
    argsSchema: z.object({ companyId: z.string().min(1) }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  fetch_public_url: {
    name: "fetch_public_url",
    description: "Fetch a public URL. SSRF-safe: blocks private/loopback ranges, strips scripts/styles, caps text at 3,500 chars.",
    argsSchema: z.object({ url: z.string().url() }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  browse_page: {
    name: "browse_page",
    description:
      "Render a public URL in a real browser and return its readable text (for pages that need JavaScript rendering). Obscura first (CDP, then CLI), real Chrome as automatic fallback; the result records which engine served it. SSRF-safe (same rules as fetch_public_url), caps text at 3,500 chars. READ-ONLY: no clicks, form submits, logins or state changes — a future state-changing browser tool must be approval-gated and is not implemented in v1.",
    argsSchema: z.object({ url: z.string().url() }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  draft_deliverable: {
    name: "draft_deliverable",
    description: "Save a draft artifact (research report or lead list) for founder review.",
    argsSchema: z.object({
      kind: z.enum(["research_report", "lead_list", "generic_deliverable", "task_plan", "email_draft"]),
      title: z.string().min(1),
      content: z.record(z.unknown()),
    }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  request_review: {
    name: "request_review",
    description: "Ask the founder to review a draft artifact.",
    argsSchema: z.object({ artifactId: z.string().min(1), note: z.string().default("") }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  assign_task: {
    name: "assign_task",
    description: "Master assigns a validated task to a pilot worker.",
    argsSchema: z.object({
      agentId: z.string().min(1),
      taskId: z.string().min(1),
    }),
    requiresApproval: false,
    draftOnly: false,
    notImplementedInV1: false,
  },
  send_email: {
    name: "send_email",
    description: "DRAFT ONLY in v1: create an email draft artifact. Never sends.",
    argsSchema: z.object({
      to: z.string().email(),
      subject: z.string().min(1),
      body: z.string().min(1),
    }),
    requiresApproval: true,
    draftOnly: true,
    notImplementedInV1: false,
  },
  execute_payment: {
    name: "execute_payment",
    description: "Move money. NOT implemented in v1 — always rejected.",
    argsSchema: z.object({ amount: z.number(), currency: z.string() }),
    requiresApproval: true,
    draftOnly: false,
    notImplementedInV1: true,
  },
  mutate_production_db: {
    name: "mutate_production_db",
    description: "Write to a production database. NOT implemented in v1 — always rejected.",
    argsSchema: z.object({ statement: z.string() }),
    requiresApproval: true,
    draftOnly: false,
    notImplementedInV1: true,
  },
  read_sensitive_file: {
    name: "read_sensitive_file",
    description: "Read a sensitive file. NOT implemented in v1 — always rejected.",
    argsSchema: z.object({ path: z.string() }),
    requiresApproval: true,
    draftOnly: false,
    notImplementedInV1: true,
  },
};

/** Is this tool high-risk (approval-gated)? */
export function isHighRiskTool(tool: string): boolean {
  return (HIGH_RISK_TOOLS as readonly string[]).includes(tool);
}
