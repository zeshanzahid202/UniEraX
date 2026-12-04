// Public Q-Safe Educational Hub & Guided Lab Entry Screen.
// Styled in UniEraX v24 theme (Obsidian #080A0F, Carbon #131820, Cyan #00D9FF, Gold #D4AF37).
// Privacy & Epistemic rules:
//   - Displays ONLY the public launch banner ("Launching January 2027 · In Development"),
//     the 3 guided laboratory cards with custom visual artwork, and the active guided lab.
//   - Never displays private research_fields, collaborator names, counts, or founder blueprint.

import { useState } from "react";
import { CommonLabLayout } from "./labs/components/CommonLabLayout";
import { SectionReference } from "../website/client/src/reference";
import quantumLabImg from "../website/client/src/assets/qsafe-quantum-lab.webp";
import quantumLabSmImg from "../website/client/src/assets/qsafe-quantum-lab-sm.webp";
import pqcLabImg from "../website/client/src/assets/qsafe-pqc-lab.webp";
import pqcLabSmImg from "../website/client/src/assets/qsafe-pqc-lab-sm.webp";
import aiLabImg from "../website/client/src/assets/qsafe-ai-lab.webp";
import aiLabSmImg from "../website/client/src/assets/qsafe-ai-lab-sm.webp";

type LabId = "quantum" | "pqc" | "ai-security";

const LAB_CARDS: Array<{
  id: LabId;
  code: string;
  title: string;
  learn: string;
  steps: string;
  image: string;
  imageSm: string;
  alt: string;
}> = [
  {
    id: "quantum",
    code: "LAB 01 · QUANTUM",
    title: "Quantum Computing Lab",
    learn: "See how a single qubit turns on a 3D sphere, combine basic gates, and watch measurement probabilities shift.",
    steps: "3 Guided Steps",
    image: quantumLabImg,
    imageSm: quantumLabSmImg,
    alt: "Obsidian crystal Bloch sphere with cyan orbital rings and gold state axis",
  },
  {
    id: "pqc",
    code: "LAB 02 · NIST PQC",
    title: "Post-Quantum Cryptography Lab",
    learn: "Walk through NIST FIPS 203 & 204 key exchange and digital signatures — and test what happens when ciphertext is tampered with.",
    steps: "3 Guided Steps",
    image: pqcLabImg,
    imageSm: pqcLabSmImg,
    alt: "Geometric obsidian glass lattice cube and imperial gold security shield",
  },
  {
    id: "ai-security",
    code: "LAB 03 · DEFENSIVE AI",
    title: "Defensive AI Security Lab",
    learn: "Test how smoothing radius protects AI predictions from subtle noise and inspect confidence calibration step by step.",
    steps: "3 Guided Steps",
    image: aiLabImg,
    imageSm: aiLabSmImg,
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
    <section id="qsafe-labs" className="mt-14 space-y-12 min-w-0 max-w-full scroll-mt-24">
      {/* Entry Directory: 3 Visual Lab Cards */}
      <div className="vault-panel p-7 sm:p-11">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="vault-chip">Q-Safe · Interactive Educational Wing</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.42)] bg-[rgba(0,217,255,0.07)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#bdf4ff] uppercase">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
              Proposed · In Development · Launching January 2027
            </span>
          </div>
          <h2 className="font-display pt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Interactive Guided Laboratories
          </h2>
          <p className="body-copy leading-[1.75]">
            Choose a laboratory below to explore one concept at a time — plain language first, math optional, and completely client-side.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {LAB_CARDS.map((card) => {
            const isSelected = activeLab === card.id;
            return (
              <article
                key={card.id}
                className={`glass flex flex-col overflow-hidden rounded-3xl transition ${
                  isSelected
                    ? "border-[rgba(0,217,255,0.55)] shadow-[0_0_28px_rgba(0,217,255,0.12)]"
                    : ""
                }`}
              >
                <div className="relative overflow-hidden bg-[#0b0f16]">
                  <img
                    src={card.image}
                    srcSet={`${card.imageSm} 680w, ${card.image} 1120w`}
                    sizes="(max-width: 768px) 680px, 420px"
                    alt={card.alt}
                    width={1120}
                    height={630}
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover transition duration-500 hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 rounded-full border border-[rgba(244,247,250,0.2)] bg-[rgba(8,10,15,0.9)] px-3 py-1 font-mono text-xs font-bold tracking-wider text-[#00d9ff]">
                    {card.code}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <span className="self-start rounded-full border border-[rgba(244,247,250,0.16)] bg-[rgba(244,247,250,0.05)] px-3 py-1 text-xs font-bold tracking-wider text-[#e5c453] uppercase">
                    {card.steps} · Proposed
                  </span>
                  <h3 className="font-display mt-3.5 text-lg font-bold text-white">
                    {card.title}
                  </h3>
                  <p className="body-copy mt-3 flex-1 leading-[1.8]">
                    {card.learn}
                  </p>
                  <button
                    type="button"
                    onClick={() => openLab(card.id)}
                    className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                      isSelected ? "btn-gold" : "btn-sig"
                    }`}
                  >
                    {isSelected ? "Active Below ↓" : "Start Lab →"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Active Guided Laboratory Workspace */}
      <div id="qsafe-lab-workspace" className="scroll-mt-24 min-w-0 max-w-full">
        <CommonLabLayout activeLab={activeLab} onSelectLab={setActiveLab} />
      </div>

      <SectionReference
        what="Browser-based interactive educational laboratories covering Quantum Physics, Post-Quantum Cryptography (NIST FIPS 203/204), and Defensive AI Robustness."
        who="Learners, developers and security teams testing concepts interactively without local installations."
        example="Switch to Post-Quantum Lab and toggle 'Simulate Bit Flip' to see how ML-KEM implicit rejection protects shared keys."
        nextLabel="Join the Q-Safe January 2027 Waitlist ↑"
        href="#waitlist"
        accentColor="#00d9ff"
      />
    </section>
  );
}
