import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";
import { ROLE_LABELS, type State } from "./shared";

const FIELDS = actionFields<typeof Actions>();
const inputCls =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--text)] shadow-[inset_0_1px_2px_rgba(8,10,15,0.05)] transition focus:border-[var(--accent)]";
const btnPrimary =
  "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,144,184,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(0,144,184,0.4)] hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";
const btnGhost =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50";
const ROLES = Object.keys(ROLE_LABELS);

export function TeamView({ state, orgId, actorId }: { state: State; orgId: number; actorId: number }) {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [companyName, setCompanyName] = useState(state.org.name);
  const [currency, setCurrency] = useState(state.org.currency);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["state"] });
  const canInvite = state.me.role === "owner" || state.me.role === "hr_ops";
  const isOwner = state.me.role === "owner";

  const invite = useMutation({
    mutationFn: async () => await api.inviteMember({ orgId, actorId, name: name.trim(), email: email.trim(), role: role as never }),
    onSuccess: () => { setName(""); setEmail(""); setNotice("Member added. They can sign in from the workspace login screen."); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const updateMember = useMutation({
    mutationFn: async (v: { memberId: number; role?: string; active?: boolean }) =>
      await api.setMemberRole({ orgId, actorId, memberId: v.memberId, role: v.role as never, active: v.active }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const saveCompany = useMutation({
    mutationFn: async () => await api.updateCompanyProfile({ orgId, actorId, name: companyName.trim(), currency: currency.trim().toUpperCase() }),
    onSuccess: () => { setNotice("Company profile saved."); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="grid h-fit gap-6">
        <form
          onSubmit={(e: FormEvent) => { e.preventDefault(); if (!name.trim()) { setErr("Member name is required."); return; } setErr(""); invite.mutate(); }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4"
        >
          <h2 className="text-base font-bold">Invite team member</h2>
          {!canInvite && <p className="mt-1 text-xs text-[var(--warn)]">Only the owner or HR/operations can invite members.</p>}
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="tm-name" className="text-xs font-semibold text-[var(--dim)]">Name *</label>
              <input id="tm-name" {...FIELDS.inviteMember.name} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} disabled={!canInvite} />
            </div>
            <div>
              <label htmlFor="tm-email" className="text-xs font-semibold text-[var(--dim)]">Email</label>
              <input id="tm-email" {...FIELDS.inviteMember.email} className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} disabled={!canInvite} />
            </div>
            <div>
              <label htmlFor="tm-role" className="text-xs font-semibold text-[var(--dim)]">Role</label>
              <select id="tm-role" className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} disabled={!canInvite}>
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </div>
            <button type="submit" className={btnPrimary} disabled={!canInvite || invite.isPending}>Add member</button>
          </div>
        </form>

        <form
          onSubmit={(e: FormEvent) => { e.preventDefault(); setErr(""); saveCompany.mutate(); }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4"
        >
          <h2 className="text-base font-bold">Company profile</h2>
          {!isOwner && <p className="mt-1 text-xs text-[var(--warn)]">Only the owner can edit the company profile.</p>}
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="co-name" className="text-xs font-semibold text-[var(--dim)]">Company name</label>
              <input id="co-name" {...FIELDS.updateCompanyProfile.name} className={inputCls} value={companyName} onChange={(e) => setCompanyName(e.target.value)} disabled={!isOwner} />
            </div>
            <div>
              <label htmlFor="co-currency" className="text-xs font-semibold text-[var(--dim)]">Currency (ISO code)</label>
              <input id="co-currency" {...FIELDS.updateCompanyProfile.currency} className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)} disabled={!isOwner} />
            </div>
            <button type="submit" className={btnPrimary} disabled={!isOwner || saveCompany.isPending}>Save profile</button>
          </div>
        </form>
        {err && <p role="alert" className="text-sm font-medium text-[var(--danger)]">{err}</p>}
        {notice && <p role="status" className="text-sm text-[var(--ok)]">{notice}</p>}
      </div>

      <div className="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)]">
        <h2 className="border-b border-[var(--border)] px-4 py-3 text-base font-bold">Team ({state.members.length})</h2>
        <ul className="divide-y divide-[var(--border)]">
          {state.members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div>
                <p className="text-sm font-semibold">{m.name} {m.id === state.me.id && <span className="text-xs text-[var(--accent)]">(you)</span>}</p>
                <p className="text-xs text-[var(--dim)]">{m.email || "no email"} · {m.active ? "active" : "deactivated"}</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`role-${m.id}`}>Role for {m.name}</label>
                <select id={`role-${m.id}`} className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs"
                  value={m.role} disabled={!isOwner || updateMember.isPending}
                  title={!isOwner ? "Only the owner can change roles" : "Change role"}
                  onChange={(e) => updateMember.mutate({ memberId: m.id, role: e.target.value })}>
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
                <button className={btnGhost} disabled={!isOwner || m.id === state.me.id || updateMember.isPending}
                  title={m.id === state.me.id ? "You cannot deactivate yourself" : "Toggle active"}
                  onClick={() => updateMember.mutate({ memberId: m.id, active: !m.active })}>
                  {m.active ? "Deactivate" : "Reactivate"}
                </button>
              </div>
            </li>
          ))}
        </ul>
        <p className="px-4 py-3 text-xs text-[var(--dim)]">
          Roles are enforced on the server for every action — for example, a sales rep's payment request is rejected
          by the server even if the button were visible.
        </p>
      </div>
    </div>
  );
}

export function AuditView({ state }: { state: State }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)]">
      <h2 className="border-b border-[var(--border)] px-4 py-3 text-base font-bold">Audit trail</h2>
      {state.audit.length === 0 ? (
        <p className="px-4 py-8 text-sm text-[var(--dim)]">No activity recorded yet. Every create, payment, approval and execution writes an entry here.</p>
      ) : (
        <ul className="divide-y divide-[var(--border)]">
          {state.audit.map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 px-4 py-2 text-sm">
              <span><strong>{a.action}</strong> · {a.entity}{a.entityId ? ` #${a.entityId}` : ""} — {a.detail}</span>
              <span className="text-xs text-[var(--dim)]">{new Date(a.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function RoadmapView() {
  const items = [
    { name: "Full ERP & double-entry accounting", phase: "P1 — Roadmap" },
    { name: "HR suite (attendance, payroll, leave)", phase: "P1 — Roadmap" },
    { name: "Inventory & supply chain", phase: "P2 — Roadmap" },
    { name: "Marketing campaigns & email", phase: "P2 — Roadmap" },
    { name: "BI dashboards & custom reports", phase: "P2 — Roadmap" },
    { name: "Visual automation workflow engine", phase: "P2 — Roadmap" },
    { name: "Real payment gateway & AI provider integrations", phase: "Roadmap — requires provider accounts and keys" },
  ];
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4">
      <h2 className="text-base font-bold">Roadmap — not built yet</h2>
      <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">
        These modules are planned for later phases. They are listed here honestly as roadmap items — there are no
        placeholder screens or fake versions of them in this MVP.
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.name} className="rounded-md border border-dashed border-[var(--border)] px-3 py-2">
            <p className="text-sm font-semibold">{i.name}</p>
            <p className="text-xs font-medium text-[var(--warn)]">{i.phase}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LedgerView() {
  const qc = useQueryClient();
  const ledger = useQuery({ queryKey: ["ledger"], queryFn: () => api.listLedger({}) });
  const setStatus = useMutation({
    mutationFn: async (v: { id: number; status: "planned" | "implemented" | "tested" | "blocked" | "deferred" }) =>
      await api.setLedgerStatus(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ledger"] }),
  });
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)]">
      <h2 className="border-b border-[var(--border)] px-4 py-3 text-base font-bold">P0 task ledger</h2>
      <p className="px-4 pt-3 text-sm text-[var(--dim)]">Every P0 requirement from the blueprint, with its current status. Update a status as you verify each item.</p>
      {ledger.isPending && <p className="px-4 py-6 text-sm text-[var(--dim)]">Loading ledger…</p>}
      {ledger.error && <p role="alert" className="px-4 py-6 text-sm text-[var(--danger)]">Could not load the ledger: {String(ledger.error)}</p>}
      {ledger.data && (
        <ul className="divide-y divide-[var(--border)]">
          {ledger.data.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <div>
                <p className="text-sm font-medium">{item.requirement}</p>
                <p className="text-xs text-[var(--dim)]">{item.note}</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--dim)]" htmlFor={`ledger-${item.id}`}>
                Status
                <select id={`ledger-${item.id}`} className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-xs"
                  value={item.status} disabled={setStatus.isPending}
                  onChange={(e) => setStatus.mutate({ id: item.id, status: e.target.value as never })}>
                  {["planned", "implemented", "tested", "blocked", "deferred"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
