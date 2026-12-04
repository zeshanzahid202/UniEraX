/** Queue + evaluation tests. Pure SQL builders and evaluators; no live DB. */
import test from "node:test";
import assert from "node:assert/strict";
import { buildClaimSql, LEASE_SECONDS } from "../src/worker/queue";
import { evaluateResearch } from "../src/evaluation/research";
import { evaluateLeads, findDuplicates } from "../src/evaluation/leads";

test("claim SQL uses SKIP LOCKED and a lease", () => {
  const { text, values } = buildClaimSql(LEASE_SECONDS);
  assert.match(text, /FOR UPDATE SKIP LOCKED/);
  assert.match(text, /state = 'QUEUED'/);
  assert.match(text, /lease_until/);
  assert.equal(values[1], LEASE_SECONDS);
  assert.match(String(values[0]), /^claim_/);
});

test("research evaluation passes when all claims cite approved docs", () => {
  const result = evaluateResearch(
    {
      claims: [{ claim: "ML-KEM is the FIPS 203 standard.", source: "doc-post-quantum-crypto", confidence: "high" }],
      uncertainties: ["Performance numbers not stated in the note."],
      summary: "One claim, fully cited.",
    },
    ["doc-post-quantum-crypto", "doc-local-llm-inference"],
  );
  assert.equal(result.passed, true);
  assert.equal(result.checks.length, 4);
});

test("research evaluation fails on an unapproved source", () => {
  const result = evaluateResearch(
    {
      claims: [{ claim: "Something true.", source: "doc-invented", confidence: "high" }],
      uncertainties: [],
      summary: "Bad citation.",
    },
    ["doc-post-quantum-crypto"],
  );
  assert.equal(result.passed, false);
  const check = result.checks.find((c) => c.name === "claims_cite_approved_documents");
  assert.equal(check?.passed, false);
});

test("lead evaluation passes a clean shortlist", () => {
  const result = evaluateLeads(
    {
      leads: [
        { company: "Acme Corp", domain: "acmecorp.com", fitEvidence: "No online quote flow.", score: 82 },
        { company: "Northwind Traders", domain: "northwindtraders.co.uk", fitEvidence: "No e-commerce checkout.", score: 74 },
      ],
      rejectedDuplicates: [],
      summary: "Two qualified leads.",
    },
    ["co-acme", "co-northwind"],
    ["acmecorp.com", "northwindtraders.co.uk"],
  );
  assert.equal(result.passed, true);
});

test("lead evaluation fails on duplicates and missing evidence", () => {
  const result = evaluateLeads(
    {
      leads: [
        { company: "Acme Corp", domain: "acmecorp.com", fitEvidence: "No quote flow.", score: 82 },
        { company: "ACME corp", domain: "www.acmecorp.com", fitEvidence: "", score: 90 },
      ],
      rejectedDuplicates: [],
      summary: "Duplicate + no evidence.",
    },
    ["co-acme"],
    ["acmecorp.com"],
  );
  assert.equal(result.passed, false);
  assert.equal(result.checks.find((c) => c.name === "no_duplicates")?.passed, false);
  assert.equal(result.checks.find((c) => c.name === "fit_evidence_present")?.passed, false);
});

test("findDuplicates catches same company and same domain", () => {
  const dups = findDuplicates([
    { company: "Acme Corp", domain: "acmecorp.com" },
    { company: "Acme Corp", domain: "other.com" },
    { company: "Other Ltd", domain: "acmecorp.com" },
    { company: "Clean Co", domain: "cleanco.com" },
  ]);
  assert.equal(dups.length, 2);
});
