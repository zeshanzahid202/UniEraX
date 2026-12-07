// Lightweight shared Home sections, skeletons & page key metadata so
// initial public JS stays well under the 500 KB budget.

import { lazy, type ComponentProps, type ComponentType } from "react";
import { Evidence } from "./shared";

/**
 * Code-split wrapper that renders synchronously (bypassing Suspense fallback)
 * once preloaded before first render, eliminating cold-load skeleton flashes.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function eagerLazy<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
) {
  let Loaded: T | null = null;
  let pending: Promise<{ default: T }> | null = null;
  const preload = () => {
    if (!pending) {
      pending = loader().then((m) => {
        Loaded = m.default;
        return m;
      });
    }
    return pending;
  };
  const LazyComp = lazy(preload);
  function EagerWrapper(props: ComponentProps<T>) {
    if (Loaded) {
      const Comp = Loaded;
      return <Comp {...props} />;
    }
    return <LazyComp {...props} />;
  }
  return { Component: EagerWrapper, preload };
}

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
  qsafe: "Q-Safe — Post-Quantum Security Research (2027 Target)",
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
 * Minimal accessible boundary fallback while an authenticated founder panel loads.
 * Public routes pre-resolve their chunks before first render so visitors never see grey skeleton bars.
 */
export function PageSkeleton({ label = "Section" }: { label?: string }) {
  return (
    <main aria-label={`Preparing ${label}`} aria-busy="true" className="mx-auto max-w-6xl px-4 pt-10 pb-16">
      <p className="font-mono text-xs font-semibold tracking-widest text-[#94A3B8] uppercase">
        {label}
      </p>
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
    stage: "Gate B active · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — Enterprise OS & Lead-to-Cash workflows",
    accent: "#2563EB",
  },
  {
    name: "Creator Engine",
    phase: "Phase 1",
    stage: "Gate B active · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — FastAPI/FFmpeg clipping & Brand Studio",
    accent: "#D4AF37",
  },
  {
    name: "OneCity",
    phase: "Phase 1",
    stage: "Gate B active · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — Customer/Provider/Admin SQLite pilot build",
    accent: "#00B4D8",
  },
  {
    name: "AURA SAFE",
    phase: "Phase 1",
    stage: "Finalization · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — Flutter check-in & safety workflow pending field verification",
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
    title: "Local development checkpoint",
    detail: "Four Phase 1 codebases active in local development (unaudited; awaiting external QA and pilot testing).",
  },
  {
    date: "Dec 2026",
    title: "Public ecosystem & Q-Safe educational labs published",
    detail: "Unified 6-product portal, waitlist & inquiry routing, and 3 client-side educational Q-Safe labs online.",
  },
  {
    date: "2027 (Target)",
    title: "Q-Safe initial public research target",
    detail: "Target window (exact date to be confirmed by founder) for documented post-quantum migration tooling and research outputs.",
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
              Build status reflects local development progress and has not been independently audited.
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
            Status reflects local founder development only — external QA and audits are still ahead.
          </p>
        </div>

        {/* RIGHT PANEL — LIGHT Editorial Gate Ledger sharing one warm-panel design language with Milestone Log */}
        <div className="warm-panel flex flex-col justify-between rounded-[28px] p-7 sm:p-9">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="u-kicker text-[#8A6500]">
                Quality Gates A–G
              </p>
              <span className="u-kicker text-[#475569]">
                6 Platforms
              </span>
            </div>
            <h2 className="u-h2 mt-2.5 text-[#10151D]">
              Where each platform stands today
            </h2>
            <p className="body-copy mt-3 text-[#2A3340]">
              Phase 1 builds advance sequentially along the A–G editorial timeline; Phase 2 ideas wait on flagship validation.
            </p>

            <ol className="mt-8 divide-y divide-[rgba(16,21,29,0.12)] border-t border-[rgba(16,21,29,0.12)]">
              {PRODUCT_GATE_PROGRESS.map((item) => (
                <li key={item.name} className="py-4 first:pt-4 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <h3 className="u-card-title text-[#10151D]">
                        {item.name}
                      </h3>
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-[#475569] uppercase">
                        {item.phase}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold tracking-wide ${
                        item.isPhase2 ? "text-[#8A6500]" : "text-[#0e7490]"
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
                        className="absolute top-[7px] right-[7%] left-[7%] h-px bg-[rgba(16,21,29,0.15)]"
                      />
                      <span
                        aria-hidden
                        className="absolute top-[7px] left-[7%] h-px bg-[#D4AF37]"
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
                                  ? "border-[#009ec2] bg-[#F5F1E8] ring-2 ring-[rgba(0,158,194,0.28)]"
                                  : completed
                                    ? "border-[#8A6500] bg-[#D4AF37]"
                                    : "border-[rgba(16,21,29,0.26)] bg-[#F5F1E8]"
                              }`}
                            >
                              {current ? (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#009ec2]" />
                              ) : null}
                            </span>
                            <span
                              className={`font-mono text-[10.5px] leading-none ${
                                current
                                  ? "font-bold text-[#0e7490]"
                                  : completed
                                    ? "font-semibold text-[#8A6500]"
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

                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#475569]">
                    {item.footnote}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-8 border-t border-[rgba(16,21,29,0.12)] pt-4 text-sm text-[#475569]">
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
              Every UniEraX product ships in sequence — from local verification (Gate A) through commercial pilot validation (Gate F: authorized customer pilot with real users &amp; confirmed pricing) before scale.
            </p>
          </div>
          <Evidence kind="target" />
        </div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GATES.map((g, idx) => {
            const active = g.state === "In progress";
            const next = g.state === "Next";
            return (
              <li
                key={g.gate}
                style={{ ["--reveal-delay" as string]: `${(idx % 4) * 70}ms` }}
                className={`gate-phase-card glow-card reveal-item card-lift group flex flex-col overflow-hidden rounded-2xl ${
                  active ? "border-[rgba(212,175,55,0.75)] ring-1 ring-[rgba(212,175,55,0.35)]" : ""
                }`}
              >
                <div
                  aria-hidden
                  className="h-[3px] w-full shrink-0"
                  style={{
                    background: active
                      ? "linear-gradient(90deg, #00D9FF, #D4AF37 78%, transparent)"
                      : next
                        ? "linear-gradient(90deg, #D4AF37, transparent 78%)"
                        : "linear-gradient(90deg, rgba(16,21,29,0.22), transparent 72%)",
                  }}
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#8A6500]">
                      <span className="font-mono mr-1.5 text-xs text-[#64748B]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      Gate {g.gate}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                        active
                          ? "border-[#009ec2] bg-[rgba(0,217,255,0.12)] text-[#0c4a6e]"
                          : next
                            ? "border-[#8A6500] bg-[rgba(212,175,55,0.12)] text-[#8A6500]"
                            : "border-[rgba(16,21,29,0.2)] text-[#334155]"
                      }`}
                    >
                      {g.state}
                    </span>
                  </div>
                  <h3 className="u-card-title card-title-hover mt-3 text-[#10151D]">{g.title}</h3>
                  <p className="body-copy mt-2 text-[#2A3340]">{g.body}</p>
                </div>
              </li>
            );
          })}
          <li className="keep-dark glass-gold glow-card reveal-item card-lift group flex flex-col overflow-hidden rounded-2xl text-white">
            <div
              aria-hidden
              className="h-[3px] w-full shrink-0"
              style={{ background: "linear-gradient(90deg, #D4AF37, #00D9FF 78%, transparent)" }}
            />
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="u-kicker text-[#D4AF37]">Release Rule</p>
                  <span className="rounded-full border border-[rgba(212,175,55,0.45)] bg-[rgba(212,175,55,0.12)] px-2.5 py-0.5 text-xs font-bold text-[#f5d77a] uppercase">
                    Gate F Policy
                  </span>
                </div>
                <h3 className="u-card-title card-title-hover mt-3 text-white">
                  Evidence before launch
                </h3>
                <p className="body-copy mt-2 text-[#C9D2DD]">
                  No product goes on sale until Gate F (commercial pilot) proves reliability, security, and real pricing.
                </p>
              </div>
            </div>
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
