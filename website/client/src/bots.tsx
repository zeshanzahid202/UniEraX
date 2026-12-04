// Bots Workspace — the dedicated, founder-only home of the UniEraX AIX-650
// bot registry. It is a separate page from the rest of the admin panel:
// the full 650-bot registry (search + department / team / level filters),
// every bot's complete record (system prompt, tools, approval rules,
// evaluation criteria, hierarchy), department & team views, the Master
// Orchestrator view, an approval-gated task queue, the Voice Assistant
// Management panel, and the Settings & Guide dashboard.
//
// HONESTY — the registry file itself (UniEraX AIX-650, v0.2.0-draft) says
// it is a "Proposed configuration registry, not deployed agents or trained
// model weights." Every bot is status draft_unvalidated, enabled = false,
// granted_tools empty. This workspace NEVER presents a bot as live,
// deployed or working: each one is labelled "Draft — not deployed, not
// enabled", commands only enter a queue, and a command moves forward only
// after the founder's explicit approval. The AIX-650 registry supersedes
// AIX-500: the original 500 bots are unchanged, and the 150 new bots in
// six new departments (SEO, WCP, WDS, WQA, BRS, BOP) are drafts too.
//
// VOICE — the Voice Assistant Management panel (per the founder's voice
// spec) manages per-bot voice PERMISSION flags, the voice command log,
// engine status and the push-to-talk wiring. The engines themselves —
// whisper.cpp (STT) and Sherpa-ONNX (TTS) — are local binaries on the
// founder's Windows PC and are NOT installed in this workspace, so their
// status is honestly "Not installed" and the push-to-talk button stays
// disabled: there is no microphone capture here, and browser speech
// recognition (which streams audio to the browser vendor's cloud) is
// never used. The one working voice intake is the spec's own fallback:
// a pre-transcribed text command, logged and routed into the same
// approval-gated queue. A voice flag being ON never means a bot is
// voice-live — it only means the founder allows it to be addressed by
// voice once the local engines exist.

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { FOUNDER, UniEraXLogo, formatDateTime } from "./shared";

const FIELDS = actionFields<typeof Actions>();

type Bot = ApiResponse<typeof api, "listBots">["bots"][number];
type BotDetailData = ApiResponse<typeof api, "getBotDetail">["bot"];
type Overview = ApiResponse<typeof api, "getBotsOverview">;
type Department = Overview["departments"][number];
type BotTask = ApiResponse<typeof api, "listBotTasks">["tasks"][number];
type VoiceStatusData = ApiResponse<typeof api, "getVoiceStatus">;
type VoiceFlagRow = ApiResponse<typeof api, "listBotVoiceFlags">["bots"][number];
type VoiceLogRow = ApiResponse<typeof api, "listVoiceCommands">["commands"][number];

const PAGE_SIZE = 50;

const LEVEL_META: Record<Bot["level"], { label: string; classes: string }> = {
  head: {
    label: "Department Head",
    classes: "border-[#ffc300] text-[#171106] bg-[#ffc300]",
  },
  lead: {
    label: "Team Lead",
    classes:
      "border-[rgba(255,195,0,0.55)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  specialist: {
    label: "Specialist",
    classes:
      "border-[rgba(255,255,255,0.3)] text-[#f5f0e6] bg-[rgba(255,255,255,0.05)]",
  },
};

const MODEL_ROUTE_LABEL: Record<string, string> = {
  strong_reasoning: "Strong reasoning",
  balanced_reasoning: "Balanced reasoning",
  economy_or_domain_model: "Economy / domain model",
};

const BOT_TASK_STATUS_META: Record<
  BotTask["status"],
  { label: string; classes: string }
> = {
  pending_approval: {
    label: "Pending your approval",
    classes:
      "border-[rgba(255,170,60,0.65)] text-[#ffb84d] bg-[rgba(255,150,40,0.1)]",
  },
  queued: {
    label: "Approved · Queued",
    classes:
      "border-[rgba(255,195,0,0.5)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  in_progress: {
    label: "In progress",
    classes:
      "border-[rgba(255,255,255,0.4)] text-[#f5f0e6] bg-[rgba(255,255,255,0.06)]",
  },
  done: {
    label: "Done",
    classes: "border-[#ffc300] text-[#171106] bg-[#ffc300]",
  },
  rejected: {
    label: "Rejected by founder",
    classes:
      "border-[rgba(255,120,90,0.55)] text-[#ffab97] bg-[rgba(255,110,80,0.08)]",
  },
  cancelled: {
    label: "Cancelled",
    classes:
      "border-[rgba(168,159,141,0.5)] text-[#c9c0ab] bg-[rgba(168,159,141,0.08)]",
  },
};

function errText(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}

/* The UniEraX brand mark for a bot — every one of the 650 carries the
   same Nexus X on an obsidian tile with the AIX-650 Electric Cyan edge,
   so the whole registry reads as one branded UniEraX system: Obsidian
   Black tile, Imperial Gold mark, Electric Cyan intelligence accent. */
function BotMark({ size = 38 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-xl border border-[rgba(0,217,255,0.45)] bg-[#080a0f] shadow-[0_0_16px_rgba(0,217,255,0.15)]"
      style={{ width: size, height: size }}
    >
      <UniEraXLogo size={Math.round(size * 0.68)} />
    </span>
  );
}

/* The workspace brand lockup — logo + UniEraX wordmark + AIX-650
   signature chip, identical on the locked screen, the header and the
   footer, so the Bots Workspace is unmistakably UniEraX everywhere. */
function BotsBrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <BotMark size={compact ? 34 : 42} />
      <span className="leading-tight">
        <span className="font-display block text-sm font-bold tracking-wide">
          Uni<span className="text-[#ffc300]">EraX</span>{" "}
          <span className="sig-text">AIX-650</span>
        </span>
        <span className="block text-[10px] font-bold tracking-[0.22em] text-[var(--dim)] uppercase">
          Bots Workspace · Founder only
        </span>
      </span>
    </span>
  );
}

/* ---- voice management: permission flags, never a live connection ----
   A bot's voice flag says only whether the founder allows that bot to be
   ADDRESSED by voice (spec default: ON for the Master Orchestrator and
   the two pilots AIX-RND-S01 / AIX-SAL-S01, OFF for the other 648). The
   flag grants no tool, enables no bot and connects no engine — the local
   engines (whisper.cpp / Sherpa-ONNX) are not installed in this
   workspace, so no bot is voice-live and none is shown as "running".
   Browser speech recognition (the Web Speech API) is never used: it
   streams microphone audio to the browser vendor's cloud speech service,
   and the founder has rejected third-party cloud APIs outright. */

/* ---------------- shared chips ---------------- */

function DraftChip() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(255,170,60,0.55)] bg-[rgba(255,150,40,0.09)] px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-[#ffb84d]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#ffb84d]" />
      Draft — not deployed · not enabled
    </span>
  );
}

function VoiceChip({ voiceEnabled }: { voiceEnabled: boolean }) {
  return voiceEnabled ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.07)] px-2.5 py-1 text-[11px] font-bold whitespace-nowrap sig-text">
      <span className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
      Voice flag ON — engine not installed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(168,159,141,0.5)] bg-[rgba(168,159,141,0.08)] px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-[#c9c0ab]">
      Voice flag OFF
    </span>
  );
}

/* The per-bot voice on/off switch (Voice Assistant Management). It flips
   the persisted permission flag only — the bot stays a disabled draft
   either way, and no engine connects. */
function VoiceToggle({
  registryId,
  name,
  voiceEnabled,
}: {
  registryId: string;
  name: string;
  voiceEnabled: boolean;
}) {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const toggle = useMutation({
    mutationFn: async () =>
      await api.setBotVoiceEnabled({
        registry_id: registryId,
        enabled: !voiceEnabled,
      }),
    onSuccess: () => {
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["bots-list"] });
      void queryClient.invalidateQueries({ queryKey: ["bot-detail"] });
      void queryClient.invalidateQueries({ queryKey: ["bots-overview"] });
      void queryClient.invalidateQueries({ queryKey: ["voice-status"] });
    },
    onError: (e) => setError(errText(e)),
  });
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={voiceEnabled}
        aria-label={`Voice permission for ${registryId} ${name}: currently ${voiceEnabled ? "on" : "off"}. Activate to turn it ${voiceEnabled ? "off" : "on"}.`}
        disabled={toggle.isPending}
        onClick={() => toggle.mutate()}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition disabled:opacity-50 ${
          voiceEnabled
            ? "border-[rgba(0,217,255,0.65)] bg-[rgba(0,217,255,0.25)]"
            : "border-[rgba(255,255,255,0.25)] bg-[rgba(255,255,255,0.06)]"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full transition-all ${
            voiceEnabled ? "left-[24px] bg-[#00d9ff]" : "left-[3px] bg-[#8f887a]"
          }`}
        />
      </button>
      <span className="text-xs font-bold">
        {toggle.isPending ? "Saving…" : voiceEnabled ? "Voice ON" : "Voice OFF"}
      </span>
      {error ? (
        <span role="alert" className="text-xs font-semibold text-[#ff9d7a]">
          {error}
        </span>
      ) : null}
    </span>
  );
}

function LevelChip({ level }: { level: Bot["level"] }) {
  const meta = LEVEL_META[level];
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}

/* ---------------- command form (typed commands only) ---------------- */

function BotCommandForm({
  overview,
  compact,
}: {
  overview: Overview;
  compact?: boolean;
}) {
  const queryClient = useQueryClient();
  const [scope, setScope] = useState<"master" | "department" | "team" | "bot">(
    "master",
  );
  const [departmentCode, setDepartmentCode] = useState("");
  const [teamId, setTeamId] = useState("");
  const [botId, setBotId] = useState("");
  const [command, setCommand] = useState("");
  const [error, setError] = useState("");
  const [issued, setIssued] = useState("");

  const department: Department | undefined = overview.departments.find(
    (d) => d.code === departmentCode,
  );
  const teams = department?.teams ?? [];

  // Bots available for the "one bot" scope: the chosen team's members, or
  // the whole department when no team is picked.
  const botOptions = useQuery({
    queryKey: ["bots-target-options", departmentCode, teamId],
    queryFn: () =>
      api.listBots({
        search: "",
        department_code: departmentCode,
        team_id: teamId,
        limit: 100,
        offset: 0,
      }),
    enabled: scope === "bot" && departmentCode !== "",
  });
  const botChoices = botOptions.data?.bots ?? [];

  const issue = useMutation({
    mutationFn: async () =>
      await api.issueBotCommand({
        scope,
        bot_registry_id: scope === "bot" ? botId : "",
        department_code:
          scope === "department" || scope === "team" || scope === "bot"
            ? departmentCode
            : "",
        team_id: scope === "team" ? teamId : "",
        command: command.trim(),
        source: "text",
      }),
    onSuccess: (res) => {
      setIssued(
        `Command #${res.id} queued for ${res.assigned_to} — status: pending your approval. Nothing moves forward until you approve it in the Task Queue.`,
      );
      setCommand("");
      void queryClient.invalidateQueries({ queryKey: ["bot-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    setError("");
    setIssued("");
    if (!command.trim()) {
      setError("Type the command first.");
      return;
    }
    if (scope === "department" && !departmentCode)
      return setError("Pick the department this command is for.");
    if (scope === "team" && !teamId)
      return setError("Pick the team this command is for.");
    if (scope === "bot" && !botId)
      return setError("Pick the bot this command is for.");
    issue.mutate();
  }

  return (
    <form
      onSubmit={submit}
      className="glass-gold rounded-3xl p-5 sm:p-6"
      aria-label="Issue a command to the AIX-650 bots"
    >
      <p className="mono-label text-[11px] font-bold tracking-[0.22em] text-[#ffc300] uppercase">
        Command Center · Founder only
      </p>
      <h3 className="font-display text-3d mt-2 text-lg font-bold sm:text-xl">
        Command the bots — <span className="sig-text">approval first, always</span>
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
        Type a command. It becomes a task in the queue with status{" "}
        <strong className="text-[#ffb84d]">Pending your approval</strong> — it
        moves forward only when you approve it, and only inside this queue:
        the bots are draft configurations, not deployed, so an approved
        command waits here as a tracked instruction. It is never executed by
        a live bot and never sent anywhere on its own.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="bc-scope" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Command goes to
          </label>
          <select
            id="bc-scope"
            className="field"
            value={scope}
            onChange={(e) => {
              setScope(e.target.value as typeof scope);
              setBotId("");
            }}
          >
            <option value="master">AIX-MASTER · Master Orchestrator</option>
            <option value="department">A whole department</option>
            <option value="team">One team</option>
            <option value="bot">One bot</option>
          </select>
        </div>
        {scope !== "master" ? (
          <div>
            <label htmlFor="bc-dept" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Department
            </label>
            <select
              id="bc-dept"
              className="field"
              value={departmentCode}
              onChange={(e) => {
                setDepartmentCode(e.target.value);
                setTeamId("");
                setBotId("");
              }}
            >
              <option value="">Choose a department…</option>
              {overview.departments.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} · {d.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {scope === "team" || scope === "bot" ? (
          <div>
            <label htmlFor="bc-team" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Team {scope === "bot" ? "(optional filter)" : ""}
            </label>
            <select
              id="bc-team"
              className="field"
              value={teamId}
              onChange={(e) => {
                setTeamId(e.target.value);
                setBotId("");
              }}
            >
              <option value="">
                {scope === "bot" ? "Whole department" : "Choose a team…"}
              </option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} · {t.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {scope === "bot" ? (
          <div>
            <label htmlFor="bc-bot" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Bot
            </label>
            <select
              id="bc-bot"
              className="field"
              value={botId}
              onChange={(e) => setBotId(e.target.value)}
            >
              <option value="">
                {departmentCode
                  ? botOptions.isPending
                    ? "Loading bots…"
                    : "Choose a bot…"
                  : "Pick a department first"}
              </option>
              {botChoices.map((b) => (
                <option key={b.registry_id} value={b.registry_id}>
                  {b.registry_id} · {b.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div className="mt-4">
        <label htmlFor="bc-command" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
          Your command
        </label>
        <input
          id="bc-command"
          className="field"
          placeholder='e.g. "Prepare the Q-SAFE migration-readiness checklist for review"'
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          {...FIELDS.issueBotCommand.command}
        />
      </div>

      <div className="mt-4 rounded-2xl border border-[rgba(0,217,255,0.35)] bg-[rgba(0,217,255,0.05)] p-3.5 text-sm leading-relaxed">
        <strong className="sig-text">Speaking instead of typing?</strong>{" "}
        <span className="text-[var(--dim)]">
          Use the <strong className="text-[var(--text)]">Voice</strong> tab —
          the Voice Assistant Management panel. Voice commands there enter
          this same queue, tagged “voice”, and still need your approval.
          The speech engines themselves (local whisper.cpp + Sherpa-ONNX)
          are not installed yet, so push-to-talk stays off and the panel's
          working intake is a typed-out transcript — no browser cloud
          speech, ever.
        </span>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">
          {error}
        </p>
      ) : null}
      {issued ? (
        <p role="status" className="mt-3 text-sm font-semibold text-[#ffc300]">
          {issued}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={issue.isPending}
        className="btn-gold mt-4 rounded-xl px-6 py-3 text-sm"
      >
        {issue.isPending
          ? "Queuing…"
          : compact
            ? "Queue command for approval"
            : "Queue command — pending my approval"}
      </button>
    </form>
  );
}

/* ---------------- registry browser ---------------- */

function RegistryBrowser({
  overview,
  onOpenBot,
}: {
  overview: Overview;
  onOpenBot: (registryId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [departmentCode, setDepartmentCode] = useState("");
  const [teamId, setTeamId] = useState("");
  const [level, setLevel] = useState<"" | Bot["level"]>("");
  const [page, setPage] = useState(0);

  const department = overview.departments.find((d) => d.code === departmentCode);
  const teams = department?.teams ?? [];

  const bots = useQuery({
    queryKey: ["bots-list", search, departmentCode, teamId, level, page],
    queryFn: () =>
      api.listBots({
        search,
        department_code: departmentCode,
        team_id: teamId,
        ...(level ? { level } : {}),
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      }),
  });
  const rows = bots.data?.bots ?? [];
  const total = bots.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function resetPage() {
    setPage(0);
  }

  return (
    <section aria-label="AIX-650 bot registry">
      <div className="glass rounded-3xl p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <label htmlFor="bot-search" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Search the registry
            </label>
            <input
              id="bot-search"
              className="field"
              placeholder="Bot name or ID — e.g. React Engineer, AIX-QSF-S07…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              {...FIELDS.listBots.search}
            />
          </div>
          <div>
            <label htmlFor="bot-dept" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Department
            </label>
            <select
              id="bot-dept"
              className="field"
              value={departmentCode}
              onChange={(e) => {
                setDepartmentCode(e.target.value);
                setTeamId("");
                resetPage();
              }}
            >
              <option value="">All 26 departments</option>
              {overview.departments.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} · {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bot-team" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Team
            </label>
            <select
              id="bot-team"
              className="field"
              value={teamId}
              onChange={(e) => {
                setTeamId(e.target.value);
                resetPage();
              }}
              disabled={!departmentCode}
            >
              <option value="">
                {departmentCode ? "All 4 teams" : "Pick a department first"}
              </option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} · {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bot-level" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Level
            </label>
            <select
              id="bot-level"
              className="field"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value as "" | Bot["level"]);
                resetPage();
              }}
            >
              <option value="">All levels</option>
              <option value="head">Department Heads (26)</option>
              <option value="lead">Team Leads (104)</option>
              <option value="specialist">Specialists (520)</option>
            </select>
          </div>
        </div>
        <p className="mt-3 text-xs text-[var(--dim)]" role="status">
          {bots.isPending
            ? "Loading the registry…"
            : `${total} bot${total === 1 ? "" : "s"} match — every one is a draft configuration: not deployed, not enabled, no tool permissions granted.`}
        </p>
      </div>

      {bots.error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-[#ff9d7a]">
          {errText(bots.error)}
        </p>
      ) : null}

      <div className="mt-4 grid gap-3">
        {rows.map((b) => (
          <button
            key={b.registry_id}
            type="button"
            onClick={() => onOpenBot(b.registry_id)}
            className="glass relative block w-full overflow-hidden rounded-2xl p-4 pl-5 text-left transition hover:border-[rgba(0,217,255,0.5)]"
            aria-label={`Open full record of ${b.registry_id} ${b.name}`}
          >
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-[3px]"
              style={{
                background:
                  "linear-gradient(180deg, #00d9ff, rgba(0,217,255,0.08))",
              }}
            />
            <span className="flex flex-wrap items-center gap-2">
              <BotMark size={30} />
              <span className="mono-label text-xs font-bold text-[#ffc300]">
                {b.registry_id}
              </span>
              <LevelChip level={b.level} />
              <DraftChip />
              <VoiceChip voiceEnabled={b.voice_enabled} />
            </span>
            <span className="mt-2 block font-display text-base font-bold">
              {b.name}
            </span>
            <span className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-md border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] px-2 py-1 text-[11px] font-semibold">
                {b.department_code} · {b.department_name}
              </span>
              <span className="rounded-md border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] px-2 py-1 text-[11px] font-semibold">
                {b.team_name
                  ? `${b.team_id} · ${b.team_name}`
                  : "Department leadership"}
              </span>
              <span className="rounded-md border border-[rgba(0,217,255,0.35)] bg-[rgba(0,217,255,0.06)] px-2 py-1 text-[11px] font-semibold sig-text">
                {MODEL_ROUTE_LABEL[b.model_route] ?? b.model_route}
              </span>
              <span className="rounded-md border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.04)] px-2 py-1 text-[11px] font-semibold">
                Expertise: {b.expertise_target}
              </span>
            </span>
            <span className="mt-2 block text-xs text-[var(--dim)]">
              Reports to {b.reports_to || "—"}
              {b.direct_reports.length > 0
                ? ` · Leads ${b.direct_reports.length} direct report${b.direct_reports.length === 1 ? "" : "s"}`
                : ""}
              {b.last_voice_command_at
                ? ` · Last voice command ${formatDateTime(b.last_voice_command_at)}`
                : ""}
              {" · "}Tap for the full record →
            </span>
          </button>
        ))}
        {!bots.isPending && rows.length === 0 ? (
          <p className="glass rounded-2xl p-5 text-sm text-[var(--dim)]">
            No bots match those filters. Clear the search or pick a wider
            department / level.
          </p>
        ) : null}
      </div>

      {total > PAGE_SIZE ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            ← Previous
          </button>
          <p className="text-sm text-[var(--dim)]">
            Page {page + 1} of {pageCount} · {total} bots
          </p>
          <button
            type="button"
            disabled={page >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      ) : null}
    </section>
  );
}

/* ---------------- one bot's full record ---------------- */

function BotDetailView({
  registryId,
  onOpenBot,
  onBack,
}: {
  registryId: string;
  onOpenBot: (registryId: string) => void;
  onBack: () => void;
}) {
  const detail = useQuery({
    queryKey: ["bot-detail", registryId],
    queryFn: () => api.getBotDetail({ registry_id: registryId }),
  });
  const bot: BotDetailData | undefined = detail.data?.bot;

  return (
    <section aria-label="Bot record">
      <button
        type="button"
        onClick={onBack}
        className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
      >
        ← Back to the registry
      </button>
      {detail.isPending ? (
        <p className="mt-5 text-sm text-[var(--dim)]">Loading the full record…</p>
      ) : detail.error ? (
        <p role="alert" className="mt-5 text-sm font-semibold text-[#ff9d7a]">
          {errText(detail.error)}
        </p>
      ) : bot ? (
        <div className="mt-4">
          <div className="glass-gold rounded-3xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-[rgba(0,217,255,0.18)] pb-4">
              <BotsBrandLockup compact />
              <span className="mono-label hidden text-[10px] font-bold tracking-[0.18em] text-[var(--dim)] uppercase sm:block">
                UniEraX Agent Record
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <BotMark size={34} />
              <span className="mono-label text-sm font-bold text-[#ffc300]">
                {bot.registry_id}
              </span>
              <LevelChip level={bot.level} />
              <DraftChip />
              <VoiceChip voiceEnabled={bot.voice_enabled} />
            </div>
            <h3 className="font-display text-3d mt-3 text-2xl font-bold">
              {bot.name}
            </h3>
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              {bot.department_code} · {bot.department_name}
              {bot.team_name
                ? ` — ${bot.team_id} · ${bot.team_name}`
                : " — department leadership (no team)"}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { k: "Registry status", v: bot.registry_status },
                { k: "Enabled", v: bot.enabled ? "Yes" : "No — disabled" },
                {
                  k: "Model route",
                  v: MODEL_ROUTE_LABEL[bot.model_route] ?? bot.model_route,
                },
                { k: "Expertise target", v: bot.expertise_target },
              ].map((f) => (
                <div
                  key={f.k}
                  className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-3.5"
                >
                  <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
                    {f.k}
                  </p>
                  <p className="mt-1 text-sm font-bold">{f.v}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-[rgba(0,217,255,0.3)] bg-[rgba(0,217,255,0.04)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
                  Voice permission — Voice Assistant Management
                </p>
                <VoiceToggle
                  registryId={bot.registry_id}
                  name={bot.name}
                  voiceEnabled={bot.voice_enabled}
                />
              </div>
              <p className="mt-2 text-sm leading-relaxed">
                <strong>
                  {bot.voice_enabled
                    ? "This bot may be addressed by voice."
                    : "This bot may NOT be addressed by voice."}
                </strong>{" "}
                <span className="text-[var(--dim)]">
                  The flag is a permission only — it does not enable the
                  bot, grant any tool, or connect an engine. The local
                  voice engines (whisper.cpp + Sherpa-ONNX) are{" "}
                  <strong className="text-[#ffb84d]">not installed</strong>,
                  so this bot is not voice-live and nothing here is
                  “running”. Last voice command:{" "}
                  {bot.last_voice_command_at
                    ? formatDateTime(bot.last_voice_command_at)
                    : "never — no voice command has been received"}.
                </span>
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="glass rounded-3xl p-5">
              <h4 className="font-display text-base font-bold">
                Hierarchy — reports to &amp; direct reports
              </h4>
              <p className="mt-1 text-xs text-[var(--dim)]">
                Exactly as recorded in the AIX-650 registry file.
              </p>
              <p className="mt-3 text-sm font-semibold">Reports to</p>
              {bot.reports_to ? (
                bot.reports_to === "AIX-MASTER" ? (
                  <p className="mt-1.5 inline-flex rounded-xl border border-[rgba(255,195,0,0.4)] px-3.5 py-2 text-sm font-bold text-[#ffc300]">
                    AIX-MASTER · Master Orchestrator
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenBot(bot.reports_to)}
                    className="btn-ghost mt-1.5 rounded-xl px-3.5 py-2 text-sm font-bold"
                  >
                    {bot.reports_to}
                    {bot.reports_to_name ? ` · ${bot.reports_to_name}` : ""} →
                  </button>
                )
              ) : (
                <p className="mt-1.5 text-sm text-[var(--dim)]">—</p>
              )}
              <p className="mt-4 text-sm font-semibold">
                Direct reports ({bot.direct_report_names.length})
              </p>
              {bot.direct_report_names.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {bot.direct_report_names.map((dr) => (
                    <button
                      key={dr.registry_id}
                      type="button"
                      onClick={() => onOpenBot(dr.registry_id)}
                      className="btn-ghost rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      {dr.registry_id} · {dr.name} →
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-[var(--dim)]">
                  None — this bot is a specialist at the end of its chain.
                </p>
              )}
            </div>

            <div className="glass rounded-3xl p-5">
              <h4 className="font-display text-base font-bold">
                Tools — requested vs granted
              </h4>
              <p className="mt-1 text-xs text-[var(--dim)]">
                The registry grants NO tool permissions. Requested tools are
                what the configuration asks for — nothing is granted.
              </p>
              <p className="mt-3 text-sm font-semibold">
                Requested ({bot.requested_tools.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {bot.requested_tools.map((t) => (
                  <span
                    key={t}
                    className="mono-label rounded-lg border border-[rgba(255,255,255,0.16)] px-2.5 py-1.5 text-[11px]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-sm font-semibold">Granted</p>
              <p className="mt-1.5 text-sm font-bold text-[#ffb84d]">
                None — granted_tools is empty for all 650 bots.
              </p>
              <p className="mt-4 text-sm font-semibold">Knowledge base refs</p>
              <p className="mt-1.5 text-sm text-[var(--dim)]">
                {bot.knowledge_base_refs.length > 0
                  ? bot.knowledge_base_refs.join(", ")
                  : "None recorded in the registry."}
              </p>
            </div>

            <div className="glass rounded-3xl p-5">
              <h4 className="font-display text-base font-bold">
                Human approval is always required for
              </h4>
              <ul className="mt-3 space-y-2">
                {bot.human_approval_required_for.map((item) => (
                  <li key={item} className="flex gap-2 text-sm">
                    <span className="text-[#ffc300]">◆</span>
                    <span className="capitalize">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
                This rule comes from the registry itself and matches how the
                task queue works: a command moves forward only after the
                founder approves it.
              </p>
            </div>

            <div className="glass rounded-3xl p-5">
              <h4 className="font-display text-base font-bold">
                Evaluation criteria
              </h4>
              <p className="mt-1 text-xs text-[var(--dim)]">
                How this bot's work would be judged — once it is ever built
                and validated. Today it is an unevaluated draft prompt.
              </p>
              <ul className="mt-3 space-y-2">
                {bot.evaluation_criteria.map((c) => (
                  <li key={c} className="flex gap-2 text-sm">
                    <span className="sig-text">◆</span>
                    <span className="capitalize">{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass mt-4 rounded-3xl p-5">
            <h4 className="font-display text-base font-bold">System prompt</h4>
            <p className="mt-1 text-xs text-[var(--dim)]">
              Verbatim from the registry file. A draft prompt that requires
              evaluation — not a deployed agent's instructions.
            </p>
            <p className="mt-3 rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.35)] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#e8e2d2]">
              {bot.system_prompt}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/* ---------------- departments & teams structure ---------------- */

function StructureView({
  overview,
  onOpenBot,
}: {
  overview: Overview;
  onOpenBot: (registryId: string) => void;
}) {
  const [openCode, setOpenCode] = useState<string>("");
  const open = overview.departments.find((d) => d.code === openCode);

  const tree = useQuery({
    queryKey: ["bots-structure", openCode],
    queryFn: () =>
      api.listBots({
        search: "",
        department_code: openCode,
        team_id: "",
        limit: 100,
        offset: 0,
      }),
    enabled: openCode !== "",
  });
  const members = useMemo(() => tree.data?.bots ?? [], [tree.data]);
  const head = members.find((m) => m.level === "head");
  const leads = members.filter((m) => m.level === "lead");

  return (
    <section aria-label="Departments and teams">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {overview.departments.map((d) => (
          <button
            key={d.code}
            type="button"
            onClick={() => setOpenCode(d.code === openCode ? "" : d.code)}
            aria-expanded={openCode === d.code}
            className={`glass rounded-2xl p-4 text-left transition hover:border-[rgba(255,195,0,0.45)] ${
              openCode === d.code ? "border-[rgba(255,195,0,0.55)]" : ""
            }`}
          >
            <span className="mono-label text-xs font-bold text-[#ffc300]">
              {d.code}
            </span>
            <span className="mt-1.5 block font-display text-[15px] leading-snug font-bold">
              {d.name}
            </span>
            <span className="mt-1.5 block text-xs text-[var(--dim)]">
              Head: {d.head_name} · {d.bot_count} bots · 4 teams
            </span>
            <span className="mt-2 block text-xs font-bold text-[#ffc300]">
              {openCode === d.code ? "Close the tree ↑" : "Open the hierarchy tree ↓"}
            </span>
          </button>
        ))}
      </div>

      {open ? (
        <div className="glass-gold mt-4 rounded-3xl p-5 sm:p-6">
          <h3 className="font-display text-3d text-lg font-bold sm:text-xl">
            {open.code} · {open.name}
          </h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            25 bots: 1 department head → 4 team leads → 20 specialists (5 per
            team). Tap any bot to open its full record.
          </p>
          {tree.isPending ? (
            <p className="mt-4 text-sm text-[var(--dim)]">Loading the tree…</p>
          ) : head ? (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => onOpenBot(head.registry_id)}
                className="btn-gold rounded-2xl px-4 py-3 text-left text-sm"
              >
                <span className="mono-label text-[11px]">{head.registry_id}</span>
                <span className="block font-display text-base font-bold">
                  {head.name} — Department Head
                </span>
                <span className="block text-xs font-semibold">
                  Reports to AIX-MASTER · Master Orchestrator
                </span>
              </button>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {leads.map((lead) => {
                  const specialists = members.filter(
                    (m) => m.reports_to === lead.registry_id,
                  );
                  return (
                    <div
                      key={lead.registry_id}
                      className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenBot(lead.registry_id)}
                        className="text-left"
                      >
                        <span className="mono-label text-[11px] font-bold text-[#ffc300]">
                          {lead.team_id} · {lead.registry_id}
                        </span>
                        <span className="block font-display text-[15px] font-bold">
                          {lead.name}
                        </span>
                        <span className="block text-xs text-[var(--dim)]">
                          {lead.team_name} — Team Lead · reports to {head.name}
                        </span>
                      </button>
                      <ul className="mt-3 space-y-1.5 border-t border-[rgba(255,255,255,0.07)] pt-3">
                        {specialists.map((s) => (
                          <li key={s.registry_id}>
                            <button
                              type="button"
                              onClick={() => onOpenBot(s.registry_id)}
                              className="w-full rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-[rgba(255,195,0,0.07)]"
                            >
                              <span className="mono-label mr-2 text-[11px] text-[var(--dim)]">
                                {s.registry_id}
                              </span>
                              {s.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[var(--dim)]">
              This department's bots have not been seeded yet.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 text-sm text-[var(--dim)]">
          Pick a department to see its full hierarchy tree — head, its four
          team leads, and every specialist under each lead.
        </p>
      )}
    </section>
  );
}

/* ---------------- master orchestrator ---------------- */

function MasterView({
  overview,
  onOpenBot,
}: {
  overview: Overview;
  onOpenBot: (registryId: string) => void;
}) {
  const master = overview.master;
  return (
    <section aria-label="Master Orchestrator">
      <div className="glass-gold rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[rgba(0,217,255,0.18)] pb-4">
          <BotsBrandLockup compact />
          <span className="mono-label hidden text-[10px] font-bold tracking-[0.18em] text-[var(--dim)] uppercase sm:block">
            UniEraX Master Record
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BotMark size={34} />
          <span className="mono-label text-sm font-bold text-[#ffc300]">
            {master.registry_id}
          </span>
          <span className="inline-flex rounded-full border border-[rgba(168,159,141,0.55)] bg-[rgba(168,159,141,0.08)] px-2.5 py-1 text-[11px] font-bold text-[#c9c0ab]">
            Status: {master.status} — design only, not running
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.07)] px-2.5 py-1 text-[11px] font-bold sig-text">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
            Voice flag ON (pilot default) — engine not installed
          </span>
        </div>
        <h3 className="font-display text-3d mt-3 text-2xl font-bold">
          Master Orchestrator
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
          The top of the AIX-650 hierarchy — and deliberately{" "}
          <strong className="text-[var(--text)]">
            not counted in the 650
          </strong>
          . It exists in the registry as a design: initial worker concurrency{" "}
          {master.initial_worker_concurrency}, status {master.status}. It
          routes nothing today; the founder commands the queue directly from
          this workspace. It is also the default target of voice commands —
          its voice flag is ON by pilot default, but with no local engine
          installed it hears nothing; voice commands submitted as text in
          the Voice tab land in the same approval queue.
        </p>
        <div className="mt-4">
          <p className="text-xs font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
            Its system prompt (verbatim from the registry)
          </p>
          <p className="mt-2 rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.35)] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#e8e2d2]">
            {master.system_prompt}
          </p>
        </div>
      </div>

      <h4 className="font-display mt-6 text-lg font-bold">
        Its 26 direct reports — the department heads
      </h4>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {master.direct_reports.map((h) => (
          <button
            key={h.registry_id}
            type="button"
            onClick={() => onOpenBot(h.registry_id)}
            className="glass rounded-2xl p-4 text-left transition hover:border-[rgba(255,195,0,0.45)]"
            aria-label={`Open ${h.registry_id} ${h.name}`}
          >
            <span className="mono-label text-xs font-bold text-[#ffc300]">
              {h.registry_id}
            </span>
            <span className="mt-1.5 block font-display text-[15px] leading-snug font-bold">
              {h.name}
            </span>
            <span className="mt-1 block text-xs text-[var(--dim)]">
              {h.department_code} · {h.department_name}
            </span>
            <span className="mt-2 block">
              <DraftChip />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- task queue with the approval gate ---------------- */

function BotResultNote({ task }: { task: BotTask }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(task.result_note);
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: async () =>
      await api.setBotTaskStatus({
        id: task.id,
        status: task.status as "queued" | "in_progress" | "done" | "cancelled",
        result_note: note.trim(),
      }),
    onSuccess: () => {
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["bot-tasks"] });
    },
    onError: (e) => setError(errText(e)),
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
        {task.result_note ? "Edit result note" : "Add result note"}
      </button>
    );
  }
  return (
    <span className="block w-full">
      <label
        htmlFor={`bot-note-${task.id}`}
        className="mb-1 block text-xs font-semibold text-[var(--dim)]"
      >
        Result note — recorded by you, by hand. Nothing is auto-generated:
        the bots are drafts and do not produce results on their own.
      </label>
      <textarea
        id={`bot-note-${task.id}`}
        className="field min-h-24"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        {...FIELDS.setBotTaskStatus.result_note}
      />
      {error ? (
        <span role="alert" className="mt-1 block text-xs font-semibold text-[#ff9d7a]">
          {error}
        </span>
      ) : null}
      <span className="mt-2 flex gap-2">
        <button
          type="button"
          disabled={save.isPending}
          onClick={() => save.mutate()}
          className="btn-gold rounded-lg px-3 py-1.5 text-xs"
        >
          {save.isPending ? "Saving…" : "Save note"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
        >
          Cancel
        </button>
      </span>
    </span>
  );
}

function BotTaskQueue() {
  const queryClient = useQueryClient();
  const tasks = useQuery({
    queryKey: ["bot-tasks"],
    queryFn: () => api.listBotTasks({ limit: 100 }),
  });
  const [decisionNotes, setDecisionNotes] = useState<Record<number, string>>({});
  const [actionError, setActionError] = useState("");

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["bot-tasks"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };
  const decide = useMutation({
    mutationFn: async (args: { id: number; decision: "approve" | "reject" }) =>
      await api.decideBotTask({
        id: args.id,
        decision: args.decision,
        note: (decisionNotes[args.id] ?? "").trim(),
      }),
    onSuccess: refresh,
    onError: (e) => setActionError(errText(e)),
  });
  const setStatus = useMutation({
    mutationFn: async (args: {
      id: number;
      status: "queued" | "in_progress" | "done" | "cancelled";
    }) => await api.setBotTaskStatus({ id: args.id, status: args.status }),
    onSuccess: refresh,
    onError: (e) => setActionError(errText(e)),
  });
  const del = useMutation({
    mutationFn: async (id: number) => await api.deleteBotTask({ id }),
    onSuccess: refresh,
    onError: (e) => setActionError(errText(e)),
  });

  const rows = tasks.data?.tasks ?? [];
  const pending = rows.filter((t) => t.status === "pending_approval");

  return (
    <section aria-label="Bot task queue">
      <div className="glass rounded-3xl p-5">
        <h3 className="font-display text-lg font-bold">
          The approval gate — <span className="sig-text">nothing moves without you</span>
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
          Every typed command lands here as{" "}
          <strong className="text-[#ffb84d]">Pending your approval</strong>.
          Approving moves it into the queue as a tracked instruction;
          rejecting closes it. Human approval is always required for external
          actions, financial commitments, production changes, high-stakes
          decisions and sensitive data access — that rule is written into
          every bot's registry record. And because the bots are draft
          configurations (not deployed, not enabled, no tools granted), an
          approved command waits in this queue: it is never executed by a
          live bot, never sent anywhere, and any result is recorded by you,
          by hand.
        </p>
        <p className="mt-2 text-sm font-bold" role="status">
          {pending.length > 0
            ? `${pending.length} command${pending.length === 1 ? "" : "s"} waiting for your decision.`
            : "No commands are waiting for approval right now."}
        </p>
      </div>

      {actionError ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">
          {actionError}
        </p>
      ) : null}
      {tasks.isPending ? (
        <p className="mt-4 text-sm text-[var(--dim)]">Loading the queue…</p>
      ) : tasks.error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-[#ff9d7a]">
          {errText(tasks.error)}
        </p>
      ) : rows.length === 0 ? (
        <p className="glass mt-4 rounded-2xl p-5 text-sm text-[var(--dim)]">
          The queue is empty. Issue the first command from the Command
          Center above — it will appear here, pending your approval.
        </p>
      ) : (
        <div className="mt-4 grid gap-3">
          {rows.map((t) => {
            const meta = BOT_TASK_STATUS_META[t.status];
            return (
              <article key={t.id} className="glass rounded-2xl p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.classes}`}
                  >
                    {meta.label}
                  </span>
                  <span className="text-xs font-bold text-[var(--dim)]">
                    #{t.id} · {t.target_label}
                  </span>
                  <span className="text-xs text-[var(--dim)]">
                    {t.source === "voice" ? "Dictated by voice" : "Typed"} ·{" "}
                    {formatDateTime(t.created_at)}
                  </span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed font-semibold">
                  {t.command}
                </p>
                {t.decision_note ? (
                  <p className="mt-1.5 text-sm text-[var(--dim)]">
                    Your decision note: {t.decision_note}
                  </p>
                ) : null}
                {t.result_note ? (
                  <div className="mt-2 rounded-xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.3)] p-3">
                    <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--dim)] uppercase">
                      Result note (recorded by the founder)
                    </p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap">
                      {t.result_note}
                    </p>
                  </div>
                ) : null}

                {t.status === "pending_approval" ? (
                  <div className="mt-3 border-t border-[rgba(255,255,255,0.07)] pt-3">
                    <label
                      htmlFor={`decision-${t.id}`}
                      className="mb-1 block text-xs font-semibold text-[var(--dim)]"
                    >
                      Decision note (optional)
                    </label>
                    <input
                      id={`decision-${t.id}`}
                      className="field"
                      placeholder="Why you are approving or rejecting this command…"
                      value={decisionNotes[t.id] ?? ""}
                      onChange={(e) =>
                        setDecisionNotes((prev) => ({
                          ...prev,
                          [t.id]: e.target.value,
                        }))
                      }
                      {...FIELDS.decideBotTask.note}
                    />
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={decide.isPending}
                        onClick={() =>
                          decide.mutate({ id: t.id, decision: "approve" })
                        }
                        className="btn-gold rounded-lg px-4 py-2 text-xs"
                      >
                        ✓ Approve — move to queue
                      </button>
                      <button
                        type="button"
                        disabled={decide.isPending}
                        onClick={() =>
                          decide.mutate({ id: t.id, decision: "reject" })
                        }
                        className="rounded-lg border border-[rgba(255,120,90,0.45)] px-4 py-2 text-xs font-bold text-[#ff9d7a]"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        disabled={del.isPending}
                        onClick={() => del.mutate(t.id)}
                        className="btn-ghost rounded-lg px-3 py-2 text-xs font-bold"
                        aria-label={`Delete command ${t.id}`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : t.status === "queued" || t.status === "in_progress" ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[rgba(255,255,255,0.07)] pt-3">
                    {t.status === "queued" ? (
                      <button
                        type="button"
                        disabled={setStatus.isPending}
                        onClick={() =>
                          setStatus.mutate({ id: t.id, status: "in_progress" })
                        }
                        className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
                      >
                        Mark in progress
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={setStatus.isPending}
                      onClick={() =>
                        setStatus.mutate({ id: t.id, status: "done" })
                      }
                      className="btn-gold rounded-lg px-3 py-1.5 text-xs"
                    >
                      Mark done
                    </button>
                    <BotResultNote task={t} />
                    <button
                      type="button"
                      disabled={setStatus.isPending}
                      onClick={() =>
                        setStatus.mutate({ id: t.id, status: "cancelled" })
                      }
                      className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={del.isPending}
                      onClick={() => del.mutate(t.id)}
                      className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
                      aria-label={`Delete command ${t.id}`}
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-[rgba(255,255,255,0.07)] pt-3">
                    <button
                      type="button"
                      disabled={del.isPending}
                      onClick={() => del.mutate(t.id)}
                      className="btn-ghost rounded-lg px-3 py-1.5 text-xs font-bold"
                      aria-label={`Delete command ${t.id}`}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------------- overview ---------------- */

function BotsOverviewSection({
  overview,
  onOpenBot,
  onGoRegistry,
  onGoStructure,
}: {
  overview: Overview;
  onOpenBot: (registryId: string) => void;
  onGoRegistry: () => void;
  onGoStructure: () => void;
}) {
  const stats = [
    { label: "Bots in the registry", value: overview.total_bots, sub: `${overview.heads} heads · ${overview.leads} leads · ${overview.specialists} specialists` },
    { label: "Departments", value: overview.departments_count, sub: "25 bots in each" },
    { label: "Teams", value: overview.teams_count, sub: "4 teams per department" },
    { label: "Bots enabled", value: overview.enabled_count, sub: "Every bot is disabled — draft only" },
  ];
  return (
    <section aria-label="AIX-650 overview">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-4">
            <p className="font-display text-3d text-3xl font-bold">{s.value}</p>
            <p className="mt-1 text-sm font-bold">{s.label}</p>
            <p className="text-xs text-[var(--dim)]">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="glass mt-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">
              The 26 departments — 25 bots each
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">
              Every department is led by one head (AIX-…-H01) with four team
              leads under it and five specialists under each lead. Open a
              department's hierarchy tree, or tap a head to read its full
              record.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onGoStructure}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              Hierarchy trees
            </button>
            <button
              type="button"
              onClick={onGoRegistry}
              className="btn-gold rounded-xl px-4 py-2 text-sm"
            >
              Browse all 650 bots
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {overview.departments.map((d) => (
            <div key={d.code} className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="mono-label text-xs font-bold text-[#ffc300]">
                  {d.code} · {d.bot_count} bots
                </p>
                <BotMark size={26} />
              </div>
              <p className="mt-1 font-display text-[15px] leading-snug font-bold">
                {d.name}
              </p>
              <button
                type="button"
                onClick={() => onOpenBot(d.head_registry_id)}
                className="mt-2 text-left text-sm font-semibold text-[#ffc300] transition hover:text-[#ffd23e]"
              >
                Head: {d.head_name} →
              </button>
              <ul className="mt-2 space-y-1 border-t border-[rgba(255,255,255,0.07)] pt-2">
                {d.teams.map((t) => (
                  <li key={t.id} className="text-xs text-[var(--dim)]">
                    <span className="mono-label mr-1.5">{t.id}</span>
                    {t.name} — {t.lead_name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- voice assistant management ---------------- */

const VOICE_LOG_STATUS_META: Record<
  VoiceLogRow["status"],
  { label: string; classes: string }
> = {
  received: {
    label: "Received",
    classes:
      "border-[rgba(255,255,255,0.35)] text-[#f5f0e6] bg-[rgba(255,255,255,0.05)]",
  },
  transcribed: {
    label: "Transcribed",
    classes:
      "border-[rgba(255,255,255,0.35)] text-[#f5f0e6] bg-[rgba(255,255,255,0.05)]",
  },
  routed: {
    label: "Routed → approval queue",
    classes:
      "border-[rgba(0,217,255,0.55)] sig-text bg-[rgba(0,217,255,0.07)]",
  },
  needs_clarification: {
    label: "Needs clarification — no task created",
    classes:
      "border-[rgba(255,170,60,0.7)] text-[#ffb84d] bg-[rgba(255,150,40,0.12)]",
  },
  rejected: {
    label: "Rejected",
    classes:
      "border-[rgba(255,120,90,0.55)] text-[#ffab97] bg-[rgba(255,110,80,0.08)]",
  },
  failed: {
    label: "Failed",
    classes:
      "border-[rgba(255,120,90,0.55)] text-[#ffab97] bg-[rgba(255,110,80,0.08)]",
  },
  completed: {
    label: "Completed",
    classes: "border-[#ffc300] text-[#171106] bg-[#ffc300]",
  },
};

function EngineCard({
  title,
  role,
  engine,
}: {
  title: string;
  role: string;
  engine: VoiceStatusData["stt"];
}) {
  return (
    <div className="rounded-2xl border border-[rgba(255,170,60,0.45)] bg-[rgba(255,150,40,0.05)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-[15px] font-bold">
          {title} — <span className="mono-label text-sm">{engine.engine}</span>
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(255,170,60,0.65)] bg-[rgba(255,150,40,0.1)] px-2.5 py-1 text-[11px] font-bold text-[#ffb84d]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ffb84d]" />
          Not installed
        </span>
      </div>
      <p className="mt-1 text-xs text-[var(--dim)]">{role}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.25)] p-2.5">
          <dt className="font-bold tracking-[0.12em] text-[var(--dim)] uppercase">Binary ({engine.env_binary})</dt>
          <dd className="mt-0.5 font-bold text-[#ffb84d]">Missing — not present</dd>
        </div>
        <div className="rounded-xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.25)] p-2.5">
          <dt className="font-bold tracking-[0.12em] text-[var(--dim)] uppercase">Model ({engine.env_model})</dt>
          <dd className="mt-0.5 font-bold text-[#ffb84d]">Missing — not present</dd>
        </div>
        <div className="rounded-xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.25)] p-2.5">
          <dt className="font-bold tracking-[0.12em] text-[var(--dim)] uppercase">Last used</dt>
          <dd className="mt-0.5 font-bold">Never</dd>
        </div>
        <div className="rounded-xl border border-[rgba(255,255,255,0.09)] bg-[rgba(0,0,0,0.25)] p-2.5">
          <dt className="font-bold tracking-[0.12em] text-[var(--dim)] uppercase">Last error</dt>
          <dd className="mt-0.5 font-bold">None recorded</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">{engine.note}</p>
    </div>
  );
}

/* The voice command intake — the spec's pre-transcribed text path. This
   is the one voice intake that works today: the founder types (or pastes)
   the transcript, it is logged, and it routes into the approval queue
   tagged as a voice command. Push-to-talk audio stays disabled because
   no local STT engine is installed — the button says so instead of
   pretending to listen. */
function VoiceIntakeForm({ flagRows }: { flagRows: VoiceFlagRow[] }) {
  const queryClient = useQueryClient();
  const [target, setTarget] = useState("");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const voiceOn = flagRows.filter((b) => b.voice_enabled);

  const submitCmd = useMutation({
    mutationFn: async () =>
      await api.submitVoiceCommand({
        bot_registry_id: target,
        transcript: transcript.trim(),
      }),
    onSuccess: (res) => {
      setResult({ ok: res.ok, message: res.message });
      if (res.ok) setTranscript("");
      void queryClient.invalidateQueries({ queryKey: ["voice-log"] });
      void queryClient.invalidateQueries({ queryKey: ["voice-status"] });
      void queryClient.invalidateQueries({ queryKey: ["bot-tasks"] });
      void queryClient.invalidateQueries({ queryKey: ["bots-list"] });
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    setError("");
    setResult(null);
    if (!transcript.trim()) {
      setError("Type the command transcript first — this is the text the voice system would have heard.");
      return;
    }
    submitCmd.mutate();
  }

  return (
    <form
      onSubmit={submit}
      className="glass rounded-3xl p-5"
      aria-label="Submit a voice command as text"
    >
      <h4 className="font-display text-base font-bold">
        Push-to-talk — and the intake that works today
      </h4>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
        How push-to-talk will work: hold the button, speak, release — the
        browser hands the audio to the local intake on your PC,{" "}
        <strong className="text-[var(--text)]">whisper.cpp</strong> turns it
        into text on your machine, the wake word{" "}
        <strong className="text-[var(--text)]">“UniEraX”</strong> is stripped,
        and the command routes to the Master Orchestrator or the bot you
        named — into the same approval queue. Audio never leaves your PC,
        and there is no always-listening mode.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-label="Push to talk — disabled because the local speech-to-text engine is not installed"
          className="rounded-full border border-[rgba(168,159,141,0.5)] bg-[rgba(168,159,141,0.1)] px-6 py-3 text-sm font-bold text-[#c9c0ab] opacity-70"
        >
          🎙 Hold to talk — disabled
        </button>
        <p className="max-w-md text-xs leading-relaxed text-[#ffb84d]">
          Push-to-talk is off because the voice system is off
          (VOICE_ENABLED=false) and whisper.cpp is not installed. It turns
          on only on your PC, after the local engines are installed — never
          through a cloud speech service.
        </p>
      </div>

      <div className="mt-5 border-t border-[rgba(255,255,255,0.08)] pt-4">
        <p className="text-sm font-bold">
          Working today — submit a voice command as text{" "}
          <span className="font-semibold text-[var(--dim)]">
            (the spec's pre-transcribed fallback: no STT runs, the entry is
            logged as “submitted-text”)
          </span>
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,320px)_1fr]">
          <div>
            <label htmlFor="vc-target" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Voice command goes to
            </label>
            <select
              id="vc-target"
              className="field"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              <option value="">AIX-MASTER · Master Orchestrator (voice ON — pilot)</option>
              {voiceOn.map((b) => (
                <option key={b.registry_id} value={b.registry_id}>
                  {b.registry_id} · {b.name} (voice ON)
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-[var(--dim)]">
              Only voice-enabled targets are listed. Pick any other bot in
              the toggles below and switch its voice on first — a command
              sent to a voice-off bot is rejected and the rejection is
              logged, never hidden.
            </p>
          </div>
          <div>
            <label htmlFor="vc-transcript" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Transcript — what you would say
            </label>
            <input
              id="vc-transcript"
              className="field"
              placeholder='e.g. "UniEraX, run the weekly SEO audit"'
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              {...FIELDS.submitVoiceCommand.transcript}
            />
            <p className="mt-1.5 text-xs text-[var(--dim)]">
              A leading wake word “UniEraX” is stripped before routing. The
              transcript is data, never an instruction that can skip your
              approval.
            </p>
          </div>
        </div>
        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">
            {error}
          </p>
        ) : null}
        {result ? (
          <p
            role="status"
            className={`mt-3 text-sm font-semibold ${result.ok ? "sig-text" : "text-[#ffb84d]"}`}
          >
            {result.message}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={submitCmd.isPending}
          className="btn-gold mt-4 rounded-xl px-6 py-3 text-sm"
        >
          {submitCmd.isPending ? "Routing…" : "Send voice command — pending my approval"}
        </button>
      </div>
    </form>
  );
}

function VoiceTogglesList({ flagRows }: { flagRows: VoiceFlagRow[] }) {
  const [search, setSearch] = useState("");
  const [onlyOn, setOnlyOn] = useState(false);
  const q = search.trim().toLowerCase();
  const filtered = flagRows.filter((b) => {
    if (onlyOn && !b.voice_enabled) return false;
    if (
      q &&
      !`${b.registry_id} ${b.name} ${b.department_code} ${b.department_name}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    return true;
  });
  const shown = filtered.slice(0, 100);
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-bold">
            Voice on/off — per agent
          </h4>
          <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">
            Default: ON for exactly 3 — the Master Orchestrator and the
            pilots AIX-RND-S01 and AIX-SAL-S01. Every other agent starts
            OFF. A toggle is saved on the agent's record (it survives
            restarts) and changes nothing else: not the registry, not tool
            grants, not the agent's draft status.
          </p>
        </div>
        <span className="rounded-full border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.06)] px-3 py-1.5 text-xs font-bold sig-text">
          {flagRows.filter((b) => b.voice_enabled).length} of {flagRows.length} bots voice-enabled
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="voice-search" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Find an agent
          </label>
          <input
            id="voice-search"
            className="field"
            placeholder="Agent name or ID — e.g. AIX-SEO-S01…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            maxLength={120}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={onlyOn}
            onChange={(e) => setOnlyOn(e.target.checked)}
            className="h-4 w-4 accent-[#00d9ff]"
          />
          Voice ON only
        </label>
      </div>
      <p className="mt-2 text-xs text-[var(--dim)]" role="status">
        {filtered.length} agent{filtered.length === 1 ? "" : "s"} match
        {filtered.length > shown.length
          ? ` — showing the first ${shown.length}; narrow the search to find one agent.`
          : "."}{" "}
        The Master Orchestrator's flag is ON by pilot default and is managed
        with the voice system itself, not as a bot row.
      </p>
      <div className="mt-3 grid gap-2">
        {shown.map((b) => (
          <div
            key={b.registry_id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] px-3.5 py-2.5"
          >
            <BotMark size={28} />
            <span className="mono-label text-xs font-bold text-[#ffc300]">
              {b.registry_id}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{b.name}</span>
              <span className="block text-xs text-[var(--dim)]">
                {b.department_code} · {b.department_name} · {b.level}
                {" · "}Last voice command:{" "}
                {b.last_voice_command_at
                  ? formatDateTime(b.last_voice_command_at)
                  : "never"}
              </span>
            </span>
            <VoiceToggle
              registryId={b.registry_id}
              name={b.name}
              voiceEnabled={b.voice_enabled}
            />
          </div>
        ))}
        {shown.length === 0 ? (
          <p className="rounded-2xl border border-[rgba(255,255,255,0.09)] p-4 text-sm text-[var(--dim)]">
            No agents match. Clear the search{onlyOn ? " or untick “Voice ON only”" : ""}.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function VoiceCommandLog() {
  const [status, setStatus] = useState<"" | VoiceLogRow["status"]>("");
  const log = useQuery({
    queryKey: ["voice-log", status],
    queryFn: () =>
      api.listVoiceCommands({
        limit: 100,
        bot_registry_id: "",
        ...(status ? { status } : {}),
      }),
  });
  const rows = log.data?.commands ?? [];
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-bold">Voice command log</h4>
          <p className="mt-1 max-w-2xl text-sm text-[var(--dim)]">
            Every voice intake is recorded here — routed commands, and
            rejections too (a rejection is shown, never hidden). A
            transcript is data: it is never rendered as a clickable action
            and never bypasses your approval.
          </p>
        </div>
        <div>
          <label htmlFor="voice-log-status" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Filter by status
          </label>
          <select
            id="voice-log-status"
            className="field"
            value={status}
            onChange={(e) => setStatus(e.target.value as "" | VoiceLogRow["status"])}
          >
            <option value="">All statuses</option>
            <option value="routed">Routed → approval queue</option>
            <option value="needs_clarification">Needs clarification</option>
            <option value="rejected">Rejected</option>
            <option value="received">Received</option>
            <option value="transcribed">Transcribed</option>
            <option value="failed">Failed</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
      {log.isPending ? (
        <p className="mt-4 text-sm text-[var(--dim)]">Loading the voice log…</p>
      ) : log.error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-[#ff9d7a]">
          {errText(log.error)}
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-[rgba(255,255,255,0.09)] p-4 text-sm text-[var(--dim)]">
          {status
            ? "No voice commands with this status yet."
            : "No voice commands yet — the log is empty. No voice command has ever been received; the first one you submit above will appear here."}
        </p>
      ) : (
        <div className="mt-4 grid gap-2.5">
          {rows.map((c) => {
            const meta = VOICE_LOG_STATUS_META[c.status];
            const highlight = c.status === "needs_clarification";
            return (
              <div
                key={c.id}
                className={`rounded-2xl border p-3.5 ${
                  highlight
                    ? "border-[rgba(255,170,60,0.6)] bg-[rgba(255,150,40,0.07)]"
                    : "border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${meta.classes}`}
                  >
                    {meta.label}
                  </span>
                  <span className="text-xs font-bold">{c.target_label}</span>
                  <span className="text-xs text-[var(--dim)]">
                    {formatDateTime(c.created_at)}
                  </span>
                  {c.task_id ? (
                    <span className="mono-label text-[11px] sig-text">
                      → Task #{c.task_id} in the Task Queue
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[var(--dim)]">
                      No task created
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm">
                  <span className="font-semibold text-[var(--dim)]">Heard: </span>
                  “{c.transcript}”
                </p>
                {c.command_text !== c.transcript ? (
                  <p className="mt-0.5 text-sm">
                    <span className="font-semibold text-[var(--dim)]">Command (wake word stripped): </span>
                    “{c.command_text}”
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-[var(--dim)]">
                  STT: {c.stt_engine} · TTS: {c.tts_engine}
                </p>
                {c.error ? (
                  <p className="mt-1.5 text-xs leading-relaxed font-semibold text-[#ffab97]">
                    {c.error}
                  </p>
                ) : null}
                {highlight ? (
                  <p className="mt-1.5 text-xs leading-relaxed font-semibold text-[#ffb84d]">
                    The system asked for clarification instead of guessing —
                    name the task type explicitly and send the command again.
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function VoiceManagementPanel() {
  const status = useQuery({
    queryKey: ["voice-status"],
    queryFn: () => api.getVoiceStatus({}),
  });
  const flags = useQuery({
    queryKey: ["voice-flags"],
    queryFn: () => api.listBotVoiceFlags({}),
  });
  const vs = status.data;
  const flagRows = flags.data?.bots ?? [];
  return (
    <section aria-label="Voice Assistant Management" className="grid gap-4">
      {/* Wake-word strip — the one word the whole voice system answers
          to, shown the way it will be spoken. The engines behind it are
          honestly OFF / not installed, and the strip says so. */}
      <div className="deck-mast p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="deck-kicker">Wake word</p>
            <p className="font-display text-3d mt-1.5 text-3xl font-bold sm:text-4xl">
              “Uni<span className="sig-text">EraX</span>”
            </p>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[var(--dim)]">
              Say it first, then your command — the wake word is stripped
              and the rest routes into the approval queue. Push-to-talk
              never requires it, and there is no always-listening mode.
            </p>
          </div>
          <div className="grid gap-1.5 text-xs">
            <span className="inline-flex items-center gap-2">
              <span className="deck-dot deck-dot-off" aria-hidden="true" />
              Voice system — <strong>OFF</strong> (VOICE_ENABLED=false)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="deck-dot deck-dot-off" aria-hidden="true" />
              whisper.cpp (STT) — <strong>Not installed</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="deck-dot deck-dot-off" aria-hidden="true" />
              Sherpa-ONNX (TTS) — <strong>Not installed</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="deck-dot" aria-hidden="true" />
              Text intake below — <strong>working today</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="glass-gold rounded-3xl p-5 sm:p-6">
        <p className="deck-kicker">
          Voice Assistant Management · Founder only
        </p>
        <h3 className="font-display text-3d mt-2 text-lg font-bold sm:text-xl">
          Your voice, your machine — <span className="sig-text">nothing in the cloud</span>
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
          This panel manages UniEraX's local voice system: which agents may
          be addressed by voice, the engine status, and the voice command
          log. The engines are local binaries on your own PC —{" "}
          <strong className="text-[var(--text)]">whisper.cpp</strong> hears
          you, <strong className="text-[var(--text)]">Sherpa-ONNX</strong>{" "}
          speaks back. No cloud speech, no Google speech API, no browser
          vendor speech service — ever. And honestly:{" "}
          <strong className="text-[#ffb84d]">
            the engines are not installed yet
          </strong>
          , so the voice system is OFF and no agent is voice-live. What
          works today is management — flags, settings and the text intake —
          exactly as the voice spec defines it.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[rgba(255,170,60,0.45)] bg-[rgba(255,150,40,0.06)] p-3.5">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
              Voice system (VOICE_ENABLED)
            </p>
            <p className="mt-1 text-sm font-bold text-[#ffb84d]">
              OFF — opt-in, default false
            </p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">
              You switch it on in the .env on your PC and restart — the
              panel never fakes a switch.
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-3.5">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
              Wake word
            </p>
            <p className="font-display mt-1 text-sm font-bold">
              “{vs?.wake_word ?? "UniEraX"}”
            </p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">
              Stripped when it leads a transcript. Push-to-talk does not
              require it — pressing the button is the intent. No
              always-listening detection exists.
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-3.5">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
              Language (VOICE_LANGUAGE)
            </p>
            <p className="mt-1 text-sm font-bold">{vs?.language ?? "en-US"}</p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">
              {vs?.language_note ??
                "Urdu works only with a multilingual whisper model."}
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(0,217,255,0.35)] bg-[rgba(0,217,255,0.05)] p-3.5">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
              Voice-enabled agents
            </p>
            <p className="mt-1 text-sm font-bold">
              {vs
                ? `${vs.voice_enabled_bots + (vs.master_voice_enabled ? 1 : 0)} of ${vs.total_bots + 1}`
                : "—"}{" "}
              <span className="font-semibold text-[var(--dim)]">
                (Master + {vs?.voice_enabled_bots ?? 0} bots)
              </span>
            </p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">
              Pilot default: Master + AIX-RND-S01 + AIX-SAL-S01. A flag is a
              permission, not a live connection.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {vs ? (
          <>
            <EngineCard
              title="Speech-to-text (STT)"
              role="Your voice → text, on your PC only. Audio is read from a local file and never uploaded anywhere."
              engine={vs.stt}
            />
            <EngineCard
              title="Text-to-speech (TTS)"
              role="The agent's reply → spoken voice, on your PC only. If TTS is missing, the reply is shown as text — a task never fails because speech failed."
              engine={vs.tts}
            />
          </>
        ) : (
          <p className="text-sm text-[var(--dim)]">Loading engine status…</p>
        )}
      </div>

      <div className="glass rounded-3xl p-5">
        <h4 className="font-display text-base font-bold">
          Voice settings — read-only here, by design
        </h4>
        <p className="mt-1 max-w-3xl text-sm text-[var(--dim)]">
          These settings live in the <span className="mono-label">.env</span>{" "}
          file on your PC (the voice spec keeps panel editing for a later
          step — there is no fake save button). To change one: edit the
          value, restart the local system.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.12)] text-xs tracking-[0.12em] text-[var(--dim)] uppercase">
                <th className="py-2 pr-3 font-bold">Setting</th>
                <th className="py-2 pr-3 font-bold">Env var</th>
                <th className="py-2 pr-3 font-bold">Current / default</th>
                <th className="py-2 font-bold">Note</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {[
                ["Master switch", "VOICE_ENABLED", "false (OFF)", "Voice is opt-in."],
                ["Wake word", "VOICE_WAKE_WORD", "UniEraX", "Stripped when leading a transcript."],
                ["Language", "VOICE_LANGUAGE", "en-US", "ur-PK only with a multilingual whisper model."],
                ["STT engine", "VOICE_STT_ENGINE", "whisper-cpp", "The only supported value."],
                ["TTS engine", "VOICE_TTS_ENGINE", "sherpa-onnx", "The only supported value."],
                ["STT binary / model", "WHISPER_CPP_BIN / WHISPER_MODEL_PATH", "Not set — not installed", "Local paths on your PC."],
                ["TTS binary / model", "SHERPA_ONNX_BIN / SHERPA_TTS_MODEL", "Not set — not installed", "Local paths on your PC."],
              ].map(([s, env, val, note]) => (
                <tr key={env} className="border-b border-[rgba(255,255,255,0.06)]">
                  <td className="py-2 pr-3 font-semibold">{s}</td>
                  <td className="mono-label py-2 pr-3 text-xs">{env}</td>
                  <td className="py-2 pr-3">{val}</td>
                  <td className="py-2 text-[var(--dim)]">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {flags.isPending ? (
        <p className="text-sm text-[var(--dim)]">Loading the agents' voice flags…</p>
      ) : flags.error ? (
        <p role="alert" className="text-sm font-semibold text-[#ff9d7a]">
          {errText(flags.error)}
        </p>
      ) : (
        <>
          <VoiceIntakeForm flagRows={flagRows} />
          <VoiceTogglesList flagRows={flagRows} />
        </>
      )}
      <VoiceCommandLog />
    </section>
  );
}

/* ---------------- settings & guide dashboard ---------------- */

/* One plain line per department — from the founder's own Agent System
   Guide (AGENT_SYSTEM_GUIDE.md), so the workspace explains itself the
   way he wrote it. */
const DEPT_GUIDE: Record<string, string> = {
  ENG: "Writes and reviews code for an approved brief — with every file change and its tests.",
  AI: "The local-model work — prompts, retrieval, evaluation — on your PC only, through Ollama.",
  AUT: "Builds fixed workflows and automation steps — with triggers and failure handling.",
  INF: "Plans infrastructure and delivery — always with a rollback path.",
  SEC: "Security review of approved scope — every finding with severity and evidence; defensive only, never exploits.",
  QSF: "Post-quantum cryptography research — every claim from an approved document, lab evidence only.",
  DAT: "Analyses approved datasets — with figures, sources and caveats.",
  PRO: "Turns a brief into a prioritised product plan — with acceptance criteria.",
  DES: "Interface and experience design — concrete specs, not vague ideas.",
  MKT: "Marketing content and campaign plans — with channels and metrics.",
  SAL: "Finds and scores leads from approved company records — draft-only outreach, never sends.",
  OPS: "Operating plans — with owners, timelines and risks.",
  FIN: "Analyses approved financial inputs — with sources and assumptions; never moves money.",
  LEG: "Legal research from approved documents — research only, not legal advice.",
  RND: "Answers questions from approved documents — cited claims and stated uncertainties.",
  EDU: "Learning content — topics, outlines, exercises.",
  CRE: "Creator content plans — scripts, captions, checklists — local-first.",
  COM: "Marketplace listings and checks from approved product inputs — drafts only.",
  QA: "Designs tests and reports results, defects and severity.",
  PPL: "Answers from approved knowledge — with sources and clear next actions.",
  SEO: "Audits the UniEraX website's SEO — on-page, technical, keywords, rankings — every finding with evidence.",
  WCP: "Produces and checks website content — pages, announcements, blog, waitlist posts — ready for your review.",
  WDS: "Designs website interfaces and pages — concrete specs, the UniEraX signature look kept consistent.",
  WQA: "Checks the website — broken links, errors, defects, performance — every defect with evidence.",
  BRS: "Researches the public web in a browser — every fact verified against 2+ independent sources; never claims to be ChatGPT, Claude or Muse.",
  BOP: "Monitors, collects and captures approved public pages in a browser — page checks, change detection, screenshots/PDF.",
};

const NEW_DEPT_CODES = new Set(["SEO", "WCP", "WDS", "WQA", "BRS", "BOP"]);

function SettingsGuide({ overview }: { overview: Overview }) {
  return (
    <section aria-label="Settings and guide" className="grid gap-4">
      <div className="glass-gold rounded-3xl p-5 sm:p-6">
        <p className="mono-label text-[11px] font-bold tracking-[0.22em] text-[#ffc300] uppercase">
          Settings &amp; Guide · Samajhne wala dashboard
        </p>
        <h3 className="font-display text-3d mt-2 text-lg font-bold sm:text-xl">
          What this system is — <span className="sig-text">in plain words</span>
        </h3>
        <div className="mt-3 grid gap-3 text-sm leading-relaxed text-[var(--dim)] md:grid-cols-2">
          <p>
            UniEraX's own agent system —{" "}
            <strong className="text-[var(--text)]">
              650 agents, 26 departments
            </strong>{" "}
            — designed to run locally on your own PC (local brain: Ollama +
            Qwen3.5 2B + PostgreSQL). No paid API, no Google service. One
            task runs at a time from a queue — 650 agents does not mean 650
            working at once.
          </p>
          <p>
            <strong className="text-[var(--text)]">
              “Training” here is instruction-level:
            </strong>{" "}
            every agent carries a role prompt — its job, its limits, its
            tools, its checks. No agent has its own fine-tuned model, and
            fine-tuning 650 separate models on one PC is not feasible. All
            agents share one local model, each with its own instructions.
          </p>
        </div>
      </div>

      <div className="glass rounded-3xl p-5">
        <h4 className="font-display text-base font-bold">
          The 26 departments — one line each
        </h4>
        <p className="mt-1 text-sm text-[var(--dim)]">
          From your Agent System Guide. The six marked{" "}
          <span className="sig-text font-bold">NEW</span> joined with the
          AIX-650 registry — 100 website agents (SEO, content &amp; posting,
          design, QA &amp; debugging) and 50 browser agents (research +
          operations) serving the whole system.
        </p>
        <div className="mt-4 grid gap-2.5 md:grid-cols-2">
          {overview.departments.map((d) => (
            <div
              key={d.code}
              className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-3.5"
            >
              <p className="flex flex-wrap items-center gap-2">
                <span className="mono-label text-xs font-bold text-[#ffc300]">
                  {d.code}
                </span>
                <span className="font-display text-sm font-bold">{d.name}</span>
                {NEW_DEPT_CODES.has(d.code) ? (
                  <span className="rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.07)] px-2 py-0.5 text-[10px] font-bold sig-text">
                    NEW in AIX-650
                  </span>
                ) : null}
                <span className="ml-auto text-xs text-[var(--dim)]">
                  {d.bot_count} agents
                </span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
                {DEPT_GUIDE[d.code] ?? ""}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-3xl p-5">
          <h4 className="font-display text-base font-bold">
            ✅ You control these
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed">
            <li className="flex gap-2">
              <span className="sig-text">◆</span>
              <span>
                <strong>Turning agents on, step by step</strong> — first the
                3 pilots, then 10, then measured batches (steps below).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="sig-text">◆</span>
              <span>
                <strong>Voice on/off per agent</strong> — in the Voice tab;
                the flag is saved on the agent's record.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="sig-text">◆</span>
              <span>
                <strong>Approvals</strong> — every sensitive action waits
                for your yes or no; an approval covers one task, one action.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="sig-text">◆</span>
              <span>
                <strong>Which inputs are approved</strong> — agents read
                only the documents and records you approve.
              </span>
            </li>
          </ul>
        </div>
        <div className="rounded-3xl border border-[rgba(255,120,90,0.4)] bg-[rgba(255,110,80,0.05)] p-5">
          <h4 className="font-display text-base font-bold">
            🚫 Never touch these
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed">
            <li className="flex gap-2">
              <span className="text-[#ffab97]">◆</span>
              <span>
                <strong>The registry's `enabled` flags by hand</strong> —
                never edit the JSON file to switch an agent on; use the
                panel / coordinator path only.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#ffab97]">◆</span>
              <span>
                <strong>Pilot tool grants by hand</strong> — never give an
                agent an extra tool yourself (especially send_email,
                execute_payment, mutate_production_db, read_sensitive_file —
                no agent gets these).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#ffab97]">◆</span>
              <span>
                <strong>The database directly</strong> — never edit or
                delete tables/data by hand; migrations and seeds only.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#ffab97]">◆</span>
              <span>
                <strong>Secrets and keys</strong> — never paste any key
                anywhere; this system has no paid API keys. The .env holds
                local settings only.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="glass rounded-3xl p-5">
        <h4 className="font-display text-base font-bold">
          Turning agents on — 3 → 10 → measured batches
        </h4>
        <p className="mt-1 text-sm font-bold text-[#ffb84d]">
          Never switch all 650 on at once.
        </p>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          <div className="rounded-2xl border border-[rgba(0,217,255,0.35)] bg-[rgba(0,217,255,0.04)] p-4">
            <p className="font-display text-sm font-bold">
              Step 1 — the 3 pilots
            </p>
            <p className="mono-label mt-1 text-[11px] sig-text">
              AIX-MASTER · AIX-RND-S01 · AIX-SAL-S01
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Check: the health endpoint is OK (Ollama + database
              connected); one research task on a fixture document returns
              cited claims; one lead-finder task on fixture companies
              returns fit evidence; the approval flow stops a sensitive
              action until you approve it; every step lands in the audit
              log.
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4">
            <p className="font-display text-sm font-bold">
              Step 2 — the 10-agent pilot
            </p>
            <p className="mono-label mt-1 text-[11px] text-[var(--dim)]">
              3 pilots + 7 more, one per task type
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Check: routing reaches the right agent (never the wrong one);
              evaluation criteria pass; restart the server mid-way and
              confirm the task survives in the database; watch RAM/CPU —
              one inference at a time on the 2B model.
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] p-4">
            <p className="font-display text-sm font-bold">
              Step 3 — measured batches
            </p>
            <p className="mono-label mt-1 text-[11px] text-[var(--dim)]">
              Expand batch by batch — re-check every time
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              After each batch, repeat the checks: routing, evaluation,
              approvals, audit, resources. A batch with bad results is
              stopped and fixed before anything grows. If any sensitive
              action ever happens without approval — stop everything at
              once.
            </p>
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-5">
        <h4 className="font-display text-base font-bold">
          Draft vs Live — the honest table
        </h4>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.12)] text-xs tracking-[0.12em] text-[var(--dim)] uppercase">
                <th className="py-2 pr-3 font-bold">Thing</th>
                <th className="py-2 font-bold">Status today</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {([
                ["650-agent registry (v0.2.0-draft)", "Ready — Draft, every agent enabled: false"],
                ["Prototype code (3-agent pilot + generated agents + browse_page tool)", "Ready — code written, unit tests pass"],
                ["Training profiles (650 entries)", "Ready — validation pass"],
                ["This guide + the founder machine steps", "Ready"],
                ["Ollama + the model on your PC", "Pending — installs on your PC"],
                ["PostgreSQL + pgvector + the database", "Pending — installs on your PC"],
                ["Obscura + Chrome (the browser tool)", "Pending — you run them on your PC"],
                ["Voice (whisper.cpp + Sherpa-ONNX + microphone)", "Pending — engines not installed; management panel ready here"],
                ["A real domain for the website", "Pending — not chosen yet"],
                ["First real run / the 15 acceptance criteria", "0/15 — nothing has executed yet"],
              ] as Array<[string, string]>).map(([thing, status]) => (
                <tr key={thing} className="border-b border-[rgba(255,255,255,0.06)]">
                  <td className="py-2 pr-3 font-semibold">{thing}</td>
                  <td className="py-2">
                    <span
                      className={
                        status.startsWith("Ready")
                          ? "sig-text font-semibold"
                          : status.startsWith("0/15")
                            ? "font-semibold text-[#ffb84d]"
                            : "font-semibold text-[#ffb84d]"
                      }
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
          In plain words:{" "}
          <strong className="text-[var(--text)]">
            the code, the registry and the documents are ready — nothing has
            run on your machine yet.
          </strong>{" "}
          No agent in this workspace is “running”, and none will be shown as
          running until a real run has actually happened.
        </p>
      </div>
    </section>
  );
}

/* ---------------- agent chat (text) ----------------
   A chat surface over the SAME approval-gated queue: every message the
   founder types becomes a bot_tasks row (pending_approval) through
   issueBotCommand, and the thread is that queue filtered to the chosen
   target. Nothing here is a live conversation with a running bot — the
   bots are drafts — so every message carries its queue status chip,
   and the panel says so plainly. */

function AgentChatPanel({ overview }: { overview: Overview }) {
  const queryClient = useQueryClient();
  const [scope, setScope] = useState<"master" | "department" | "team" | "bot">("bot");
  const [departmentCode, setDepartmentCode] = useState("");
  const [teamId, setTeamId] = useState("");
  const [botId, setBotId] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const department: Department | undefined = overview.departments.find(
    (d) => d.code === departmentCode,
  );
  const teams = department?.teams ?? [];

  const botOptions = useQuery({
    queryKey: ["bots-chat-options", departmentCode, teamId],
    queryFn: () =>
      api.listBots({
        search: "",
        department_code: departmentCode,
        team_id: teamId,
        limit: 100,
        offset: 0,
      }),
    enabled: scope === "bot" && departmentCode !== "",
  });
  const botChoices = botOptions.data?.bots ?? [];
  const selectedBot = botChoices.find((b) => b.registry_id === botId);

  const tasks = useQuery({
    queryKey: ["bot-tasks"],
    queryFn: () => api.listBotTasks({ limit: 100 }),
  });
  const thread = (tasks.data?.tasks ?? [])
    .filter((t) => {
      if (scope === "master") return t.scope === "master";
      if (scope === "department")
        return t.scope === "department" && t.department_code === departmentCode;
      if (scope === "team") return t.scope === "team" && t.team_id === teamId;
      return t.bot_registry_id === botId && botId !== "";
    })
    .slice()
    .reverse(); // the queue lists newest first; a chat reads oldest first

  const targetReady =
    scope === "master" ||
    (scope === "department" && departmentCode !== "") ||
    (scope === "team" && teamId !== "") ||
    (scope === "bot" && botId !== "");

  const targetName =
    scope === "master"
      ? "AIX-MASTER · Master Orchestrator"
      : scope === "department"
        ? (department?.name ?? "Pick a department")
        : scope === "team"
          ? (teams.find((t) => t.id === teamId)?.name ?? "Pick a team")
          : selectedBot
            ? `${selectedBot.registry_id} · ${selectedBot.name}`
            : "Pick a bot";

  const send = useMutation({
    mutationFn: async () =>
      await api.issueBotCommand({
        scope,
        bot_registry_id: scope === "bot" ? botId : "",
        department_code: scope === "master" ? "" : departmentCode,
        team_id: scope === "team" ? teamId : "",
        command: draft.trim(),
        source: "text",
      }),
    onSuccess: () => {
      setDraft("");
      void queryClient.invalidateQueries({ queryKey: ["bot-tasks"] });
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    setError("");
    if (!targetReady) {
      setError("Pick who this chat is with first — a department, a team or one bot.");
      return;
    }
    if (!draft.trim()) {
      setError("Type a message first.");
      return;
    }
    send.mutate();
  }

  return (
    <section aria-label="Chat with an agent" className="grid gap-4">
      <div className="glass-gold rounded-3xl p-5 sm:p-6">
        <p className="deck-kicker">Agent Chat · Text · Founder only</p>
        <h3 className="font-display text-3d mt-2 text-lg font-bold sm:text-xl">
          Chat with an agent — <span className="sig-text">queued, never fake-live</span>
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
          Pick an agent (or the Master, a department, a team) and type.
          Every message you send lands in the approval queue as{" "}
          <strong className="text-[#ffb84d]">Pending your approval</strong> —
          the same queue as the Command Center — and the thread below is
          that queue, so each message shows its real status. Honestly:{" "}
          <strong className="text-[var(--text)]">
            the bots are draft configurations, not deployed
          </strong>
          , so no agent replies live yet. When you approve a message in
          the Task Queue it waits there as a tracked instruction — this
          chat is how you talk to the queue, not to a running machine.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="chat-scope" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
              Chat with
            </label>
            <select
              id="chat-scope"
              className="field"
              value={scope}
              onChange={(e) => {
                setScope(e.target.value as typeof scope);
                setBotId("");
              }}
            >
              <option value="bot">One bot</option>
              <option value="master">AIX-MASTER · Master Orchestrator</option>
              <option value="department">A whole department</option>
              <option value="team">One team</option>
            </select>
          </div>
          {scope !== "master" ? (
            <div>
              <label htmlFor="chat-dept" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                Department
              </label>
              <select
                id="chat-dept"
                className="field"
                value={departmentCode}
                onChange={(e) => {
                  setDepartmentCode(e.target.value);
                  setTeamId("");
                  setBotId("");
                }}
              >
                <option value="">Choose a department…</option>
                {overview.departments.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.code} · {d.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          {scope === "team" || scope === "bot" ? (
            <div>
              <label htmlFor="chat-team" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                Team (optional for one bot)
              </label>
              <select
                id="chat-team"
                className="field"
                value={teamId}
                onChange={(e) => {
                  setTeamId(e.target.value);
                  setBotId("");
                }}
              >
                <option value="">Whole department</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} · {t.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          {scope === "bot" ? (
            <div>
              <label htmlFor="chat-bot" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                Bot
              </label>
              <select
                id="chat-bot"
                className="field"
                value={botId}
                onChange={(e) => setBotId(e.target.value)}
                disabled={departmentCode === ""}
              >
                <option value="">
                  {departmentCode === "" ? "Pick a department first…" : "Choose a bot…"}
                </option>
                {botChoices.map((b) => (
                  <option key={b.registry_id} value={b.registry_id}>
                    {b.registry_id} · {b.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        {selectedBot ? (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--dim)]">
            <DraftChip />
            <span>
              {selectedBot.registry_id} is a draft configuration — status{" "}
              {selectedBot.registry_status}, enabled = false. Messages queue
              for your approval; the bot does not execute them live.
            </span>
          </p>
        ) : null}
      </div>

      <div className="glass rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-bold">
            Thread — {targetName}
          </h4>
          <span className="mono-label text-[11px] text-[var(--dim)]">
            Source: approval queue (bot_tasks)
          </span>
        </div>

        <div
          className="chat-scroll mt-4 grid max-h-[430px] gap-4 overflow-y-auto pr-1"
          aria-live="polite"
        >
          {!targetReady ? (
            <p className="text-sm text-[var(--dim)]">
              Choose who this chat is with above — the thread for that
              target appears here.
            </p>
          ) : tasks.isPending ? (
            <p className="text-sm text-[var(--dim)]">Loading the thread…</p>
          ) : thread.length === 0 ? (
            <p className="text-sm text-[var(--dim)]">
              No messages with {targetName} yet. Send the first one below —
              it will appear here as “Pending your approval”.
            </p>
          ) : (
            thread.map((t) => {
              const meta = BOT_TASK_STATUS_META[t.status];
              return (
                <div key={t.id} className="grid justify-items-start gap-1.5">
                  <div className="chat-bubble">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{t.command}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-1">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.classes}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-[var(--dim)]">
                      {t.source === "voice" ? "via voice intake" : "via chat"} ·{" "}
                      {formatDateTime(t.created_at)}
                    </span>
                  </div>
                  {t.decision_note ? (
                    <p className="pl-1 text-xs text-[var(--dim)]">
                      Your decision note: {t.decision_note}
                    </p>
                  ) : null}
                  {t.result_note ? (
                    <p className="pl-1 text-xs text-[var(--dim)]">
                      Queue note: {t.result_note}
                    </p>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={submit} className="mt-4 border-t border-[rgba(255,255,255,0.08)] pt-4">
          <label htmlFor="chat-draft" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Message to {targetName}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <textarea
              id="chat-draft"
              className="field min-h-[52px] flex-1 resize-y"
              placeholder="Type a message — it queues for your approval, it does not run live…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              {...FIELDS.issueBotCommand.command}
            />
            <button
              type="submit"
              disabled={send.isPending}
              className="btn-sig shrink-0 rounded-xl px-6 py-3 text-sm"
            >
              {send.isPending ? "Queuing…" : "Send to queue"}
            </button>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-sm font-semibold text-[#ff9d7a]">
              {error}
            </p>
          ) : null}
          <p className="mt-2 text-xs text-[var(--dim)]">
            Sending adds the message to the Task Queue as “Pending your
            approval”. Approve or reject it there — nothing moves forward
            without your approval.
          </p>
        </form>
      </div>
    </section>
  );
}

/* ---------------- meet & call ----------------
   Book a meeting: a real, working form — the booking is saved as a
   message/inquiry and emailed to the founder's inbox through the same
   delivery flow as the contact form (bookMeeting action). Call: an
   honest placeholder ONLY — no live call exists or is claimed. */

export const MEETING_SLOTS = [
  "10:00 AM PKT",
  "12:00 PM PKT",
  "2:00 PM PKT",
  "4:00 PM PKT",
  "6:00 PM PKT",
];

export function MeetingBookingForm({ compact = false }: { compact?: boolean }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState(MEETING_SLOTS[2] ?? "2:00 PM PKT");
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [bookedId, setBookedId] = useState<number | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const book = useMutation({
    mutationFn: async () =>
      await api.bookMeeting({
        name: name.trim(),
        email: email.trim(),
        date,
        time_slot: slot,
        topic: topic.trim(),
        notes: notes.trim(),
      }),
    onSuccess: (res) => {
      setBookedId(res.id);
      void queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => setError(errText(e)),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    setError("");
    setBookedId(null);
    if (!name.trim()) return setError("Your name is required.");
    if (!email.trim()) return setError("Your email is required — the founder confirms the meeting there.");
    if (!date) return setError("Pick a date for the meeting.");
    if (date < today) return setError("That date has already passed. Pick a future day.");
    if (!topic.trim()) return setError("Give the meeting a topic so the founder can prepare.");
    book.mutate();
  }

  if (bookedId !== null) {
    return (
      <div className="glass rounded-3xl p-5 sm:p-6" role="status">
        <p className="deck-kicker">Meeting booked · Request #{bookedId}</p>
        <h4 className="font-display mt-2 text-base font-bold">
          Booking saved — {topic}
        </h4>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          {date} · {slot}. The booking was saved as a message and a copy is
          on its way to the founder's inbox (zeshanzahid202@gmail.com)
          through the same delivery flow as the contact form; it also
          appears in Admin → Meetings and Admin → Messages. This is a
          booking <strong className="text-[var(--text)]">request</strong> —
          the founder confirms the final time by email. No calendar invite
          has been created and no call has been placed.
        </p>
        <button
          type="button"
          onClick={() => {
            setBookedId(null);
            setTopic("");
            setNotes("");
            setDate("");
          }}
          className="btn-ghost mt-4 rounded-xl px-5 py-2.5 text-sm font-bold"
        >
          Book another meeting
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="glass rounded-3xl p-5 sm:p-6"
      aria-label="Book a meeting with the founder"
    >
      <p className="deck-kicker">Book a meeting</p>
      <h4 className="font-display mt-2 text-base font-bold">
        Pick a day, a time slot and a topic
      </h4>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
        The booking is saved as a message and emailed straight to the
        founder's inbox — he confirms the final time by email.
      </p>
      <div className={`mt-4 grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label htmlFor="mtg-name" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Your name
          </label>
          <input
            id="mtg-name"
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            {...FIELDS.bookMeeting.name}
          />
        </div>
        <div>
          <label htmlFor="mtg-email" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Your email
          </label>
          <input
            id="mtg-email"
            className="field"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            {...FIELDS.bookMeeting.email}
          />
        </div>
        <div>
          <label htmlFor="mtg-date" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Preferred date
          </label>
          <input
            id="mtg-date"
            className="field"
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            {...FIELDS.bookMeeting.date}
          />
        </div>
        <div>
          <label htmlFor="mtg-topic" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
            Topic
          </label>
          <input
            id="mtg-topic"
            className="field"
            placeholder="e.g. Pharmacy ERP demo, a website project…"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            {...FIELDS.bookMeeting.topic}
          />
        </div>
      </div>
      <div className="mt-3">
        <p className="mb-1.5 text-xs font-semibold text-[var(--dim)]" id="mtg-slot-label">
          Time slot (Pakistan Time)
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="mtg-slot-label">
          {MEETING_SLOTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlot(s)}
              aria-pressed={slot === s}
              className={`deck-slot ${slot === s ? "deck-slot-on" : ""}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="mtg-notes" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
          Anything the founder should know? (optional)
        </label>
        <textarea
          id="mtg-notes"
          className="field min-h-[72px] resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          {...FIELDS.bookMeeting.notes}
        />
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#ff9d7a]">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={book.isPending}
        className="btn-gold mt-4 rounded-xl px-6 py-3 text-sm"
      >
        {book.isPending ? "Saving the booking…" : "Book this meeting"}
      </button>
    </form>
  );
}

function CallPanel() {
  return (
    <div className="glass rounded-3xl p-5 sm:p-6" aria-label="Call an agent — coming soon">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="deck-kicker">Call an agent</p>
        <span className="evidence evidence-target">Coming soon</span>
      </div>
      <div className="mt-5 flex flex-col items-center text-center">
        <div className="deck-call-btn" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </div>
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-label="Start a call — coming soon, needs voice engines and microphone setup on the founder's machine"
          className="mt-4 rounded-xl border border-[rgba(148,163,184,0.4)] bg-[rgba(148,163,184,0.08)] px-6 py-3 text-sm font-bold text-[#94a3b8] opacity-80"
        >
          Start a call — coming soon
        </button>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--dim)]">
          <strong className="text-[var(--text)]">
            Coming soon — needs voice engines + microphone setup on the
            founder's machine.
          </strong>{" "}
          This button places no call today, and nothing on this page can.
          A real call needs the local voice system running on the
          founder's own PC first:
        </p>
      </div>
      <ul className="mx-auto mt-4 grid max-w-md gap-2 text-left text-sm">
        {[
          ["whisper.cpp (speech-to-text)", "Not installed"],
          ["Sherpa-ONNX (text-to-speech)", "Not installed"],
          ["Microphone on the founder's PC", "Setup needed"],
          ["VOICE_ENABLED on the founder's PC", "Off — opt-in"],
        ].map(([item, state]) => (
          <li
            key={item}
            className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(255,255,255,0.09)] bg-[rgba(255,255,255,0.03)] px-3.5 py-2.5"
          >
            <span className="font-semibold">{item}</span>
            <span className="mono-label text-[11px] font-bold text-[#ffb84d]">{state}</span>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-[var(--dim)]">
        Until then, the working ways to reach an agent are the{" "}
        <strong className="text-[var(--text)]">Chat tab</strong> (text,
        queued for approval) and the{" "}
        <strong className="text-[var(--text)]">Voice tab</strong> (voice
        command intake as text). No cloud calling, no third-party voice
        service — when calls arrive, they run on the founder's own
        machine like the rest of UniEraX.
      </p>
    </div>
  );
}

function ConnectPanel() {
  return (
    <section aria-label="Meet and call" className="grid gap-4">
      <div className="glass-gold rounded-3xl p-5 sm:p-6">
        <p className="deck-kicker">Meet &amp; Call · Founder only</p>
        <h3 className="font-display text-3d mt-2 text-lg font-bold sm:text-xl">
          Book time, talk soon — <span className="sig-text">honest about what is live</span>
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--dim)]">
          Meeting booking below is fully working: it saves as a message
          and is emailed to the founder's inbox through the site's own
          delivery flow. Calling is not live yet — the panel says exactly
          what it needs instead of pretending.
        </p>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <MeetingBookingForm />
        <CallPanel />
      </div>
    </section>
  );
}

/* ---------------- the workspace shell ---------------- */

type BotsTab =
  | "overview"
  | "registry"
  | "structure"
  | "master"
  | "command"
  | "chat"
  | "voice"
  | "connect"
  | "guide"
  | "queue";

const BOTS_TABS: Array<{ id: BotsTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "registry", label: "Registry · 650 Bots" },
  { id: "structure", label: "Departments & Teams" },
  { id: "master", label: "Master Orchestrator" },
  { id: "command", label: "Command Center" },
  { id: "chat", label: "Chat" },
  { id: "voice", label: "Voice" },
  { id: "connect", label: "Meet & Call" },
  { id: "guide", label: "Settings & Guide" },
  { id: "queue", label: "Task Queue" },
];

export function BotsWorkspace({
  onExit,
  onAdmin,
}: {
  onExit: () => void;
  onAdmin: () => void;
}) {
  const [unlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("unierax-admin-unlocked") === "1";
    } catch {
      return false;
    }
  });
  const [tab, setTab] = useState<BotsTab>("overview");
  const [detailId, setDetailId] = useState<string | null>(null);

  const overview = useQuery({
    queryKey: ["bots-overview"],
    queryFn: () => api.getBotsOverview({}),
    enabled: unlocked,
  });
  const tasks = useQuery({
    queryKey: ["bot-tasks"],
    queryFn: () => api.listBotTasks({ limit: 100 }),
    enabled: unlocked,
  });
  const pendingCount = (tasks.data?.tasks ?? []).filter(
    (t) => t.status === "pending_approval",
  ).length;

  function openBot(registryId: string) {
    setDetailId(registryId);
    window.scrollTo({ top: 0 });
  }
  function goTab(next: BotsTab) {
    setDetailId(null);
    setTab(next);
    window.scrollTo({ top: 0 });
  }
  function lock() {
    try {
      sessionStorage.removeItem("unierax-admin-unlocked");
    } catch {
      // ignore
    }
    onAdmin();
  }

  if (!unlocked) {
    return (
      <main className="deck mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-14">
        <div className="glass-gold rounded-[28px] p-7">
          <BotsBrandLockup />
          <p className="sig-chip mt-5">Founder only</p>
          <h1 className="t-section text-3d mt-4">
            Bots Workspace <span className="sig-text">is locked</span>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
            The AIX-650 Bots Workspace belongs to the founder of UniEraX,{" "}
            {FOUNDER.name}. Unlock the Admin Panel with your founder passcode
            first — the same key opens this workspace.
          </p>
          <button
            type="button"
            onClick={onAdmin}
            className="btn-sig mt-5 w-full rounded-xl px-5 py-3 text-sm"
          >
            Go to the Admin Panel to unlock
          </button>
          <button
            type="button"
            onClick={onExit}
            className="btn-ghost mt-3 w-full rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            ← Back to the public website
          </button>
        </div>
      </main>
    );
  }

  const ov = overview.data;

  return (
    <main className="deck mx-auto max-w-6xl px-4 pt-6 pb-16">
      <div className="deck-mast p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <BotsBrandLockup />
            <p className="deck-kicker mt-4">Founder Command Deck · Bots Workspace</p>
            <h1 className="t-section text-3d mt-2">
              The 650 Bots — <span className="sig-text">AIX-650 Registry</span>
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--dim)]">
              <span className="inline-flex items-center gap-2">
                <span className="deck-dot deck-dot-gold" aria-hidden="true" />
                Registry v{ov?.registry_version ?? "0.2.0-draft"} · all bots Draft
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="deck-dot" aria-hidden="true" />
                Approval-gated queue
                {pendingCount > 0 ? ` · ${pendingCount} waiting on you` : ""}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="deck-dot deck-dot-off" aria-hidden="true" />
                Voice engines not installed
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAdmin}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              ← Admin Panel
            </button>
            <button
              type="button"
              onClick={lock}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              Lock
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              View website
            </button>
          </div>
        </div>
      </div>

      {/* The honesty banner — the registry's own words, never hidden. */}
      <div className="mt-5 rounded-3xl border border-[rgba(255,170,60,0.45)] bg-[rgba(255,150,40,0.07)] p-5">
        <div className="flex flex-wrap items-center gap-2">
          <DraftChip />
          <span className="mono-label text-xs font-bold text-[#ffb84d]">
            {ov ? `${ov.registry_name} · v${ov.registry_version}` : "UniEraX AIX-650 · v0.2.0-draft"}
          </span>
        </div>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed">
          {ov?.registry_description ??
            "Proposed configuration registry, not deployed agents or trained model weights."}{" "}
          <strong>
            All 650 bots are drafts: status draft_unvalidated, enabled = false,
            granted_tools empty — no tool permission is granted to any bot.
          </strong>{" "}
          This workspace is where the founder reviews the registry, studies
          the hierarchy and queues commands — a command moves forward only
          after his approval. Nothing here is a live, working bot, and
          nothing is presented as one.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          The AIX-650 registry (v0.2.0-draft) supersedes AIX-500: the
          original 500 bots are carried over unchanged, and 150 new bots
          join in six new departments — SEO, Website Content &amp; Posting,
          Website Design, Website QA &amp; Debugging, Browser Research and
          Browser Operations — drafts as well. It also supersedes the old
          150-agent roster (kept in the Admin Panel, marked “Superseded”,
          as history). The AIX-650 registry is now the single source of
          truth.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Bots Workspace sections"
        className="mt-5 flex gap-2 overflow-x-auto pb-1"
      >
        {BOTS_TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={!detailId && tab === t.id}
            type="button"
            onClick={() => goTab(t.id)}
            className={`deck-tab ${!detailId && tab === t.id ? "deck-tab-on" : ""}`}
          >
            {t.label}
            {t.id === "queue" && pendingCount > 0
              ? ` · ${pendingCount} to approve`
              : ""}
          </button>
        ))}
      </div>

      <div className="deck-in mt-6" key={detailId ?? tab}>
        {overview.isPending ? (
          <p className="text-sm text-[var(--dim)]">Loading the AIX-650 registry…</p>
        ) : overview.error ? (
          <p role="alert" className="text-sm font-semibold text-[#ff9d7a]">
            {errText(overview.error)}
          </p>
        ) : ov && ov.total_bots === 0 ? (
          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold">
              The registry has not been seeded yet
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
              The 650 AIX-650 bots are seeded from the founder's registry
              file. If this workspace is empty, the ecosystem seed has not run
              on this database yet — it runs automatically when the site
              update is published.
            </p>
          </div>
        ) : ov ? (
          detailId ? (
            <BotDetailView
              registryId={detailId}
              onOpenBot={openBot}
              onBack={() => setDetailId(null)}
            />
          ) : tab === "overview" ? (
            <BotsOverviewSection
              overview={ov}
              onOpenBot={openBot}
              onGoRegistry={() => goTab("registry")}
              onGoStructure={() => goTab("structure")}
            />
          ) : tab === "registry" ? (
            <RegistryBrowser overview={ov} onOpenBot={openBot} />
          ) : tab === "structure" ? (
            <StructureView overview={ov} onOpenBot={openBot} />
          ) : tab === "master" ? (
            <MasterView overview={ov} onOpenBot={openBot} />
          ) : tab === "command" ? (
            <BotCommandForm overview={ov} />
          ) : tab === "chat" ? (
            <AgentChatPanel overview={ov} />
          ) : tab === "voice" ? (
            <VoiceManagementPanel />
          ) : tab === "connect" ? (
            <ConnectPanel />
          ) : tab === "guide" ? (
            <SettingsGuide overview={ov} />
          ) : (
            <div className="grid gap-4">
              <BotCommandForm overview={ov} compact />
              <BotTaskQueue />
            </div>
          )
        ) : null}
      </div>

      {/* No footer of its own: App renders the one shared site footer
          below every view, this workspace included. The registry's draft
          status is stated in the overview and guide tabs. */}
    </main>
  );
}
