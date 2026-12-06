import React, { Suspense, lazy, useState } from "react";
import { Atom, ChevronRight, Lock, Shield } from "../icons";

// Code-split each interactive lab so visitors only download the JS & Three.js
// sphere needed for the lab they are actively viewing.
const QuantumLabWorkspace = lazy(async () => {
  const m = await import("./QuantumLabWorkspace");
  return { default: m.QuantumLabWorkspace };
});

const PqcLabWorkspace = lazy(async () => {
  const m = await import("./PqcLabWorkspace");
  return { default: m.PqcLabWorkspace };
});

const AiSecurityLabWorkspace = lazy(async () => {
  const m = await import("./AiSecurityLabWorkspace");
  return { default: m.AiSecurityLabWorkspace };
});

const LAB_LIST = [
  {
    id: "quantum",
    title: "Quantum State & Circuit Simulation",
    shortLabel: "Quantum Lab",
    description:
      "Rotate a single qubit on an interactive sphere, stack custom quantum gates, and observe real-time measurement odds in plain language.",
    icon: Atom,
    accent: "text-[#00D9FF]",
    activeBg:
      "border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.14)] text-[#8eeeff] shadow-[0_0_24px_rgba(0,217,255,0.12)]",
  },
  {
    id: "pqc",
    title: "Post-Quantum Cryptography Workbench",
    shortLabel: "Post-Quantum",
    description:
      "Step through NIST FIPS 203 & 204 key exchange and signatures, compare byte sizes against legacy locks, and test ciphertext tamper detection.",
    icon: Lock,
    accent: "text-[#e5c453]",
    activeBg:
      "border border-[rgba(212,175,55,0.55)] bg-[rgba(212,175,55,0.16)] text-[#f5d77a] shadow-[0_0_24px_rgba(212,175,55,0.12)]",
  },
  {
    id: "ai-security",
    title: "Defensive AI Security & Robustness",
    shortLabel: "Defensive AI",
    description:
      "Adjust certified noise margins, inspect confidence calibration, and audit synthetic dataset leakage — strictly defensive evaluation.",
    icon: Shield,
    accent: "text-[#00D9FF]",
    activeBg:
      "border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.14)] text-[#8eeeff] shadow-[0_0_24px_rgba(0,217,255,0.12)]",
  },
];

export function CommonLabLayout({
  initialLab = "quantum",
  activeLab: controlledLab,
  onSelectLab,
}) {
  const [internalLab, setInternalLab] = useState(initialLab);
  const activeLab = controlledLab ?? internalLab;
  const selectLab = (id) => {
    setInternalLab(id);
    onSelectLab?.(id);
  };

  const currentLab = LAB_LIST.find((l) => l.id === activeLab) || LAB_LIST[0];
  const ActiveIcon = currentLab.icon;

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden text-white">
      {/* Unified Luxury Command Header */}
      <div className="vault-panel rounded-[28px] p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs tracking-wider text-[#94A3B8]">
            <span className="font-mono font-bold text-[#00D9FF]">Q-SAFE</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#64748b]" />
            <span className="font-mono uppercase">Guided Laboratory</span>
            <span className="ml-1 rounded-full border border-[rgba(212,175,55,0.45)] bg-[rgba(212,175,55,0.1)] px-3 py-1 font-mono text-xs font-bold tracking-widest text-[#f5d77a] uppercase">
              Research Sandbox · 2027 Target
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Select interactive laboratory"
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/12 bg-[#0b0f16] p-1.5"
          >
            {LAB_LIST.map((lab, tabIdx) => {
              const Icon = lab.icon;
              const isSelected = activeLab === lab.id;
              return (
                <button
                  key={lab.id}
                  id={`qsafe-tab-${lab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="qsafe-lab-panel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectLab(lab.id)}
                  onKeyDown={(ev) => {
                    let next = -1;
                    if (ev.key === "ArrowRight") next = (tabIdx + 1) % LAB_LIST.length;
                    else if (ev.key === "ArrowLeft") next = (tabIdx - 1 + LAB_LIST.length) % LAB_LIST.length;
                    else if (ev.key === "Home") next = 0;
                    else if (ev.key === "End") next = LAB_LIST.length - 1;
                    if (next >= 0) {
                      ev.preventDefault();
                      const nextLab = LAB_LIST[next];
                      selectLab(nextLab.id);
                      document.getElementById(`qsafe-tab-${nextLab.id}`)?.focus();
                    }
                  }}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold tracking-wide transition-all ${
                    isSelected
                      ? lab.activeBg
                      : "border border-transparent text-[#cbd5e1] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{lab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex items-start gap-4">
          <div className="hidden rounded-2xl border border-white/12 bg-[#0d121b] p-3.5 sm:flex" aria-hidden="true">
            <ActiveIcon className={`h-6 w-6 ${currentLab.accent}`} />
          </div>
          <div className="min-w-0 space-y-2.5">
            <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
              {currentLab.title}
            </h3>
            <p className="max-w-3xl text-[15.5px] leading-[1.8] tracking-[0.005em] text-[#cbd5e1]">
              {currentLab.description}
            </p>
          </div>
        </div>
      </div>

      {/* Main Guided Lab Workspace */}
      <div
        id="qsafe-lab-panel"
        role="tabpanel"
        aria-labelledby={`qsafe-tab-${currentLab.id}`}
        className="mt-7 min-w-0 max-w-full"
      >
        <Suspense
          fallback={
            <div className="glass rounded-3xl p-12 text-center">
              <p className="font-mono text-xs tracking-widest text-[#00d9ff] uppercase">
                Loading {currentLab.title}…
              </p>
            </div>
          }
        >
          {activeLab === "quantum" && (
            <QuantumLabWorkspace onNextLab={() => selectLab("pqc")} />
          )}
          {activeLab === "pqc" && (
            <PqcLabWorkspace onNextLab={() => selectLab("ai-security")} />
          )}
          {activeLab === "ai-security" && (
            <AiSecurityLabWorkspace onNextLab={() => selectLab("quantum")} />
          )}
        </Suspense>
      </div>
    </div>
  );
}
