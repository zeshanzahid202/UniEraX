import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";
import { LeadsView, PipelineView } from "./crm";
import { ProjectsView } from "./work";
import { InvoicesView } from "./finance";
import { AutopilotView } from "./autopilot";
import { AuditView, LedgerView, RoadmapView, TeamView } from "./admin";
import { ROLE_LABELS, fmtMoney, type State } from "./shared";

const FIELDS = actionFields<typeof Actions>();

type View = "dashboard" | "leads" | "pipeline" | "projects" | "invoices" | "autopilot" | "team" | "audit" | "roadmap" | "ledger";

const NAV: Array<{ id: View; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "leads", label: "Leads" },
  { id: "pipeline", label: "Pipeline" },
  { id: "projects", label: "Projects" },
  { id: "invoices", label: "Invoices" },
  { id: "autopilot", label: "Autopilot" },
  { id: "team", label: "Team & Settings" },
  { id: "audit", label: "Audit Trail" },
  { id: "roadmap", label: "Roadmap" },
  { id: "ledger", label: "P0 Ledger" },
];

const inputCls =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--text)] shadow-[inset_0_1px_2px_rgba(8,10,15,0.05)] transition focus:border-[var(--accent)]";
const btnPrimary =
  "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,144,184,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(0,144,184,0.4)] hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";
const btnCyan =
  "rounded-lg bg-[var(--gold)] px-4 py-2 text-sm font-bold text-[#241a00] shadow-[0_6px_18px_rgba(212,175,55,0.45)] transition hover:-translate-y-px hover:brightness-105 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";

function loadSession(): { orgId: number; actorId: number } | null {
  try {
    const raw = localStorage.getItem("business-os-session");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { orgId?: number; actorId?: number };
    if (typeof parsed.orgId === "number" && typeof parsed.actorId === "number") {
      return { orgId: parsed.orgId, actorId: parsed.actorId };
    }
  } catch { /* ignore */ }
  return null;
}

function Dashboard({ state, go }: { state: State; go: (v: View) => void }) {
  const d = state.dashboard;
  const cur = state.org.currency;
  const cards: Array<{ label: string; value: string; hint: string; tone?: string; view: View }> = [
    { label: "Collected (recorded payments)", value: fmtMoney(d.collected, cur), hint: "Sum of every payment in the payments ledger — nothing else feeds this number.", tone: "text-[var(--gold-text)]", view: "invoices" },
    { label: "Invoiced total", value: fmtMoney(d.invoicedTotal, cur), hint: "Issued + paid invoices, computed from stored line items.", view: "invoices" },
    { label: "Outstanding", value: fmtMoney(d.outstanding, cur), hint: "Balances still open on issued invoices.", view: "invoices" },
    { label: "Overdue amount", value: fmtMoney(d.overdueAmount, cur), hint: "Issued invoices past due date with a balance.", tone: d.overdueAmount > 0 ? "text-[var(--danger)]" : undefined, view: "invoices" },
    { label: "Open pipeline", value: fmtMoney(d.pipelineValue, cur), hint: `${d.openDeals} open deal(s) across all stages.`, view: "pipeline" },
    { label: "Won value", value: fmtMoney(d.wonValue, cur), hint: "Deals marked won.", tone: "text-[var(--ok)]", view: "pipeline" },
    { label: "Overdue tasks", value: String(d.overdueTasks), hint: "Tasks past due and not done.", tone: d.overdueTasks > 0 ? "text-[var(--danger)]" : undefined, view: "projects" },
    { label: "Autopilot approvals waiting", value: String(d.pendingApprovals), hint: "Draft actions that need a manager decision before anything runs.", view: "autopilot" },
  ];
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <button key={c.label} onClick={() => go(c.view)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-[0_18px_38px_-14px_rgba(0,144,184,0.45)]">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">{c.label}</p>
            <p className={`mt-1 text-2xl font-extrabold tabular-nums ${c.tone ?? ""}`}>{c.value}</p>
            <p className="mt-1 text-xs text-[var(--dim)]">{c.hint}</p>
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4" aria-label="Reconciliation check">
          <h2 className="text-base font-bold">Reconciliation check</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Collected must equal the sum of recorded payments, and invoiced must equal collected + outstanding +
            draft/void adjustments. These lines are computed live from the same tables:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm tabular-nums">
            <li className="flex justify-between"><span>Payments recorded</span><strong>{state.payments.length} · {fmtMoney(d.collected, cur)}</strong></li>
            <li className="flex justify-between"><span>Invoices issued/paid total</span><strong>{fmtMoney(d.invoicedTotal, cur)}</strong></li>
            <li className="flex justify-between"><span>Collected + outstanding</span><strong>{fmtMoney(d.collected + d.outstanding, cur)}</strong></li>
            <li className="flex justify-between border-t border-[var(--border)] pt-1.5">
              <span>Difference (collected side)</span>
              <strong className={d.invoicedTotal - (d.collected + d.outstanding) === 0 ? "text-[var(--ok)]" : "text-[var(--warn)]"}>
                {fmtMoney(d.invoicedTotal - (d.collected + d.outstanding), cur)}
                {d.invoicedTotal - (d.collected + d.outstanding) !== 0 ? " — fully-paid invoices' paid portion is inside collected; check invoice list" : " — reconciled"}
              </strong>
            </li>
          </ul>
        </section>
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4" aria-label="Recent activity">
          <h2 className="text-base font-bold">Recent activity</h2>
          {state.audit.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--dim)]">Nothing yet. Create a lead to start the lead-to-cash flow.</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {state.audit.slice(0, 8).map((a) => (
                <li key={a.id} className="flex justify-between gap-2">
                  <span><strong>{a.action}</strong> — {a.detail}</span>
                  <span className="shrink-0 text-xs text-[var(--dim)]">{new Date(a.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function LoginScreen({ onEnter }: { onEnter: (orgId: number, actorId: number) => void }) {
  const qc = useQueryClient();
  const boot = useQuery({ queryKey: ["bootstrap"], queryFn: () => api.getBootstrap({}) });
  const [orgName, setOrgName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [currency, setCurrency] = useState("PKR");
  const [err, setErr] = useState("");

  const createOrg = useMutation({
    mutationFn: async () => await api.createOrganization({ orgName: orgName.trim(), ownerName: ownerName.trim(), ownerEmail: ownerEmail.trim(), currency: currency.trim().toUpperCase() || "PKR" }),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["bootstrap"] }); onEnter(r.orgId, r.memberId); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const demo = useMutation({
    mutationFn: async () => await api.loadDemoWorkspace({}),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["bootstrap"] }); onEnter(r.orgId, r.memberId); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="h-1 bg-[linear-gradient(90deg,var(--accent),var(--gold))]" aria-hidden="true" />
      <div className="view-enter mx-auto max-w-3xl px-4 py-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">UniEraX · P0 MVP — not production-ready</p>
        <h1 className="mt-1 text-3xl font-extrabold">Business <span className="text-[var(--gold-text)]">OS</span></h1>
        <p className="mt-2 max-w-xl text-sm text-[var(--dim)]">
          Lead-to-cash for one company: leads, pipeline, projects, invoices, payments and an approval-gated
          Autopilot. Pick your workspace and member to sign in — organizations are fully isolated from each other.
        </p>
        {err && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-[var(--danger)]">{err}</p>}

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4" aria-label="Existing workspaces">
            <h2 className="text-base font-bold">Sign in to a workspace</h2>
            {boot.isPending && <p className="mt-3 text-sm text-[var(--dim)]">Loading workspaces…</p>}
            {boot.error && <p role="alert" className="mt-3 text-sm text-[var(--danger)]">Could not load workspaces. <button className="underline" onClick={() => boot.refetch()}>Retry</button></p>}
            {boot.data && boot.data.organizations.length === 0 && (
              <p className="mt-3 text-sm text-[var(--dim)]">No workspaces yet — create your company on the right, or open the labeled demo workspace.</p>
            )}
            {boot.data?.organizations.map((o) => (
              <div key={o.id} className="mt-4">
                <p className="text-sm font-bold">{o.name} {o.isDemo && <span className="ml-1 rounded bg-[var(--gold)] px-1.5 py-0.5 text-[10px] font-bold text-[#241a00]">DEMO DATA</span>}</p>
                <div className="mt-2 grid gap-1.5">
                  {o.members.filter((m) => m.active).map((m) => (
                    <button key={m.id} className="rounded-md border border-[var(--border)] px-3 py-2 text-left text-sm hover:border-[var(--accent)]"
                      onClick={() => onEnter(o.id, m.id)}>
                      {m.name} <span className="text-xs text-[var(--dim)]">· {ROLE_LABELS[m.role] ?? m.role}</span>
                    </button>
                  ))}
                  {o.members.filter((m) => m.active).length === 0 && <p className="text-xs text-[var(--dim)]">No active members.</p>}
                </div>
              </div>
            ))}
            <button className={btnCyan + " mt-5 w-full"} disabled={demo.isPending} onClick={() => { setErr(""); demo.mutate(); }}>
              {demo.isPending ? "Preparing demo…" : "Open demo workspace (labeled DEMO data)"}
            </button>
          </section>

          <form
            className="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4"
            aria-label="Create your company"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (orgName.trim().length < 2) { setErr("Company name needs at least 2 characters."); return; }
              if (ownerName.trim().length < 2) { setErr("Your name needs at least 2 characters."); return; }
              setErr(""); createOrg.mutate();
            }}
          >
            <h2 className="text-base font-bold">Create your company</h2>
            <div className="mt-3 grid gap-3">
              <div>
                <label htmlFor="org-name" className="text-xs font-semibold text-[var(--dim)]">Company name *</label>
                <input id="org-name" {...FIELDS.createOrganization.orgName} className={inputCls} value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="e.g. Your company" />
              </div>
              <div>
                <label htmlFor="owner-name" className="text-xs font-semibold text-[var(--dim)]">Your name (owner) *</label>
                <input id="owner-name" {...FIELDS.createOrganization.ownerName} className={inputCls} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="owner-email" className="text-xs font-semibold text-[var(--dim)]">Your email</label>
                <input id="owner-email" {...FIELDS.createOrganization.ownerEmail} className={inputCls} value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} />
              </div>
              <div>
                <label htmlFor="org-currency" className="text-xs font-semibold text-[var(--dim)]">Currency (ISO)</label>
                <input id="org-currency" {...FIELDS.createOrganization.currency} className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)} />
              </div>
              <button type="submit" className={btnPrimary} disabled={createOrg.isPending}>
                {createOrg.isPending ? "Creating…" : "Create company & sign in as owner"}
              </button>
              <p className="text-xs text-[var(--dim)]">Starts empty — no sample records are added to a real company workspace.</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const [session, setSession] = useState<{ orgId: number; actorId: number } | null>(() => loadSession());
  const [view, setView] = useState<View>("dashboard");
  const [navOpen, setNavOpen] = useState(false);

  const state = useQuery({
    queryKey: ["state", session?.orgId, session?.actorId],
    queryFn: () => api.getState({ orgId: session?.orgId ?? 0, actorId: session?.actorId ?? 0 }),
    enabled: session !== null,
  });

  useEffect(() => {
    if (state.error && session) {
      // Session points at a removed/deactivated member — fall back to login.
      localStorage.removeItem("business-os-session");
      setSession(null);
    }
  }, [state.error, session]);

  const enter = (orgId: number, actorId: number) => {
    localStorage.setItem("business-os-session", JSON.stringify({ orgId, actorId }));
    setSession({ orgId, actorId });
    setView("dashboard");
  };
  const signOut = () => {
    localStorage.removeItem("business-os-session");
    setSession(null);
  };

  if (!session) return <LoginScreen onEnter={enter} />;

  const s = state.data;
  let content: ReactNode;
  if (state.isPending) {
    content = <p className="py-16 text-center text-sm text-[var(--dim)]">Loading workspace…</p>;
  } else if (state.error) {
    content = (
      <div className="py-16 text-center">
        <p role="alert" className="text-sm font-medium text-[var(--danger)]">Could not load this workspace: {String(state.error)}</p>
        <button className={btnPrimary + " mt-3"} onClick={() => state.refetch()}>Retry</button>
      </div>
    );
  } else if (s) {
    const props = { state: s, orgId: session.orgId, actorId: session.actorId };
    content =
      view === "dashboard" ? <Dashboard state={s} go={setView} /> :
      view === "leads" ? <LeadsView {...props} /> :
      view === "pipeline" ? <PipelineView {...props} /> :
      view === "projects" ? <ProjectsView {...props} /> :
      view === "invoices" ? <InvoicesView {...props} /> :
      view === "autopilot" ? <AutopilotView {...props} /> :
      view === "team" ? <TeamView {...props} /> :
      view === "audit" ? <AuditView state={s} /> :
      view === "roadmap" ? <RoadmapView /> :
      <LedgerView />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="no-print bg-[var(--sidebar)] text-[var(--sidebar-text)] shadow-[4px_0_24px_rgba(8,10,15,0.18)] lg:sticky lg:top-0 lg:h-screen">
        <div className="h-1 bg-[linear-gradient(90deg,var(--accent-bright),var(--gold))]" aria-hidden="true" />
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div>
            <p className="text-base font-extrabold text-white">Business OS</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-bright)]">P0 MVP · UniEraX</p>
          </div>
          <button className="rounded-md border border-white/20 px-2.5 py-1.5 text-xs lg:hidden" aria-expanded={navOpen}
            onClick={() => setNavOpen(!navOpen)}>
            {navOpen ? "Close menu" : "Menu"}
          </button>
        </div>
        <nav aria-label="Main" className={`${navOpen ? "block" : "hidden"} px-2 pb-4 lg:block`}>
          {NAV.map((n) => (
            <button key={n.id}
              className={`mb-0.5 block w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition hover:translate-x-0.5 ${view === n.id ? "bg-[var(--accent-bright)] font-bold text-[#03222e] shadow-[0_0_18px_rgba(0,217,255,0.4)]" : "hover:bg-white/10"}`}
              aria-current={view === n.id ? "page" : undefined}
              onClick={() => { setView(n.id); setNavOpen(false); }}>
              {n.label}
              {n.id === "autopilot" && s && s.dashboard.pendingApprovals > 0 && (
                <span className="ml-2 rounded-full bg-[var(--accent-bright)] px-1.5 py-0.5 text-[10px] font-bold text-[#062a3a]">{s.dashboard.pendingApprovals}</span>
              )}
            </button>
          ))}
          <div className="mt-4 border-t border-white/10 px-3 pt-3 text-xs">
            {s ? (
              <>
                <p className="font-bold text-white">{s.org.name}</p>
                <p>{s.me.name} · {ROLE_LABELS[s.me.role] ?? s.me.role}</p>
                {s.org.isDemo && <p className="mt-1 inline-block rounded bg-[var(--gold)] px-1.5 py-0.5 text-[10px] font-bold text-[#241a00]">DEMO DATA</p>}
              </>
            ) : <p>Loading…</p>}
            <button className="mt-3 block rounded-md border border-white/20 px-3 py-1.5 text-xs" onClick={signOut}>Switch workspace / sign out</button>
          </div>
        </nav>
      </aside>
      <main className="px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
          <h1 className="text-xl font-extrabold">{NAV.find((n) => n.id === view)?.label}</h1>
          <p className="text-xs text-[var(--dim)]">P0 MVP — reliability, privacy, security and buyer gates have not been passed; do not treat as production-ready.</p>
        </header>
        <div key={view} className="view-enter">
          {content}
        </div>
      </main>
    </div>
  );
}
