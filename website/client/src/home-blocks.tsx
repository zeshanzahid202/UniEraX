// Lightweight shared Home sections, skeletons & page key metadata so
// initial public JS stays well under the 500 KB budget.

import { Evidence } from "./shared";

export type PageKey =
  | "strategy"
  | "brain"
  | "qsafe"
  | "services"
  | "careers"
  | "contact"
  | "team"
  | "solutions"
  | "research"
  | "developers"
  | "pricing"
  | "about"
  | "resources"
  | "downloads"
  | "hub"
  | "privacy"
  | "terms"
  | "disclosure"
  | "accessibility"
  | "contribution";

export const PAGE_TITLES: Record<PageKey, string> = {
  strategy: "Strategy & Engineering Blueprint",
  brain: "Brain Blueprint",
  qsafe: "Q-Safe — Launching January 2027",
  services: "All 20 UniEraX Services",
  careers: "Careers — Join UniEraX",
  contact: "Contact UniEraX",
  team: "Team Panel",
  solutions: "Solutions & Industries",
  research: "Research — Private",
  developers: "Developers",
  pricing: "Pricing",
  about: "About UniEraX",
  resources: "Resources",
  downloads: "Downloads",
  hub: "UniEraX Hub",
  privacy: "Privacy Policy",
  terms: "Terms of Use",
  disclosure: "Responsible Disclosure",
  accessibility: "Accessibility",
  contribution: "Contribution Policy",
};

/**
 * Layout-matching skeleton for heavy code-split routes (strategy, brain,
 * services, admin, bots, labs) so direct loads never flash a bare text message.
 */
export function PageSkeleton({ label = "Section" }: { label?: string }) {
  return (
    <main aria-label={`${label} layout preview`} className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <div className="skeleton-block h-11 w-40 rounded-xl" />
      <div className="mt-6 max-w-2xl space-y-3">
        <div className="skeleton-block h-4 w-36 rounded-full" />
        <div className="skeleton-block h-10 w-3/4 rounded-xl" />
        <div className="skeleton-block h-5 w-full rounded-lg" />
        <div className="skeleton-block h-5 w-5/6 rounded-lg" />
      </div>
      <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="skeleton-block h-52 rounded-3xl" />
        <div className="skeleton-block h-52 rounded-3xl" />
        <div className="skeleton-block h-52 rounded-3xl" />
      </div>
    </main>
  );
}

const GATE_LETTERS = ["A", "B", "C", "D", "E", "F", "G"] as const;

const PRODUCT_GATE_PROGRESS: Array<{
  name: string;
  phase: string;
  stage: string;
  completedGates: number;
  isPhase2?: boolean;
  footnote: string;
  accent: string;
}> = [
  {
    name: "Business OS",
    phase: "Phase 1",
    stage: "Gate B active",
    completedGates: 2,
    footnote: "51/51 backend checks reported in local build logs",
    accent: "#2563EB",
  },
  {
    name: "Creator Engine",
    phase: "Phase 1",
    stage: "Gate B active",
    completedGates: 2,
    footnote: "93/93 checks & FastAPI health reported locally",
    accent: "#D4AF37",
  },
  {
    name: "OneCity",
    phase: "Phase 1",
    stage: "Gate B active",
    completedGates: 2,
    footnote: "4-app booking & commission ledger in build",
    accent: "#00B4D8",
  },
  {
    name: "AURA SAFE",
    phase: "Phase 1",
    stage: "Finalization · Gate B",
    completedGates: 2,
    footnote: "Safety workflow · release gates pending",
    accent: "#94A3B8",
  },
  {
    name: "Trade OS",
    phase: "Phase 2",
    stage: "Selected idea · Development pending",
    completedGates: 0,
    isPhase2: true,
    footnote: "Scheduled after Phase 1 flagship gates clear",
    accent: "#E5C453",
  },
  {
    name: "Trust Shield",
    phase: "Phase 2",
    stage: "Selected idea · Development pending",
    completedGates: 0,
    isPhase2: true,
    footnote: "Scheduled after Phase 1 flagship gates clear",
    accent: "#3B82F6",
  },
];

const MILESTONE_TIMELINE = [
  {
    date: "21 Nov 2026",
    title: "Local staging verification reported",
    detail: "193 staging checks reported across local workspaces from founder build logs.",
  },
  {
    date: "Dec 2026",
    title: "Public ecosystem & Q-Safe guided labs live",
    detail: "Unified 6-product portal, waitlist & inquiry routing, and 3 client-side educational Q-Safe labs online.",
  },
  {
    date: "Jan 2027 (Target)",
    title: "Q-Safe initial public research launch",
    detail: "Target release window for documented post-quantum migration tooling and public research outputs.",
  },
];

export function StatusStrip() {
  return (
    <section
      aria-label="Milestone log and platform status"
      className="reveal-section mx-auto max-w-6xl px-4 py-16"
    >
      <div className="grid items-stretch gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:gap-8">
        {/* LEFT PANEL — LIGHT (#F5F1E8 → #EFE9DC dot-paper, dedicated 18px spine rail so dot never overlaps date) */}
        <div className="warm-panel flex flex-col justify-between rounded-[28px] p-7 sm:p-9">
          <div>
            <p className="u-kicker text-[#8A6500]">
              Milestone Log
            </p>
            <h2 className="u-h2 mt-2.5 text-[#10151D]">
              Recorded progress, honestly dated
            </h2>
            <p className="body-copy mt-3 text-[#2A3340]">
              Build figures come from local logs and are not independently audited.
            </p>

            <ol className="mt-8 space-y-6">
              {MILESTONE_TIMELINE.map((m, idx) => (
                <li key={m.date} className="grid grid-cols-[18px_1fr] gap-4">
                  <div className="relative flex flex-col items-center pt-1">
                    <span
                      aria-hidden
                      className="z-10 h-3 w-3 shrink-0 rounded-full border-2 border-[#F5F1E8] bg-[#D4AF37] shadow-[0_0_0_1px_rgba(138,101,0,0.45)]"
                    />
                    {idx < MILESTONE_TIMELINE.length - 1 ? (
                      <span
                        aria-hidden
                        className="mt-1.5 w-[2px] flex-1 bg-[rgba(180,138,18,0.45)]"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <span className="block font-mono text-[13px] leading-snug font-bold tracking-wide text-[#8A6500]">
                      {m.date}
                    </span>
                    <h3 className="u-card-title mt-1 text-[#10151D]">
                      {m.title}
                    </h3>
                    <p className="body-copy mt-1.5 text-[#2A3340]">
                      {m.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-8 border-t border-[rgba(16,21,29,0.12)] pt-4 text-sm text-[#475569]">
            Verification reported once from local logs; not independently audited.
          </p>
        </div>

        {/* RIGHT PANEL — DARK Editorial Milestone & Gate Ledger matching Milestone Log's spacing, rules & typography */}
        <div className="glass-gold flex flex-col justify-between rounded-[28px] p-7 sm:p-9">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="u-kicker text-[#e5c453]">
                Quality Gates A–G
              </p>
              <span className="u-kicker text-[#94A3B8]">
                6 Platforms
              </span>
            </div>
            <h2 className="u-h2 mt-2.5 text-white">
              Where each platform stands today
            </h2>
            <p className="body-copy mt-3">
              Phase 1 builds advance sequentially along the A–G editorial timeline; Phase 2 ideas wait on flagship validation.
            </p>

            <ol className="mt-8 divide-y divide-[rgba(212,175,55,0.18)] border-t border-[rgba(212,175,55,0.18)]">
              {PRODUCT_GATE_PROGRESS.map((item) => (
                <li key={item.name} className="py-4 first:pt-4 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <h3 className="u-card-title text-white">
                        {item.name}
                      </h3>
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-[#94A3B8] uppercase">
                        {item.phase}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold tracking-wide ${
                        item.isPhase2 ? "text-[#e5c453]" : "text-[#7eeeff]"
                      }`}
                    >
                      {item.stage}
                    </span>
                  </div>

                  {!item.isPhase2 ? (
                    <div
                      className="relative mt-3.5 flex items-start justify-between"
                      aria-label={`${item.name}: gates A through ${GATE_LETTERS[item.completedGates - 1] ?? "A"} active out of 7`}
                    >
                      <span
                        aria-hidden
                        className="absolute top-[7px] right-[7%] left-[7%] h-px bg-white/12"
                      />
                      <span
                        aria-hidden
                        className="absolute top-[7px] left-[7%] h-px bg-[#e5c453]"
                        style={{
                          width: `${((Math.max(item.completedGates, 1) - 1) / (GATE_LETTERS.length - 1)) * 86}%`,
                        }}
                      />
                      {GATE_LETTERS.map((letter, idx) => {
                        const completed = idx < item.completedGates - 1;
                        const current = idx === item.completedGates - 1;
                        return (
                          <div key={letter} className="relative z-10 flex flex-1 flex-col items-center gap-1.5">
                            <span
                              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition ${
                                current
                                  ? "border-[#00D9FF] bg-[#080A0F] ring-2 ring-[rgba(0,217,255,0.28)]"
                                  : completed
                                    ? "border-[#D4AF37] bg-[#D4AF37]"
                                    : "border-white/20 bg-[#131820]"
                              }`}
                            >
                              {current ? (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
                              ) : null}
                            </span>
                            <span
                              className={`font-mono text-[10.5px] leading-none ${
                                current
                                  ? "font-bold text-[#00D9FF]"
                                  : completed
                                    ? "font-semibold text-[#e5c453]"
                                    : "text-[#64748B]"
                              }`}
                            >
                              {letter}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}

                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#94A3B8]">
                    {item.footnote}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-8 border-t border-[rgba(212,175,55,0.18)] pt-4 text-sm text-[#94A3B8]">
            Reported local check counts are not independent production audits.
          </p>
        </div>
      </div>
    </section>
  );
}

const GATES = [
  { gate: "A", title: "Local review", body: "Official site, server actions, and HTTP/screenshot checks verified locally.", state: "In progress" },
  { gate: "B", title: "Premium design", body: "Public website, Q-Safe guided portal, Business OS & Creator Studio shells aligned.", state: "In progress" },
  { gate: "C", title: "Security", body: "Passcode gating, validation, and role isolation proven by negative tests.", state: "Next" },
  { gate: "D", title: "Persistence", body: "Backed-up databases and restore checks across core applications.", state: "Planned" },
  { gate: "E", title: "E2E flows", body: "Complete end-to-end invoice, video export, and research verification.", state: "Planned" },
  { gate: "F", title: "Commercial pilot", body: "Pricing validation, documentation, and small authorized customer pilot.", state: "Planned" },
  { gate: "G", title: "Scale", body: "Jobs, native desktop packaging, and automation gated on real usage data.", state: "Planned" },
];

export function GatesRoadmap() {
  return (
    <section id="roadmap" className="warm-section reveal-section scroll-mt-24 pt-36 pb-32">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="u-kicker text-[#8A6500]">
              Quality Gates A–G
            </p>
            <h2 className="u-h2 mt-2 text-[#10151D]">
              Seven gates between here and launch
            </h2>
            <p className="warm-copy mt-3">
              Every UniEraX product ships in sequence — from local verification (Gate A) through commercial pilot validation (Gate F: live customer pilot with real users &amp; confirmed pricing) before scale.
            </p>
          </div>
          <Evidence kind="target" />
        </div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GATES.map((g, idx) => {
            const active = g.state === "In progress";
            return (
              <li
                key={g.gate}
                style={{ ["--reveal-delay" as string]: `${(idx % 4) * 70}ms` }}
                className={`warm-subcard reveal-item card-lift flex flex-col rounded-2xl p-5 ${
                  active ? "border-[rgba(212,175,55,0.75)] ring-1 ring-[rgba(212,175,55,0.35)]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#8A6500]">
                    Gate {g.gate}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                      active
                        ? "border-[#009ec2] bg-[rgba(0,217,255,0.12)] text-[#0c4a6e]"
                        : "border-[rgba(16,21,29,0.2)] text-[#334155]"
                    }`}
                  >
                    {g.state}
                  </span>
                </div>
                <h3 className="u-card-title mt-2.5 text-[#10151D]">{g.title}</h3>
                <p className="body-copy mt-2 text-[#2A3340]">{g.body}</p>
              </li>
            );
          })}
          <li className="keep-dark glass-gold reveal-item flex flex-col justify-center rounded-2xl p-5 text-white">
            <p className="u-kicker text-[#D4AF37]">
              Release Rule
            </p>
            <h3 className="u-card-title mt-2 text-white">
              Evidence before launch
            </h3>
            <p className="body-copy mt-2 text-[#C9D2DD]">
              No product goes on sale until Gate F (commercial pilot) proves reliability, security, and real pricing.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}

const FUTURE_CONCEPTS = [
  { name: "AI Hub", body: "Unified model routing and internal workflow tooling across UniEraX." },
  { name: "Cloud IDE", body: "Browser-first coding workspace in the broader UniEraX roadmap." },
  { name: "Sentinel", body: "Future defensive infrastructure monitoring concept." },
  { name: "Academy", body: "Applied engineering guides built alongside real launches." },
];

export function FutureSection() {
  return (
    <section id="future" className="band-deep reveal-section scroll-mt-24 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="u-kicker text-[#e5c453]">
              Parked Concepts · On Hold
            </p>
            <h2 className="u-h2 mt-2 text-white">
              Four future concepts waiting on flagship gates
            </h2>
          </div>
          <Evidence kind="target" />
        </div>
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FUTURE_CONCEPTS.map((c, idx) => (
            <article
              key={c.name}
              style={{ ["--reveal-delay" as string]: `${idx * 70}ms` }}
              className="glass reveal-item card-lift flex flex-col rounded-[24px] p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="u-kicker text-[#a6b4c6]">0{idx + 1}</span>
                <span className="u-kicker text-[#e5c453]">On Hold</span>
              </div>
              <h3 className="u-card-title mt-3 text-white">{c.name}</h3>
              <p className="body-copy mt-2.5 text-[#c9d2dd]">{c.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
