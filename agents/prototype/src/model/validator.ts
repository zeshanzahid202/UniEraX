/**
 * Response validation. A local small model can return malformed JSON or
 * hallucinated fields — nothing downstream trusts model output until it
 * passes a Zod schema here.
 */
import { z } from "zod";

/** Research agent output: cited claims + uncertainties. */
export const ResearchOutputSchema = z.object({
  claims: z
    .array(
      z.object({
        claim: z.string().min(1),
        source: z.string().min(1),
        confidence: z.enum(["high", "medium", "low"]),
      }),
    )
    .min(1, "at least one cited claim is required"),
  uncertainties: z.array(z.string()).default([]),
  summary: z.string().min(1),
});

export type ResearchOutput = z.output<typeof ResearchOutputSchema>;

/** Lead Finder output: deduplicated shortlist with fit evidence. */
export const LeadListOutputSchema = z.object({
  leads: z.array(
    z.object({
      company: z.string().min(1),
      domain: z.string().min(1),
      fitEvidence: z.string().min(1),
      score: z.number().int().min(0).max(100),
    }),
  ),
  rejectedDuplicates: z.array(z.string()).default([]),
  summary: z.string().min(1),
});

export type LeadListOutput = z.output<typeof LeadListOutputSchema>;

/** Generic deliverable output for the 648 generated agents (C1 fix #13).
 * Every agent returns items + summary; the per-role output fields
 * (e.g. claims/source/confidence for research roles, company/domain/
 * fitEvidence/score for sales roles) are recorded in the generated spec
 * and checked by evaluation/generic.ts, not by a second Zod schema —
 * one generic schema keeps the executor honest without 20 near-identical
 * schemas. Evidence is required for evidence families (research, crypto,
 * security, legal, data, finance, quality, support). */
export const GenericDeliverableSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().min(1),
        detail: z.string().min(1),
        evidence: z.string().optional(),
      }),
    )
    .min(1, "at least one deliverable item is required"),
  summary: z.string().min(1),
});

export type GenericDeliverableOutput = z.output<typeof GenericDeliverableSchema>;

/** Parse model text as JSON and validate against a schema. Throws on failure. */
export function parseAndValidate<S extends z.ZodTypeAny>(
  text: string,
  schema: S,
  label: string,
): z.output<S> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Some small models wrap JSON in prose. Try to extract the first {...} block.
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error(`${label}: model output is not JSON.`);
    }
    try {
      parsed = JSON.parse(text.slice(start, end + 1));
    } catch {
      throw new Error(`${label}: model output is not valid JSON.`);
    }
  }
  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `${label}: output failed schema validation: ` +
        result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    );
  }
  return result.data;
}
