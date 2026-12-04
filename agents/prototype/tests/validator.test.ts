/** Validator tests — model output must pass a schema or be rejected. */
import test from "node:test";
import assert from "node:assert/strict";
import { parseAndValidate, ResearchOutputSchema, LeadListOutputSchema } from "../src/model/validator";

test("research output validates when complete", () => {
  const out = parseAndValidate(
    JSON.stringify({
      claims: [{ claim: "ML-KEM is FIPS 203.", source: "doc-post-quantum-crypto", confidence: "high" }],
      uncertainties: [],
      summary: "OK.",
    }),
    ResearchOutputSchema,
    "Research output",
  );
  assert.equal(out.claims.length, 1);
});

test("research output rejects claims without a source", () => {
  assert.throws(
    () =>
      parseAndValidate(
        JSON.stringify({ claims: [{ claim: "No source.", confidence: "high" }], summary: "x" }),
        ResearchOutputSchema,
        "Research output",
      ),
    /source/,
  );
});

test("research output rejects an empty claims list", () => {
  assert.throws(
    () =>
      parseAndValidate(
        JSON.stringify({ claims: [], uncertainties: [], summary: "x" }),
        ResearchOutputSchema,
        "Research output",
      ),
    /at least one cited claim/,
  );
});

test("validator extracts JSON wrapped in prose", () => {
  const out = parseAndValidate(
    'Here is the result:\n{"claims":[{"claim":"c","source":"doc-a","confidence":"low"}],"uncertainties":[],"summary":"s"}\nDone.',
    ResearchOutputSchema,
    "Research output",
  );
  assert.equal(out.claims[0]?.source, "doc-a");
});

test("validator rejects non-JSON output", () => {
  assert.throws(
    () => parseAndValidate("just some words, no json at all", ResearchOutputSchema, "Research output"),
    /not JSON/,
  );
});

test("lead output rejects out-of-range scores", () => {
  assert.throws(
    () =>
      parseAndValidate(
        JSON.stringify({
          leads: [{ company: "X", domain: "x.com", fitEvidence: "e", score: 150 }],
          summary: "x",
        }),
        LeadListOutputSchema,
        "Lead list output",
      ),
    /score/,
  );
});
