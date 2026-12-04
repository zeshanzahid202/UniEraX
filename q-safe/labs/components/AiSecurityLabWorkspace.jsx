import React, { useState } from "react";
import { PerturbationCurveChart } from "../visualizations/PerturbationCurveChart";
import { CalibrationCurveChart } from "../visualizations/CalibrationCurveChart";
import { DefensiveArchDiagram } from "../visualizations/DefensiveArchDiagram";
import { AiSecurityDocModal } from "../documentation/AiSecurityDocModal";
import { AiDefenseMath } from "../utils/aiDefenseMath";
import { GuidedStepChrome, GuidedStepFooter } from "./GuidedStepChrome";
import { BookOpen, Database, Download, Shield } from "../icons";
import aiLabImg from "../../../website/client/src/assets/qsafe-ai-lab.webp";

const AI_STEPS = [
  {
    num: 1,
    short: "Input Noise Margins",
    title: "Step 1: Watch How Small Input Noise Affects AI",
    plainSummary:
      "Tiny, invisible changes added to an input can knock an undefended classifier off course. Adjust the perturbation slider below to see how randomized smoothing holds steady longer than an unhardened baseline.",
    mathNote:
      "Certified radius R = (σ/2) × [Φ⁻¹(pA) − Φ⁻¹(pB)] guarantees prediction stability inside an L2 ball around x.",
  },
  {
    num: 2,
    short: "Calibration & Privacy",
    title: "Step 2: Keep Confidence Honest & Data Private",
    plainSummary:
      "A trustworthy model shouldn't act 99% sure when it's guessing. Explore Expected Calibration Error (ECE) and test how adding differential-privacy noise reduces membership-inference risk.",
    mathNote:
      "ECE = Σ (|B_m|/N) |acc(B_m) − conf(B_m)|; differential privacy noise σ trades variance retention for lower leakage.",
  },
  {
    num: 3,
    short: "5-Layer Defense",
    title: "Step 3: End-to-End Defensive Architecture",
    plainSummary:
      "Real protection combines input clipping, anomaly checks, enclave isolation, smoothing verification, and calibrated outputs. Click each tier below to see what every safeguard contributes.",
    mathNote:
      "Defense-in-depth combines hardware memory isolation (attestation) with statistical robustness bounds.",
  },
];

export function AiSecurityLabWorkspace({ onNextLab }) {
  const [step, setStep] = useState(1);
  const [fullMode, setFullMode] = useState(false);
  const [epsilon, setEpsilon] = useState(0.04);
  const [noiseScale, setNoiseScale] = useState(0.1);
  const [isDocOpen, setIsDocOpen] = useState(false);

  const datasetAudit = AiDefenseMath.auditSyntheticDataset(10000, noiseScale);

  const handleExportJson = () => {
    const payload = {
      laboratory: "Q-SAFE Defensive AI Security Research Laboratory",
      timestamp: new Date().toISOString(),
      perturbationEvaluation: {
        epsilon,
        certifiedRadius: AiDefenseMath.calculateCertifiedRadius(0.95, 0.05, 0.5),
      },
      datasetAudit,
      scope: "Defensive certified robustness and privacy evaluation",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qsafe-ai-security-experiment-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeMeta = AI_STEPS[step - 1] ?? AI_STEPS[0];

  return (
    <div className="space-y-6 min-w-0 max-w-full overflow-x-hidden">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-[#131820] border border-white/12 min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <Shield className="w-5 h-5 shrink-0 text-[#00D9FF]" />
          <div className="min-w-0">
            <h3 className="font-display font-bold text-base text-white">
              Defensive AI Security &amp; Robustness Lab
            </h3>
            <span className="text-xs font-mono text-[#00D9FF]">
              Strictly Protective Robustness, Calibration &amp; Privacy · Proposed
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsDocOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#00D9FF]/10 hover:bg-[#00D9FF]/20 text-xs font-mono border border-[#00D9FF]/35 text-[#7ce9ff] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Defense Reference
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0b0f16] hover:bg-white/10 text-xs font-mono border border-white/12 text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Run
          </button>
        </div>
      </div>

      {/* Step Indicator */}
      <GuidedStepChrome
        step={step}
        totalSteps={3}
        stepTitle={activeMeta.title}
        plainSummary={activeMeta.plainSummary}
        mathNote={activeMeta.mathNote}
        stepsMeta={AI_STEPS}
        onSelectStep={(n) => {
          setFullMode(false);
          setStep(n);
        }}
        fullMode={fullMode}
        onToggleFullMode={() => setFullMode((m) => !m)}
      />

      {(fullMode || step === 1) && (
        <div className="space-y-5 min-w-0">
          <PerturbationCurveChart epsilon={epsilon} onChangeEpsilon={setEpsilon} />
        </div>
      )}

      {(fullMode || step === 2) && (
        <div className="space-y-6 min-w-0">
          <CalibrationCurveChart />

          <div className="rounded-2xl bg-[#131820] border border-white/12 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#00D9FF]" />
                <h4 className="font-display font-semibold text-sm text-white">
                  Synthetic Dataset Privacy Leakage Audit
                </h4>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#00D9FF]/10 text-[#7ce9ff] border border-[#00D9FF]/25">
                {datasetAudit.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 space-y-3">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#cbd5e1]">Differential Privacy Noise Scale (σ):</span>
                  <span className="text-[#00D9FF] font-bold">{noiseScale.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.30"
                  step="0.01"
                  value={noiseScale}
                  onChange={(e) => setNoiseScale(parseFloat(e.target.value))}
                  className="w-full accent-[#00D9FF] bg-[#080A0F]"
                />
                <p className="text-xs text-[#cbd5e1] leading-relaxed">
                  Adjust calibrated noise to balance lower membership-inference leakage against preserved feature utility.
                </p>
              </div>

              <div className="md:col-span-7 grid grid-cols-3 gap-3 text-center font-mono text-xs">
                <div className="p-3 rounded-xl bg-[#0b0f16] border border-white/10 space-y-1">
                  <span className="text-[11px] text-[#94A3B8] block">Leakage Risk</span>
                  <span className="text-sm font-bold text-rose-400">
                    {datasetAudit.membershipInferenceRiskPct}%
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#0b0f16] border border-white/10 space-y-1">
                  <span className="text-[11px] text-[#94A3B8] block">Privacy Budget (ε)</span>
                  <span className="text-sm font-bold text-[#00D9FF]">
                    {datasetAudit.differentialPrivacyEpsilon}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#0b0f16] border border-white/10 space-y-1">
                  <span className="text-[11px] text-[#94A3B8] block">Feature Retention</span>
                  <span className="text-sm font-bold text-[#00D9FF]">
                    {datasetAudit.featureVariancePreservationPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {(fullMode || step === 3) && (
        <div className="space-y-6 min-w-0">
          <div className="glass rounded-2xl p-5 sm:p-6">
            <div className="grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-2.5">
                <p className="font-mono text-xs font-bold text-[#00d9ff] uppercase">
                  Concentric Protection Layers
                </p>
                <p className="body-copy leading-[1.7]">
                  Inspect each layer of the defensive architecture below — from input boundary projection and outlier filtering through enclave attestation and output calibration.
                </p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0f16]">
                <img
                  src={aiLabImg}
                  alt="Concentric geometric obsidian prism defensive AI architecture"
                  width={1120}
                  height={630}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
              </div>
            </div>
          </div>
          <DefensiveArchDiagram />
        </div>
      )}

      {!fullMode && (
        <GuidedStepFooter
          step={step}
          totalSteps={3}
          nextLabel={step === 1 ? "Step 2 — Calibration & Privacy" : "Step 3 — 5-Layer Defense"}
          nextLabLabel="Back to Quantum Computing Lab"
          onPrev={() => setStep((s) => Math.max(1, s - 1))}
          onNext={() => setStep((s) => Math.min(3, s + 1))}
          onNextLab={onNextLab}
        />
      )}

      <AiSecurityDocModal isOpen={isDocOpen} onClose={() => setIsDocOpen(false)} />
    </div>
  );
}
