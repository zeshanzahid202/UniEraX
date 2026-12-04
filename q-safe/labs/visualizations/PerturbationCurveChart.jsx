import React from 'react';
import { AiDefenseMath } from '../utils/aiDefenseMath';
import { Shield, AlertTriangle, TrendingDown } from '../icons';

/**
 * Adversarial Perturbation Sensitivity Curve Visualizer
 * Shows model accuracy degradation vs perturbation magnitude (epsilon)
 */
export function PerturbationCurveChart({ epsilon = 0.04, onChangeEpsilon = () => {} }) {
  const data = AiDefenseMath.generatePerturbationCurve(epsilon);

  return (
    <div className="rounded-sm bg-[#131820] border border-white/10 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h4 className="font-display font-semibold text-sm text-white">
            Adversarial Perturbation Sensitivity Curves (L∞ Evasion)
          </h4>
          <p className="text-[11px] font-mono text-[#00D9FF] mt-0.5">
            Empirical Comparison: Undefended vs Adversarially Trained vs Certified Defense
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Undefended
          </span>
          <span className="flex items-center gap-1.5 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Adversarial Training
          </span>
          <span className="flex items-center gap-1.5 text-[#00D9FF]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00D9FF]" /> Certified Bounds
          </span>
        </div>
      </div>

      {/* SVG Accuracy Curves */}
      <div className="w-full h-64 bg-[#080A0F]/90 rounded border border-white/5 p-4 relative flex flex-col justify-end">
        <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible select-none">
          {/* Horizontal Grid lines (0%, 25%, 50%, 75%, 100%) */}
          {[0, 25, 50, 75, 100].map((pct) => {
            const y = 200 - (pct / 100) * 190;
            return (
              <g key={pct}>
                <line x1="30" y1={y} x2="490" y2={y} stroke="rgba(255, 255, 255, 0.06)" strokeDasharray="3 3" />
                <text x="25" y={y + 3} textAnchor="end" fill="#64748B" fontSize="9" fontFamily="monospace">
                  {pct}%
                </text>
              </g>
            );
          })}

          {/* Polyline 1: Undefended (steep decay) */}
          <polyline
            fill="none"
            stroke="#F43F5E"
            strokeWidth="2.5"
            points={data.points.map((p) => {
              const x = 30 + (p.epsilon / 0.12) * 460;
              const y = 200 - (p.undefended / 100) * 190;
              return `${x},${y}`;
            }).join(' ')}
          />

          {/* Polyline 2: Adversarial Training */}
          <polyline
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeDasharray="4 2"
            points={data.points.map((p) => {
              const x = 30 + (p.epsilon / 0.12) * 460;
              const y = 200 - (p.advTrained / 100) * 190;
              return `${x},${y}`;
            }).join(' ')}
          />

          {/* Polyline 3: Certified Defense */}
          <polyline
            fill="none"
            stroke="#00D9FF"
            strokeWidth="3"
            points={data.points.map((p) => {
              const x = 30 + (p.epsilon / 0.12) * 460;
              const y = 200 - (p.certified / 100) * 190;
              return `${x},${y}`;
            }).join(' ')}
          />

          {/* Vertical Selected Epsilon Indicator */}
          {(() => {
            const curX = 30 + (epsilon / 0.12) * 460;
            return (
              <g>
                <line x1={curX} y1="10" x2={curX} y2="200" stroke="#00D9FF" strokeWidth="1.5" strokeDasharray="2 2" />
                <circle cx={curX} cy={200 - (data.currentCertified / 100) * 190} r="4" fill="#00D9FF" />
                <circle cx={curX} cy={200 - (data.currentUndefended / 100) * 190} r="4" fill="#F43F5E" />
              </g>
            );
          })()}
        </svg>

        <div className="flex justify-between text-[10px] font-mono text-[#94A3B8] pt-2">
          <span>ε = 0.00 (Clean)</span>
          <span>ε = 0.06 (Intermediate)</span>
          <span>ε = 0.12 (High Perturbation)</span>
        </div>
      </div>

      {/* Slider & Real-Time Stats Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-6 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#94A3B8]">Perturbation Parameter (ε):</span>
            <span className="text-[#00D9FF] font-bold">ε = {epsilon.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="0.12"
            step="0.005"
            value={epsilon}
            onChange={(e) => onChangeEpsilon(parseFloat(e.target.value))}
            className="w-full accent-quantum-cyan bg-[#080A0F]"
          />
        </div>

        <div className="sm:col-span-6 grid grid-cols-3 gap-2 text-center font-mono">
          <div className="p-2 rounded bg-[#080A0F] border border-white/5">
            <span className="text-[10px] text-[#94A3B8] block">Undefended:</span>
            <span className="text-xs font-bold text-rose-400">{data.currentUndefended}%</span>
          </div>
          <div className="p-2 rounded bg-[#080A0F] border border-white/5">
            <span className="text-[10px] text-[#94A3B8] block">Certified:</span>
            <span className="text-xs font-bold text-[#00D9FF]">{data.currentCertified}%</span>
          </div>
          <div className="p-2 rounded bg-[#080A0F] border border-white/5">
            <span className="text-[10px] text-[#94A3B8] block">Certified Radius R:</span>
            <span className="text-xs font-bold text-[#00D9FF]">{data.certifiedRadius}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
