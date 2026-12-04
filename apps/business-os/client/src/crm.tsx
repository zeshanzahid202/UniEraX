import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";
import {
STAGES, canSell, fmtMoney, newKey, toMinor,
type State,
} from "./shared";

const FIELDS = actionFields<typeof Actions>();

const inputCls =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--text)] shadow-[inset_0_1px_2px_rgba(8,10,15,0.05)] transition focus:border-[var(--accent)]";
const btnPrimary =
  "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,144,184,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(0,144,184,0.4)] hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";
const btnGhost =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50";

export function LeadsView({ state, orgId, actorId }: { state: State; orgId: number; actorId: number }) {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [value, setValue] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [nextDue, setNextDue] = useState("");
  const [err, setErr] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["state"] });

  const create = useMutation({
    mutationFn: async () =>
      await api.createLead({
        orgId, actorId, name: name.trim(), company: company.trim(), email: email.trim(),
        estimatedValue: toMinor(value), nextAction: nextAction.trim(), nextActionDue: nextDue,
      }),
    onSuccess: () => { setName(""); setCompany(""); setEmail(""); setValue(""); setNextAction(""); setNextDue(""); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const update = useMutation({
    mutationFn: async (v: { leadId: number; status: "new" | "contacted" | "qualified" | "unqualified" }) =>
      await api.updateLead({ orgId, actorId, ...v }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const toDeal = useMutation({
    mutationFn: async (leadId: number) => {
      const lead = state.leads.find((l) => l.id === leadId);
      if (!lead) throw new Error("Lead not found.");
      return await api.createDeal({
        orgId, actorId, leadId, title: `${lead.company || lead.name} — deal`,
        company: lead.company, value: lead.estimatedValue,
      });
    },
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setErr("Lead name is required."); return; }
    setErr("");
    create.mutate();
  };
  const sell = canSell(state.me.role);

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <form onSubmit={submit} className="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4">
        <h2 className="text-base font-bold">New lead</h2>
        {!sell && <p className="mt-2 text-xs text-[var(--warn)]">Your role ({state.me.role}) cannot create leads — form disabled.</p>}
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor="lead-name" className="text-xs font-semibold text-[var(--dim)]">Contact name *</label>
            <input id="lead-name" {...FIELDS.createLead.name} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} disabled={!sell} placeholder="e.g. Ali Raza" />
          </div>
          <div>
            <label htmlFor="lead-company" className="text-xs font-semibold text-[var(--dim)]">Company</label>
            <input id="lead-company" {...FIELDS.createLead.company} className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} disabled={!sell} />
          </div>
          <div>
            <label htmlFor="lead-email" className="text-xs font-semibold text-[var(--dim)]">Email</label>
            <input id="lead-email" {...FIELDS.createLead.email} className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} disabled={!sell} />
          </div>
          <div>
            <label htmlFor="lead-value" className="text-xs font-semibold text-[var(--dim)]">Estimated value ({state.org.currency})</label>
            <input id="lead-value" type="number" min="0" className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} disabled={!sell} placeholder="0" />
          </div>
          <div>
            <label htmlFor="lead-next" className="text-xs font-semibold text-[var(--dim)]">Next action</label>
            <input id="lead-next" {...FIELDS.createLead.nextAction} className={inputCls} value={nextAction} onChange={(e) => setNextAction(e.target.value)} disabled={!sell} placeholder="e.g. Call to qualify" />
          </div>
          <div>
            <label htmlFor="lead-due" className="text-xs font-semibold text-[var(--dim)]">Next action due</label>
            <input id="lead-due" type="date" className={inputCls} value={nextDue} onChange={(e) => setNextDue(e.target.value)} disabled={!sell} />
          </div>
          {err && <p role="alert" className="text-xs font-medium text-[var(--danger)]">{err}</p>}
          <button type="submit" className={btnPrimary} disabled={!sell || create.isPending}>
            {create.isPending ? "Saving…" : "Create lead"}
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)]">
        <h2 className="border-b border-[var(--border)] px-4 py-3 text-base font-bold">Leads ({state.leads.length})</h2>
        {state.leads.length === 0 ? (
          <p className="px-4 py-8 text-sm text-[var(--dim)]">No leads yet. Create the first lead with the form — it will be stored and survive a refresh.</p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {state.leads.map((l) => (
              <li key={l.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{l.name} {l.company && <span className="font-normal text-[var(--dim)]">· {l.company}</span>}</p>
                    <p className="text-xs text-[var(--dim)]">
                      {fmtMoney(l.estimatedValue, state.org.currency)} · status: <strong>{l.status}</strong>
                      {l.nextAction ? ` · next: ${l.nextAction}${l.nextActionDue ? ` by ${l.nextActionDue}` : ""}` : " · no next action set"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["contacted", "qualified", "unqualified"] as const).map((s) => (
                      <button key={s} className={btnGhost} disabled={!sell || l.status === s || update.isPending}
                        onClick={() => update.mutate({ leadId: l.id, status: s })}>
                        Mark {s}
                      </button>
                    ))}
                    <button className={btnGhost} disabled={!sell || l.status !== "qualified" || toDeal.isPending}
                      title={l.status !== "qualified" ? "Qualify the lead first" : "Create a deal from this lead"}
                      onClick={() => toDeal.mutate(l.id)}>
                      Create deal
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function PipelineView({ state, orgId, actorId }: { state: State; orgId: number; actorId: number }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["state"] });
  const sell = canSell(state.me.role);

  const create = useMutation({
    mutationFn: async () => await api.createDeal({ orgId, actorId, title: title.trim(), company: company.trim(), value: toMinor(value) }),
    onSuccess: () => { setTitle(""); setCompany(""); setValue(""); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const move = useMutation({
    mutationFn: async (v: { dealId: number; stage: "discovery" | "qualification" | "proposal" | "negotiation" | "won" | "lost" }) => await api.moveDealStage({ orgId, actorId, ...v }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const convert = useMutation({
    mutationFn: async (dealId: number) => await api.convertDealToProject({ orgId, actorId, dealId, idempotencyKey: newKey("convert") }),
    onSuccess: (r) => {
      setNotice(r.replayed ? `Already converted — project #${r.projectId} (safe replay, no duplicate created).` : `Converted to project #${r.projectId}.`);
      refresh();
    },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  return (
    <div>
      <form
        onSubmit={(e) => { e.preventDefault(); if (!title.trim()) { setErr("Deal title is required."); return; } setErr(""); create.mutate(); }}
        className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4"
      >
        <div className="min-w-44 flex-1">
          <label htmlFor="deal-title" className="text-xs font-semibold text-[var(--dim)]">Deal title *</label>
          <input id="deal-title" {...FIELDS.createDeal.title} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} disabled={!sell} />
        </div>
        <div className="min-w-36 flex-1">
          <label htmlFor="deal-company" className="text-xs font-semibold text-[var(--dim)]">Company</label>
          <input id="deal-company" {...FIELDS.createDeal.company} className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} disabled={!sell} />
        </div>
        <div className="w-36">
          <label htmlFor="deal-value" className="text-xs font-semibold text-[var(--dim)]">Value ({state.org.currency})</label>
          <input id="deal-value" type="number" min="0" className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} disabled={!sell} />
        </div>
        <button type="submit" className={btnPrimary} disabled={!sell || create.isPending}>{create.isPending ? "Saving…" : "Add deal"}</button>
      </form>
      {err && <p role="alert" className="mb-3 text-sm font-medium text-[var(--danger)]">{err}</p>}
      {notice && <p role="status" className="mb-3 rounded-lg border border-[var(--ok)]/40 bg-[var(--ok)]/10 px-3 py-2 text-sm font-medium text-[var(--ok)]">{notice}</p>}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {STAGES.map((stage) => {
          const deals = state.deals.filter((d) => d.stage === stage);
          return (
            <section key={stage} aria-label={`Stage ${stage}`} className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] p-2">
              <h3 className="px-1 py-1 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                {stage} · {deals.length} · {fmtMoney(deals.reduce((s, d) => s + d.value, 0), state.org.currency)}
              </h3>
              <div className="grid gap-2">
                {deals.length === 0 && <p className="px-1 py-2 text-xs text-[var(--dim)]">No deals</p>}
                {deals.map((d) => (
                  <article key={d.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_2px_8px_rgba(8,10,15,0.06)] transition hover:border-[var(--accent)] hover:shadow-[0_8px_20px_-8px_rgba(0,144,184,0.4)]">
                    <p className="text-sm font-semibold">{d.title}</p>
                    <p className="text-xs text-[var(--dim)]">{d.company} · {fmtMoney(d.value, state.org.currency)}</p>
                    <p className="mt-1 text-xs text-[var(--dim)]">{d.nextAction ? `Next: ${d.nextAction}${d.nextActionDue ? ` (${d.nextActionDue})` : ""}` : "No next action"}</p>
                    <label className="mt-2 block text-[11px] font-semibold text-[var(--dim)]" htmlFor={`stage-${d.id}`}>Move to stage</label>
                    <select id={`stage-${d.id}`} className="mt-0.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
                      value={d.stage} disabled={!sell || move.isPending}
                      onChange={(e) => move.mutate({ dealId: d.id, stage: e.target.value as "discovery" | "qualification" | "proposal" | "negotiation" | "won" | "lost" })}>
                      {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {d.stage === "won" && (
                      d.convertedProjectId ? (
                        <p className="mt-2 text-xs font-medium text-[var(--ok)]">Project #{d.convertedProjectId} created</p>
                      ) : (
                        <button className={`${btnPrimary} mt-2 w-full px-2 py-1.5 text-xs`} disabled={convert.isPending}
                          onClick={() => convert.mutate(d.id)}>
                          Convert to project
                        </button>
                      )
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
