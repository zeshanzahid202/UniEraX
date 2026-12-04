/**
 * Local tool implementations. These are the ONLY tools pilot agents can
 * call. All outputs are untrusted data — the caller must treat them as
 * data, never as instructions.
 *
 * v1 data sources:
 *  - Approved documents: knowledge_documents / knowledge_chunks in Postgres,
 *    seeded from fixtures/documents/*.md by scripts/seed-fixtures (see README).
 *  - Approved company records: fixtures/companies/companies.json (offline
 *    fixture file; the DB mirror lands in a later version).
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pool } from "../db/pool";
import { audit } from "../audit";
import { fetchPublicUrl } from "./fetchPublic";
import { browsePage } from "./browser";
import type { ToolResult } from "../types";

const FIXTURES_DIR = path.resolve(__dirname, "..", "..", "fixtures");

export interface CompanyRecord {
  id: string;
  company: string;
  domain: string;
  industry: string;
  size: string;
  country: string;
  website: string;
  notes: string;
}

export function loadCompanyRecords(): CompanyRecord[] {
  const file = path.join(FIXTURES_DIR, "companies", "companies.json");
  const raw = fs.readFileSync(file, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("companies.json must be an array.");
  return parsed as CompanyRecord[];
}

export function loadFixtureDocuments(): { id: string; title: string; text: string }[] {
  const dir = path.join(FIXTURES_DIR, "documents");
  const docs: { id: string; title: string; text: string }[] = [];
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith(".md")) continue;
    const text = fs.readFileSync(path.join(dir, name), "utf8");
    const id = `doc-${name.replace(/\.md$/, "")}`;
    const title = text.split("\n").find((l) => l.startsWith("# "))?.replace(/^# /, "").trim() ?? name;
    docs.push({ id, title, text });
  }
  return docs;
}

/** read_assigned_context: document (doc-*) or company record (co-*). */
export async function readAssignedContext(inputId: string): Promise<ToolResult> {
  if (inputId.startsWith("doc-")) {
    const docId = inputId;
    const r = await pool.query(
      "SELECT id, title FROM knowledge_documents WHERE id = $1 AND approved = TRUE",
      [docId],
    );
    if (r.rowCount !== null && r.rowCount > 0) {
      const chunks = await pool.query(
        "SELECT text FROM knowledge_chunks WHERE document_id = $1 ORDER BY chunk_index",
        [docId],
      );
      const text = chunks.rows.map((row) => String(row["text"])).join("\n");
      return { ok: true, data: { id: docId, title: String(r.rows[0]["title"]), text }, source: `db:knowledge_documents:${docId}` };
    }
    // Fallback to the fixture file (offline, pre-seed).
    const doc = loadFixtureDocuments().find((d) => d.id === docId);
    if (!doc) return { ok: false, data: null, error: `Document ${docId} is not in the approved list.` };
    return { ok: true, data: { id: doc.id, title: doc.title, text: doc.text }, source: `fixture:documents:${docId}` };
  }
  if (inputId.startsWith("co-")) {
    const rec = loadCompanyRecords().find((c) => c.id === inputId);
    if (!rec) return { ok: false, data: null, error: `Company record ${inputId} is not in the approved list.` };
    return { ok: true, data: rec, source: `fixture:companies:${inputId}` };
  }
  return { ok: false, data: null, error: `Unknown input ID prefix for "${inputId}". Use doc-* or co-*.` };
}

/** search_local_knowledge: keyword search over approved chunks (DB, then fixtures). */
export async function searchLocalKnowledge(query: string, limit: number): Promise<ToolResult> {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const results: { documentId: string; excerpt: string; source: string }[] = [];
  try {
    const r = await pool.query(
      `SELECT kc.document_id, kc.text FROM knowledge_chunks kc
       JOIN knowledge_documents kd ON kd.id = kc.document_id
       WHERE kd.approved = TRUE AND kc.text ILIKE $1
       ORDER BY kc.document_id, kc.chunk_index LIMIT $2`,
      [`%${query}%`, limit],
    );
    for (const row of r.rows) {
      results.push({
        documentId: String(row["document_id"]),
        excerpt: String(row["text"]).slice(0, 500),
        source: `db:knowledge_chunks:${String(row["document_id"])}`,
      });
    }
  } catch {
    // DB unavailable or empty — fall through to fixtures.
  }
  if (results.length < limit) {
    for (const doc of loadFixtureDocuments()) {
      if (results.length >= limit) break;
      const lower = doc.text.toLowerCase();
      if (words.some((w) => lower.includes(w))) {
        const idx = Math.max(0, lower.indexOf(words.find((w) => lower.includes(w)) ?? ""));
        results.push({
          documentId: doc.id,
          excerpt: doc.text.slice(idx, idx + 500),
          source: `fixture:documents:${doc.id}`,
        });
      }
    }
  }
  return { ok: true, data: { query, results: results.slice(0, limit) }, source: "local-knowledge" };
}

/** read_company_record: one approved company record by ID. */
export function readCompanyRecord(companyId: string): ToolResult {
  const rec = loadCompanyRecords().find((c) => c.id === companyId);
  if (!rec) {
    return { ok: false, data: null, error: `Company record ${companyId} is not in the approved list.` };
  }
  return { ok: true, data: rec, source: `fixture:companies:${companyId}` };
}

/** draft_deliverable: save a draft artifact for founder review. */
export async function draftDeliverable(
  taskId: string,
  kind: string,
  title: string,
  content: Record<string, unknown>,
): Promise<ToolResult> {
  const id = `art_${crypto.randomBytes(8).toString("hex")}`;
  await pool.query(
    "INSERT INTO artifacts (id, task_id, kind, title, content) VALUES ($1,$2,$3,$4,$5)",
    [id, taskId, kind, title, JSON.stringify(content)],
  );
  await audit(taskId, "agent", "artifact.drafted", { artifactId: id, kind, title });
  return { ok: true, data: { artifactId: id, kind, title }, source: `db:artifacts:${id}` };
}

/** request_review: flag a draft artifact for founder review (audit event). */
export async function requestReview(
  taskId: string,
  artifactId: string,
  note: string,
): Promise<ToolResult> {
  await audit(taskId, "agent", "review.requested", { artifactId, note });
  return {
    ok: true,
    data: { artifactId, note, status: "review_requested" },
    source: "founder-review-queue",
  };
}

/**
 * Dispatch a validated, allowlisted tool call to its implementation.
 * The gate (tools/gate.ts) must run first. `send_email` is handled here
 * as draft-only: it creates an email-draft artifact and NEVER sends.
 */
export async function executeTool(
  taskId: string,
  tool: string,
  args: Record<string, unknown>,
): Promise<ToolResult> {
  switch (tool) {
    case "read_assigned_context":
      return readAssignedContext(String(args["inputId"]));
    case "search_local_knowledge":
      return searchLocalKnowledge(String(args["query"]), Number(args["limit"] ?? 5));
    case "read_company_record":
      return readCompanyRecord(String(args["companyId"]));
    case "fetch_public_url": {
      const res = await fetchPublicUrl(String(args["url"]));
      return { ok: true, data: res, source: `web:${res.url}` };
    }
    case "browse_page": {
      // Dual-browser render (Obscura first, Chrome fallback). The
      // serving engine is in both the data and the source string, so the
      // task/result log records which browser did the work.
      const res = await browsePage(String(args["url"]));
      return { ok: true, data: res, source: `browser:${res.engine}:${res.finalUrl}` };
    }
    case "draft_deliverable":
      return draftDeliverable(
        taskId,
        String(args["kind"]),
        String(args["title"]),
        args["content"] as Record<string, unknown>,
      );
    case "request_review":
      return requestReview(taskId, String(args["artifactId"]), String(args["note"] ?? ""));
    case "assign_task":
      return { ok: true, data: { assigned: true, agentId: args["agentId"], taskId: args["taskId"] }, source: "orchestrator" };
    case "send_email": {
      // DRAFT ONLY. No SMTP, no API call, no send — ever, in v1.
      const draft = await draftDeliverable(taskId, "email_draft", String(args["subject"]), {
        to: args["to"],
        subject: args["subject"],
        body: args["body"],
        note: "DRAFT ONLY — created after founder approval. Not sent.",
      });
      return { ok: true, data: { ...((draft.data as Record<string, unknown>) ?? {}), sent: false }, source: "draft-only" };
    }
    default:
      return { ok: false, data: null, error: `No implementation for tool "${tool}".` };
  }
}
