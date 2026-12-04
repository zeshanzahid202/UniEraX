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
  stage: string;
  completedGates: number;
  isPhase2?: boolean;
  note: string;
  accent: string;
}> = [
  {
    name: "Business OS",
    stage: "Phase 1 · Gates A–B",
    completedGates: 2,
    note: "51/51 backend checks reported in local build",
    accent: "#1261D6",
  },
  {
    name: "Creator Engine",
    stage: "Phase 1 · Gates A–B",
    completedGates: 2,
    note: "93/93 checks & FastAPI health reported locally",
    accent: "#7545C5",
  },
  {
    name: "OneCity",
    stage: "Phase 1 · Gates A–B",
    completedGates: 2,
    note: "4-app booking & commission ledger in build",
    accent: "#087F72",
  },
  {
    name: "AURA SAFE",
    stage: "Phase 1 · Finalization",
    completedGates: 2,
    note: "Proposed workflow · safety gates pending",
    accent: "#8957B5",
  },
  {
    name: "Trade OS",
    stage: "Selected idea · Development pending",
    completedGates: 0,
    isPhase2: true,
    note: "Scheduled after Phase 1 flagship gates clear",
    accent: "#D4AF37",
  },
  {
    name: "Trust Shield",
    stage: "Selected idea · Development pending",
    completedGates: 0,
    isPhase2: true,
    note: "Scheduled after Phase 1 flagship gates clear",
    accent: "#3267E3",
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
      className="mx-auto max-w-6xl px-4 py-12"
    >
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:gap-8">
        {/* LEFT PANEL — LIGHT (#F5F1E8 warm off-white, dark ink, gold timeline) */}
        <div className="warm-panel flex flex-col justify-between rounded-[28px] p-7 sm:p-9">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#8A6500] uppercase">
              Milestone Log
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
              Recorded progress, honestly dated
            </h2>
            <p className="mt-3 text-base leading-[1.65] text-[#2A3340]">
              Build figures come from local logs and are not independently audited.
            </p>

            <ol className="mt-7 space-y-6 border-l-2 border-[#D4AF37] pl-6">
              {MILESTONE_TIMELINE.map((m) => (
                <li key={m.date} className="relative">
                  <span
                    aria-hidden
                    className="absolute top-1.5 -left-[31px] h-3 w-3 rounded-full border-2 border-[#F5F1E8] bg-[#D4AF37]"
                  />
                  <span className="font-mono text-xs font-bold tracking-wide text-[#8A6500]">
                    {m.date}
                  </span>
                  <h3 className="font-display mt-1 text-lg font-bold text-[#10151D]">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-base leading-[1.65] text-[#2A3340]">
                    {m.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-7 border-t border-[rgba(16,21,29,0.12)] pt-4 text-sm text-[#475569]">
            Verification reported once from local logs; not independently audited.
          </p>
        </div>

        {/* RIGHT PANEL — DARK (#0E131B container, raised #141A22 cards, segmented A–G gates) */}
        <div className="rounded-[28px] border border-[rgba(212,175,55,0.28)] bg-[#0E131B] p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
              Gate A → G Progress
            </p>
            <span className="text-sm font-semibold text-[#C9D2DD]">6 Platforms</span>
          </div>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
            Where each platform stands today
          </h2>

          <div className="mt-6 space-y-3.5">
            {PRODUCT_GATE_PROGRESS.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-[rgba(212,175,55,0.24)] bg-[#141A22] px-5 py-4"
                style={{ borderLeft: `3px solid ${item.accent}` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-white">
                    {item.name}
                  </span>
                  <span className="text-sm font-semibold text-[#D4AF37]">
                    {item.stage}
                  </span>
                </div>

                {!item.isPhase2 ? (
                  <div
                    className="mt-3 flex items-center gap-1.5"
                    aria-label={`${item.name}: ${item.completedGates} of 7 gates active`}
                  >
                    {GATE_LETTERS.map((letter, idx) => {
                      const active = idx < item.completedGates;
                      return (
                        <div key={letter} className="flex flex-1 flex-col items-center gap-1">
                          <span
                            className={`h-2 w-full rounded-full ${
                              active ? "bg-[#00D9FF]" : "bg-[#26303D]"
                            }`}
                          />
                          <span
                            className={`text-[11px] font-bold ${
                              active ? "text-[#00D9FF]" : "text-[#64748B]"
                            }`}
                          >
                            {letter}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                <p className="mt-2.5 text-base leading-[1.55] text-[#C9D2DD]">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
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
    <section id="roadmap" className="warm-section scroll-mt-28 py-14">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#8A6500] uppercase">
              Quality Gates A–G
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
              Seven gates between here and launch
            </h2>
            <p className="warm-copy mt-3">
              Every UniEraX product ships in sequence — from local verification (Gate A) through commercial pilot validation (Gate F: live customer pilot with real users &amp; confirmed pricing) before scale.
            </p>
          </div>
          <Evidence kind="target" />
        </div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GATES.map((g) => {
            const active = g.state === "In progress";
            return (
              <li
                key={g.gate}
                className={`warm-subcard card-lift flex flex-col rounded-2xl p-5 ${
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
                <h3 className="font-display mt-2.5 text-base font-bold text-[#10151D]">{g.title}</h3>
                <p className="mt-2 text-base leading-[1.6] text-[#2A3340]">{g.body}</p>
              </li>
            );
          })}
          <li className="flex flex-col justify-center rounded-2xl border border-[rgba(212,175,55,0.45)] bg-[#0E131B] p-5 text-white">
            <p className="text-xs font-bold tracking-wider text-[#D4AF37] uppercase">
              Release Rule
            </p>
            <h3 className="font-display mt-2 text-base font-bold text-white">
              Evidence before launch
            </h3>
            <p className="mt-2 text-base leading-[1.6] text-[#C9D2DD]">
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
    <section id="future" className="band-deep scroll-mt-28 py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
              Parked Concepts · On Hold
            </p>
            <h2 className="font-display mt-1.5 text-xl font-bold text-white sm:text-2xl">
              Four future concepts waiting on flagship gates
            </h2>
          </div>
          <Evidence kind="target" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FUTURE_CONCEPTS.map((c, idx) => (
            <div
              key={c.name}
              className="rounded-2xl border border-[rgba(212,175,55,0.2)] bg-[#131820] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#a6b4c6]">0{idx + 1}</span>
                <span className="font-mono text-xs font-bold text-[#e5c453]">On Hold</span>
              </div>
              <h3 className="font-display mt-2 text-base font-bold text-white">{c.name}</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#c9d2dd]">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
