// Q-Safe's PUBLIC face — the only Q-Safe components a signed-out
// visitor's browser ever receives. PRIVACY RULE (founder's decision,
// 2 Dec 2026): Q-Safe's private research fields, collaborator roster,
// counts, and founder blueprint stay strictly behind the founder passcode
// in the Researcher Panel (qsafe.tsx, loaded lazily after passcode check).

import { useState, type MouseEvent } from "react";
import { useInView } from "./shared";
import { ConceptDiagram, type DiagramKind } from "./diagrams";

function spaNav(e: MouseEvent<HTMLAnchorElement>, fn?: () => void) {
  if (!fn) return;
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    fn();
  }
}

export function QSafePublicLaunch({
  onContact,
}: {
  onContact?: () => void;
}) {
  const { ref: badgeRef, inView: badgeInView } = useInView<HTMLDivElement>();
  return (
    <div className="vault-panel mt-8 p-7 sm:p-11">
      <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
        <div
          ref={badgeRef}
          className={`orbit-badge ${badgeInView ? "in-view" : ""}`}
          aria-hidden="true"
        >
          <span className="orbit-core">
            TARGET
            <br />
            2027
          </span>
        </div>
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="vault-chip">Q-Safe · Founder-Led Defensive Research</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.42)] bg-[rgba(0,217,255,0.07)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#bdf4ff] uppercase">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
              In Research · 2027 Target (Date TBD)
            </span>
          </div>
          <h2 className="u-h2 text-white">
            Defensive security for the post-quantum transition
          </h2>
          <p className="body-copy max-w-2xl leading-[1.75]">
            As quantum hardware evolves, classical encryption must transition cleanly. Q-Safe researches NIST post-quantum standards and defensive AI checks — founder-led by Zeshan Zahid and reviewed against public NIST guidance.
          </p>
          <p className="text-sm leading-relaxed text-[#94a3b8]">
            Status: <strong className="text-white">In Research</strong> · Target Window:{" "}
            <strong className="text-white">2027 (date to be confirmed by founder)</strong> · Private research fields remain behind the founder passcode.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="#waitlist"
              className="btn-gold inline-flex items-center rounded-xl px-6 py-3 text-sm"
            >
              Join Q-Safe Waitlist →
            </a>
            <a
              href="#qsafe-topics"
              className="btn-sig inline-flex items-center rounded-xl px-6 py-3 text-sm"
            >
              Jump to Research Topics ↓
            </a>
            {onContact ? (
              <a
                href="/contact"
                onClick={(e) => spaNav(e, onContact)}
                className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold"
              >
                Ask about Q-Safe
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

const GUIDED_JOURNEY: Array<{
  step: number;
  tag: string;
  title: string;
  summary: string;
  keyPoint: string;
  diagram: DiagramKind;
}> = [
  {
    step: 1,
    tag: "Step 1 · Threat Landscape · Proposed",
    title: "Why Classical Keys Need Upgrade Paths",
    summary:
      "Everyday banking, logins, and messages depend on RSA and ECC math locks that future fault-tolerant quantum computers could factor far faster than classical machines.",
    keyPoint:
      "Risk: Long-lived encrypted archives recorded today can remain readable years later once quantum hardware matures.",
    diagram: "qsafe-classical-vs-pqc",
  },
  {
    step: 2,
    tag: "Step 2 · NIST Standards · Proposed",
    title: "Post-Quantum Cryptography (FIPS 203 & 204)",
    summary:
      "Q-Safe adopts published NIST standards — ML-KEM (FIPS 203) for key exchange, plus ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) for digital signatures.",
    keyPoint:
      "Defense: Runs on standard classical servers and laptops today — no specialized quantum hardware needed.",
    diagram: "qsafe-pqc",
  },
  {
    step: 3,
    tag: "Step 3 · Quantum Threat Model · Research",
    title: "Why Certain Math Problems Become Vulnerable",
    summary:
      "Shor's algorithm threatens integer factorization and discrete logarithms that underpin RSA and ECC, while symmetric ciphers like AES-256 remain far more resilient with larger keys.",
    keyPoint:
      "Honest scope: Research explanation only — no product claims or benchmark lab hosted on this site.",
    diagram: "qsafe-quantum",
  },
  {
    step: 4,
    tag: "Step 4 · Defensive AI · Proposed",
    title: "Hardening AI Pipelines Against Perturbations",
    summary:
      "Security extends to applied ML models too. Q-Safe explores adversarial smoothing bounds, confidence calibration, and dataset privacy checks strictly for defensive reliability.",
    keyPoint:
      "Policy: Zero offensive exploitation tooling — defensive hardening and audit checks only.",
    diagram: "qsafe-ai",
  },
  {
    step: 5,
    tag: "Step 5 · Target Window · 2027",
    title: "Crypto-Agile Migration Guides Ahead of 2027",
    summary:
      "Everything feeds into practical hybrid key-exchange checklists and developer migration tooling targeting initial public publication in 2027.",
    keyPoint:
      "Next step: Expand the Q-Safe research topics below for plain-language study notes.",
    diagram: "qsafe-vault",
  },
];

const QSAFE_PRINCIPLES = [
  {
    num: "01",
    title: "Defensive Always",
    body: "Every sandbox, curve, and note exists solely to protect systems and teach defenders — never for offensive exploitation.",
  },
  {
    num: "02",
    title: "Standards-Based",
    body: "Reviewed against open NIST cryptography standards (FIPS 203, 204, 205) instead of proprietary, unverifiable claims.",
  },
  {
    num: "03",
    title: "Honest Status",
    body: "Founder-led research targeting 2027 (exact date TBD) — no shipped product or external certification claimed yet.",
  },
];

const QSAFE_ROADMAP = [
  {
    phase: "Today · In Research",
    title: "Research Documentation & NIST Alignment",
    body: "Plain-language research topics explain published NIST standards while internal notes remain behind the founder passcode.",
  },
  {
    phase: "Pre-Launch · Target",
    title: "Hybrid Migration Guides & Verification",
    body: "Checking hybrid classical + ML-KEM guidance and developer migration checklists through staged quality gates.",
  },
  {
    phase: "2027 (Target · Date TBD)",
    title: "Initial Public Q-Safe Publication",
    body: "Planned initial public release of documented research guides for waitlist members.",
  },
];

const QSAFE_TOPICS = [
  {
    id: "fips-203",
    tag: "NIST FIPS 203 · Key Encapsulation",
    title: "ML-KEM (Module-Lattice-Based Key Encapsulation)",
    body: "Replaces RSA/ECDH key exchange with lattice-based math designed to resist future quantum attacks while running efficiently on standard CPUs. Q-Safe studies hybrid TLS and API key-exchange migration patterns.",
  },
  {
    id: "fips-204",
    tag: "NIST FIPS 204 · Digital Signatures",
    title: "ML-DSA (Module-Lattice-Based Digital Signatures)",
    body: "Used for code signing, certificates, and document authenticity. Q-Safe evaluates signature size trade-offs, payload budgets, and rotation timelines for web services and developer tooling.",
  },
  {
    id: "fips-205",
    tag: "NIST FIPS 205 · Hash-Based Signatures",
    title: "SLH-DSA (Stateless Hash-Based Signatures)",
    body: "Relies strictly on cryptographic hash assumptions rather than lattice math, offering conservative long-term fallback signing for firmware manifests and root trust records.",
  },
  {
    id: "defensive-ai",
    tag: "Defensive AI Reliability",
    title: "Input Hardening, Calibration & Auditability",
    body: "Strictly defensive research into perturbation robustness, confidence calibration, deterministic tool gates, and audit logging — zero offensive tooling or exploitation claims.",
  },
];

const QSAFE_FAQ = [
  {
    q: "Is Q-Safe one of the six UniEraX products?",
    a: "No. Q-Safe is a separate founder-led research initiative targeting 2027 (exact date TBD). It is not one of the six software products and nothing is on sale today.",
  },
  {
    q: "Does this website host an interactive quantum lab?",
    a: "No. Per founder scope, this website presents Q-Safe as research explanation and expandable study topics only — no lab or product claims.",
  },
  {
    q: "Why are private research fields and notes locked?",
    a: "Per founder policy, internal study fields and planning records stay strictly behind the founder passcode.",
  },
  {
    q: "How do I follow updates or ask a question?",
    a: "Join the waitlist for 2027 research updates, or send a note via the single UniEraX contact form.",
  },
];

export function QSafePublicSections({
  onContact,
}: {
  onContact?: () => void;
}) {
  const [journeyStep, setJourneyStep] = useState(0);
  const [openTopic, setOpenTopic] = useState<string | null>(QSAFE_TOPICS[0]?.id ?? null);
  const [faqQuery, setFaqQuery] = useState("");
  const activeJourney = GUIDED_JOURNEY[journeyStep] ?? GUIDED_JOURNEY[0]!;
  const trimmedFaq = faqQuery.trim().toLowerCase();
  const visibleFaq = trimmedFaq
    ? QSAFE_FAQ.filter(
        (item) =>
          item.q.toLowerCase().includes(trimmedFaq) ||
          item.a.toLowerCase().includes(trimmedFaq),
      )
    : QSAFE_FAQ;

  return (
    <div className="mt-14 space-y-16 sm:space-y-20">
      <section aria-label="Why quantum-safe security matters" className="reveal-section">
        <div className="arctic-panel rounded-[28px] p-8 sm:p-12">
          <div className="grid items-center gap-9 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <p className="u-kicker text-[#334155]">
                Plain-Language Overview · Proposed Research
              </p>
              <h2 className="u-h2 text-[#080a0f]">
                Why quantum-safe security matters
              </h2>
              <p className="text-[16px] leading-[1.85] tracking-[0.005em] text-[#131820]">
                Today's websites, logins, and private messages rely on classical math (RSA &amp; elliptic curves). Fault-tolerant quantum computers will eventually crack those locks dramatically faster.
              </p>
              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div className="arctic-subcard rounded-2xl p-5 sm:p-6">
                  <p className="font-display text-sm font-bold text-[#080a0f]">
                    Harvest-Now, Decrypt-Later
                  </p>
                  <p className="mt-2 text-[14.5px] leading-[1.75] text-[#1e293b]">
                    Attackers can record encrypted traffic today and decrypt sensitive records once capable quantum hardware arrives.
                  </p>
                </div>
                <div className="arctic-subcard rounded-2xl p-5 sm:p-6">
                  <p className="font-display text-sm font-bold text-[#080a0f]">
                    Early NIST Upgrade Path
                  </p>
                  <p className="mt-2 text-[14.5px] leading-[1.75] text-[#1e293b]">
                    Q-Safe documents clean, NIST-aligned upgrade steps long before emergency migrations hit.
                  </p>
                </div>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[rgba(19,24,32,0.12)] bg-[#0b0f16] shadow-xl">
              <ConceptDiagram
                kind="qsafe-classical-vs-pqc"
                caption="Classical RSA/ECC vs NIST FIPS 203–205 transition schematic"
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Five-step Q-Safe guided walkthrough">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="sig-chip">
              {`Guided Path · Step ${journeyStep + 1} of ${GUIDED_JOURNEY.length}`}
            </p>
            <h2 className="t-section mt-3">How Q-Safe Works — Step by Step</h2>
            <span aria-hidden="true" className="sig-underline mt-3" />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Walkthrough steps">
            {GUIDED_JOURNEY.map((item, idx) => (
              <button
                key={item.step}
                type="button"
                aria-label={`Step ${item.step}: ${item.title}`}
                aria-pressed={idx === journeyStep}
                onClick={() => setJourneyStep(idx)}
                className={`rounded-xl px-3.5 py-2 font-mono text-xs font-bold transition ${
                  idx === journeyStep
                    ? "bg-[#00d9ff] text-[#03151b] shadow-[0_0_18px_rgba(0,217,255,0.3)]"
                    : "border border-[rgba(244,247,250,0.14)] bg-[rgba(22,29,40,0.75)] text-[#cbd5e1] hover:border-[rgba(0,217,255,0.4)] hover:text-white"
                }`}
              >
                {item.step}
              </button>
            ))}
          </div>
        </div>

        <div className="glass mt-7 overflow-hidden rounded-[28px] p-7 sm:p-11">
          <div className="grid items-center gap-9 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-[rgba(244,247,250,0.12)] bg-[#0b0f16]">
              <ConceptDiagram kind={activeJourney.diagram} caption={activeJourney.tag} />
            </div>
            <div className="space-y-5">
              <span className="inline-block rounded-full border border-[rgba(0,217,255,0.4)] bg-[rgba(0,217,255,0.08)] px-3.5 py-1.5 font-mono text-xs font-bold tracking-wider text-[#bdf4ff] uppercase">
                {activeJourney.tag}
              </span>
              <h3 className="font-display text-2xl font-bold tracking-tight text-white">
                {activeJourney.title}
              </h3>
              <p className="body-copy leading-[1.85] tracking-[0.005em]">{activeJourney.summary}</p>
              <div className="rounded-2xl border border-[rgba(0,217,255,0.22)] bg-[rgba(0,217,255,0.06)] p-5">
                <p className="text-[15px] leading-[1.75] text-[#e2f8ff]">
                  {activeJourney.keyPoint}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={journeyStep === 0}
                  onClick={() => setJourneyStep((s) => Math.max(0, s - 1))}
                  className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
                >
                  ← Previous
                </button>
                {journeyStep < GUIDED_JOURNEY.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setJourneyStep((s) => Math.min(GUIDED_JOURNEY.length - 1, s + 1))}
                    className="btn-gold rounded-xl px-5 py-2.5 text-sm"
                  >
                    {`Next: Step ${journeyStep + 2} of ${GUIDED_JOURNEY.length} →`}
                  </button>
                ) : (
                  <a
                    href="#qsafe-topics"
                    className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
                  >
                    Next: Expand Research Topics ↓
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Q-Safe core principles" className="reveal-section">
        <div className="warm-panel rounded-[28px] p-7 sm:p-10">
          <div className="max-w-2xl">
            <p className="u-kicker text-[#8A6500]">Principles</p>
            <h2 className="u-h2 mt-2 text-[#10151D]">Three non-negotiable rules</h2>
          </div>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {QSAFE_PRINCIPLES.map((pr) => (
              <article key={pr.num} className="warm-subcard rounded-2xl p-6">
                <p className="u-kicker text-[#0e7490]">{pr.num}</p>
                <h3 className="u-card-title mt-3 text-[#10151D]">{pr.title}</h3>
                <p className="body-copy mt-3 text-[#2A3340]">{pr.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="qsafe-topics" aria-label="Expandable Q-Safe research topics" className="reveal-section scroll-mt-24">
        <div className="vault-panel rounded-[28px] p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="u-kicker text-[#e5c453]">Research Explanation Only · No Lab</p>
              <h2 className="u-h2 mt-2 text-white">Expandable research topics</h2>
            </div>
            <span className="rounded-full border border-[rgba(0,217,255,0.4)] bg-[rgba(0,217,255,0.08)] px-3 py-1 font-mono text-xs font-bold text-[#bdf4ff] uppercase">
              In Research · Not a Product
            </span>
          </div>
          <div className="mt-7 space-y-3">
            {QSAFE_TOPICS.map((topic) => {
              const isOpen = openTopic === topic.id;
              return (
                <div
                  key={topic.id}
                  className="overflow-hidden rounded-2xl border border-[rgba(244,247,250,0.14)] bg-[#131820]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`qsafe-topic-${topic.id}`}
                    onClick={() => setOpenTopic(isOpen ? null : topic.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-[rgba(0,217,255,0.05)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#00d9ff]"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#00d9ff] uppercase">
                        {topic.tag}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#f4f7fa]">
                        {topic.title}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-mono text-lg font-bold text-[#d4af37]"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen ? (
                    <div
                      id={`qsafe-topic-${topic.id}`}
                      className="border-t border-[rgba(244,247,250,0.1)] px-6 py-5"
                    >
                      <p className="body-copy max-w-3xl text-[#e2e8f0]">{topic.body}</p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="Q-Safe roadmap" className="reveal-section">
        <div className="vault-panel rounded-[28px] p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="u-kicker text-[#e5c453]">Target Roadmap · Proposed</p>
              <h2 className="u-h2 mt-2 text-white">Path toward 2027 release</h2>
            </div>
            <span className="rounded-full border border-[rgba(0,217,255,0.4)] bg-[rgba(0,217,255,0.08)] px-3 py-1 font-mono text-xs font-bold text-[#bdf4ff] uppercase">
              Target · Date TBD
            </span>
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {QSAFE_ROADMAP.map((step) => (
              <div key={step.phase} className="glass rounded-2xl p-6">
                <p className="u-kicker text-[#e5c453]">{step.phase}</p>
                <h3 className="u-card-title mt-2.5 text-white">{step.title}</h3>
                <p className="body-copy mt-2.5">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Q-Safe frequently asked questions" className="reveal-section">
        <div className="arctic-panel rounded-[28px] p-7 sm:p-11">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="u-kicker text-[#334155]">Frequently Asked Questions</p>
              <h2 className="u-h2 mt-2 text-[#080a0f]">Straight answers about Q-Safe</h2>
            </div>
            {onContact ? (
              <a
                href="/contact"
                onClick={(e) => spaNav(e, onContact)}
                className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
              >
                Ask a Question →
              </a>
            ) : null}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label htmlFor="qsafe-faq-search" className="sr-only">
              Search Q-Safe FAQ
            </label>
            <input
              id="qsafe-faq-search"
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search FAQ (e.g. product, lab, passcode, waitlist)…"
              className="w-full max-w-md rounded-xl border border-[rgba(19,24,32,0.22)] bg-white px-4 py-2.5 text-sm text-[#080a0f] placeholder:text-[#64748b] focus:border-[#0e7490] focus:outline-none focus:ring-2 focus:ring-[#00d9ff]/40"
            />
            {faqQuery ? (
              <button
                type="button"
                onClick={() => setFaqQuery("")}
                className="rounded-xl border border-[rgba(19,24,32,0.2)] px-3.5 py-2 text-xs font-bold text-[#1e293b] hover:bg-[#e2e8f0]"
              >
                Clear
              </button>
            ) : null}
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {visibleFaq.length > 0 ? (
              visibleFaq.map((item) => (
                <article key={item.q} className="arctic-subcard rounded-2xl p-6">
                  <h3 className="u-card-title text-[#080a0f]">{item.q}</h3>
                  <p className="body-copy mt-2.5 text-[#1e293b]">{item.a}</p>
                </article>
              ))
            ) : (
              <p className="body-copy text-[#334155] md:col-span-2">
                No FAQ entries match &ldquo;{faqQuery.trim()}&rdquo;. Clear the search to view all answers.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------- home teaser ---------------- */

export function QSafeTeaser({ onOpen }: { onOpen: () => void }) {
  return (
    <section id="qsafe" className="reveal-section mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
      <div className="vault-panel p-7 sm:p-11">
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="vault-chip">Founder-Led Research · Q-Safe</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.42)] bg-[rgba(0,217,255,0.07)] px-3 py-1 text-xs font-bold tracking-[0.08em] text-[#bdf4ff] uppercase">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
                In Research · 2027 Target (Date TBD)
              </span>
            </div>
            <h2 className="font-display max-w-2xl text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Founder-led post-quantum security research
            </h2>
            <p className="body-copy max-w-2xl">
              Separate from our six software platforms: Q-Safe is a founder-led research initiative covering post-quantum cryptography reviewed against public NIST guidance and defensive AI reliability. Public site shows research explanation and expandable topics only — internal notes stay passcode-locked.
            </p>
            <p className="text-sm font-medium text-[#a6b4c6]">
              <strong className="text-white">Built for:</strong> learners, developers and security teams exploring NIST post-quantum encryption standards.
            </p>
            <div className="pt-2">
              <a
                href="/qsafe"
                onClick={(e) => spaNav(e, onOpen)}
                className="btn-gold inline-flex items-center rounded-xl px-6 py-3 text-sm"
              >
                Explore Q-Safe Research →
              </a>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[rgba(212,175,55,0.28)] bg-[#0b0f16]">
            <ConceptDiagram
              kind="qsafe-vault"
              caption="Post-quantum key & defensive AI perimeter schematic"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
