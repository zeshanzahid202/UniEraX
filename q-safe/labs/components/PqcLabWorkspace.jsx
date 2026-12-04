import React, { useState } from "react";
import { PqcWorkflowDiagram } from "../visualizations/PqcWorkflowDiagram";
import { PqcComparisonTable } from "../visualizations/PqcComparisonTable";
import { PqcDocModal } from "../documentation/PqcDocModal";
import { GuidedStepChrome, GuidedStepFooter } from "./GuidedStepChrome";
import { BookOpen, Download } from "../icons";
import pqcLabImg from "../../../website/client/src/assets/qsafe-pqc-lab.webp";

const PQC_STEPS = [
  {
    num: 1,
    short: "Key Exchange & Signatures",
    title: "Step 1: Quantum-Safe Key Exchange & Signatures",
    plainSummary:
      "Classical key exchange and signatures break under large quantum computers. Here you can switch between ML-KEM (shared keys) and ML-DSA (tamper-proof signatures) and toggle tampering to watch NIST FIPS 203/204 defenses react live.",
    mathNote:
      "ML-KEM-768 relies on Module Learning With Errors (M-LWE); implicit rejection derives a pseudorandom shared secret on modified ciphertext.",
  },
  {
    num: 2,
    short: "Sizes & Migration",
    title: "Step 2: Compare Classical vs Post-Quantum Key Sizes",
    plainSummary:
      "Post-quantum keys are larger than traditional ECC keys, though still fast on normal servers. Select a legacy lock and a NIST PQC algorithm below to compare exact byte sizes and handshake overhead.",
    mathNote:
      "For example, ML-KEM-768 sends a 1,184-byte public key + 1,088-byte ciphertext vs 32 bytes for X25519.",
  },
  {
    num: 3,
    short: "Transition Takeaway",
    title: "Step 3: Crypto-Agile Migration Summary",
    plainSummary:
      "Most modern systems migrate using hybrid handshakes (classical X25519 + ML-KEM together) so even if either assumption has a flaw, communication stays protected without rewriting application logic later.",
    mathNote:
      "Hybrid key derivation combines classical and PQC shared secrets via HKDF inside TLS 1.3 or messaging protocols.",
  },
];

export function PqcLabWorkspace({ onNextLab }) {
  const [step, setStep] = useState(1);
  const [fullMode, setFullMode] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);

  const handleExportJson = () => {
    const payload = {
      laboratory: "Q-SAFE Post-Quantum Cryptography Laboratory",
      timestamp: new Date().toISOString(),
      standardsCovered: ["NIST FIPS 203 (ML-KEM)", "NIST FIPS 204 (ML-DSA)", "NIST FIPS 205 (SLH-DSA)"],
      cnsaCompliance: "CNSA 2.0 Reference",
      demonstrationScope: "Educational Cryptographic Workbench",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qsafe-pqc-experiment-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeMeta = PQC_STEPS[step - 1] ?? PQC_STEPS[0];

  const utilityActions = (
    <>
      <button
        type="button"
        onClick={() => setIsDocOpen(true)}
        className="flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-3 py-2 text-xs font-bold text-[#f5d77a] transition hover:bg-[#D4AF37]/22"
      >
        <BookOpen className="h-3.5 w-3.5" />
        NIST Reference Guide
      </button>

      <button
        type="button"
        onClick={handleExportJson}
        className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0d121b] px-3 py-2 text-xs font-bold text-white transition hover:border-white/25 hover:bg-white/10"
      >
        <Download className="h-3.5 w-3.5" />
        Export Run
      </button>
    </>
  );

  return (
    <div className="space-y-7 min-w-0 max-w-full overflow-x-hidden">
      {/* Step Indicator + Utility Actions */}
      <GuidedStepChrome
        step={step}
        totalSteps={3}
        stepTitle={activeMeta.title}
        plainSummary={activeMeta.plainSummary}
        mathNote={activeMeta.mathNote}
        stepsMeta={PQC_STEPS}
        onSelectStep={(n) => {
          setFullMode(false);
          setStep(n);
        }}
        fullMode={fullMode}
        onToggleFullMode={() => setFullMode((m) => !m)}
        actions={utilityActions}
      />

      {(fullMode || step === 1) && <PqcWorkflowDiagram />}

      {(fullMode || step === 2) && <PqcComparisonTable />}

      {!fullMode && step === 3 && (
        <div className="glass rounded-2xl p-6 sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4">
              <span className="inline-block rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3 py-1 font-mono text-[11px] font-bold text-[#e5c453] uppercase">
                Hybrid Transition Strategy · Proposed
              </span>
              <h4 className="font-display text-xl font-bold text-white">
                How Teams Migrate Without Breaking Compatibility
              </h4>
              <ul className="space-y-2.5 text-[15px] leading-[1.7] text-[#cbd5e1]">
                <li>• Keep TLS / API contracts decoupled from specific key algorithms (crypto-agility).</li>
                <li>• Combine X25519 + ML-KEM-768 in hybrid handshakes so both classical and post-quantum checks hold.</li>
                <li>• Budget ~1.1 KB public keys / ~2.4 KB signatures when migrating bandwidth-constrained devices.</li>
              </ul>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0f16]">
              <img
                src={pqcLabImg}
                alt="Post-quantum cryptographic glass lattice shield"
                width={1120}
                height={630}
                loading="lazy"
                decoding="async"
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {!fullMode && (
        <GuidedStepFooter
          step={step}
          totalSteps={3}
          nextLabel={step === 1 ? "Step 2 — Compare Byte Sizes" : "Step 3 — Hybrid Strategy Summary"}
          nextLabLabel="Defensive AI Security Lab"
          onPrev={() => setStep((s) => Math.max(1, s - 1))}
          onNext={() => setStep((s) => Math.min(3, s + 1))}
          onNextLab={onNextLab}
        />
      )}

      <PqcDocModal isOpen={isDocOpen} onClose={() => setIsDocOpen(false)} />
    </div>
  );
}
