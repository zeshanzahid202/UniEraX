// Public Q-Safe Educational Hub & Guided Lab Entry Screen.
// Styled in UniEraX v24 theme (Obsidian #080A0F, Carbon #131820, Cyan #00D9FF, Gold #D4AF37).
// Privacy & Epistemic rules:
//   - Displays ONLY the public launch banner ("Launching January 2027 · In Development"),
//     the 3 guided laboratory cards with custom visual artwork, and the active guided lab.
//   - Never displays private research_fields, collaborator names, counts, or founder blueprint.

import { useState } from "react";
import { CommonLabLayout } from "./labs/components/CommonLabLayout";
import { UniCard } from "../website/client/src/shared";
import quantumLabImg from "../website/client/src/assets/qsafe-quantum-lab.webp";
import pqcLabImg from "../website/client/src/assets/qsafe-pqc-lab.webp";
import aiLabImg from "../website/client/src/assets/qsafe-ai-lab.webp";

type LabId = "quantum" | "pqc" | "ai-security";

const LAB_CARDS: Array<{
  id: LabId;
  code: string;
  title: string;
  tagline: string;
  learn: string;
  steps: string;
  image: string;
  alt: string;
}> = [
  {
    id: "quantum",
    code: "LAB 01 · QUANTUM",
    title: "Quantum Computing Lab",
    tagline: "Single-qubit Bloch sphere & interactive gate circuit sandbox",
    learn: "See how a single qubit turns on a 3D sphere, combine basic gates, and watch measurement probabilities shift.",
    steps: "3 Guided Steps",
    image: quantumLabImg,
    alt: "Obsidian crystal Bloch sphere with cyan orbital rings and gold state axis",
  },
  {
    id: "pqc",
    code: "LAB 02 · NIST PQC",
    title: "Post-Quantum Cryptography Lab",
    tagline: "NIST FIPS 203 & 204 key exchange, signatures, and tamper test",
    learn: "Walk through NIST FIPS 203 & 204 key exchange and digital signatures — and test what happens when ciphertext is tampered with.",
    steps: "3 Guided Steps",
    image: pqcLabImg,
    alt: "Geometric obsidian glass lattice cube and imperial gold security shield",
  },
  {
    id: "ai-security",
    code: "LAB 03 · DEFENSIVE AI",
    title: "Defensive AI Security Lab",
    tagline: "Certified smoothing radius & confidence calibration evaluation",
    learn: "Test how smoothing radius protects AI predictions from subtle noise and inspect confidence calibration step by step.",
    steps: "3 Guided Steps",
    image: aiLabImg,
    alt: "Concentric protective geometric obsidian prism layers guarding an AI core",
  },
];

export function QSafeLabsHub() {
  const [activeLab, setActiveLab] = useState<LabId>("quantum");

  function openLab(id: LabId) {
    setActiveLab(id);
    document.getElementById("qsafe-lab-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section aria-label="Q-Safe interactive laboratories" className="space-y-12 min-w-0 max-w-full">
      {/* Entry Directory: 3 Unified Visual Lab Cards (zero image-overlapping badges) */}
      <div className="vault-panel p-7 sm:p-11">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="vault-chip">Q-Safe · Interactive Educational Wing</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.42)] bg-[rgba(0,217,255,0.07)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#bdf4ff] uppercase">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
              Proposed · In Development · Launching January 2027
            </span>
          </div>
          <h2 className="u-h2 pt-1 text-white">
            Interactive Guided Laboratories
          </h2>
          <p className="body-copy">
            Choose a laboratory below to explore one concept at a time — plain language first, math optional, and completely client-side.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {LAB_CARDS.map((card, idx) => {
            const isSelected = activeLab === card.id;
            return (
              <UniCard
                key={card.id}
                surface="dark"
                featuredGold={isSelected}
                image={card.image}
                imageAlt={card.alt}
                eager
                revealDelay={idx * 80}
                eyebrow={card.code}
                badge={
                  <span className="rounded-full border border-[rgba(244,247,250,0.16)] bg-[#0d121a] px-2.5 py-1 text-xs font-bold tracking-wider text-[#e5c453] uppercase">
                    {card.steps}
                  </span>
                }
                title={card.title}
                tagline={card.tagline}
                description={card.learn}
                actions={
                  <button
                    type="button"
                    onClick={() => openLab(card.id)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      isSelected ? "btn-gold" : "btn-sig"
                    }`}
                  >
                    {isSelected ? "Active Below ↓" : "Start Lab →"}
                  </button>
                }
              />
            );
          })}
        </div>
      </div>

      {/* Active Guided Laboratory Workspace */}
      <div id="qsafe-lab-workspace" className="scroll-mt-24 min-w-0 max-w-full">
        <CommonLabLayout activeLab={activeLab} onSelectLab={setActiveLab} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(0,217,255,0.25)] bg-[#111722] px-6 py-4">
        <p className="text-[15px] text-[#c9d2dd]">
          Want Q-Safe January 2027 release updates when documentation and tooling publish?
        </p>
        <a
          href="#waitlist"
          className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
        >
          Join Q-Safe Waitlist ↑
        </a>
      </div>
    </section>
  );
}
