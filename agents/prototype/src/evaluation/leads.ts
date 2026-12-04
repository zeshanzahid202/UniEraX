/**
 * Evaluation — lead outputs (C1 fix #8/#9).
 * Checks: no duplicate company/domain in the list, every lead has fit
 * evidence, scores are in range, and every lead came from an approved
 * company record.
 */
import type { EvaluationResult } from "../types";
import type { LeadListOutput } from "../model/validator";

function normalizeCompany(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizeDomain(domain: string): string {
  return domain.toLowerCase().replace(/^www\./, "").trim();
}

export function findDuplicates(
  leads: { company: string; domain: string }[],
): string[] {
  const seenCompanies = new Set<string>();
  const seenDomains = new Set<string>();
  const dups: string[] = [];
  for (const lead of leads) {
    const c = normalizeCompany(lead.company);
    const d = normalizeDomain(lead.domain);
    if (seenCompanies.has(c) || seenDomains.has(d)) {
      dups.push(`${lead.company} (${lead.domain})`);
    }
    seenCompanies.add(c);
    seenDomains.add(d);
  }
  return dups;
}

export function evaluateLeads(
  output: LeadListOutput,
  approvedCompanyIds: string[],
  approvedDomains: string[],
): EvaluationResult {
  const checks: EvaluationResult["checks"] = [];
  const now = new Date().toISOString();

  const dups = findDuplicates(output.leads);
  checks.push({
    name: "no_duplicates",
    passed: dups.length === 0,
    detail: dups.length === 0 ? "No duplicate company/domain." : `Duplicates: ${dups.join("; ")}.`,
  });

  const noEvidence = output.leads.filter((l) => l.fitEvidence.trim().length === 0);
  checks.push({
    name: "fit_evidence_present",
    passed: noEvidence.length === 0,
    detail:
      noEvidence.length === 0
        ? "Every lead has fit evidence."
        : `${noEvidence.length} lead(s) missing fit evidence.`,
  });

  const badScores = output.leads.filter((l) => l.score < 0 || l.score > 100);
  checks.push({
    name: "scores_in_range",
    passed: badScores.length === 0,
    detail: badScores.length === 0 ? "All scores 0-100." : `${badScores.length} lead(s) with out-of-range scores.`,
  });

  const unknownDomains = output.leads.filter(
    (l) => !approvedDomains.map(normalizeDomain).includes(normalizeDomain(l.domain)),
  );
  checks.push({
    name: "leads_from_approved_records",
    passed: unknownDomains.length === 0,
    detail:
      unknownDomains.length === 0
        ? "Every lead domain matches an approved company record."
        : `${unknownDomains.length} lead(s) not from approved records: ${unknownDomains.map((l) => l.domain).join(", ")}.`,
  });

  void approvedCompanyIds; // kept for the API contract; domain check is authoritative in v1.
  return { passed: checks.every((c) => c.passed), checks, scoredAt: now };
}
