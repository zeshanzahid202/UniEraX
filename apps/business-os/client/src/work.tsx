import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";
import { canDeliver, type State } from "./shared";

const FIELDS = actionFields<typeof Actions>();
const inputCls =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--text)] shadow-[inset_0_1px_2px_rgba(8,10,15,0.05)] transition focus:border-[var(--accent)]";
const btnPrimary =
  "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,144,184,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(0,144,184,0.4)] hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";
const btnGhost =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50";

export function ProjectsView({ state, orgId, actorId }: { state: State; orgId: number; actorId: number }) {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<number | null>(null);
  const [projName, setProjName] = useState("");
  const [projClient, setProjClient] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [msTitle, setMsTitle] = useState("");
  const [msDue, setMsDue] = useState("");
  const [err, setErr] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["state"] });
  const deliver = canDeliver(state.me.role);
  const project = state.projects.find((p) => p.id === selected) ?? state.projects[0] ?? null;
  const today = new Date().toISOString().slice(0, 10);

  const createProject = useMutation({
    mutationFn: async () => await api.createProject({ orgId, actorId, name: projName.trim(), client: projClient.trim() }),
    onSuccess: (r) => { setProjName(""); setProjClient(""); setSelected(r.id); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const createTask = useMutation({
    mutationFn: async () => {
      if (!project) throw new Error("Select a project first.");
      return await api.createTask({
        orgId, actorId, projectId: project.id, title: taskTitle.trim(),
        assigneeId: taskAssignee ? Number(taskAssignee) : null, dueDate: taskDue,
      });
    },
    onSuccess: () => { setTaskTitle(""); setTaskDue(""); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const updateTask = useMutation({
    mutationFn: async (v: { taskId: number; status: "todo" | "doing" | "done" }) => await api.updateTask({ orgId, actorId, ...v }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const createMs = useMutation({
    mutationFn: async () => {
      if (!project) throw new Error("Select a project first.");
      return await api.createMilestone({ orgId, actorId, projectId: project.id, title: msTitle.trim(), dueDate: msDue });
    },
    onSuccess: () => { setMsTitle(""); setMsDue(""); refresh(); },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const toggleMs = useMutation({
    mutationFn: async (v: { milestoneId: number; done: boolean }) => await api.toggleMilestone({ orgId, actorId, ...v }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div>
        <form
          onSubmit={(e: FormEvent) => { e.preventDefault(); if (!projName.trim()) { setErr("Project name is required."); return; } setErr(""); createProject.mutate(); }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4"
        >
          <h2 className="text-base font-bold">New project</h2>
          {!deliver && <p className="mt-1 text-xs text-[var(--warn)]">Your role cannot create projects.</p>}
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="proj-name" className="text-xs font-semibold text-[var(--dim)]">Name *</label>
              <input id="proj-name" {...FIELDS.createProject.name} className={inputCls} value={projName} onChange={(e) => setProjName(e.target.value)} disabled={!deliver} />
            </div>
            <div>
              <label htmlFor="proj-client" className="text-xs font-semibold text-[var(--dim)]">Client</label>
              <input id="proj-client" {...FIELDS.createProject.client} className={inputCls} value={projClient} onChange={(e) => setProjClient(e.target.value)} disabled={!deliver} />
            </div>
            <button type="submit" className={btnPrimary} disabled={!deliver || createProject.isPending}>Create project</button>
          </div>
        </form>
        <ul className="mt-4 grid gap-2" aria-label="Projects">
          {state.projects.length === 0 && <li className="text-sm text-[var(--dim)]">No projects yet. Convert a won deal or create one here.</li>}
          {state.projects.map((p) => {
            const tasks = state.tasks.filter((t) => t.projectId === p.id);
            const done = tasks.filter((t) => t.status === "done").length;
            return (
              <li key={p.id}>
                <button
                  className={`w-full rounded-xl border px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[var(--accent)] ${project?.id === p.id ? "border-[var(--accent)] bg-[var(--surface-alt)] shadow-[0_0_0_3px_rgba(0,144,184,0.15)]" : "border-[var(--border)] bg-[var(--surface)]"}`}
                  onClick={() => setSelected(p.id)} aria-pressed={project?.id === p.id}
                >
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="block text-xs text-[var(--dim)]">{p.client || "—"} · {p.status} · tasks {done}/{tasks.length} done{p.dealId ? ` · from deal #${p.dealId}` : ""}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4">
        {err && <p role="alert" className="mb-3 text-sm font-medium text-[var(--danger)]">{err}</p>}
        {!project ? (
          <p className="py-8 text-sm text-[var(--dim)]">No project selected. Projects appear here after a won deal is converted or one is created manually.</p>
        ) : (
          <>
            <h2 className="text-lg font-bold">{project.name}</h2>
            <p className="text-sm text-[var(--dim)]">{project.client} · {project.status}{project.dueDate ? ` · due ${project.dueDate}` : ""}</p>

            <h3 className="mt-5 text-sm font-bold uppercase tracking-wider text-[var(--accent)]">Milestones</h3>
            <ul className="mt-2 grid gap-1.5">
              {state.milestones.filter((m) => m.projectId === project.id).map((m) => (
                <li key={m.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" id={`ms-${m.id}`} checked={m.done} disabled={!deliver}
                    onChange={(e) => toggleMs.mutate({ milestoneId: m.id, done: e.target.checked })} />
                  <label htmlFor={`ms-${m.id}`} className={m.done ? "line-through opacity-60" : ""}>
                    {m.title}{m.dueDate ? ` — due ${m.dueDate}` : ""}
                  </label>
                </li>
              ))}
              {state.milestones.filter((m) => m.projectId === project.id).length === 0 && (
                <li className="text-sm text-[var(--dim)]">No milestones yet.</li>
              )}
            </ul>
            <form
              onSubmit={(e: FormEvent) => { e.preventDefault(); if (!msTitle.trim()) { setErr("Milestone title is required."); return; } setErr(""); createMs.mutate(); }}
              className="mt-3 flex flex-wrap items-end gap-2"
            >
              <div className="min-w-40 flex-1">
                <label htmlFor="ms-title" className="text-xs font-semibold text-[var(--dim)]">Milestone title</label>
                <input id="ms-title" {...FIELDS.createMilestone.title} className={inputCls} value={msTitle} onChange={(e) => setMsTitle(e.target.value)} disabled={!deliver} />
              </div>
              <div>
                <label htmlFor="ms-due" className="text-xs font-semibold text-[var(--dim)]">Due date</label>
                <input id="ms-due" type="date" className={inputCls} value={msDue} onChange={(e) => setMsDue(e.target.value)} disabled={!deliver} />
              </div>
              <button type="submit" className={btnGhost} disabled={!deliver || createMs.isPending}>Add milestone</button>
            </form>

            <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-[var(--accent)]">Tasks</h3>
            <form
              onSubmit={(e: FormEvent) => { e.preventDefault(); if (!taskTitle.trim()) { setErr("Task title is required."); return; } setErr(""); createTask.mutate(); }}
              className="mt-2 flex flex-wrap items-end gap-2"
            >
              <div className="min-w-44 flex-1">
                <label htmlFor="task-title" className="text-xs font-semibold text-[var(--dim)]">Task title *</label>
                <input id="task-title" {...FIELDS.createTask.title} className={inputCls} value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} disabled={!deliver} />
              </div>
              <div>
                <label htmlFor="task-assignee" className="text-xs font-semibold text-[var(--dim)]">Assignee</label>
                <select id="task-assignee" className={inputCls} value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)} disabled={!deliver}>
                  <option value="">Unassigned</option>
                  {state.members.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="task-due" className="text-xs font-semibold text-[var(--dim)]">Due date</label>
                <input id="task-due" type="date" className={inputCls} value={taskDue} onChange={(e) => setTaskDue(e.target.value)} disabled={!deliver} />
              </div>
              <button type="submit" className={btnPrimary} disabled={!deliver || createTask.isPending}>Add task</button>
            </form>
            <ul className="mt-3 divide-y divide-[var(--border)]">
              {state.tasks.filter((t) => t.projectId === project.id).map((t) => {
                const overdue = t.status !== "done" && t.dueDate && t.dueDate < today;
                const assignee = state.members.find((m) => m.id === t.assigneeId);
                return (
                  <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div>
                      <p className="text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-[var(--dim)]">
                        {assignee ? assignee.name : "Unassigned"}{t.dueDate ? ` · due ${t.dueDate}` : ""}
                        {overdue && <span className="font-bold text-[var(--danger)]"> · OVERDUE</span>}
                      </p>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-semibold text-[var(--dim)]" htmlFor={`task-status-${t.id}`}>
                      Status
                      <select id={`task-status-${t.id}`} className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
                        value={t.status} disabled={!deliver || updateTask.isPending}
                        onChange={(e) => updateTask.mutate({ taskId: t.id, status: e.target.value as "todo" | "doing" | "done" })}>
                        <option value="todo">To do</option>
                        <option value="doing">In progress</option>
                        <option value="done">Done</option>
                      </select>
                    </label>
                  </li>
                );
              })}
              {state.tasks.filter((t) => t.projectId === project.id).length === 0 && (
                <li className="py-3 text-sm text-[var(--dim)]">No tasks yet for this project.</li>
              )}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
