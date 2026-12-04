/**
 * Delegation policy. Prevents infinite agent delegation loops and
 * enforces the hierarchy rule (C1 fix #5): Master -> heads -> leads ->
 * specialists, derived from reports_to (see src/agents/generated/index.ts).
 *
 * Two different checks:
 *  - checkInitialAssignment: the Master assigning a validated task to a
 *    worker. The Master may assign directly to any active agent (the
 *    router already chose the exact worker); this is one hop, depth 1.
 *  - checkDelegation: an agent asking to delegate FURTHER. This follows
 *    the hierarchy only — a head may delegate to its own leads, a lead
 *    to its own specialists, a specialist to nobody.
 */
import { config } from "../config";
import { PILOT_MASTER_ID } from "../agents/registry";
import { DELEGATION_ALLOWLIST, GENERATED_AGENTS } from "../agents/generated";
import { PILOT_RESEARCH_ID, PILOT_SALES_ID } from "../agents/registry";

/** Every agent the Master may assign a task to directly. */
const ASSIGNABLE_IDS = new Set<string>([
  PILOT_MASTER_ID,
  PILOT_RESEARCH_ID,
  PILOT_SALES_ID,
  ...Object.keys(GENERATED_AGENTS),
]);

export type DelegationDecision =
  | { ok: true }
  | { ok: false; reason: string };

/** Master assigning a validated task to a worker (one hop, depth 1). */
export function checkInitialAssignment(agentId: string): DelegationDecision {
  if (!ASSIGNABLE_IDS.has(agentId)) {
    return { ok: false, reason: `Agent ${agentId} is not an active UniEraX agent and cannot be assigned work.` };
  }
  return { ok: true };
}

/**
 * Check whether `fromAgent` may delegate to `toAgent` given the current
 * delegation chain. Rejects: unknown delegator, a target outside the
 * delegator's own team (hierarchy rule), a chain that already contains
 * the target (loop), and depth beyond the cap.
 */
export function checkDelegation(
  fromAgent: string,
  toAgent: string,
  chain: string[],
  depth: number,
): DelegationDecision {
  const allowed = DELEGATION_ALLOWLIST[fromAgent];
  if (allowed === undefined) {
    return { ok: false, reason: `Agent ${fromAgent} is not in the delegation hierarchy and may not delegate.` };
  }
  if (!allowed.includes(toAgent)) {
    return {
      ok: false,
      reason: `Hierarchy rule: ${fromAgent} may only delegate to ${allowed.join(", ") || "nobody"}. ${toAgent} is not allowed.`,
    };
  }
  if (chain.includes(toAgent)) {
    return {
      ok: false,
      reason: `Delegation loop blocked: ${toAgent} is already in the chain [${chain.join(" -> ")}].`,
    };
  }
  if (depth >= config.maxDelegationDepth) {
    return {
      ok: false,
      reason: `Delegation depth cap reached (${config.maxDelegationDepth}). Escalate to the founder instead.`,
    };
  }
  return { ok: true };
}
