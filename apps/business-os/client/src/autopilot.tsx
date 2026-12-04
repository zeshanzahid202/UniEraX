import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { canDecideAutopilot, type State } from "./shared";

const btnPrimary =
  "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,144,184,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(0,144,184,0.4)] hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";
const btnGhost =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50";

function pretty(json: string): string {
  try {
    return JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    return json;
  }
}

export function AutopilotView({ state, orgId, actorId }: { state: State; orgId: number; actorId: number }) {
  const qc = useQueryClient();
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["state"] });
  const decide = canDecideAutopilot(state.me.role);

  const scan = useMutation({
    mutationFn: async () => await api.runAutopilotScan({ orgId, actorId }),
    onSuccess: (r) => {
      setNotice(`Scan complete: ${r.findings} finding(s), ${r.created} new draft action(s). Findings already drafted are not duplicated.`);
      refresh();
    },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const decideMut = useMutation({
    mutationFn: async (v: { actionId: number; decision: "approved" | "rejected" }) =>
      await api.decideAutopilotAction({ orgId, actorId, ...v }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const exec = useMutation({
    mutationFn: async (actionId: number) => await api.executeAutopilotAction({ orgId, actorId, actionId }),
    onSuccess: (r) => {
      setNotice(r.replayed ? `Already executed — stored result replayed, nothing ran twice: ${r.result}` : `Executed: ${r.result}`);
      refresh();
    },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  const sevColor = (s: string) =>
    s === "high" ? "text-[var(--danger)]" : s === "medium" ? "text-[var(--warn)]" : "text-[var(--dim)]";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4">
        <div>
          <h2 className="text-base font-bold">Business Autopilot</h2>
          <p className="max-w-2xl text-sm text-[var(--dim)]">
            Rules-based detection over your real records — no external AI is connected. Every draft carries its
            evidence and the exact payload that would run. Nothing executes without an authorized approval, a
            rejected action can never execute, and execution happens exactly once per action.
          </p>
          {!decide && <p className="mt-1 text-xs text-[var(--warn)]">Your role ({state.me.role}) can view findings but cannot approve, reject or execute — a manager, finance or the owner must decide.</p>}
        </div>
        <button className={btnPrimary} disabled={scan.isPending} onClick={() => { setErr(""); scan.mutate(); }}>
          {scan.isPending ? "Scanning…" : "Run scan now"}
        </button>
      </div>
      {err && <p role="alert" className="mb-3 text-sm font-medium text-[var(--danger)]">{err}</p>}
      {notice && <p role="status" className="mb-3 rounded-lg border border-[var(--ok)]/40 bg-[var(--ok)]/10 px-3 py-2 text-sm font-medium text-[var(--ok)]">{notice}</p>}

      {state.autopilot.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] px-4 py-8 text-sm text-[var(--dim)]">
          No Autopilot findings yet. Run a scan — it checks for overdue invoices, stale deals, overdue tasks and
          records with no next action.
        </p>
      ) : (
        <ul className="grid gap-3">
          {state.autopilot.map((a) => (
            <li key={a.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{a.title}</p>
                  <p className="text-xs text-[var(--dim)]">
                    {a.kind} · source {a.sourceType} #{a.sourceId} · severity{" "}
                    <strong className={sevColor(a.severity)}>{a.severity}</strong> · status <strong>{a.status}</strong> ·{" "}
                    {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {a.status === "pending" && (
                    <>
                      <button className={btnGhost} disabled={!decide || decideMut.isPending}
                        title={!decide ? "Your role cannot approve" : "Approve this exact payload"}
                        onClick={() => decideMut.mutate({ actionId: a.id, decision: "approved" })}>Approve</button>
                      <button className={btnGhost} disabled={!decide || decideMut.isPending}
                        title={!decide ? "Your role cannot reject" : "Reject — this action will never execute"}
                        onClick={() => decideMut.mutate({ actionId: a.id, decision: "rejected" })}>Reject</button>
                    </>
                  )}
                  {(a.status === "approved" || a.status === "failed") && (
                    <button className={btnPrimary} disabled={!decide || exec.isPending}
                      onClick={() => exec.mutate(a.id)}>
                      {a.status === "failed" ? "Retry execution" : "Execute now"}
                    </button>
                  )}
                  {a.status === "executed" && (
                    <button className={btnGhost} disabled={!decide || exec.isPending}
                      title="Re-running returns the stored result — the action does not run twice"
                      onClick={() => exec.mutate(a.id)}>Re-run (safe replay)</button>
                  )}
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Evidence</h3>
                  <pre className="mt-1 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-2 text-[11px] leading-relaxed">{pretty(a.evidence)}</pre>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">Draft action payload (exact)</h3>
                  <pre className="mt-1 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-2 text-[11px] leading-relaxed">{pretty(a.payload)}</pre>
                </div>
              </div>
              {a.result && (
                <p className={`mt-2 text-sm ${a.status === "failed" ? "text-[var(--danger)]" : "text-[var(--ok)]"}`}>
                  {a.status === "failed" ? "Failure: " : "Result: "}{a.result}
                </p>
              )}
              {a.status === "rejected" && <p className="mt-2 text-sm text-[var(--dim)]">Rejected — this action will not execute.</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
