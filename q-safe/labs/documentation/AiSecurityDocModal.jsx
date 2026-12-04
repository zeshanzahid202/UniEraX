import React from "react";
import { Shield, X } from "../icons";

export function AiSecurityDocModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A0F]/85 p-4 backdrop-blur-md">
      <div className="max-h-[85vh] w-full max-w-3xl space-y-6 overflow-y-auto rounded-2xl border border-[#00D9FF]/40 bg-[#131820] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#00D9FF]" />
            <h3 className="font-display text-lg font-bold text-white">
              Defensive AI Robustness &amp; Calibration Guide
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close documentation"
            className="rounded-lg p-2 text-[#94A3B8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 text-[15px] leading-[1.7] text-[#cbd5e1]">
          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              01. Why Small Input Perturbations Matter
            </h4>
            <p>
              Neural networks can misclassify an input when tiny, imperceptible adjustments δ (within max magnitude ε) are added to clean features. Studying sensitivity curves helps defenders measure where margins break down.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              02. Certified Robustness via Randomized Smoothing
            </h4>
            <p>
              Randomized smoothing evaluates a base classifier across Gaussian-smoothed copies of the input so small input tweaks cannot flip the majority prediction within a guaranteed safety radius R.
            </p>
            <div className="rounded-xl border border-white/10 bg-[#0b0f16] p-3.5 font-mono text-xs text-[#00D9FF]">
              R = (σ / 2) × [ Φ⁻¹(pA) − Φ⁻¹(pB) ] · (pA = top-class prob, pB = runner-up prob, Φ⁻¹ = normal quantile)
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              03. Honest Confidence (Expected Calibration Error)
            </h4>
            <p>
              A model predicting "90% confident" should be right ~90% of the time. Expected Calibration Error (ECE) compares predicted confidence against real accuracy across M probability bins.
            </p>
            <div className="rounded-xl border border-white/10 bg-[#0b0f16] p-3.5 font-mono text-xs text-[#00D9FF]">
              ECE = Σₘ (|Bₘ| / N) × | acc(Bₘ) − conf(Bₘ) | · Tunable via temperature scaling T &gt; 0
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              04. Strictly Defensive Boundaries
            </h4>
            <p className="rounded-xl border border-[#00D9FF]/25 bg-[#00D9FF]/10 p-4 text-sm text-[#e2f8ff]">
              <strong>Defensive Research Notice:</strong> All curves and metrics here use synthetic educational models. This workbench contains zero offensive attack generators or unauthorized scanning tools.
            </p>
          </section>
        </div>

        <div className="flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="btn-sig rounded-xl px-5 py-2.5 font-mono text-xs font-bold"
          >
            Close Reference
          </button>
        </div>
      </div>
    </div>
  );
}
