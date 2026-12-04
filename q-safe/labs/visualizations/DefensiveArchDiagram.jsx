import React, { useState } from 'react';
import { Shield, Lock, Eye, Cpu, CheckCircle2, ChevronRight } from '../icons';

/**
 * Defensive AI Security Architecture Diagram
 * Interactive multi-tier defensive pipeline visualization
 */
export function DefensiveArchDiagram() {
  const [selectedLayer, setSelectedLayer] = useState(0);

  const layers = [
    {
      title: '01. Input Sanitization & Projection',
      badge: 'L_inf BOUNDING',
      desc: 'Clips raw feature inputs to normalized hypercube [-1, 1] and applies randomized Gaussian noise N(0, σ²I) to destroy adversarial phase coherence.',
      technique: 'Gaussian Perturbation Smoothing (σ = 0.50)',
      status: 'ACTIVE_INTERCEPTOR',
    },
    {
      title: '02. Statistical Outlier Detection',
      badge: 'DENSITY ESTIMATION',
      desc: 'Calculates Mahalanobis distance in intermediate latent representations to detect out-of-distribution adversarial feature vectors.',
      technique: 'Energy-based Anomaly Scoring',
      status: 'MONITORING',
    },
    {
      title: '03. Confidential Enclave Execution',
      badge: 'HARDWARE SECURITY',
      desc: 'Executes forward inference passes inside hardware-isolated secure enclaves (AMD SEV / Intel TDX) with attested memory encryption.',
      technique: 'Cryptographic Attestation & Weight Signing',
      status: 'VERIFIED_ISOLATION',
    },
    {
      title: '04. Certified Randomized Smoothing',
      badge: 'NEYMAN-PEARSON GUARANTEE',
      desc: 'Takes majority vote over N=100,000 smoothed samples to guarantee certified defense radius R against arbitrary L2/L_inf perturbations.',
      technique: 'Monte Carlo Robustness Certification',
      status: 'PROVABLY_ROBUST',
    },
    {
      title: '05. Output Guardrail & Calibration',
      badge: 'TEMPERATURE LIMITER',
      desc: 'Applies calibrated temperature scaling and entropy clipping to prevent model inversion attacks and confidence miscalibration exploits.',
      technique: 'Platt / Temperature Scaling (T = 1.0)',
      status: 'SAFEGUARDED',
    },
  ];

  return (
    <div className="rounded-sm bg-[#131820] border border-white/10 p-5 space-y-5">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#00D9FF]" />
          <span className="font-display font-semibold text-sm text-white">
            End-to-End Defensive AI Architecture
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#00D9FF]">
          ZERO-TRUST MODEL INFERENCE PIPELINE
        </span>
      </div>

      {/* Layer Pills Sequence */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {layers.map((layer, idx) => {
          const isSelected = selectedLayer === idx;
          return (
            <button
              key={idx}
              onClick={() => setSelectedLayer(idx)}
              className={`p-3 rounded text-left border transition-all ${
                isSelected
                  ? 'bg-[#00D9FF]/20 border-[#00D9FF] text-white shadow-quantum-sm'
                  : 'bg-[#080A0F]/80 border-white/5 text-[#94A3B8] hover:border-white/20'
              }`}
            >
              <span className="text-[10px] font-mono text-[#00D9FF] block">
                STAGE 0{idx + 1}
              </span>
              <span className="text-xs font-bold font-display block mt-0.5 truncate">
                {layer.title.split('. ')[1]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Layer Detailed Explainer */}
      <div className="p-4 rounded bg-[#080A0F] border border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#00D9FF]">
              {layers[selectedLayer].title}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#ffc300] border border-[#D4AF37]/30">
              {layers[selectedLayer].badge}
            </span>
          </div>

          <span className="text-[10px] font-mono text-[#00D9FF] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {layers[selectedLayer].status}
          </span>
        </div>

        <p className="text-xs text-[#94A3B8] leading-relaxed">
          {layers[selectedLayer].desc}
        </p>

        <div className="p-2.5 rounded bg-[#131820] border border-white/5 font-mono text-[11px] text-white flex items-center justify-between">
          <span className="text-[#94A3B8]">Defensive Protocol:</span>
          <span className="text-[#00D9FF] font-semibold">{layers[selectedLayer].technique}</span>
        </div>
      </div>
    </div>
  );
}
