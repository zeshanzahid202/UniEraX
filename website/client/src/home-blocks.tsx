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
  | "products"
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
  products: "UniEraX Products — Six Software Platforms",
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
}> = [
  {
    name: "Business OS",
    phase: "Phase 1",
    stage: "Gate B active · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — Enterprise OS & Lead-to-Cash workflows",
  },
  {
    name: "Creator Engine",
    phase: "Phase 1",
    stage: "Gate B active · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — FastAPI/FFmpeg clipping & Brand Studio",
  },
  {
    name: "OneCity",
    phase: "Phase 1",
    stage: "Gate B active · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — Customer/Provider/Admin SQLite pilot build",
  },
  {
    name: "AURA SAFE",
    phase: "Phase 1",
    stage: "Finalization · In local development, unaudited",
    completedGates: 2,
    footnote: "In local development, unaudited — Flutter check-in & safety workflow pending field verification",
  },
  {
    name: "Trade OS",
    phase: "Phase 2",
    stage: "DEVELOPMENT PENDING · Selected idea",
    completedGates: 0,
    isPhase2: true,
    footnote: "Scheduled after Phase 1 flagship gates clear",
  },
  {
    name: "Trust Shield",
    phase: "Phase 2",
    stage: "DEVELOPMENT PENDING · Selected idea",
    completedGates: 0,
    isPhase2: true,
    footnote: "Scheduled after Phase 1 flagship gates clear",
  },
];

const MILESTONE_TIMELINE = [
  {
    date: "21 Nov 2026",
    tag: "IN DEVELOPMENT",
    title: "Local development checkpoint",
    detail: "Four Phase 1 codebases active in local development (unaudited; awaiting external QA and pilot testing).",
  },
  {
    date: "Dec 2026",
    tag: "PUBLISHED",
    title: "Public ecosystem & Q-Safe educational labs published",
    detail: "Unified 6-product portal, waitlist & inquiry routing, and 3 client-side educational Q-Safe labs online.",
  },
  {
    date: "2027 (Target)",
    tag: "TARGET",
    title: "Q-Safe initial public research target",
    detail: "Target window (exact date to be confirmed by founder) for documented post-quantum migration tooling and research outputs.",
  },
];

export function StatusStrip() {
  return (
    <section
      aria-label="Milestone log and platform status"
      className="reveal-section mx-auto max-w-6xl px-6 py-16 sm:px-8"
    >
      <div className="hl p-6 sm:p-10">
        <div className="hl-k flex flex-wrap items-center justify-between gap-2">
          <span>UniEraX</span>
          <span className="font-mono">HOMEPAGE · MILESTONE LOG + QUALITY GATES</span>
        </div>

        <h2 className="hl-t mt-5">Milestone Log + Quality Gates</h2>

        {/* Top Half: Milestone Log */}
        <div className="mt-8">
          <p className="hl-k font-mono">MILESTONE LOG</p>
          <h3 className="hl-s mt-2.5">Recorded progress, honestly dated</h3>
          <p className="hl-d mt-2">
            Build status reflects local development progress and has not been independently audited.
          </p>

          <ol className="mt-6 divide-y border-y" style={{ borderColor: "rgba(16,21,29,0.12)" }}>
            {MILESTONE_TIMELINE.map((m) => (
              <li key={m.date} className="hl-ms">
                <span className="hl-m font-mono text-xs">{m.date}</span>
                <div>
                  <span className="hl-tag font-mono">{`[${m.tag}]`}</span>
                </div>
                <div className="min-w-0">
                  <h4 className="hl-i">{m.title}</h4>
                  <p className="hl-d mt-1.5">{m.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="hl-m mt-4 text-sm">
            Status reflects local founder development only — external QA and audits are still ahead.
          </p>
        </div>

        <div className="my-8 border-t sm:my-10" style={{ borderColor: "rgba(16,21,29,0.14)" }} />

        {/* Bottom Half: Quality Gates A–G */}
        <div>
          <div className="hl-k flex flex-wrap items-center justify-between gap-2 font-mono">
            <span>QUALITY GATES</span>
            <span>6 PLATFORMS</span>
          </div>
          <h3 className="hl-s mt-2.5">Q4 2026 — Every gate has a job</h3>
          <p className="hl-b mt-2.5 flex flex-wrap items-center gap-2 text-sm">
            <span className="hl-tag font-mono">[GATE B ACTIVE]</span>
            <span>· In local development, unaudited</span>
          </p>
          <p className="hl-d mt-2.5">
            Where each platform stands today — Phase 1 builds advance sequentially along the A–G editorial timeline; Phase 2 ideas wait on flagship validation.
          </p>

          <div className="mt-6 border-y" style={{ borderColor: "rgba(16,21,29,0.14)" }}>
            <div className="hl-g hl-k border-b py-3 font-mono" style={{ borderColor: "rgba(16,21,29,0.12)" }}>
              <span>PLATFORM</span>
              {GATE_LETTERS.map((letter) => (
                <span key={letter} className="text-center">
                  {letter}
                </span>
              ))}
            </div>

            <ol className="divide-y" style={{ borderColor: "rgba(16,21,29,0.12)" }}>
              {PRODUCT_GATE_PROGRESS.map((item) => (
                <li
                  key={item.name}
                  className="hl-g py-4"
                  aria-label={`${item.name} (${item.phase}): ${item.stage}`}
                >
                  <div className="min-w-0 pr-2">
                    <h4 className="hl-i">{item.name}</h4>
                    <p className="hl-m mt-1 font-mono text-xs">
                      {`${item.phase} · ${item.stage}`}
                    </p>
                    <p className="hl-d mt-1">{item.footnote}</p>
                  </div>

                  {GATE_LETTERS.map((letter, idx) => {
                    const cls = item.isPhase2
                      ? ""
                      : idx < item.completedGates - 1
                        ? "p"
                        : idx === item.completedGates - 1
                          ? "c"
                          : "";
                    return (
                      <div key={letter} className="flex justify-center">
                        <span className={`hl-dot ${cls}`} aria-hidden="true" />
                      </div>
                    );
                  })}
                </li>
              ))}
            </ol>
          </div>

          <div className="hl-m mt-4 flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span>Reported local check counts are not independent production audits.</span>
            <span>Dates are targets, not commitments.</span>
          </div>
        </div>

        {/* Clerk-style bottom "What's next" strip */}
        <div className="hl-b mt-8 border-t pt-5 text-sm leading-relaxed" style={{ borderColor: "rgba(16,21,29,0.14)" }}>
          <span className="font-mono" style={{ color: "#111110" }}>What&apos;s next:</span>{" "}
          Gate C (Security) — passcode gating, validation, and role isolation proven by negative tests; next milestone: 2027 (Target) Q-Safe initial public research target.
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
