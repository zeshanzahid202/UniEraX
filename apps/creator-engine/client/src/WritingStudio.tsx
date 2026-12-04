import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { downloadText } from "./scene";
import { Badge, Btn, Card, ErrorNote, Field, statusTone, shortHash } from "./ui";

const FIELDS = actionFields<typeof Actions>();

type CampaignDetail = ApiResponse<typeof api, "getCampaign">;
type Deliverable = CampaignDetail["deliverables"][number];

interface DocContent {
  docType: string;
  title: string;
  body: string;
}

export function WritingStudio({
  memberId, memberRole, campaign, deliverable, onBack,
}: {
  memberId: number;
  memberRole: string;
  campaign: CampaignDetail["campaign"];
  deliverable: Deliverable;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const canEdit = ["owner", "director", "designer", "copywriter"].includes(memberRole);
  const latestRevision = deliverable.revisions[deliverable.revisions.length - 1];
  const [pickedRevisionId, setPickedRevisionId] = useState<number | null>(null);
  const activeRevisionId = pickedRevisionId ?? latestRevision?.id ?? null;

  const revQuery = useQuery({
    queryKey: ["revision", activeRevisionId],
    queryFn: () => api.getRevision({ revisionId: activeRevisionId! }),
    enabled: activeRevisionId != null,
  });

  const [doc, setDoc] = useState<DocContent | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [validation, setValidation] = useState<ApiResponse<typeof api, "validateRevision"> | null>(null);
  const [expiryHours, setExpiryHours] = useState(72);
  const [reviewToken, setReviewToken] = useState<string | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const data = revQuery.data;
    if (data && data.revision.id !== loadedId) {
      try {
        const parsed = JSON.parse(data.revision.contentJson) as DocContent;
        setDoc({ docType: parsed.docType ?? "post", title: parsed.title ?? "", body: parsed.body ?? "" });
        setLoadedId(data.revision.id);
        setDirty(false);
        setValidation(null);
        setReviewToken(null);
      } catch {
        setErr("This version's document could not be parsed.");
      }
    }
  }, [revQuery.data, loadedId]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!doc) throw new Error("Nothing to save yet.");
      return api.saveRevision({
        memberId, deliverableId: deliverable.id,
        title: `${deliverable.channel} · ${deliverable.format}`,
        contentJson: JSON.stringify(doc),
      });
    },
    onSuccess: (res) => {
      setNotice(`Saved as version ${res.versionNo} · hash ${shortHash(res.contentHash)}…`);
      setPickedRevisionId(res.revisionId);
      setLoadedId(null);
      void queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Save failed."),
  });

  const rewriteMutation = useMutation({
    mutationFn: (args: { text: string; mode: "shorten" | "punchier" | "formal" | "casual" }) =>
      api.rewriteText(args),
    onSuccess: (res, vars) => {
      const ta = bodyRef.current;
      if (!doc || !ta) return;
      const start = ta.selectionStart ?? 0;
      const end = ta.selectionEnd ?? 0;
      if (end > start && doc.body.slice(start, end) === vars.text) {
        setDoc({ ...doc, body: doc.body.slice(0, start) + res.result + doc.body.slice(end) });
      } else {
        setDoc({ ...doc, body: res.result });
      }
      setDirty(true);
      setNotice("Rewrite applied (rule-based transform — not generative AI). Review it, then save as a new version.");
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Rewrite failed."),
  });

  const runRewrite = (mode: "shorten" | "punchier" | "formal" | "casual") => {
    if (!doc) return;
    const ta = bodyRef.current;
    const sel = ta ? doc.body.slice(ta.selectionStart ?? 0, ta.selectionEnd ?? 0) : "";
    const text = sel.trim().length > 0 ? sel : doc.body;
    if (!text.trim()) {
      setErr("Write something first, then rewrite it.");
      return;
    }
    setErr(null);
    rewriteMutation.mutate({ text, mode });
  };

  const validateMutation = useMutation({
    mutationFn: () => api.validateRevision({ revisionId: loadedId! }),
    onSuccess: (res) => setValidation(res),
    onError: (e) => setErr(e instanceof Error ? e.message : "Validation failed."),
  });

  const submitMutation = useMutation({
    mutationFn: () => api.submitReview({ memberId, revisionId: loadedId!, expiryHours }),
    onSuccess: (res) => {
      setReviewToken(res.token);
      setNotice(`Submitted for review. Review code expires ${new Date(res.expiresAt).toLocaleString()}.`);
      void queryClient.invalidateQueries({ queryKey: ["campaign", campaign.id] });
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Submit failed."),
  });

  const baseRevision = deliverable.revisions.find((r) => r.id === loadedId);
  const slug = `${deliverable.channel}-${deliverable.format}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  if (!latestRevision) {
    return (
      <div>
        <Btn variant="ghost" onClick={onBack}>← Back to campaign</Btn>
        <p className="mt-4 text-sm text-[var(--dim)]">This deliverable has no versions yet. Generate the campaign plan first.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Btn variant="ghost" onClick={onBack}>← Campaign</Btn>
        <h2 className="font-display text-lg font-bold">Writing Studio</h2>
        <Badge tone="violet">{deliverable.channel} · {deliverable.format}</Badge>
        {doc ? <Badge tone="dim">{doc.docType}</Badge> : null}
        {baseRevision ? <Badge tone={statusTone(baseRevision.status)}>v{baseRevision.versionNo} · {baseRevision.status}</Badge> : null}
        {dirty ? <Badge tone="warn">Unsaved changes</Badge> : <Badge tone="ok">Saved</Badge>}
      </div>
      {baseRevision && (baseRevision.status === "submitted" || baseRevision.status === "approved") ? (
        <p className="mt-2 rounded-[10px] border border-[rgba(0,126,166,0.4)] bg-[rgba(0,126,166,0.07)] px-3.5 py-2.5 text-sm">
          Version {baseRevision.versionNo} is {baseRevision.status} and immutable (hash <span className="font-mono2">{shortHash(baseRevision.contentHash)}…</span>).
          Saving creates a new version that needs its own approval.
        </p>
      ) : null}
      <div className="mt-2"><ErrorNote message={err} /></div>
      {notice ? <p className="mt-2 rounded-[10px] border border-[rgba(21,128,61,0.4)] bg-[rgba(21,128,61,0.07)] px-3.5 py-2.5 text-sm font-medium text-[var(--ok)]">{notice}</p> : null}

      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="doc-rev-picker">Version</label>
          <select id="doc-rev-picker" value={activeRevisionId ?? ""} onChange={(e) => { setPickedRevisionId(Number(e.target.value)); setLoadedId(null); }}>
            {deliverable.revisions.map((r) => (
              <option key={r.id} value={r.id}>v{r.versionNo} · {r.status} · {r.createdBy}</option>
            ))}
          </select>
        </div>
        <Btn variant="primary" onClick={() => { setErr(null); saveMutation.mutate(); }}
          disabled={!canEdit || !doc || saveMutation.isPending}
          disabledReason={!canEdit ? `Role "${memberRole}" cannot edit copy` : undefined}>
          {saveMutation.isPending ? "Saving…" : "Save as new version"}
        </Btn>
        <Btn variant="soft" onClick={() => doc && downloadText(doc.body, `${slug}.txt`)} disabled={!doc}>Export TXT</Btn>
        <Btn variant="soft" onClick={() => doc && downloadText(`# ${doc.title}\n\n${doc.body}\n`, `${slug}.md`, "text/markdown")} disabled={!doc}>Export Markdown</Btn>
      </div>

      {doc ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_300px]">
          <Card>
            <Field label="Document title">
              <input aria-label="Document title" value={doc.title} disabled={!canEdit}
                onChange={(e) => { setDoc({ ...doc, title: e.target.value }); setDirty(true); }} />
            </Field>
            <div className="mt-3">
              <Field label={`Body — planned headline: ${deliverable.headline}`} hint={`Planned CTA: ${deliverable.cta} · Caption: ${deliverable.caption}`}>
                <textarea
                  {...FIELDS.rewriteText.text}
                  ref={bodyRef}
                  aria-label="Document body"
                  rows={16}
                  value={doc.body}
                  disabled={!canEdit}
                  onChange={(e) => { setDoc({ ...doc, body: e.target.value }); setDirty(true); }}
                  className="font-body leading-relaxed"
                />
              </Field>
            </div>
            <p className="mt-1 font-mono2 text-xs text-[var(--dim)]">{doc.body.length} characters · {doc.body.split(/\s+/).filter(Boolean).length} words</p>
            <div className="mt-3 border-t border-[var(--border)] pt-3">
              <p className="text-sm font-semibold">
                Rewrite <Badge tone="ai">rule-based</Badge>
              </p>
              <p className="text-xs text-[var(--dim)]">No AI model is configured in this workspace. These are deterministic rule-based transforms — select text to rewrite just the selection, or run on the whole document.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["shorten", "punchier", "formal", "casual"] as const).map((mode) => (
                  <Btn key={mode} variant="ai" onClick={() => runRewrite(mode)} disabled={!canEdit || rewriteMutation.isPending}
                    disabledReason={!canEdit ? "Read-only role" : undefined}>
                    {mode === "shorten" ? "Shorten" : mode === "punchier" ? "Make punchier" : mode === "formal" ? "Make formal" : "Make casual"}
                  </Btn>
                ))}
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <p className="font-display text-sm font-bold">Review</p>
              <div className="mt-2 space-y-2">
                <Btn variant="soft" onClick={() => { setErr(null); validateMutation.mutate(); }} disabled={loadedId == null || validateMutation.isPending}>
                  {validateMutation.isPending ? "Checking…" : "Run brand validation"}
                </Btn>
                <div>
                  <label htmlFor="doc-expiry">Review link expiry</label>
                  <select id="doc-expiry" value={expiryHours} onChange={(e) => setExpiryHours(Number(e.target.value))}>
                    <option value={24}>24 hours</option>
                    <option value={72}>3 days</option>
                    <option value={168}>7 days</option>
                  </select>
                </div>
                <Btn variant="soft" onClick={() => { setErr(null); submitMutation.mutate(); }}
                  disabled={loadedId == null || dirty || baseRevision?.status === "approved" || baseRevision?.status === "submitted" || submitMutation.isPending}
                  disabledReason={
                    baseRevision?.status === "approved" ? "Already approved"
                    : baseRevision?.status === "submitted" ? "Already submitted"
                    : dirty ? "Save first — review applies to a fixed version" : undefined}>
                  Submit this version for review
                </Btn>
                {reviewToken ? (
                  <p className="rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                    Review code: <span className="font-mono2 font-bold text-[var(--accent)]">{reviewToken}</span>
                  </p>
                ) : null}
              </div>
              {validation ? (
                <ul className="mt-3 space-y-1">
                  {validation.items.map((item, i) => (
                    <li key={i} className="flex gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm">
                      <Badge tone={item.severity === "error" ? "err" : "warn"}>{item.severity}</Badge>
                      <span><strong>{item.check}:</strong> {item.message}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Card>
            <Card>
              <p className="font-display text-sm font-bold">Brand context</p>
              <p className="mt-1 text-sm text-[var(--dim)]">Tone: {campaign.brandVersion.tone}</p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Restricted words: {campaign.brandVersion.restrictedWords.length > 0 ? campaign.brandVersion.restrictedWords.join(", ") : "none set"}
              </p>
              <p className="mt-1 text-sm text-[var(--dim)]">Language: {campaign.language} · Audience: {campaign.audience}</p>
            </Card>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-[var(--dim)]">Loading document…</p>
      )}
    </div>
  );
}
