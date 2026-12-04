// Q-Safe's PUBLIC face — the only Q-Safe components a signed-out
// visitor's browser ever receives. PRIVACY RULE (founder's decision,
// 2 Dec 2026): Q-Safe's private research fields, collaborator roster,
// counts, and founder blueprint stay strictly behind the founder passcode
// in the Researcher Panel (qsafe.tsx, loaded lazily after passcode check).
// Publicly, Q-Safe presents its launch face ("Launching January 2027 ·
// In Development"), guided 5-step visual walkthrough, principles, roadmap
// to January 2027, FAQ, and client-side educational sandboxes.

import { useState } from "react";
import { PRODUCT_IMAGES, QSAFE_IMAGES, ResponsiveImg, useInView } from "./shared";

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
          aria-hidden
        >
          <span className="orbit-core">
            JAN
            <br />
            2027
          </span>
        </div>
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="vault-chip">Q-Safe · Quantum Violet</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.42)] bg-[rgba(0,217,255,0.07)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#bdf4ff] uppercase">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
              Launching January 2027 · In Development
            </span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Security for the post-quantum era
          </h2>
          <p className="body-copy max-w-2xl leading-[1.75]">
            As quantum computers advance, classical encryption must evolve. Q-Safe researches that transition and turns it into clear, defensive guidance and tools — built step by step ahead of January 2027.
          </p>
          <p className="text-sm leading-relaxed text-[#94a3b8]">
            Status: <strong className="text-white">In Development</strong> · Target Launch:{" "}
            <strong className="text-white">January 2027</strong> · Private research fields stay behind the founder passcode.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="#waitlist"
              className="btn-gold inline-flex items-center rounded-xl px-6 py-3 text-sm"
            >
              Join the Q-Safe Waitlist →
            </a>
            <a
              href="#qsafe-labs"
              className="btn-sig inline-flex items-center rounded-xl px-6 py-3 text-sm"
            >
              Try Guided Labs
            </a>
            {onContact ? (
              <button
                type="button"
                onClick={onContact}
                className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold"
              >
                Ask about Q-Safe
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

const GUIDED_JOURNEY = [
  {
    step: 1,
    tag: "Step 1 · Threat Landscape · Proposed",
    title: "Why Today's Locks Will Need Replacing",
    summary:
      "Online banking, logins, and messages depend on math problems (RSA & ECC) that classical computers cannot easily crack — but future fault-tolerant quantum computers can solve them much faster.",
    keyPoint: "Risk: Long-lived data captured today can be stored and decrypted later once quantum hardware matures.",
    image: QSAFE_IMAGES.matters,
    alt: "Obsidian crystal vault transitioning from classical glass shards to cyan post-quantum lattice armor",
  },
  {
    step: 2,
    tag: "Step 2 · NIST Standards · Proposed",
    title: "Post-Quantum Cryptography (PQC)",
    summary:
      "Q-Safe adopts open NIST standards released in 2024 — ML-KEM (FIPS 203) for key exchange, plus ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) for tamper-proof signatures.",
    keyPoint: "Defense: Runs smoothly on everyday classical servers and laptops — no quantum hardware needed.",
    image: QSAFE_IMAGES.pqcLab,
    alt: "Obsidian geometric lattice cube and imperial gold cryptographic shield with cyan key pulses",
  },
  {
    step: 3,
    tag: "Step 3 · Quantum Modeling · Sandbox",
    title: "How Qubits & Quantum Circuits Behave",
    summary:
      "Understanding security starts with understanding the physics. Our interactive Quantum Sandbox lets learners manipulate a single qubit on a 3D Bloch sphere and inspect gate probabilities cleanly.",
    keyPoint: "Honest scope: Educational client-side simulator built for plain-language learning.",
    image: QSAFE_IMAGES.quantumLab,
    alt: "Obsidian crystal sphere inside electric cyan orbital rings and imperial gold state vector axes",
  },
  {
    step: 4,
    tag: "Step 4 · Defensive AI · Proposed",
    title: "Protecting AI Models Against Manipulation",
    summary:
      "Security covers modern AI pipelines too. Q-Safe explores adversarial perturbation defense, calibrated confidence guarantees, and privacy audits strictly for defensive hardening.",
    keyPoint: "Rule: Zero offensive exploitation tools — strictly protective evaluation.",
    image: QSAFE_IMAGES.aiLab,
    alt: "Concentric layered geometric obsidian prism barriers guarding a glowing cyan and violet core",
  },
  {
    step: 5,
    tag: "Step 5 · Target Launch · Jan 2027",
    title: "Crypto-Agile Migration Without Disruption",
    summary:
      "Everything feeds into practical migration guides and hybrid classical + PQC tooling for small teams ahead of the planned January 2027 initial release.",
    keyPoint: "Next step: Explore the 3 guided interactive laboratories right below.",
    image: PRODUCT_IMAGES["q-safe"] ?? QSAFE_IMAGES.matters,
    alt: "Q-Safe flagship obsidian crystal shield emblem",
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
    body: "Grounded in open NIST cryptography standards (FIPS 203, 204, 205) instead of closed, unverifiable claims.",
  },
  {
    num: "03",
    title: "Honest Status",
    body: "Q-Safe is in research and development targeting January 2027 — every concept is clearly marked Proposed.",
  },
];

const QSAFE_ROADMAP = [
  {
    phase: "Today · In Development",
    title: "Public Labs & Concept Validation",
    body: "Guided browser sandboxes for Quantum Physics, PQC standards, and Defensive AI open publicly while private planning continues.",
  },
  {
    phase: "Pre-Launch · Target",
    title: "Hybrid Migration Guides & Testing",
    body: "Verifying hybrid classical + ML-KEM tooling and developer migration checklists through staged quality gates.",
  },
  {
    phase: "January 2027 · Target Launch",
    title: "Initial Public Q-Safe Release",
    body: "Planned initial public launch of documented tools and research outputs for waitlist members.",
  },
];

const QSAFE_FAQ = [
  {
    q: "Is Q-Safe a finished or live product today?",
    a: "No. Q-Safe is in Development and Research Planning targeting January 2027. No paid plans or production guarantees exist today.",
  },
  {
    q: "What are the interactive laboratories on this page?",
    a: "They are free, browser-based guided sandboxes (Quantum, PQC, AI Security) designed so anyone can learn step by step.",
  },
  {
    q: "Why are research fields and collaborators hidden?",
    a: "Per founder policy, internal study fields, collaborator rosters, and planning records stay locked behind the founder passcode.",
  },
  {
    q: "How do I follow updates or ask a question?",
    a: "Join the Q-Safe waitlist on this page for January 2027 launch news, or send a note via our single UniEraX contact form.",
  },
];

export function QSafePublicSections({
  onContact,
}: {
  onContact?: () => void;
}) {
  const [journeyStep, setJourneyStep] = useState(0);
  const activeJourney = GUIDED_JOURNEY[journeyStep] ?? GUIDED_JOURNEY[0]!;

  return (
    <div className="mt-14 space-y-16 sm:space-y-20">
      {/* Why quantum-safe security matters (Visual Split Arctic Panel) */}
      <section aria-label="Why quantum-safe security matters">
        <div className="arctic-panel rounded-[28px] p-8 sm:p-12">
          <div className="grid items-center gap-9 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <p className="text-xs font-bold tracking-[0.22em] text-[#334155] uppercase">
                Plain-Language Overview · Proposed Research
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#080a0f] sm:text-3xl">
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
                    Attackers can record encrypted data now and unlock it years later when quantum hardware arrives.
                  </p>
                </div>
                <div className="arctic-subcard rounded-2xl p-5 sm:p-6">
                  <p className="font-display text-sm font-bold text-[#080a0f]">
                    Calm Early Transition
                  </p>
                  <p className="mt-2 text-[14.5px] leading-[1.75] text-[#1e293b]">
                    Q-Safe prepares clean, NIST-aligned upgrade steps long before emergency migrations hit.
                  </p>
                </div>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[rgba(19,24,32,0.12)] bg-[#0b0f16] shadow-xl">
              <ResponsiveImg
                src={QSAFE_IMAGES.matters}
                alt="Transitioning classical encryption shards into cyan post-quantum lattice armor"
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Guided 5-Step Journey */}
      <section aria-label="Five-step Q-Safe guided walkthrough">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="sig-chip">Guided Path · Step {journeyStep + 1} of {GUIDED_JOURNEY.length}</p>
            <h2 className="t-section mt-3">How Q-Safe Works — Step by Step</h2>
            <span aria-hidden className="sig-underline mt-3" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {GUIDED_JOURNEY.map((item, idx) => (
              <button
                key={item.step}
                type="button"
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
              <ResponsiveImg
                src={activeJourney.image}
                alt={activeJourney.alt}
                className="aspect-video w-full object-cover"
              />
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
                    Next: Step {journeyStep + 2} of {GUIDED_JOURNEY.length} →
                  </button>
                ) : (
                  <a
                    href="#qsafe-labs"
                    className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
                  >
                    Next: Open Guided Interactive Labs ↓
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three principles (Warm off-white #F5F1E8 contrast band) */}
      <section aria-label="Q-Safe core principles">
        <div className="warm-panel rounded-[28px] p-7 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#8A6500] uppercase">
              Principles
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
              Three non-negotiable rules
            </h2>
          </div>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {QSAFE_PRINCIPLES.map((pr) => (
              <article key={pr.num} className="warm-subcard rounded-2xl p-6">
                <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#0e7490]">
                  {pr.num}
                </p>
                <h3 className="font-display mt-3 text-lg font-bold text-[#10151D]">
                  {pr.title}
                </h3>
                <p className="mt-3 text-base leading-[1.7] text-[#2A3340]">{pr.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap to January 2027 */}
      <section aria-label="Q-Safe roadmap to January 2027">
        <div className="glass rounded-[28px] p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#e5c453] uppercase">
                Target Roadmap · Proposed
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-white">
                Path to January 2027
              </h2>
            </div>
            <span className="rounded-full border border-[rgba(0,217,255,0.4)] bg-[rgba(0,217,255,0.08)] px-3 py-1 font-mono text-xs font-bold text-[#bdf4ff] uppercase">
              Target · Not Finalized
            </span>
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {QSAFE_ROADMAP.map((step) => (
              <div
                key={step.phase}
                className="rounded-2xl border border-[rgba(244,247,250,0.12)] bg-[rgba(16,21,30,0.65)] p-6"
              >
                <p className="font-mono text-xs font-bold text-[#e5c453] uppercase">
                  {step.phase}
                </p>
                <h3 className="font-display mt-2.5 text-base font-bold text-white">
                  {step.title}
                </h3>
                <p className="body-copy mt-2.5 leading-[1.7]">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ on Arctic White surface */}
      <section aria-label="Q-Safe frequently asked questions">
        <div className="arctic-panel rounded-[28px] p-7 sm:p-11">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#334155] uppercase">
                Frequently Asked Questions
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#080a0f]">
                Straight answers about Q-Safe
              </h2>
            </div>
            {onContact ? (
              <button
                type="button"
                onClick={onContact}
                className="btn-gold rounded-xl px-5 py-2.5 text-sm"
              >
                Ask a Question →
              </button>
            ) : null}
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {QSAFE_FAQ.map((item) => (
              <article key={item.q} className="arctic-subcard rounded-2xl p-6">
                <h3 className="font-display text-base font-bold text-[#080a0f]">
                  {item.q}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-[#1e293b]">
                  {item.a}
                </p>
              </article>
            ))}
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
              <span className="vault-chip">Independent Research · Q-Safe</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.42)] bg-[rgba(0,217,255,0.07)] px-3 py-1 text-xs font-bold tracking-[0.08em] text-[#bdf4ff] uppercase">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
                Launching January 2027 · In Development
              </span>
            </div>
            <h2 className="font-display max-w-2xl text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Independent post-quantum security research
            </h2>
            <p className="body-copy max-w-2xl">
              Separate from our six commercial platforms: Q-Safe researches quantum-safe cryptography and defensive AI robustness, with 3 guided client-side sandboxes (3D Bloch sphere, NIST ML-KEM check, AI robustness curve) open publicly while internal studies stay passcode-locked.
            </p>
            <p className="text-sm font-medium text-[#a6b4c6]">
              <strong className="text-white">Built for:</strong> learners, developers and security teams preparing for NIST post-quantum encryption standards.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpen}
                className="btn-gold rounded-xl px-6 py-3 text-sm"
              >
                Explore Q-Safe &amp; Interactive Labs →
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-[rgba(212,175,55,0.28)] bg-[#0b0f16]">
            <ResponsiveImg
              src={QSAFE_IMAGES.matters}
              alt="Q-Safe quantum-safe security armor visual"
              eager
              className="product-visual-img aspect-video w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
