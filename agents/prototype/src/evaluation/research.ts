/**
 * Evaluation — research outputs (C1 fix #8/#9).
 * Checks: schema validity is enforced upstream by the validator; here we
 * check evidence quality: every claim cites an approved document, no claim
 * cites an unknown source, and uncertainties are stated.
 */
import type { EvaluationResult } from "../types";
import type { ResearchOutput } from "../model/validator";

export function evaluateResearch(
  output: ResearchOutput,
  approvedDocIds: string[],
): EvaluationResult {
  const checks: EvaluationResult["checks"] = [];
  const now = new Date().toISOString();

  checks.push({
    name: "claims_present",
    passed: output.claims.length > 0,
    detail: `${output.claims.length} claim(s) returned.`,
  });

  const unknownSources = output.claims.filter((c) => !approvedDocIds.includes(c.source));
  checks.push({
    name: "claims_cite_approved_documents",
    passed: unknownSources.length === 0,
    detail:
      unknownSources.length === 0
        ? "Every claim cites an approved document ID."
        : `${unknownSources.length} claim(s) cite unapproved/unknown sources: ${unknownSources.map((c) => c.source).join(", ")}.`,
  });

  const lowConfidence = output.claims.filter((c) => c.confidence === "low").length;
  checks.push({
    name: "uncertainties_stated",
    passed: output.uncertainties.length > 0 || lowConfidence === 0,
    detail:
      output.uncertainties.length > 0
        ? `${output.uncertainties.length} uncertainty(ies) stated.`
        : lowConfidence === 0
          ? "No low-confidence claims and no uncertainties needed."
          : `${lowConfidence} low-confidence claim(s) but no uncertainties stated.`,
  });

  checks.push({
    name: "summary_present",
    passed: output.summary.trim().length > 0,
    detail: output.summary.trim().length > 0 ? "Summary present." : "Summary is empty.",
  });

  return { passed: checks.every((c) => c.passed), checks, scoredAt: now };
}
