// Admin → Services + Admin → Research Panel.
//
// ServicesAdmin: full CRUD over the public services catalog — the founder
// customizes the whole Services page from here (title, category, tagline,
// explanation, includes list, visual, order, visibility).
//
// ResearchPanelAdmin: the Q-Safe Research Panel — the complete
// research control room: the collaborator roster (their record /
// hisaab-kitaab: role, research focus, status, founder's note),
// applications (the research waitlist), research-data submissions
// uploaded from the Researcher Panel, leadership & the field roadmap,
// and the twenty fields' community coverage. Starts EMPTY: no name is
// seeded or invented; the founder adds real people as they genuinely
// join, and real submissions arrive through the upload form.

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { FOUNDER, formatDateTime } from "./shared";

const FIELDS = actionFields<typeof Actions>();

type ServiceAdmin = ApiResponse<typeof api, "adminListServices">["services"][number];
type CollaboratorAdmin = ApiResponse<typeof api, "adminListCollaborators">["collaborators"][number];
type WaitlistEntry = ApiResponse<typeof api, "adminListWaitlist">["entries"][number];
type ResearchSubmission = ApiResponse<typeof api, "adminListResearchSubmissions">["submissions"][number];

function errText(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}

function notifyError(message: string) {
  window.dispatchEvent(new CustomEvent("admin-error", { detail: message }));
}

function DeleteButton({
  label,
  onDelete,
  pending,
}: {
  label: string;
  onDelete: () => void;
  pending: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-[rgba(255,120,90,0.4)] px-3 py-1.5 text-xs font-bold text-[#ff9d7a]"
        aria-label={label}
      >
        Delete
      </button>
    );
  }
  return (
    <span className="inline-flex gap-1.5">
      <button
        type="button"
        disabled={pending}
        onClick={onDelete}
        className="rounded-lg bg-[#ff6b4a] px-3 py-1.5 text-xs font-bold text-[#1a0d08]"
        aria-label={`Confirm ${label}`}
      >
        {pending ? "Deleting…" : "Confirm delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
      >
        Cancel
      </button>
    </span>
  );
}

/* ---------------- services ---------------- */

const SERVICE_IMAGE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "service-ai", label: "Glass gears & nodes (AI / automation)" },
  { value: "service-seo", label: "Glass chart & magnifier (SEO / marketing)" },
  { value: "service-design", label: "Glass design shapes (design / media)" },
  { value: "service-web", label: "Glass laptop & phone (web / apps)" },
  { value: "business-os", label: "Glass dashboard (Business OS)" },
  { value: "creator-engine", label: "Glass play prism (Creator Engine)" },
  { value: "q-safe", label: "Quantum shield (Q-Safe)" },
  { value: "marketplace", label: "Glass storefront (Marketplace)" },
  { value: "hero", label: "Glass towers (ecosystem hero)" },
  { value: "", label: "No image" },
];

export function ServicesAdmin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ServiceAdmin | null>(null);
  const [creating, setCreating] = useState(false);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web & Software");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [includesText, setIncludesText] = useState("");
  const [imageKey, setImageKey] = useState("service-web");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);
  const [error, setError] = useState("");

  const list = useQuery({
    queryKey: ["admin-services"],
    queryFn: () => api.adminListServices({}),
  });

  const save = useMutation({
    mutationFn: async () =>
      await api.upsertService({
        ...(editing ? { id: editing.id } : {}),
        slug: slug.trim(),
        title: title.trim(),
        category: category.trim() || "General",
        tagline: tagline.trim(),
        description: description.trim(),
        includes: includesText.split("\n").map((s) => s.trim()).filter(Boolean),
        image_key: imageKey,
        sort_order: Number.parseInt(sortOrder, 10) || 0,
        is_published: isPublished,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      void queryClient.invalidateQueries({ queryKey: ["services"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setEditing(null);
      setCreating(false);
      setError("");
    },
    onError: (e) => setError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteService({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-services"] });
      void queryClient.invalidateQueries({ queryKey: ["services"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  function startEdit(s: ServiceAdmin) {
    setEditing(s);
    setCreating(false);
    setSlug(s.slug);
    setTitle(s.title);
    setCategory(s.category);
    setTagline(s.tagline);
    setDescription(s.description);
    setIncludesText(s.includes.join("\n"));
    setImageKey(s.image_key);
    setSortOrder(String(s.sort_order));
    setIsPublished(s.is_published);
    setError("");
  }
  function startCreate() {
    setCreating(true);
    setEditing(null);
    setSlug("");
    setTitle("");
    setCategory("Web & Software");
    setTagline("");
    setDescription("");
    setIncludesText("");
    setImageKey("service-web");
    setSortOrder("0");
    setIsPublished(true);
    setError("");
  }
  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!slug.trim()) return setError("Slug is required.");
    if (!title.trim()) return setError("Title is required.");
    save.mutate();
  }

  const services = list.data?.services ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--dim)]">
          The complete public Services catalog lives here — every change
          appears on the website's Services view instantly. Keep
          descriptions honest and plain: what the service is, and what it
          includes.
        </p>
        <button type="button" onClick={startCreate} className="btn-gold rounded-xl px-4 py-2 text-sm">
          + Add service
        </button>
      </div>

      {(creating || editing) && (
        <form onSubmit={submit} className="glass-gold mt-4 rounded-3xl p-5" noValidate>
          <h3 className="font-display text-sm font-bold">
            {editing ? `Edit — ${editing.title}` : "Add a service"}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sv-title" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Title</label>
              <input id="sv-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} {...FIELDS.upsertService.title} />
            </div>
            <div>
              <label htmlFor="sv-slug" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Slug (unique id)</label>
              <input id="sv-slug" className="field" placeholder="my-service" value={slug} onChange={(e) => setSlug(e.target.value)} {...FIELDS.upsertService.slug} />
            </div>
            <div>
              <label htmlFor="sv-category" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Category</label>
              <input id="sv-category" className="field" placeholder="AI & Automation / Web & Software / Marketing & Growth / Design & Media / Business Systems" value={category} onChange={(e) => setCategory(e.target.value)} {...FIELDS.upsertService.category} />
            </div>
            <div>
              <label htmlFor="sv-image" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Visual</label>
              <select id="sv-image" className="field" value={imageKey} onChange={(e) => setImageKey(e.target.value)} aria-label="Service visual">
                {SERVICE_IMAGE_OPTIONS.map((o) => (
                  <option key={o.value || "none"} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sv-tagline" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Tagline</label>
              <input id="sv-tagline" className="field" value={tagline} onChange={(e) => setTagline(e.target.value)} {...FIELDS.upsertService.tagline} />
            </div>
            <div>
              <label htmlFor="sv-sort" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Sort order</label>
              <input id="sv-sort" className="field" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} {...FIELDS.upsertService.sort_order} />
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="sv-desc" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Description — what this service is, in plain words</label>
            <textarea id="sv-desc" className="field" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} {...FIELDS.upsertService.description} />
          </div>
          <div className="mt-3">
            <label htmlFor="sv-includes" className="mb-1 block text-xs font-semibold text-[var(--dim)]">What's included — one per line (max 8)</label>
            <textarea id="sv-includes" className="field" rows={4} value={includesText} onChange={(e) => setIncludesText(e.target.value)} />
          </div>
          <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-5 w-5 accent-[#ffc300]" aria-label="Published on the public site" />
            Published on the public site
          </label>
          {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={save.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Add service"}
            </button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading services…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : services.length === 0 ? (
        <div className="glass mt-5 rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">No services yet</p>
          <p className="mt-2 text-sm text-[var(--dim)]">Add the first service — it appears on the public Services view.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {services.map((s) => (
            <article key={s.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-bold">
                  {s.title}{" "}
                  {!s.is_published ? <span className="text-xs font-semibold text-[var(--dim)]">(hidden)</span> : null}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--dim)]">
                  {s.category} · /{s.slug} · {s.includes.length} includes
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(s)} className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold" aria-label={`Edit ${s.title}`}>
                  Edit
                </button>
                <DeleteButton label={`Delete ${s.title}`} pending={del.isPending} onDelete={() => del.mutate(s.id)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- research panel (collaborators & community) ---------------- */

const COLLAB_STATUS_LABEL: Record<CollaboratorAdmin["status"], string> = {
  invited: "Invited",
  active: "Active researcher",
  alumni: "Alumni",
};

/* Applications — the research waitlist IS the application flow: anyone
   who joins it for Q-Safe Research has applied. This section surfaces
   exactly those entries so the founder can review and work them here
   (status lives on the waitlist entry itself). */
function ResearchApplications() {
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ["admin-waitlist"],
    queryFn: () => api.adminListWaitlist({ limit: 200 }),
  });
  const setStatus = useMutation({
    mutationFn: async (a: { id: number; status: WaitlistEntry["status"] }) =>
      await api.setWaitlistStatus({ id: a.id, status: a.status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-waitlist"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });
  const applicants = (list.data?.entries ?? []).filter(
    (e) => e.interest === "q-safe-research",
  );
  return (
    <div className="glass mt-6 rounded-3xl p-5">
      <h3 className="font-display text-sm font-bold">Applications — research waitlist</h3>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
        Joining the Q-Safe research waitlist is the application — the note
        each person leaves names the field they want to work in. Review
        them here; when someone is confirmed, add them to the roster above
        and mark the application contacted.
      </p>
      {list.isPending ? (
        <p className="mt-4 text-sm text-[var(--dim)]">Loading applications…</p>
      ) : applicants.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--dim)]">
          No applications yet — the Researcher Panel's waitlist and upload
          form are open, and the first application will appear here.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {applicants.map((a) => (
            <article key={a.id} className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-bold">{a.name} <span className="ml-1 text-xs font-semibold text-[var(--dim)]">{a.email}</span></p>
                  {a.note ? (
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-[var(--dim)]">{a.note}</p>
                  ) : (
                    <p className="mt-1 text-sm text-[var(--dim)]">No note — applied without naming a field.</p>
                  )}
                  <p className="mt-1 text-xs text-[var(--dim)]">Applied {formatDateTime(a.created_at)}</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--dim)]">
                  Status
                  <select
                    className="field w-auto py-1.5 text-xs"
                    value={a.status}
                    onChange={(e) =>
                      setStatus.mutate({ id: a.id, status: e.target.value as WaitlistEntry["status"] })
                    }
                    aria-label={`Application status for ${a.name}`}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* Submissions inbox — research data uploaded from the Researcher Panel,
   with the founder's review status and record note per submission. */
const SUBMISSION_STATUS_LABEL: Record<ResearchSubmission["status"], string> = {
  received: "Received",
  reviewed: "Reviewed",
  archived: "Archived",
};

function SubmissionRow({ s }: { s: ResearchSubmission }) {
  const queryClient = useQueryClient();
  const [note, setNote] = useState(s.founder_note);
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: async (status: ResearchSubmission["status"]) =>
      await api.updateResearchSubmission({ id: s.id, status, founder_note: note.trim() }),
    onSuccess: () => {
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["admin-research-submissions"] });
    },
    onError: (e) => setError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async () => await api.deleteResearchSubmission({ id: s.id }),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["admin-research-submissions"] }),
    onError: (e) => notifyError(errText(e)),
  });
  return (
    <article className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <p className="font-bold">
            {s.title}{" "}
            <span className="ml-1 rounded-full border border-[rgba(124,58,237,0.55)] px-2 py-0.5 align-middle text-[10px] font-bold tracking-wide text-[#c4b0f5] uppercase">
              {SUBMISSION_STATUS_LABEL[s.status]}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[var(--dim)]">
            {s.name} · {s.email}
            {s.field_name ? ` · Field: ${s.field_name}` : ""} · {formatDateTime(s.created_at)}
          </p>
          {s.summary ? (
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-[var(--dim)]">{s.summary}</p>
          ) : null}
          {s.file_url ? (
            <p className="mt-2">
              <a
                href={s.file_url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-bold text-[#00d9ff] underline decoration-[rgba(0,217,255,0.4)] underline-offset-4"
              >
                ↓ Download {s.file_name || "attached file"}
              </a>
            </p>
          ) : (
            <p className="mt-2 text-xs text-[var(--dim)]">No file attached — note-only submission.</p>
          )}
        </div>
        <DeleteButton label={`Delete submission ${s.title}`} pending={del.isPending} onDelete={() => del.mutate()} />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor={`sub-note-${s.id}`} className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Your record note on this submission
          </label>
          <textarea
            id={`sub-note-${s.id}`}
            className="field"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            {...FIELDS.updateResearchSubmission.founder_note}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["received", "reviewed", "archived"] as const).map((st) => (
            <button
              key={st}
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${s.status === st ? "btn-gold" : "btn-ghost"}`}
              aria-pressed={s.status === st}
            >
              {SUBMISSION_STATUS_LABEL[st]}
            </button>
          ))}
        </div>
      </div>
      {error ? <p role="alert" className="mt-2 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
    </article>
  );
}

function ResearchSubmissions() {
  const list = useQuery({
    queryKey: ["admin-research-submissions"],
    queryFn: () => api.adminListResearchSubmissions({ limit: 100 }),
  });
  const submissions = list.data?.submissions ?? [];
  return (
    <div className="glass mt-6 rounded-3xl p-5">
      <h3 className="font-display text-sm font-bold">Research data submissions</h3>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
        Everything uploaded through the Researcher Panel's “Submit research
        data” form lands here — the file, the researcher's own description
        and your review record. Nothing submitted is published anywhere
        until you have reviewed it.
      </p>
      {list.isPending ? (
        <p className="mt-4 text-sm text-[var(--dim)]">Loading submissions…</p>
      ) : list.error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : submissions.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--dim)]">
          No submissions yet — the upload form is live on the Researcher
          Panel, and the first dataset or paper draft will arrive here.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {submissions.map((s) => (
            <SubmissionRow key={s.id} s={s} />
          ))}
        </div>
      )}
    </div>
  );
}

/* Leadership & roadmap — who leads Q-Safe today (from real records
   only) and where the twenty fields stand on the road to launch. */
function ResearchLeadership({
  collaborators,
  fieldRows,
}: {
  collaborators: CollaboratorAdmin[];
  fieldRows: Array<{ id: number; name: string; family: string; status: string }>;
}) {
  const leads = collaborators.filter((c) => /lead|head|director|principal/i.test(c.role));
  const active = collaborators.filter((c) => c.status === "active");
  const byStatus = {
    proposed: fieldRows.filter((f) => f.status === "proposed").length,
    planned: fieldRows.filter((f) => f.status === "planned").length,
    active: fieldRows.filter((f) => f.status === "active").length,
  };
  const families = Array.from(new Set(fieldRows.map((f) => f.family).filter(Boolean)));
  return (
    <div className="glass mt-6 rounded-3xl p-5">
      <h3 className="font-display text-sm font-bold">Leadership &amp; roadmap</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[rgba(255,195,0,0.3)] bg-[rgba(255,195,0,0.05)] p-4">
          <p className="text-[11px] font-bold tracking-[0.16em] text-[#ffc300] uppercase">Research Lead</p>
          <p className="font-display mt-1.5 text-base font-bold">{FOUNDER.name}</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Founder, UniEraX — leads Q-Safe Research end to end today:
            direction, review and every record in this panel.
          </p>
          {leads.length > 0 ? (
            <div className="mt-3 border-t border-[rgba(255,255,255,0.09)] pt-3">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">Recorded leads</p>
              <ul className="mt-1.5 space-y-1">
                {leads.map((c) => (
                  <li key={c.id} className="text-sm">
                    <span className="font-bold">{c.name}</span>{" "}
                    <span className="text-[var(--dim)]">— {c.role}{c.focus ? ` · ${c.focus}` : ""}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 border-t border-[rgba(255,255,255,0.09)] pt-3 text-sm text-[var(--dim)]">
              No other lead is recorded — when a collaborator takes a lead
              role, record it on their roster entry and they appear here.
            </p>
          )}
          <p className="mt-3 text-sm text-[var(--dim)]">
            {active.length} active researcher{active.length === 1 ? "" : "s"} ·{" "}
            {collaborators.length} total on the roster.
          </p>
        </div>
        <div className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4">
          <p className="text-[11px] font-bold tracking-[0.16em] text-[#00d9ff] uppercase">Field roadmap — where the work stands</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {(
              [
                ["Proposed", byStatus.proposed],
                ["Planned", byStatus.planned],
                ["Active", byStatus.active],
              ] as const
            ).map(([label, n]) => (
              <div key={label} className="rounded-xl bg-[rgba(8,10,15,0.5)] px-2 py-3">
                <p className="font-display text-lg font-bold text-[#ffc300]">{n}</p>
                <p className="mt-0.5 text-[11px] font-bold tracking-wide text-[var(--dim)] uppercase">{label} fields</p>
              </div>
            ))}
          </div>
          <ol className="mt-3 space-y-1.5 text-sm leading-relaxed text-[var(--dim)]">
            <li><strong className="text-[var(--text)]">Now:</strong> concept &amp; research planning — fields proposed, blueprint published.</li>
            <li><strong className="text-[var(--text)]">January 2027 (target):</strong> Q-Safe Research launches; first fields move to Planned, then Active as real studies open.</li>
            <li><strong className="text-[var(--text)]">Then:</strong> first experiments, evidence and open publication — a field is Active only when research is genuinely running in it.</li>
          </ol>
          {families.length > 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
              Families in play: {families.join(" · ")}.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ResearchPanelAdmin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<CollaboratorAdmin | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [focus, setFocus] = useState("");
  const [status, setStatus] = useState<CollaboratorAdmin["status"]>("invited");
  const [note, setNote] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [error, setError] = useState("");

  const list = useQuery({
    queryKey: ["admin-collaborators"],
    queryFn: () => api.adminListCollaborators({}),
  });
  const fields = useQuery({
    queryKey: ["admin-research-fields"],
    queryFn: () => api.adminListResearchFields({}),
  });

  const save = useMutation({
    mutationFn: async () =>
      await api.upsertCollaborator({
        ...(editing ? { id: editing.id } : {}),
        name: name.trim(),
        role: role.trim(),
        focus: focus.trim(),
        status,
        note: note.trim(),
        sort_order: Number.parseInt(sortOrder, 10) || 0,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-collaborators"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setEditing(null);
      setCreating(false);
      setError("");
    },
    onError: (e) => setError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteCollaborator({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-collaborators"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => notifyError(errText(e)),
  });

  function startEdit(c: CollaboratorAdmin) {
    setEditing(c);
    setCreating(false);
    setName(c.name);
    setRole(c.role);
    setFocus(c.focus);
    setStatus(c.status);
    setNote(c.note);
    setSortOrder(String(c.sort_order));
    setError("");
  }
  function startCreate() {
    setCreating(true);
    setEditing(null);
    setName("");
    setRole("");
    setFocus("");
    setStatus("invited");
    setNote("");
    setSortOrder("0");
    setError("");
  }
  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Name is required — add only a real person who has genuinely joined or been invited.");
    save.mutate();
  }

  const collaborators = list.data?.collaborators ?? [];
  const fieldRows = fields.data?.fields ?? [];

  return (
    <div>
      <div className="glass-gold rounded-3xl p-5">
        <h3 className="font-display text-sm font-bold">Q-Safe Research Panel — collaborators & community</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          This is where the Q-Safe research community is built: every
          collaborator's record (their <em>hisaab-kitaab</em>) — who they
          are, their role, which of the twenty fields they work on, their
          status, and your private working note on their research. The
          panel starts <strong className="text-[var(--text)]">empty on purpose</strong>:
          no researcher or collaborator name has been confirmed yet, so
          nobody is invented. Add people only as they genuinely join —
          planned hiring roles live on the public Q-Safe page.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full border border-[rgba(255,195,0,0.4)] px-3 py-1.5 text-[#ffc300]">
            {collaborators.length} collaborators recorded
          </span>
          <span className="rounded-full border border-[rgba(255,255,255,0.2)] px-3 py-1.5 text-[var(--dim)]">
            {fieldRows.length} research fields · {fieldRows.filter((f) => f.status === "active").length} active
          </span>
          <span className="rounded-full border border-[rgba(0,217,255,0.5)] px-3 py-1.5 text-[#7ce9ff]">
            Q-Safe launch target: January 2027 · In Development
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-sm font-bold">Collaborators</h3>
        <button type="button" onClick={startCreate} className="btn-gold rounded-xl px-4 py-2 text-sm">
          + Add collaborator
        </button>
      </div>

      {(creating || editing) && (
        <form onSubmit={submit} className="glass-gold mt-4 rounded-3xl p-5" noValidate>
          <h3 className="font-display text-sm font-bold">
            {editing ? `Edit — ${editing.name}` : "Add a research collaborator"}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="rc-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Full name (real person only)</label>
              <input id="rc-name" className="field" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.upsertCollaborator.name} />
            </div>
            <div>
              <label htmlFor="rc-role" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Role</label>
              <input id="rc-role" className="field" placeholder="e.g. PQC Researcher, Benchmarking Engineer, Intern" value={role} onChange={(e) => setRole(e.target.value)} {...FIELDS.upsertCollaborator.role} />
            </div>
            <div>
              <label htmlFor="rc-focus" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Research focus (which field / study)</label>
              <input id="rc-focus" className="field" placeholder="e.g. The research field and focus this person works on" value={focus} onChange={(e) => setFocus(e.target.value)} {...FIELDS.upsertCollaborator.focus} />
            </div>
            <div>
              <label htmlFor="rc-status" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Status</label>
              <select id="rc-status" className="field" value={status} onChange={(e) => setStatus(e.target.value as CollaboratorAdmin["status"])} aria-label="Collaborator status">
                <option value="invited">Invited</option>
                <option value="active">Active researcher</option>
                <option value="alumni">Alumni</option>
              </select>
            </div>
            <div>
              <label htmlFor="rc-sort" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Sort order</label>
              <input id="rc-sort" className="field" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} {...FIELDS.upsertCollaborator.sort_order} />
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="rc-note" className="mb-1 block text-xs font-semibold text-[var(--dim)]">Record note — their research, contributions, agreements (the hisaab-kitaab)</label>
            <textarea id="rc-note" className="field" rows={3} value={note} onChange={(e) => setNote(e.target.value)} {...FIELDS.upsertCollaborator.note} />
          </div>
          {error ? <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p> : null}
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={save.isPending} className="btn-gold rounded-xl px-5 py-2.5 text-sm">
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Add collaborator"}
            </button>
            <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-semibold">
              Cancel
            </button>
          </div>
        </form>
      )}

      {list.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading collaborators…</p>
      ) : list.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(list.error)}</p>
      ) : collaborators.length === 0 ? (
        <div className="glass mt-4 rounded-3xl p-8 text-center">
          <p className="font-display text-sm font-bold">The community starts with its first real name</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
            No collaborators yet — and none invented. When a researcher
            genuinely joins Q-Safe (or you invite one), add them here with
            their role and research focus, and their record grows with
            their work.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {collaborators.map((c) => (
            <article key={c.id} className="glass rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-bold">
                    {c.name}{" "}
                    <span className="ml-1 rounded-full border border-[rgba(0,217,255,0.5)] px-2 py-0.5 align-middle text-[10px] font-bold tracking-wide text-[#7ce9ff] uppercase">
                      {COLLAB_STATUS_LABEL[c.status]}
                    </span>
                  </p>
                  <p className="mt-0.5 text-sm text-[#ffc300]">{c.role}</p>
                  {c.focus ? <p className="mt-0.5 text-xs text-[var(--dim)]">Focus: {c.focus}</p> : null}
                  {c.note ? <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-[var(--dim)]">{c.note}</p> : null}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => startEdit(c)} className="btn-ghost rounded-lg px-3.5 py-1.5 text-xs font-bold" aria-label={`Edit ${c.name}`}>
                    Edit
                  </button>
                  <DeleteButton label={`Delete ${c.name}`} pending={del.isPending} onDelete={() => del.mutate(c.id)} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ResearchApplications />

      <ResearchSubmissions />

      <ResearchLeadership collaborators={collaborators} fieldRows={fieldRows} />

      <div className="glass mt-6 rounded-3xl p-5">
        <h3 className="font-display text-sm font-bold">The twenty fields — community coverage</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Managed in detail under Research Fields. As collaborators join,
          their focus should map to these fields — a field with an active
          collaborator is a field where the community is real.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {fieldRows.map((f) => (
            <span key={f.id} className="rounded-full border border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.04)] px-2.5 py-1 text-[11px] font-semibold text-[var(--dim)]">
              {f.name} · {f.status}
            </span>
          ))}
          {fieldRows.length === 0 ? (
            <span className="text-sm text-[var(--dim)]">Fields load from the Research Fields tab.</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
