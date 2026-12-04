// Agent Command Center — the founder's LEGACY AI agent team inside the
// admin panel. SUPERSEDED on 1 Dec 2026 by the UniEraX AIX-650 registry
// (650 bots in the dedicated Bots Workspace, client/src/bots.tsx), which
// is now the single source of truth. This roster is kept as history.
//
// 150 agents in 15 divisions, each division led by a Team Leader with nine
// agents under them. Every agent carries one trained skill, a mandate and
// a role knowledge pack the founder can edit (Training) — and agents RUN
// inside this website: "Run agent" (or auto-run on issue) makes the agent
// do the work with the site's own built-in AI and stores the finished
// deliverable on the task. No external or paid agent service is called.
//
// The founder commands by typing — the fully independent path. There
// is NO microphone input anywhere in UniEraX: browser speech
// recognition is NOT on-device (it streams audio to the browser
// vendor's cloud speech service), and the founder has rejected
// third-party cloud APIs outright, so the recognition path was removed
// entirely rather than left behind an opt-in. Voice commands arrive
// only with UniEraX's own local on-device voice engine. Spoken
// confirmations use the device's own text-to-speech.
//
// Honesty rule: a deliverable is work produced in-panel — drafts, plans,
// audits, copy, briefs. Anything that needs the founder's connected
// accounts (sending an email, posting) is prepared here and marked as the
// step that needs his account; it is never claimed as already sent.

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { FOUNDER, formatDateTime } from "./shared";

const FIELDS = actionFields<typeof Actions>();

type Agent = ApiResponse<typeof api, "adminListAgents">["agents"][number];
type AgentTask = ApiResponse<typeof api, "adminListAgentTasks">["tasks"][number];

/* ---- on-device spoken replies (device text-to-speech only) ---- */

function speak(text: string) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02;
    window.speechSynthesis.speak(u);
  } catch {
    // voice reply is a nicety — never block the command flow
  }
}

const AGENT_STATUS_META: Record<Agent["status"], { label: string; classes: string }> = {
  ready: {
    label: "Ready",
    classes: "border-[rgba(255,195,0,0.5)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  standby: {
    label: "Standby",
    classes: "border-[rgba(255,255,255,0.3)] text-[#f5f0e6] bg-[rgba(255,255,255,0.05)]",
  },
  paused: {
    label: "Paused",
    classes: "border-[rgba(168,159,141,0.5)] text-[#c9c0ab] bg-[rgba(168,159,141,0.08)]",
  },
};

const TASK_STATUS_META: Record<AgentTask["status"], { label: string; classes: string }> = {
  queued: {
    label: "Queued",
    classes: "border-[rgba(255,195,0,0.5)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  in_progress: {
    label: "In progress",
    classes: "border-[rgba(255,255,255,0.4)] text-[#f5f0e6] bg-[rgba(255,255,255,0.06)]",
  },
  done: {
    label: "Done",
    classes: "border-[#ffc300] text-[#171106] bg-[#ffc300]",
  },
  cancelled: {
    label: "Cancelled",
    classes: "border-[rgba(168,159,141,0.5)] text-[#c9c0ab] bg-[rgba(168,159,141,0.08)]",
  },
};

function errText(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}

/* ---------------- command center ---------------- */

function CommandCenter({ agents }: { agents: Agent[] }) {
  const queryClient = useQueryClient();
  const [division, setDivision] = useState("");
  const [agentId, setAgentId] = useState("");
  const [command, setCommand] = useState("");
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [autoRun, setAutoRun] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [issued, setIssued] = useState("");

  const divisions = useMemo(
    () => [...new Set(agents.map((a) => a.division))],
    [agents],
  );
  const divisionAgents = useMemo(
    () => (division ? agents.filter((a) => a.division === division) : agents),
    [agents, division],
  );

  const issue = useMutation({
    mutationFn: async () =>
      await api.issueAgentCommand({
        ...(agentId ? { agent_id: Number(agentId) } : {}),
        division: agentId ? "" : division,
        command: command.trim(),
        source: "text",
      }),
    onSuccess: async (res) => {
      setError("");
      setCommand("");
      void queryClient.invalidateQueries({ queryKey: ["admin-agent-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (autoRun) {
        setIssued(`Command sent to ${res.assigned_to} — agent is working on it now…`);
        if (voiceReplies) speak(`Working on it, Founder. ${res.assigned_to} has your command.`);
        setRunning(true);
        try {
          await api.runAgentTask({ id: res.id });
          setIssued(`Done — ${res.assigned_to} finished. The deliverable is in the queue below.`);
          if (voiceReplies) speak("Done, Founder. The work is ready in the queue.");
        } catch (e) {
          setIssued(`Command queued for ${res.assigned_to}.`);
          setError(e instanceof Error ? e.message : "The run did not complete — the command stays queued.");
        } finally {
          setRunning(false);
          void queryClient.invalidateQueries({ queryKey: ["admin-agent-tasks"] });
          void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
        }
      } else {
        setIssued(`Command queued for ${res.assigned_to}.`);
        if (voiceReplies) speak(`Command queued for ${res.assigned_to}.`);
      }
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!command.trim()) return setError("Write a command first.");
    issue.mutate();
  }

  return (
    <section className="glass-gold rounded-3xl p-5 sm:p-6" aria-label="Agent command center">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono-label text-[11px] font-bold tracking-[0.22em] text-[#ffc300] uppercase">
            Founder Command Center
          </p>
          <h3 className="font-display text-3d mt-1.5 text-lg font-bold">
            Command the team, <span className="sig-text">Founder</span>
          </h3>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
            Type one command and the agent you choose does the work right
            here — drafting, planning, auditing, writing — from its trained
            knowledge, with a spoken confirmation generated on your device.
            Runs use this website's built-in AI: no outside agent platform,
            no per-agent cost.
          </p>
        </div>
        <span className="evidence evidence-implemented">Agents run in-site</span>
      </div>

      <form onSubmit={submit} className="mt-5" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cc-division" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Division
            </label>
            <select
              id="cc-division"
              className="field"
              value={division}
              onChange={(e) => {
                setDivision(e.target.value);
                setAgentId("");
              }}
              aria-label="Command division"
            >
              <option value="">Whole agent team</option>
              {divisions.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cc-agent" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Specific agent <span className="font-normal">(optional — blank = whole division)</span>
            </label>
            <select
              id="cc-agent"
              className="field"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              aria-label="Command a specific agent"
            >
              <option value="">Division takes it</option>
              {divisionAgents.map((a) => (
                <option key={a.id} value={a.id}>{a.code} · {a.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor="cc-command" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Your command
          </label>
          <textarea
            id="cc-command"
            className="field w-full"
            rows={3}
            placeholder="e.g. Draft this week's LinkedIn content plan."
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            {...FIELDS.issueAgentCommand.command}
          />
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
            Commands are typed — the fully independent path. There is no
            microphone input here: the only voice path a browser offers
            streams audio to the browser vendor's cloud speech service, and
            UniEraX does not use third-party cloud APIs. Voice commands
            arrive only with UniEraX's own local on-device voice engine.
            Spoken confirmations below are generated on your device.
          </p>
        </div>

        <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
          <input
            type="checkbox"
            checked={autoRun}
            onChange={(e) => setAutoRun(e.target.checked)}
            className="h-5 w-5 accent-[#ffc300]"
            aria-label="Run the agent automatically right away"
          />
          Run automatically — the agent does the work immediately, not just queues it
        </label>
        <label className="mt-1 flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
          <input
            type="checkbox"
            checked={voiceReplies}
            onChange={(e) => setVoiceReplies(e.target.checked)}
            className="h-5 w-5 accent-[#ffc300]"
            aria-label="Speak confirmations aloud"
          />
          Voice replies — the system speaks each confirmation back (Jarvis-style)
        </label>

        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">{error}</p>
        ) : null}
        {issued ? (
          <p role="status" className="mt-3 text-sm font-semibold text-[#ffc300]">{issued}</p>
        ) : null}

        <button
          type="submit"
          disabled={issue.isPending || running}
          className="btn-gold mt-4 w-full rounded-xl px-5 py-3 text-sm sm:w-auto sm:px-8"
        >
          {running ? "Agent working…" : issue.isPending ? "Sending…" : autoRun ? "Issue & Run Command →" : "Queue Command →"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          How it works: the agent produces the finished deliverable here —
          drafts, plans, audits, copy, briefs — from its trained knowledge.
          A step that needs your own account (sending an email, posting,
          paying) is prepared in full and clearly marked; it is never
          claimed as already sent.
        </p>
      </form>
    </section>
  );
}

/* ---------------- task queue ---------------- */

function TaskQueue() {
  const queryClient = useQueryClient();
  const tasks = useQuery({
    queryKey: ["admin-agent-tasks"],
    queryFn: () => api.adminListAgentTasks({ limit: 100 }),
  });

  const setStatus = useMutation({
    mutationFn: async (v: { id: number; status: AgentTask["status"] }) =>
      await api.setAgentTaskStatus({ id: v.id, status: v.status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-agent-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => window.dispatchEvent(new CustomEvent("admin-error", { detail: errText(e) })),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteAgentTask({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-agent-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => window.dispatchEvent(new CustomEvent("admin-error", { detail: errText(e) })),
  });
  const run = useMutation({
    mutationFn: async (id: number) => await api.runAgentTask({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-agent-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => window.dispatchEvent(new CustomEvent("admin-error", { detail: errText(e) })),
  });

  const rows = tasks.data?.tasks ?? [];
  return (
    <section className="glass mt-6 rounded-3xl p-5 sm:p-6" aria-label="Command queue">
      <h3 className="font-display text-base font-bold">
        Command queue{" "}
        <span className="sig-text">· {rows.filter((t) => t.status === "queued" || t.status === "in_progress").length} open</span>
      </h3>
      {tasks.isPending ? (
        <p className="mt-3 text-sm text-[var(--dim)]">Loading the queue…</p>
      ) : tasks.error ? (
        <p className="mt-3 text-sm font-semibold text-[#ff9d7a]">{errText(tasks.error)}</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
          No commands yet. Issue the first one above — try: “Research three
          open-source tools for the Creator Engine and report licences.”
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((t) => {
            const meta = TASK_STATUS_META[t.status];
            return (
              <li key={t.id} className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ${meta.classes}`}>
                    {meta.label}
                  </span>
                  <span className="text-xs font-bold text-[#ffc300]">{t.agent_label}</span>
                  <span className="text-xs text-[var(--dim)]">
                    {t.source === "voice" ? "voice command" : "typed"} · {formatDateTime(t.created_at)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{t.command}</p>
                {t.result_note ? (
                  <div className="mt-2 max-h-96 overflow-y-auto rounded-xl bg-[rgba(255,195,0,0.06)] px-3 py-2.5 text-sm whitespace-pre-wrap text-[var(--dim)]">
                    <span className="font-bold text-[var(--text)]">Deliverable: </span>
                    {t.result_note}
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {t.status === "queued" || t.status === "in_progress" ? (
                    <button
                      type="button"
                      disabled={run.isPending}
                      onClick={() => run.mutate(t.id)}
                      className="btn-sig rounded-lg px-3.5 py-1.5 text-xs"
                      aria-label={`Run agent for command ${t.id}`}
                    >
                      {run.isPending ? "Agent working…" : "▶ Run agent now"}
                    </button>
                  ) : null}
                  <label className="sr-only" htmlFor={`task-status-${t.id}`}>Status for command {t.id}</label>
                  <select
                    id={`task-status-${t.id}`}
                    className="field w-auto py-1.5 text-xs font-bold"
                    value={t.status}
                    onChange={(e) =>
                      setStatus.mutate({ id: t.id, status: e.target.value as AgentTask["status"] })
                    }
                    aria-label={`Set status of command ${t.id}`}
                  >
                    <option value="queued">Queued</option>
                    <option value="in_progress">In progress</option>
                    <option value="done">Done</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <ResultNote task={t} />
                  <button
                    type="button"
                    disabled={del.isPending}
                    onClick={() => del.mutate(t.id)}
                    className="rounded-lg border border-[rgba(255,120,90,0.4)] px-3 py-1.5 text-xs font-bold text-[#ff9d7a]"
                    aria-label={`Delete command ${t.id}`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function ResultNote({ task }: { task: AgentTask }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(task.result_note);
  const save = useMutation({
    mutationFn: async () =>
      await api.setAgentTaskStatus({
        id: task.id,
        status: task.status,
        result_note: note.trim(),
      }),
    onSuccess: () => {
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["admin-agent-tasks"] });
    },
    onError: (e) => window.dispatchEvent(new CustomEvent("admin-error", { detail: errText(e) })),
  });
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setNote(task.result_note);
          setOpen(true);
        }}
        className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
      >
        {task.result_note ? "Edit result" : "Record result"}
      </button>
    );
  }
  return (
    <span className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
      <input
        className="field min-w-52 flex-1 py-1.5 text-xs"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="What actually happened — links, counts, outcome"
        aria-label={`Result note for command ${task.id}`}
        {...FIELDS.setAgentTaskStatus.result_note}
      />
      <button
        type="button"
        disabled={save.isPending}
        onClick={() => save.mutate()}
        className="btn-gold rounded-lg px-3 py-1.5 text-xs"
      >
        {save.isPending ? "Saving…" : "Save"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
      >
        Cancel
      </button>
    </span>
  );
}

/* ---------------- training editor ---------------- */

function TrainingEditor({ agent }: { agent: Agent }) {
  const queryClient = useQueryClient();
  const [knowledge, setKnowledge] = useState(agent.knowledge);
  const [custom, setCustom] = useState(agent.custom_instructions);
  const [saved, setSaved] = useState(false);
  const save = useMutation({
    mutationFn: async () =>
      await api.updateAgentTraining({
        id: agent.id,
        knowledge: knowledge.trim(),
        custom_instructions: custom.trim(),
      }),
    onSuccess: () => {
      setSaved(true);
      void queryClient.invalidateQueries({ queryKey: ["admin-agents"] });
    },
    onError: (e) => window.dispatchEvent(new CustomEvent("admin-error", { detail: errText(e) })),
  });
  return (
    <div className="pop-in mt-3 rounded-xl border border-[rgba(31,169,127,0.35)] bg-[rgba(31,169,127,0.05)] p-3">
      <p className="text-xs font-bold tracking-wide text-[var(--signature)] uppercase">
        Train this agent — your knowledge, its brain
      </p>
      <label className="mt-2.5 block text-xs font-semibold text-[var(--dim)]" htmlFor={`kn-${agent.id}`}>
        Role knowledge pack
      </label>
      <textarea
        id={`kn-${agent.id}`}
        className="field mt-1 text-xs"
        rows={5}
        value={knowledge}
        onChange={(e) => { setKnowledge(e.target.value); setSaved(false); }}
        {...FIELDS.updateAgentTraining.knowledge}
      />
      <label className="mt-2.5 block text-xs font-semibold text-[var(--dim)]" htmlFor={`ci-${agent.id}`}>
        Your custom instructions (style, rules, examples)
      </label>
      <textarea
        id={`ci-${agent.id}`}
        className="field mt-1 text-xs"
        rows={3}
        placeholder="e.g. Always write in Roman Urdu + English mix. Never quote a price without my approval."
        value={custom}
        onChange={(e) => { setCustom(e.target.value); setSaved(false); }}
        {...FIELDS.updateAgentTraining.custom_instructions}
      />
      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          disabled={save.isPending}
          onClick={() => save.mutate()}
          className="btn-sig rounded-lg px-3.5 py-1.5 text-xs"
        >
          {save.isPending ? "Saving…" : "Save training"}
        </button>
        {saved ? <span className="text-xs font-bold text-[var(--signature)]" role="status">Trained ✓ — applies on the next run</span> : null}
      </div>
    </div>
  );
}

/* ---------------- hierarchy ---------------- */

function Hierarchy({ agents }: { agents: Agent[] }) {
  const divisions = useMemo(() => {
    const map = new Map<string, Agent[]>();
    for (const a of agents) {
      const list = map.get(a.division) ?? [];
      list.push(a);
      map.set(a.division, list);
    }
    return [...map.entries()];
  }, [agents]);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="mt-8" aria-label="Team hierarchy">
      <h3 className="font-display text-3d text-lg font-bold">
        The hierarchy — <span className="sig-text">Founder → Team Leaders → Agents</span>
      </h3>
      <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">
        You sit at the top. Every division has one Team Leader who takes
        your command, splits it across their nine agents, and reports back
        one combined result. Tap a division to see its chain.
      </p>
      <div className="glass-gold mt-4 flex items-center gap-3 rounded-2xl px-4 py-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ffd23e,#ffb800)] font-display text-sm font-bold text-[#171106]">Z</span>
        <div>
          <p className="font-display text-sm font-bold">{FOUNDER.name} — Founder & CEO</p>
          <p className="text-xs text-[var(--dim)]">Commands all {divisions.length} Team Leaders · Admin access: founder only</p>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {divisions.map(([division, members]) => {
          const leader = members.find((m) => m.is_leader) ?? members[0];
          const isOpen = open === division;
          return (
            <article key={division} className="glass rounded-2xl p-4">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : division)}
                aria-expanded={isOpen}
                className="block w-full text-left"
              >
                <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">{division}</p>
                {leader ? (
                  <>
                    <p className="font-display mt-1.5 text-sm font-bold">
                      <span className="sig-text">★ Team Leader</span> · {leader.code}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold">{leader.name.replace(" — Team Leader", "")}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{leader.skill}</p>
                  </>
                ) : null}
                <p className="mt-2 text-xs font-bold text-[#ffc300]">
                  {members.length - 1} agents under this leader {isOpen ? "↑" : "↓"}
                </p>
              </button>
              {isOpen ? (
                <ul className="pop-in mt-2 space-y-1.5 border-t border-[rgba(255,255,255,0.08)] pt-2.5">
                  {members.filter((m) => m.id !== leader?.id).map((m) => (
                    <li key={m.id} className="flex items-baseline gap-2 text-xs">
                      <span className="mono-label font-bold text-[#ffc300]">{m.code}</span>
                      <span className="font-semibold">{m.name}</span>
                      <span className="text-[var(--dim)]">→ reports to {m.reports_to || leader?.code}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- roster ---------------- */

function Roster({ agents }: { agents: Agent[] }) {
  const queryClient = useQueryClient();
  const [division, setDivision] = useState("All divisions");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const divisions = useMemo(
    () => ["All divisions", ...new Set(agents.map((a) => a.division))],
    [agents],
  );
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agents.filter((a) => {
      if (division !== "All divisions" && a.division !== division) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.skill.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q)
      );
    });
  }, [agents, division, search]);

  const setStatus = useMutation({
    mutationFn: async (v: { id: number; status: Agent["status"] }) =>
      await api.setAgentStatus({ id: v.id, status: v.status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-agents"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => window.dispatchEvent(new CustomEvent("admin-error", { detail: errText(e) })),
  });

  return (
    <section className="mt-8" aria-label="Agent roster">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-3d text-lg font-bold">
            The roster — <span className="sig-text">{agents.length} agents</span>
          </h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Every agent carries one trained skill and one mandate. Tap an
            agent for its full mandate.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="agent-search" className="sr-only">Search agents</label>
          <input
            id="agent-search"
            className="field"
            placeholder="Search name, skill, code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter agents by division">
        {divisions.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={division === d}
            onClick={() => setDivision(d)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap ${
              division === d ? "btn-gold" : "btn-ghost"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <p className="mt-3 text-xs font-semibold text-[var(--dim)]" role="status">
        Showing {filtered.length} of {agents.length} agents
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((a) => {
          const meta = AGENT_STATUS_META[a.status];
          const isOpen = expanded === a.id;
          return (
            <article key={a.id} className="glass rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="mono-label text-[11px] font-bold text-[#ffc300]">{a.code}</p>
                <span className="flex items-center gap-1.5">
                  {a.is_leader ? (
                    <span className="inline-flex items-center rounded-full border border-[rgba(31,169,127,0.55)] bg-[rgba(31,169,127,0.1)] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[var(--signature)] uppercase">
                      ★ Team Leader
                    </span>
                  ) : null}
                  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${meta.classes}`}>
                    {meta.label}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : a.id)}
                aria-expanded={isOpen}
                className="mt-1.5 block w-full text-left"
              >
                <span className="font-display block text-sm font-bold">{a.name}</span>
                <span className="mt-0.5 block text-xs font-semibold text-[var(--dim)]">
                  {a.division}
                  {a.is_leader ? " · leads 9 agents" : a.reports_to ? ` · reports to ${a.reports_to}` : ""}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-[var(--dim)]">{a.skill}</span>
                <span className="mt-2 block text-xs font-bold text-[#ffc300]">
                  {isOpen ? "Hide mandate & training ↑" : "Mandate & training ↓"}
                </span>
              </button>
              {isOpen ? (
                <>
                  <p className="pop-in mt-2 rounded-xl bg-[rgba(255,255,255,0.04)] px-3 py-2.5 text-xs leading-relaxed text-[var(--dim)]">
                    {a.mandate}
                  </p>
                  <TrainingEditor key={`${a.id}-${a.knowledge.length}-${a.custom_instructions.length}`} agent={a} />
                </>
              ) : null}
              <label className="sr-only" htmlFor={`agent-status-${a.id}`}>Status of {a.name}</label>
              <select
                id={`agent-status-${a.id}`}
                className="field mt-3 py-1.5 text-xs font-bold"
                value={a.status}
                onChange={(e) =>
                  setStatus.mutate({ id: a.id, status: e.target.value as Agent["status"] })
                }
                aria-label={`Set status of ${a.name}`}
              >
                <option value="ready">Ready — awaiting command</option>
                <option value="standby">Standby</option>
                <option value="paused">Paused</option>
              </select>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--dim)]">
          No agent matches that search — try a division or a shorter word.
        </p>
      ) : null}
    </section>
  );
}

/* ---------------- tab root ---------------- */

export function AgentsAdmin({
  onOpenBots,
}: {
  onOpenBots?: () => void;
}) {
  const agents = useQuery({
    queryKey: ["admin-agents"],
    queryFn: () => api.adminListAgents({}),
  });
  const rows = agents.data?.agents ?? [];
  const divisionCount = new Set(rows.map((a) => a.division)).size;
  const leaderCount = rows.filter((a) => a.is_leader).length;

  return (
    <div>
      {/* SUPERSEDED — the AIX-650 registry is the single source of truth
          now. This 150-agent roster stays readable as history; it is no
          longer the roster of record. */}
      <div className="mb-5 rounded-3xl border border-[rgba(255,170,60,0.45)] bg-[rgba(255,150,40,0.07)] p-5">
        <p className="mono-label text-[11px] font-bold tracking-[0.22em] text-[#ffb84d] uppercase">
          Superseded · 1 Dec 2026
        </p>
        <h2 className="font-display mt-2 text-lg font-bold sm:text-xl">
          This 150-agent roster has been replaced by the{" "}
          <span className="sig-text">UniEraX AIX-650 registry</span>
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
          The founder's AIX-650 registry file (v0.2.0-draft) — 650 bots, 26
          departments, 104 teams, under the Master Orchestrator AIX-MASTER —
          is now the single source of truth, and it lives in its own
          dedicated Bots Workspace. This legacy roster and its command queue
          remain here as a historical record only; do not treat it as the
          current roster. The AIX-650 bots themselves are draft
          configurations — not deployed, not enabled.
        </p>
        {onOpenBots ? (
          <button
            type="button"
            onClick={onOpenBots}
            className="btn-sig mt-4 rounded-xl px-5 py-2.5 text-sm"
          >
            Open the Bots Workspace — AIX-650 →
          </button>
        ) : null}
      </div>

      <div className="glass rounded-3xl p-5 sm:p-6">
        <p className="mono-label text-[11px] font-bold tracking-[0.22em] text-[#ffc300] uppercase">
          Founder & CEO — {FOUNDER.name} · Admin access: founder only
        </p>
        <h2 className="font-display text-3d mt-2 text-xl font-bold sm:text-2xl">
          Your agent team: <span className="sig-text">{rows.length || "…"} agents · {leaderCount || "…"} Team Leaders · {divisionCount || "…"} divisions</span>
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
          Lead senders, marketers, researchers, web developers, AI
          automation, SEO, sales, engineering, design, Q-SAFE support,
          operations, data, video, marketplace and security — every agent
          trained on its role's knowledge, led by its division's Team
          Leader, and running right here inside UniEraX on your command.
          No outside agent platform runs them and no per-agent service
          bills you.
        </p>
      </div>

      {agents.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading the agent team…</p>
      ) : agents.error ? (
        <p className="mt-5 text-sm font-semibold text-[#ff9d7a]">{errText(agents.error)}</p>
      ) : (
        <>
          <div className="mt-5">
            <CommandCenter agents={rows} />
          </div>
          <TaskQueue />
          <Hierarchy agents={rows} />
          <Roster agents={rows} />
        </>
      )}
    </div>
  );
}
