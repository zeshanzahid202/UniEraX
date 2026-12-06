// Public Q-Safe Educational Hub & Guided Lab Entry Screen.
// Styled in UniEraX theme (Obsidian #080A0F, Carbon #131820, Cyan #00D9FF, Gold #D4AF37).
// Displays ONLY the public launch status, 3 guided laboratory cards with
// code-built ConceptDiagram schematics, and the active client-side educational lab.

import { useState } from "react";
import { CommonLabLayout } from "./labs/components/CommonLabLayout";
import { UniCard } from "../website/client/src/shared";
import { ConceptDiagram, type DiagramKind } from "../website/client/src/diagrams";

type LabId = "quantum" | "pqc" | "ai-security";

const LAB_CARDS: Array<{
  id: LabId;
  code: string;
  title: string;
  tagline: string;
  learn: string;
  steps: string;
  diagram: DiagramKind;
}> = [
  {
    id: "quantum",
    code: "LAB 01 · QUANTUM",
    title: "Quantum Computing Lab",
    tagline: "Single-qubit Bloch sphere & interactive gate circuit sandbox",
    learn: "See how a single qubit turns on a 3D sphere, combine basic gates, and inspect measurement odds step by step.",
    steps: "3 Guided Steps",
    diagram: "qsafe-quantum",
  },
  {
    id: "pqc",
    code: "LAB 02 · NIST PQC",
    title: "Post-Quantum Cryptography Lab",
    tagline: "NIST FIPS 203 & 204 key exchange, signatures, and tamper check",
    learn: "Walk through NIST FIPS 203 & 204 key exchange and digital signatures — and test what happens when ciphertext is altered.",
    steps: "3 Guided Steps",
    diagram: "qsafe-pqc",
  },
  {
    id: "ai-security",
    code: "LAB 03 · DEFENSIVE AI",
    title: "Defensive AI Security Lab",
    tagline: "Certified smoothing radius & confidence calibration evaluation",
    learn: "Test how smoothing radius shields AI predictions from subtle noise and inspect confidence calibration step by step.",
    steps: "3 Guided Steps",
    diagram: "qsafe-ai",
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
      <div className="vault-panel p-7 sm:p-11">
        <div className="max-w-3xl space-y-4">
          <span className="vault-chip">Q-Safe · Interactive Educational Wing · 2027 Target (Date TBD)</span>
          <h2 className="u-h2 pt-1 text-white">Interactive Guided Laboratories</h2>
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
                visual={<ConceptDiagram kind={card.diagram} compact />}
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
                    aria-pressed={isSelected}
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

      <div id="qsafe-lab-workspace" className="scroll-mt-24 min-w-0 max-w-full">
        <CommonLabLayout activeLab={activeLab} onSelectLab={setActiveLab} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(0,217,255,0.25)] bg-[#111722] px-6 py-4">
        <p className="text-[15px] text-[#c9d2dd]">
          Want Q-Safe updates when documentation and 2027 release timing are confirmed?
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
