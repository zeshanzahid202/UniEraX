/**
 * Tool gate (C3). Every tool call passes through here BEFORE execution:
 *  1. Tool must exist in the definitions.
 *  2. Tool must be in the calling agent's allowlist (least privilege).
 *  3. Arguments must pass the tool's Zod schema.
 *  4. Tools marked notImplementedInV1 are always rejected.
 *  5. High-risk tools pause for founder approval (an approval gate is
 *     created and the call returns { approvalId } instead of executing).
 *  6. Approved high-risk calls are revalidated (hash + expiry + single use)
 *     before they run — see api/approvals.ts consumeApproval().
 *
 * The gate never executes anything itself; it returns a decision and the
 * executor runs the tool implementation.
 */
import { TOOL_DEFINITIONS } from "./definitions";
import { createApprovalGate } from "../api/approvals";
import { audit } from "../audit";
import type { ToolCall } from "../types";

export type GateDecision =
  | { allowed: true; args: Record<string, unknown> }
  | { allowed: false; reason: string; approvalId?: string };

export async function gateToolCall(
  taskId: string,
  actor: string,
  agentId: string,
  allowedTools: string[],
  call: ToolCall,
): Promise<GateDecision> {
  const def = TOOL_DEFINITIONS[call.tool];
  if (!def) {
    await audit(taskId, actor, "tool.rejected_unknown", { agentId, tool: call.tool });
    return { allowed: false, reason: `Unknown tool "${call.tool}".` };
  }
  if (!allowedTools.includes(call.tool)) {
    await audit(taskId, actor, "tool.rejected_not_allowlisted", {
      agentId,
      tool: call.tool,
      allowedTools,
    });
    return {
      allowed: false,
      reason: `Tool "${call.tool}" is not in agent ${agentId}'s allowlist.`,
    };
  }
  const parsed = def.argsSchema.safeParse(call.args);
  if (!parsed.success) {
    await audit(taskId, actor, "tool.rejected_bad_args", {
      agentId,
      tool: call.tool,
      issues: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    });
    return {
      allowed: false,
      reason: `Invalid arguments for "${call.tool}": ` +
        parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    };
  }
  if (def.notImplementedInV1) {
    await audit(taskId, actor, "tool.rejected_not_implemented", { agentId, tool: call.tool });
    return {
      allowed: false,
      reason: `Tool "${call.tool}" is not implemented in v1 and is always rejected.`,
    };
  }
  if (def.requiresApproval) {
    const gate = await createApprovalGate(taskId, actor, call.tool, parsed.data);
    return {
      allowed: false,
      reason:
        `Tool "${call.tool}" requires founder approval. ` +
        `Approval ${gate.id} created (expires ${gate.expiresAt}). ` +
        `The task is paused until the founder approves or rejects it.`,
      approvalId: gate.id,
    };
  }
  return { allowed: true, args: parsed.data };
}
