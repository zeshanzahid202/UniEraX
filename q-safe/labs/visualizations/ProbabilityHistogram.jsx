import React from 'react';
import { Complex } from '../utils/complex';

/**
 * Probability Histogram & State Amplitude Visualizer
 * Renders computed theoretical probabilities vs simulated empirical measurement counts
 */
export function ProbabilityHistogram({
  probabilities = [1],
  statevector = [Complex.one()],
  shotCounts = null,
  totalShots = 1024,
}) {
  const numStates = probabilities.length;
  const bitWidth = Math.max(1, Math.round(Math.log2(numStates)));

  return (
    <div className="space-y-6">
      {/* Probability Bars */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8]">
          <span>COMPUTATIONAL BASIS STATE</span>
          <span>THEORETICAL P(s) & EMPIRICAL SHOTS</span>
        </div>

        <div className="space-y-2.5">
          {probabilities.map((prob, idx) => {
            const bitStr = idx.toString(2).padStart(bitWidth, '0');
            const amp = statevector[idx] || Complex.zero();
            const phase = Complex.phase(amp);
            const phaseDeg = ((phase * 180) / Math.PI).toFixed(0);
            const measuredCount = shotCounts ? shotCounts[bitStr] || 0 : null;
            const measuredPct = measuredCount !== null ? (measuredCount / totalShots) * 100 : null;

            return (
              <div key={bitStr} className="p-3 rounded bg-[#080A0F]/80 border border-white/5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#131820] border border-[#00D9FF]/30 text-[#00D9FF] font-bold">
                      |{bitStr}⟩
                    </span>
                    <span className="text-[#94A3B8] text-[11px]">
                      Amp: {Complex.format(amp, 3)}
                    </span>
                    <span className="text-[#D4AF37] text-[11px] bg-[#D4AF37]/10 px-1.5 py-0.5 rounded">
                      ∠ {phaseDeg}°
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">
                      {(prob * 100).toFixed(1)}%
                    </span>
                    {measuredCount !== null && (
                      <span className="text-[11px] text-[#00D9FF] font-mono">
                        {measuredCount} / {totalShots} ({measuredPct.toFixed(1)}%)
                      </span>
                    )}
                  </div>
                </div>

                {/* Theoretical bar */}
                <div className="w-full h-2 rounded-full bg-[#131820] overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-[#00D9FF] to-violet-accent transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, prob * 100))}%` }}
                  />
                </div>

                {/* Empirical Shot Bar (if simulated) */}
                {measuredPct !== null && (
                  <div className="w-full h-1 rounded-full bg-[#131820] overflow-hidden">
                    <div
                      className="h-full bg-[#00D9FF] transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, measuredPct))}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Statevector Dirac Equation Banner */}
      <div className="p-3.5 rounded bg-[#131820]/80 border border-white/10 font-mono text-xs space-y-1 overflow-x-auto">
        <span className="text-[#00D9FF] font-semibold block text-[11px]">// EXPANDED STATEVECTOR |ψ⟩</span>
        <div className="text-white whitespace-nowrap text-[11px]">
          |ψ⟩ = {statevector.map((amp, idx) => {
            const bitStr = idx.toString(2).padStart(bitWidth, '0');
            const mag = Complex.abs(amp);
            if (mag < 0.0001) return null;
            return `(${Complex.format(amp, 3)})|${bitStr}⟩`;
          }).filter(Boolean).join(' + ') || '0'}
        </div>
      </div>
    </div>
  );
}
