/**
 * Shared types for the UniEraX AIX 500-agent prototype.
 * Original code — no code copied from any agent framework.
 */

/** 24 deterministic task types (one per department function + the 2 pilots). */
export type TaskType =
  | "research"
  | "lead_finder"
  | "knowledge_organise"
  | "website_audit"
  | "code_frontend"
  | "code_backend"
  | "ai_model"
  | "automation"
  | "infra_ops"
  | "security_review"
  | "crypto_research"
  | "data_analysis"
  | "product_plan"
  | "design_ui"
  | "marketing_content"
  | "sales_outreach"
  | "ops_strategy"
  | "finance_report"
  | "legal_review"
  | "learning_content"
  | "creator_content"
  | "marketplace_listing"
  | "qa_test"
  | "support_reply";

/** Lifecycle states. See worker/executor.ts for the transition rules. */
export type TaskState =
  | "CREATED"
  | "QUEUED"
  | "RUNNING"
  | "AWAITING_APPROVAL"
  | "EVALUATING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export interface TaskInput {
  /** research / knowledge_organise / generic types: the question or brief. lead_finder: the ICP / brief. website_audit: the audit scope. */
  prompt: string;
  /** Approved document IDs (research / knowledge_organise / generic types) or approved company-record IDs (leads). Empty only when targetUrl is set (website_audit). */
  inputIds: string[];
  /** Optional extra context the founder typed in. Treated as untrusted data. */
  context?: string;
  /**
   * website_audit only: the founder-supplied URL to audit. Never invented
   * by an agent — if absent, the audit task is rejected at creation.
   */
  targetUrl?: string;
  /**
   * Optional explicit external-action request. If present, the task pauses
   * for founder approval after the result is drafted (send_email is
   * draft-only in v1 — it never sends). The recipient/subject must be
   * supplied by the founder; they are never invented.
   */
  emailDraft?: { to: string; subject: string };
}

export interface Task {
  id: string;
  type: TaskType;
  state: TaskState;
  input: TaskInput;
  idempotencyKey: string;
  assignedAgentId: string | null;
  delegationChain: string[];
  delegationDepth: number;
  result: unknown | null;
  evaluation: EvaluationResult | null;
  error: string | null;
  attempts: number;
  claimToken: string | null;
  leaseUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EvaluationResult {
  passed: boolean;
  checks: { name: string; passed: boolean; detail: string }[];
  scoredAt: string;
}

export interface AgentDef {
  id: string;
  name: string;
  department: string;
  team: string;
  level: "head" | "lead" | "specialist" | "master";
  reportsTo: string | null;
  systemPrompt: string;
  /** Tools this agent is allowed to call (scoped grants, C1 fix #3/#4). */
  allowedTools: string[];
  /** Human-approval categories from the registry (prose, kept for display). */
  approvalCategories: string[];
  evaluationCriteria: string[];
  modelRoute: string;
  active: boolean;
  isPilot: boolean;
}

/** A tool call the agent wants to make. Validated by the tool gate first. */
export interface ToolCall {
  tool: string;
  args: Record<string, unknown>;
}

export interface ToolResult {
  ok: boolean;
  /** Tool output. Always treated as untrusted data by the caller. */
  data: unknown;
  /** Where the data came from (source metadata, C3). */
  source?: string;
  error?: string;
  /** Set when the call paused for founder approval. */
  approvalId?: string;
}

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "USED";

export interface ApprovalGate {
  id: string;
  taskId: string;
  actor: string;
  action: string;
  /** Canonical SHA-256 hash of {taskId, actor, action, payload}. */
  payloadHash: string;
  payload: Record<string, unknown>;
  status: ApprovalStatus;
  expiresAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  createdAt: string;
}

export interface AuditEvent {
  id: number;
  taskId: string | null;
  actor: string;
  eventType: string;
  detail: Record<string, unknown>;
  createdAt: string;
}
