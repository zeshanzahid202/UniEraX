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
    title: "Quantum Computing Lab",
    subtitle: "3-step guided Bloch sphere & gates",
    icon: Atom,
    color: "text-[#00D9FF]",
    borderColor: "border-[rgba(0,217,255,0.45)]",
    activeBg: "bg-[rgba(0,217,255,0.14)] text-[#7ce9ff]",
  },
  {
    id: "pqc",
    title: "Post-Quantum Cryptography Lab",
    subtitle: "3-step NIST FIPS 203 & 204 workflow",
    icon: Lock,
    color: "text-[#D4AF37]",
    borderColor: "border-[rgba(212,175,55,0.45)]",
    activeBg: "bg-[rgba(212,175,55,0.14)] text-[#e5c453]",
  },
  {
    id: "ai-security",
    title: "Defensive AI Security Lab",
    subtitle: "3-step certified robustness & calibration",
    icon: Shield,
    color: "text-[#00D9FF]",
    borderColor: "border-[rgba(0,217,255,0.45)]",
    activeBg: "bg-[rgba(0,217,255,0.14)] text-[#7ce9ff]",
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

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden text-white">
      {/* Compact Lab Switcher Bar */}
      <div className="glass rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#94A3B8]">
            <span className="font-bold tracking-wider text-[#00D9FF]">Q-SAFE</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>GUIDED LAB</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-bold text-white">{currentLab.title}</span>
            <span className="ml-1 rounded-full border border-[rgba(244,247,250,0.18)] bg-[rgba(244,247,250,0.05)] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#e5c453] uppercase">
              Proposed · In Development
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-[#10151e] p-1.5">
            {LAB_LIST.map((lab) => {
              const Icon = lab.icon;
              const isSelected = activeLab === lab.id;
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => selectLab(lab.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs transition-all ${
                    isSelected
                      ? `${lab.activeBg} font-bold shadow-sm`
                      : "text-[#cbd5e1] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{lab.title.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Guided Lab Workspace */}
      <div className="mt-6 min-w-0 max-w-full">
        <Suspense
          fallback={
            <div className="glass rounded-2xl p-10 text-center">
              <p className="font-mono text-xs text-[#00d9ff] uppercase tracking-wider">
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
