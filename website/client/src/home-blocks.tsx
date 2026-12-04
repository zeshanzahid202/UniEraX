// Lightweight shared Home sections & page key metadata so site.tsx
// never pulls standalone heavy pages (pages.tsx, strategy.tsx, brain.tsx)
// into the initial public JS bundle.

import { Evidence, type Product } from "./shared";
import { Tilt } from "./tilt";

export type PageKey =
  | "strategy"
  | "brain"
  | "qsafe"
  | "services"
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

const REPORTED_STATS = [
  { big: "193", small: "Checks reported passed across staging (21 Nov 2026)" },
  { big: "51/51", small: "Business OS backend checks reported passed" },
  { big: "93/93", small: "Creator Engine verification checks reported" },
];

export function StatusStrip() {
  return (
    <section aria-label="Honest status" className="mx-auto max-w-6xl px-4 pt-2 pb-6">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <Evidence kind="reported" />
        <p className="text-sm text-[var(--dim)]">
          Reported numbers come from local build logs — not independently verified, and never a production guarantee.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {REPORTED_STATS.map((s) => (
          <Tilt key={s.small} max={5} className="h-full rounded-2xl">
            <div className="glass h-full rounded-2xl px-5 py-4">
              <p className="font-display text-xl font-bold text-[#e5c453]">{s.big}</p>
              <p className="mt-1 text-xs leading-relaxed font-medium text-[var(--dim)]">{s.small}</p>
            </div>
          </Tilt>
        ))}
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
    <section id="roadmap" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
      <div className="max-w-2xl">
        <p className="mono-label text-xs font-bold text-[#e5c453] uppercase">Roadmap</p>
        <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
          Seven gates between here and launch
        </h2>
        <p className="mt-3 flex flex-wrap items-center gap-2 body-copy">
          <span>Products ship only when their gate check passes — each stage is a</span>
          <Evidence kind="target" />
          <span>until evidence exists.</span>
        </p>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GATES.map((g) => (
          <Tilt key={g.gate} max={5} className="h-full rounded-3xl">
            <article className="glass h-full rounded-3xl p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-lg font-bold text-[#e5c453]">Gate {g.gate}</p>
                <span className="rounded-full border border-[rgba(255,195,0,0.35)] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#e5c453] uppercase">
                  {g.state}
                </span>
              </div>
              <h3 className="font-display mt-2 text-base font-bold text-white">{g.title}</h3>
              <p className="mt-2 body-copy">{g.body}</p>
            </article>
          </Tilt>
        ))}
        <Tilt max={5} className="h-full rounded-3xl">
          <article className="glass-gold flex h-full flex-col rounded-3xl p-6">
            <p className="font-display text-base font-bold text-white">The Rule</p>
            <p className="mt-2 body-copy">
              Finish gates in order — design, security, persistence, real workflows, pilot, then scale.
            </p>
          </article>
        </Tilt>
      </div>
    </section>
  );
}

const FUTURE_CONCEPTS = [
  { name: "AI Hub", body: "Unified model routing and internal workflow tooling across UniEraX." },
  { name: "Cloud IDE", body: "Browser-first coding workspace in the broader UniEraX roadmap." },
  { name: "Sentinel", body: "Future defensive infrastructure monitoring concept." },
  { name: "Academy", body: "Courses and applied engineering guides built alongside real launches." },
];

export function FutureSection({ marketplace }: { marketplace: Product | undefined }) {
  return (
    <section id="future" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
      <div id="marketplace" className="scroll-mt-28">
        <div className="max-w-2xl">
          <p className="mono-label text-xs font-bold text-[#e5c453] uppercase">
            Future / On Hold
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
            Named, planned — and honestly parked
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-2 body-copy">
            <span>These concepts wait on flagship quality gates — marked as</span>
            <Evidence kind="target" />
            <span>rather than active launches.</span>
          </p>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_1.4fr]">
          {marketplace ? (
            <article className="glass-gold flex min-w-0 h-full flex-col justify-between rounded-3xl p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-white">{marketplace.name}</h3>
                  <Evidence kind="target" />
                </div>
                <p className="mt-2.5 body-copy">
                  The future store for UI kits, templates, and business software — listings appear only as real products ship.
                </p>
              </div>
              <p className="mt-4 text-xs font-semibold text-[var(--dim)]">
                {marketplace.waitlist_count > 0
                  ? `${marketplace.waitlist_count} on its waitlist`
                  : "Waitlist open below"}
              </p>
            </article>
          ) : null}
          <article className="glass flex min-w-0 flex-col justify-between rounded-3xl p-6">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {FUTURE_CONCEPTS.map((c) => (
                <div
                  key={c.name}
                  className="rounded-2xl border border-[rgba(244,247,250,0.1)] bg-[rgba(14,19,27,0.6)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-white">{c.name}</h3>
                    <span className="font-mono text-[10px] font-bold text-[#e5c453] uppercase">
                      On Hold
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1]">{c.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <p className="text-xs text-[var(--dim)]">
                Parked concepts activate only after flagship quality gates pass.
              </p>
              <a href="#waitlist" className="btn-gold rounded-xl px-4 py-2 text-xs font-bold">
                Join the Waitlist
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
