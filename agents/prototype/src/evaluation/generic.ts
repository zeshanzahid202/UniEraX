/**
 * Evaluation — generic deliverable outputs (C1 fix #8/#9).
 * Checks: items present with title + detail, summary present, and —
 * for evidence families — every item carries evidence. Per-role output
 * fields from the generated spec are checked by name in the item
 * detail: an item whose family expects a field (e.g. "score" for sales)
 * must mention it. This is a lightweight check on top of the generic
 * schema; the schema itself is enforced upstream by the validator.
 */
import type { EvaluationResult } from "../types";
import type { GenericDeliverableOutput } from "../model/validator";
import type { GeneratedAgentSpec } from "../agents/generatedSpec";

export function evaluateGeneric(
  output: GenericDeliverableOutput,
  spec: GeneratedAgentSpec,
  approvedIds: string[],
): EvaluationResult {
  const checks: EvaluationResult["checks"] = [];
  const now = new Date().toISOString();

  checks.push({
    name: "items_present",
    passed: output.items.length > 0,
    detail: `${output.items.length} item(s) returned.`,
  });

  const emptyItems = output.items.filter(
    (i) => i.title.trim().length === 0 || i.detail.trim().length === 0,
  );
  checks.push({
    name: "items_have_title_and_detail",
    passed: emptyItems.length === 0,
    detail:
      emptyItems.length === 0
        ? "Every item has a title and detail."
        : `${emptyItems.length} item(s) missing title or detail.`,
  });

  checks.push({
    name: "summary_present",
    passed: output.summary.trim().length > 0,
    detail: output.summary.trim().length > 0 ? "Summary present." : "Summary is empty.",
  });

  if (spec.evidenceRequired) {
    const noEvidence = output.items.filter(
      (i) => (i.evidence ?? "").trim().length === 0,
    );
    checks.push({
      name: "evidence_present",
      passed: noEvidence.length === 0,
      detail:
        noEvidence.length === 0
          ? `Every item carries evidence (${spec.taskFamily} family requires it).`
          : `${noEvidence.length} item(s) missing evidence.`,
    });
  }

  // Per-role output fields: each expected field must appear somewhere in
  // the items (title or detail), so a sales output cannot omit "score"
  // and a research output cannot omit "confidence".
  const haystack = output.items
    .map((i) => `${i.title} ${i.detail} ${i.evidence ?? ""}`.toLowerCase())
    .join("\n");
  const missingFields = spec.outputFields.filter((f) => !haystack.includes(f.toLowerCase()));
  checks.push({
    name: "role_output_fields_present",
    passed: missingFields.length === 0,
    detail:
      missingFields.length === 0
        ? `All ${spec.taskFamily} output fields present (${spec.outputFields.join(", ")}).`
        : `Missing role output fields: ${missingFields.join(", ")}.`,
  });

  // Evidence must reference approved inputs when the task had any.
  if (approvedIds.length > 0) {
    const citesApproved = output.items.some((i) =>
      approvedIds.some((id) => (i.evidence ?? "").includes(id) || i.detail.includes(id)),
    );
    checks.push({
      name: "evidence_references_approved_inputs",
      passed: citesApproved,
      detail: citesApproved
        ? "At least one item references an approved input ID."
        : "No item references any approved input ID — output may be invented.",
    });
  }

  return { passed: checks.every((c) => c.passed), checks, scoredAt: now };
}
