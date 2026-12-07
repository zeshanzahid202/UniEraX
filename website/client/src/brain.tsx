// Brain Blueprint — the AIX-650 local AI brain (researched as the AIX-500
// brain; the registry has since grown to AIX-650), from the parallel
// research the founder received on 1 December 2026.
//
// Honesty rule for this whole page: everything here is RESEARCH /
// PROPOSED. Nothing on this page is built, installed or tested —
// nothing has been installed or executed on any server. The design
// uses zero external or paid LLM APIs: one local model, UniEraX's own
// code, and open-source repositories studied under the rule
// "learn, don't copy".

import type { ReactNode } from "react";
import { Evidence } from "./shared";

/* ---------------- shared bits ---------------- */

/* The Research / Proposed chip carried by every section on this page. */
function ResearchChip() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-xs font-bold tracking-[0.14em] text-[var(--signature)] uppercase">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--signature)]" />
      Research · Proposed
    </span>
  );
}

function Head({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center gap-3">
        <p className="u-kicker text-[#e5c453]">{kicker}</p>
        <ResearchChip />
      </div>
      <h2 className="u-h2 mt-2 text-white">{title}</h2>
      {children ? (
        <div className="mt-3 body-copy">{children}</div>
      ) : null}
    </div>
  );
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const TOC = [
  { id: "bb-decisions", label: "Locked Decisions" },
  { id: "bb-constraints", label: "Execution Constraints" },
  { id: "bb-pilot", label: "Three-Agent Pilot" },
  { id: "bb-top5", label: "Top 5 to Study" },
  { id: "bb-shortlist", label: "15-Repo Shortlist" },
  { id: "bb-c1", label: "C1 Registry Audit" },
  { id: "bb-c5", label: "C5 Warning" },
  { id: "bb-acceptance", label: "Acceptance Criteria" },
  { id: "bb-security", label: "Security" },
];

/* ---------------- 1. locked decisions ---------------- */

const DECISIONS: Array<{ title: string; body: ReactNode }> = [
  {
    title: "Start model — local only",
    body: (
      <>
        <strong className="text-[var(--text)]">Qwen3.5 2B Q4_K_M on Ollama</strong>,
        local only, with <code className="mono-label text-[13px] text-[var(--signature)]">OLLAMA_NO_CLOUD=1</code>{" "}
        and the runtime bound to <code className="mono-label text-[13px] text-[var(--signature)]">127.0.0.1:11434</code>.
        Compare the 4B build under the same conditions. One active request at a time.
      </>
    ),
  },
  {
    title: "Memory — pgvector",
    body: (
      <>
        Agent memory and knowledge reside in <strong className="text-[var(--text)]">PostgreSQL with pgvector</strong> —
        one database for records and vector search, nothing external.
      </>
    ),
  },
  {
    title: "Queue — pg-boss, not Redis",
    body: (
      <>
        Tasks run through <strong className="text-[var(--text)]">pg-boss</strong>, a
        PostgreSQL-backed queue — <strong className="text-[var(--text)]">not Redis</strong>.
        Redis 8 is licensed AGPLv3 / RSALv2 / SSPLv1; if a cache is ever needed,{" "}
        <strong className="text-[var(--text)]">Valkey (BSD-3-Clause)</strong> is the option.
      </>
    ),
  },
  {
    title: "Routing — deterministic first",
    body: (
      <>
        The 3-role pilot routes with{" "}
        <strong className="text-[var(--text)]">deterministic Express + PostgreSQL routing</strong>.
        LangGraph.js is adopted only when branching and resumable checkpoints
        actually justify it.
      </>
    ),
  },
  {
    title: "Voice — push-to-talk, local engines",
    body: (
      <>
        Push-to-talk first. Speech-to-text:{" "}
        <strong className="text-[var(--text)]">whisper.cpp</strong> (MIT).
        Text-to-speech: <strong className="text-[var(--text)]">Sherpa-ONNX</strong>{" "}
        (Apache-2.0). Piper is now GPL-3.0 (maintained by the Open Home
        Foundation) — <strong className="text-[var(--text)]">study-only, do not adopt</strong>.
      </>
    ),
  },
  {
    title: "Q-Safe — private research, launch-level only",
    body: (
      <>
        The research report's Q-Safe starting notes are no longer shown
        publicly: Q-Safe's research is the founder's private work and
        lives only in his passcode-gated Research Panel. Publicly, Q-Safe
        is stated at launch level only — UniEraX's founder-led quantum-safe
        security research, in development, targeting 2027 (date TBD).
      </>
    ),
  },
];

const MODEL_OPTIONS: Array<{ family: string; sizes: string; license: string; download: string }> = [
  { family: "Qwen3.5", sizes: "0.8B · 2B · 4B", license: "Apache-2.0", download: "~1.2 / 1.9 / 3.3–4.0 GB" },
  { family: "Llama 3.2", sizes: "1B · 3B", license: "Meta Community License", download: "—" },
  { family: "Llama 3.1", sizes: "8B · 70B", license: "Meta Community License", download: "—" },
];

/* ---------------- 3. three-agent pilot ---------------- */

const PILOT: Array<{ code: string; name: string; role: string; flow: string }> = [
  {
    code: "AIX-MASTER",
    name: "Main Orchestrator",
    role: "The coordinator of the pilot.",
    flow: "Understands instructions, creates plans, selects agents, assigns tasks, reviews results, manages approvals.",
  },
  {
    code: "AIX-RND-S01",
    name: "Research Agent",
    role: "The evidence worker.",
    flow: "Turns approved documents and questions into cited claims — with the uncertainties stated, not hidden.",
  },
  {
    code: "AIX-SAL-S01",
    name: "Lead Finder",
    role: "The sales-research worker.",
    flow: "Turns approved company records and the ideal-customer profile into a deduplicated lead shortlist.",
  },
];

const LIFECYCLE = [
  "Validate request & policy",
  "Queue",
  "Select worker",
  "Check each tool call",
  "Execute",
  "Evaluate",
  "Founder approval (when required)",
  "Publish result",
  "Record events",
];

/* ---------------- 4. top 5 repositories ---------------- */

const TOP5: Array<{ name: string; what: string; license: string; score: string; study: string[] }> = [
  {
    name: "LangGraph.js",
    what: "Agent reasoning and orchestration",
    license: "MIT",
    score: "5/5",
    study: ["State machines", "Routing", "Checkpoints", "Interruption & human approval"],
  },
  {
    name: "Ollama",
    what: "Local model engine",
    license: "MIT",
    score: "5/5",
    study: ["Model discovery", "HTTP inference", "Structured responses", "OLLAMA_NO_CLOUD"],
  },
  {
    name: "llama.cpp",
    what: "Hardware-efficient inference",
    license: "MIT",
    score: "5/5",
    study: ["GGUF format", "Quantization", "CPU inference", "Grammar-constrained JSON"],
  },
  {
    name: "pgvector",
    what: "Knowledge and memory",
    license: "PostgreSQL License",
    score: "5/5",
    study: ["Vector storage", "HNSW indexing", "Similarity search"],
  },
  {
    name: "pg-boss",
    what: "Durable task execution",
    license: "MIT",
    score: "5/5",
    study: ["Transaction-based job claiming", "Retries", "Recovery"],
  },
];

/* ---------------- 5. full shortlist ---------------- */

const SHORTLIST: Array<{ name: string; category: string; license: string; score: string; note?: string }> = [
  { name: "LangGraph.js", category: "Orchestration", license: "MIT", score: "5/5" },
  { name: "Ollama", category: "Local LLM serving", license: "MIT", score: "5/5" },
  { name: "llama.cpp", category: "Local LLM serving", license: "MIT", score: "5/5" },
  { name: "pgvector", category: "Memory / knowledge", license: "PostgreSQL License", score: "5/5" },
  { name: "pg-boss", category: "Task queues", license: "MIT", score: "5/5" },
  { name: "LangGraph", category: "Orchestration", license: "MIT", score: "5/5" },
  { name: "CrewAI", category: "Orchestration", license: "MIT", score: "4/5" },
  { name: "MCP TypeScript SDK", category: "Tool use", license: "MIT + Apache-2.0", score: "5/5" },
  { name: "Promptfoo", category: "Evaluation", license: "MIT", score: "5/5" },
  { name: "whisper.cpp", category: "Voice", license: "MIT", score: "5/5" },
  { name: "Sherpa-ONNX", category: "Voice", license: "Apache-2.0", score: "4/5" },
  { name: "BullMQ", category: "Task queues", license: "MIT", score: "4/5" },
  { name: "Qdrant", category: "Memory / knowledge", license: "Apache-2.0", score: "4/5" },
  { name: "DeepEval", category: "Evaluation", license: "Apache-2.0", score: "4/5" },
  { name: "Piper", category: "Voice", license: "GPL-3.0+", score: "3/5", note: "Study-only" },
];

const OWN_BUILD = [
  "Master Intelligence Engine",
  "Expertise Engine",
  "Head AI System",
  "Permission Engine",
  "Experience Engine",
  "Agent Communication Protocol",
  "Self-Improvement Engine",
  "Audit Engine",
  "Resource Intelligence",
  "Collective Knowledge System",
];

/* ---------------- 6. C1 registry audit ---------------- */

const C1_FIXES = [
  "Approval categories are prose — enforce exact action, destination, scope and expiry.",
  "The Master has no explicit tool contract.",
  "Pilot grants are empty.",
  "Specialists request identical tools.",
  "Pilot mapping unstated — in pilot mode AIX-MASTER delegates only to AIX-RND-S01 and AIX-SAL-S01.",
  "Routing rules are vague.",
  "Prompts restate role titles instead of defining behaviour.",
  "Evaluation criteria are generic.",
  "The output schema is shared across roles.",
  "Knowledge references are empty.",
  "Model routes are symbolic — pin the tag, context budget and timeout.",
  "Handoffs are prose, not structured records.",
  "Review and approval can blur — store them as separate events.",
  "Activation and rollback are unspecified.",
  "Lead research ownership overlaps — SAL-S01 discovers, SAL-S03 enriches, SAL-S02 qualifies.",
  "ICP / contact ownership overlaps.",
  "Competitive intelligence ownership overlaps.",
  "Accessibility roles overlap.",
  "Performance roles overlap.",
  "Pricing roles overlap.",
];

/* ---------------- 7. C5 warning ---------------- */

const C5_PRIORITIES = [
  "Small-model quality must be measured per task before any active routing.",
  "The offline boundary must be defined — downloads vs offline operation vs approved web access.",
  "Founder approvals can bottleneck the system — measure the turnaround.",
  "Tool contracts are incomplete.",
  "Evidence gates are missing.",
  "Memory provenance is required — every memory needs a source.",
  "Restart / duplicate behaviour needs durable leases and idempotency.",
  "Validate one Business OS workflow before expanding anywhere else.",
];

/* ---------------- 8. acceptance criteria ---------------- */

const ACCEPTANCE = [
  "Runs without external LLM API keys",
  "Generates responses through a local model",
  "Continues operating when internet access is disabled",
  "Routes research tasks to the Research Agent",
  "Routes lead-analysis tasks to the Lead Finder",
  "Validates structured model responses",
  "Persists tasks across server restarts",
  "Retrieves knowledge from local documents",
  "Rejects unauthorized tool calls",
  "Requires human approval for sensitive actions",
  "Records every agent execution",
  "Evaluates outputs against defined criteria",
  "Prevents infinite agent delegation loops",
  "Respects CPU and memory limits",
  "Produces a complete task execution report",
];

/* ---------------- 9. security ---------------- */

const SECURITY = [
  "Authority is enforced in code, not by prompt rules.",
  "Authenticate the requester and the founder separately.",
  "Treat model output and retrieved files as untrusted data.",
  "Bind every approval to the task, the actor, the exact action, a payload hash and an expiry.",
  "Keep code execution out of the pilot.",
  "Block private destinations for scrapers.",
  "Stay draft-only in v1.",
];

/* ---------------- the page ---------------- */

export function BrainPage() {
  return (
    <div className="space-y-16">
      {/* Sources + honesty banner */}
      <div>
        <div className="glass-gold flex flex-wrap items-start gap-3 rounded-2xl p-5">
          <Evidence kind="target" />
          <div className="min-w-0 flex-1 body-copy">
            <p>
              <strong className="text-[var(--text)]">Sources &amp; naming note:</strong>{" "}
              Two research documents received 1 December 2026 —{" "}
              <em>UniEraX_AIX500_Research_Report.pdf</em> (covering the baseline
              AIX-500 registry spec across deep-research tracks G1–G6 and code/audit
              tracks C1–C6, later expanded in drafting into the AIX-650 650-bot
              taxonomy; active release SKU to be confirmed by founder) and the{" "}
              <em>GitHub agent-brain research report</em> (15 repositories, 7 categories).
            </p>
            <p className="mt-2">
              Everything on this page is{" "}
              <strong className="text-[var(--text)]">research and proposal</strong> —
              nothing here is built, installed or tested, and nothing has been
              installed or executed on any server. The proposed design uses{" "}
              <strong className="text-[var(--text)]">
                zero external or paid LLM APIs
              </strong>
              : one local model, UniEraX's own code, and open-source
              repositories studied — never copied.
            </p>
          </div>
        </div>
        <nav aria-label="Brain Blueprint contents" className="mt-5 flex flex-wrap gap-2">
          {TOC.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(t.id);
              }}
              className="btn-ghost inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-bold"
            >
              {t.label}
            </a>
          ))}
        </nav>
      </div>

      {/* 1 · Locked decisions (Arctic White LIGHT panel #1 + white table rows) */}
      <section id="bb-decisions" className="arctic-panel scroll-mt-28 rounded-[28px] p-7 sm:p-10" aria-label="Locked decisions">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.18em] text-[#0e7490] uppercase">
            01 · Locked decisions · Research Proposed
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
            The stack the research settled on
          </h2>
          <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
            Six decisions came out of the research locked. Each one keeps the
            brain local, licence-clean and inside UniEraX&apos;s own code — the
            model, the memory, the queue, the routing, the voice and the
            Q-Safe starting point.
          </p>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DECISIONS.map((d) => (
            <article key={d.title} className="arctic-subcard rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-[#0e7490]">{d.title}</h3>
              <p className="mt-2 text-base leading-[1.6] text-[#2A3340]">{d.body}</p>
            </article>
          ))}
        </div>

        <h3 className="font-display mt-10 text-lg font-bold text-[#10151D]">Model options (from G1)</h3>
        <p className="mt-2 max-w-3xl text-base text-[#2A3340]">
          The candidate local models the research compared. These are
          publisher figures — empirical benchmarks remain to be measured
          under the bounded execution architecture outlined below.
        </p>
        <div className="arctic-subcard mt-5 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[560px] text-left text-base">
            <thead>
              <tr className="border-b border-[rgba(16,21,29,0.12)] bg-[#F8FAFC] text-[#334155]">
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Model family</th>
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Sizes</th>
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Licence</th>
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Download</th>
              </tr>
            </thead>
            <tbody>
              {MODEL_OPTIONS.map((m) => (
                <tr key={m.family} className="border-b border-[rgba(16,21,29,0.08)] last:border-0">
                  <td className="px-5 py-3.5 font-bold text-[#10151D]">{m.family}</td>
                  <td className="px-5 py-3.5 text-[#2A3340]">{m.sizes}</td>
                  <td className="px-5 py-3.5 text-[#2A3340]">{m.license}</td>
                  <td className="px-5 py-3.5 text-[#2A3340]">{m.download}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2 · Bounded execution constraints (architecture only — no personal machine specs) */}
      <section id="bb-constraints" className="scroll-mt-28" aria-label="Execution constraints and resource boundaries">
        <div className="glass-gold rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <Evidence kind="target" />
            <ResearchChip />
          </div>
          <h2 className="font-display mt-3 text-2xl font-bold text-white sm:text-3xl">
            Bounded Execution Architecture — Local-First Discipline
          </h2>
          <p className="mt-3 max-w-3xl body-copy">
            The AIX-650 blueprint prioritizes <strong className="text-[var(--text)]">quantized parameter tiers, strict resource budgets, and deterministic orchestration</strong>{" "}
            over unthrottled concurrency so agents stay predictable, inspectable, and cost-controlled on standard compute targets.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article
              data-card-surface="dark"
              className="glass glow-card rounded-2xl p-5"
            >
              <p className="font-mono text-xs font-bold text-[#00D9FF] uppercase">Inference Discipline</p>
              <h3 className="font-display mt-1.5 text-base font-bold text-white">Quantized Compact Models</h3>
              <ul className="mt-2.5 space-y-1.5 body-copy">
                <li>Focus on compact 0.8B–4B quantized checkpoints first</li>
                <li>Route simple classification and drafting away from oversized models</li>
                <li>Deterministic grammar-constrained JSON schemas for tool calls</li>
              </ul>
            </article>
            <article
              data-card-surface="dark"
              className="glass glow-card rounded-2xl p-5"
            >
              <p className="font-mono text-xs font-bold text-[#e5c453] uppercase">Orchestration Discipline</p>
              <h3 className="font-display mt-1.5 text-base font-bold text-white">Sequential Queue &amp; Gates</h3>
              <ul className="mt-2.5 space-y-1.5 body-copy">
                <li>One bounded task executed sequentially with explicit state logging</li>
                <li>Strict token, retry, and execution timeout caps per workflow step</li>
                <li>Human approval required before irreversible or external writes</li>
              </ul>
            </article>
          </div>
          <h3 className="font-display mt-7 text-base font-bold text-white">Architectural consequences</h3>
          <ul className="mt-3 grid gap-2 body-copy sm:grid-cols-2">
            <li className="flex gap-2.5"><span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span><span>Compact quantized tiers benchmarked before larger parameter footprints.</span></li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span><span>Sequential task execution with deterministic queue backpressure.</span></li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span><span>Zero background swarm storms — concurrency gated by measured throughput.</span></li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span><span>Zero foundation-model pre-training; build orchestration, memory, and safety tooling.</span></li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span><span>Isolated PostgreSQL + pgvector memory per tenant with retention controls.</span></li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span><span>Shared runtime adapter, single active request path, full audit logging.</span></li>
          </ul>
        </div>
      </section>

      {/* 3 · Three-agent pilot */}
      <section id="bb-pilot" className="scroll-mt-28" aria-label="Three-agent pilot">
        <Head kicker="02 · The pilot" title="Three agents first — not five hundred">
          <p>
            The prototype proves the architecture with three roles, running{" "}
            <strong className="text-[var(--text)]">sequentially, on one worker, with deterministic routing</strong>.
            The system pauses before any action that needs approval.
          </p>
        </Head>
        <div className="mt-7 grid gap-3 md:grid-cols-3">
          {PILOT.map((a) => (
            <article key={a.code} className="glass rounded-2xl p-5">
              <p className="mono-label text-xs font-bold text-[var(--signature)]">{a.code}</p>
              <h3 className="font-display mt-1.5 text-sm font-bold">{a.name}</h3>
              <p className="mt-1 text-[13px] font-bold text-[#e5c453]">{a.role}</p>
              <p className="mt-2 body-copy">{a.flow}</p>
            </article>
          ))}
        </div>

        <h3 className="font-display mt-10 text-lg font-bold">The task lifecycle</h3>
        <ol className="mt-5 flex flex-wrap items-center gap-2">
          {LIFECYCLE.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className="glass rounded-xl px-3.5 py-2 text-[13px] font-bold whitespace-nowrap">
                <span className="mono-label mr-1.5 text-xs text-[var(--signature)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s}
              </span>
              {i < LIFECYCLE.length - 1 ? (
                <span aria-hidden className="text-[#e5c453]">→</span>
              ) : null}
            </li>
          ))}
        </ol>
        <div className="glass-gold mt-7 rounded-2xl p-5">
          <p className="body-copy">
            <strong className="text-[var(--text)]">Rollout rule:</strong> 3-agent
            prototype → 10-agent pilot → measured expansion to 500. Roles are
            never activated before the workflows actually need them.
          </p>
        </div>
      </section>

      {/* 4 · Top 5 repositories */}
      <section id="bb-top5" className="scroll-mt-28" aria-label="Top five repositories to study">
        <Head kicker="03 · Study list — deep dive" title="The top 5 repositories to study">
          <p>
            From the GitHub agent-brain research: five repositories carry the
            strongest architectural lessons for the UniEraX brain. The rule
            for every one of them is the same —{" "}
            <strong className="text-[var(--text)]">learn, don't copy; UniEraX writes its own code</strong>.
          </p>
        </Head>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOP5.map((r, i) => (
            <article key={r.name} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="mono-label text-xs font-bold text-[var(--signature)]">
                  STUDY {String(i + 1).padStart(2, "0")}
                </p>
                <span className="rounded-full border border-[rgba(255,195,0,0.4)] bg-[rgba(255,195,0,0.07)] px-2.5 py-0.5 text-xs font-bold text-[#e5c453]">
                  {r.score}
                </span>
              </div>
              <h3 className="font-display mt-2 text-base font-bold">{r.name}</h3>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {r.what} · {r.license}
              </p>
              <p className="mt-3 border-t border-[rgba(255,255,255,0.07)] pt-3 text-[12px] font-bold tracking-wide text-[var(--text)] uppercase">
                What to study
              </p>
              <ul className="mt-2 space-y-1.5 body-copy">
                {r.study.map((s) => (
                  <li key={s} className="flex gap-2.5">
                    <span aria-hidden className="mt-0.5 text-[var(--signature)]">◆</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <article className="glass-gold flex flex-col justify-center rounded-2xl p-5">
            <h3 className="font-display text-sm font-bold">The rule</h3>
            <p className="mt-2 body-copy">
              Study the architecture, the patterns and the failure modes — then
              write UniEraX's own implementation. Licence-checked learning,
              never copy-paste dependency.
            </p>
          </article>
        </div>
      </section>

      {/* 5 · Full shortlist (Warm off-white LIGHT panel #2 + white table rows) */}
      <section id="bb-shortlist" className="warm-panel scroll-mt-28 rounded-[28px] p-7 sm:p-10" aria-label="Full fifteen-repository shortlist">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.18em] text-[#8A6500] uppercase">
            04 · Study list — full · Research Proposed
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
            All 15 repositories, 7 categories
          </h2>
          <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
            The complete shortlist across orchestration, local LLM serving,
            memory/knowledge, tool use, voice, task queues and evaluation —
            each scored on architectural relevance, local-first fit, licensing
            and documentation, not popularity.
          </p>
        </div>
        <div className="warm-subcard mt-7 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[620px] text-left text-base">
            <thead>
              <tr className="border-b border-[rgba(16,21,29,0.12)] bg-[#F8FAFC] text-[#334155]">
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Repository</th>
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Category</th>
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Licence</th>
                <th scope="col" className="px-5 py-3.5 text-sm font-bold">Score</th>
              </tr>
            </thead>
            <tbody>
              {SHORTLIST.map((r) => (
                <tr key={r.name} className="border-b border-[rgba(16,21,29,0.08)] last:border-0">
                  <td className="px-5 py-3.5 font-bold text-[#10151D]">
                    {r.name}
                    {r.note ? (
                      <span className="ml-2 rounded-full border border-[#b91c1c] bg-[rgba(220,38,38,0.08)] px-2 py-0.5 text-xs font-bold tracking-wide text-[#991b1b] uppercase">
                        {r.note}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 text-[#2A3340]">{r.category}</td>
                  <td className="px-5 py-3.5 text-[#2A3340]">{r.license}</td>
                  <td className="px-5 py-3.5 font-bold text-[#8A6500]">{r.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="font-display mt-10 text-lg font-bold text-[#10151D]">What no repository gives us</h3>
        <p className="mt-2 max-w-3xl text-base text-[#2A3340]">
          No single repository covers the whole UniEraX vision. These ten
          systems UniEraX must build itself — they are the actual intellectual
          property of the AIX-650 ecosystem:
        </p>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OWN_BUILD.map((o, i) => (
            <li key={o} className="warm-subcard flex items-center gap-3 rounded-xl px-4 py-3">
              <span className="font-mono text-xs font-bold text-[#0e7490]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[15px] font-bold text-[#10151D]">{o}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 6 · C1 registry audit */}
      <section id="bb-c1" className="scroll-mt-28" aria-label="C1 registry audit">
        <Head kicker="05 · C1 audit" title="The registry audit: 20 fixes before activation">
          <p>
            The C1 track audited the 500-agent registry file (v0.1.0-draft)
            and verified its shape:{" "}
            <strong className="text-[var(--text)]">
              20 heads, 80 leads, 400 specialists — 500 unique IDs, AIX-MASTER
              outside the count, all roles disabled, grants empty
            </strong>
            . Before any activation, these 20 fixes apply:
          </p>
        </Head>
        <ol className="mt-7 grid gap-2.5 md:grid-cols-2">
          {C1_FIXES.map((f, i) => (
            <li key={f} className="glass flex gap-3 rounded-xl px-4 py-3.5">
              <span className="mono-label shrink-0 text-[12px] font-bold text-[var(--signature)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="body-copy">{f}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 7 · C5 warning */}
      <section id="bb-c5" className="scroll-mt-28" aria-label="C5 warning">
        <div className="glass-gold rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <p className="mono-label text-xs font-bold text-[#e5c453] uppercase">06 · C5 warning</p>
            <ResearchChip />
          </div>
          <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
            The riskiest assumption: more roles = less work
          </h2>
          <p className="mt-3 max-w-3xl body-copy">
            The C5 track's central warning:{" "}
            <strong className="text-[var(--text)]">
              the riskiest assumption in the whole plan is that adding more
              roles reduces net workload.
            </strong>{" "}
            Growth is gated on outcomes and founder time — not on role count.
            Before scaling, compare hands-on time and rework across{" "}
            <strong className="text-[var(--text)]">10 real tasks</strong>.
          </p>
          <h3 className="font-display mt-7 text-base font-bold">The other C5 priorities</h3>
          <ul className="mt-3 grid gap-2 body-copy sm:grid-cols-2">
            {C5_PRIORITIES.map((p) => (
              <li key={p} className="flex gap-2.5">
                <span aria-hidden className="mt-0.5 text-[#e5c453]">◆</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8 · Acceptance criteria */}
      <section id="bb-acceptance" className="scroll-mt-28" aria-label="Prototype acceptance criteria">
        <Head kicker="07 · Acceptance" title="Prototype acceptance criteria — 0 of 15 passed">
          <p>
            The checklist the three-agent prototype must pass before anything
            scales. <strong className="text-[var(--text)]">None of these has been executed yet</strong> —
            the prototype does not exist, so every box below is honestly empty.
          </p>
        </Head>
        <div className="glass mt-7 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(255,255,255,0.08)] pb-4">
            <p className="font-display text-sm font-bold">Prototype verification checklist</p>
            <span className="mono-label rounded-full border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-xs font-bold text-[var(--signature)]">
              0 / 15 PASSED
            </span>
          </div>
          <ul className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
            {ACCEPTANCE.map((a, i) => (
              <li key={a} className="flex items-start gap-3 body-copy">
                <span
                  aria-hidden
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 rounded-[5px] border border-[rgba(255,255,255,0.35)]"
                />
                <span>
                  <span className="mono-label mr-1.5 text-xs text-[var(--signature)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {a}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 9 · Security (Arctic White LIGHT panel #3) */}
      <section id="bb-security" className="arctic-panel scroll-mt-28 rounded-[28px] p-7 sm:p-10" aria-label="Security note">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.18em] text-[#0e7490] uppercase">
            08 · Security (C3) · Research Proposed
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
            Authority lives in code, not in prompts
          </h2>
          <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
            The C3 track&apos;s rule, briefly: a prompt is not a security boundary.
            The pilot&apos;s authority model is enforced by the system itself.
          </p>
        </div>
        <ul className="mt-7 grid gap-3 md:grid-cols-2">
          {SECURITY.map((s) => (
            <li key={s} className="arctic-subcard flex gap-3 rounded-xl px-4 py-3.5">
              <span aria-hidden className="mt-0.5 text-[#0e7490]">◆</span>
              <span className="text-base text-[#2A3340]">{s}</span>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-[#334155]">
          Research received 1 December 2026 · Proposed, not built · Execution
          proceeds only after target environment sizing and the 20 registry fixes
          are verified.
        </p>
      </section>
    </div>
  );
}
