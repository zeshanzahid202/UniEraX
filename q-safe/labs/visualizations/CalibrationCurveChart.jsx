import React, { useState } from 'react';
import { AiDefenseMath } from '../utils/aiDefenseMath';
import { Target, CheckCircle2, AlertCircle } from '../icons';

/**
 * Expected Calibration Error (ECE) & Reliability Diagram Visualizer
 */
export function CalibrationCurveChart() {
  const [temperature, setTemperature] = useState(1.0);
  const data = AiDefenseMath.calculateCalibrationMetrics(temperature);

  return (
    <div className="rounded-sm bg-[#131820] border border-white/10 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h4 className="font-display font-semibold text-sm text-white">
            Model Confidence Calibration & Reliability Diagram (ECE)
          </h4>
          <p className="text-[11px] font-mono text-[#00D9FF] mt-0.5">
            Expected Calibration Error (ECE) under Temperature Scaling T = {temperature.toFixed(2)}
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="p-1 px-2.5 rounded bg-[#080A0F] border border-white/10 text-[#00D9FF]">
            ECE: {data.ece}%
          </span>
          <span className={`p-1 px-2.5 rounded border ${
            data.isWellCalibrated ? 'bg-[#00D9FF]/10 border-[#00D9FF] text-[#00D9FF]' : 'bg-amber-500/10 border-amber-500 text-amber-400'
          }`}>
            {data.isWellCalibrated ? 'WELL_CALIBRATED' : 'CONFIDENCE_MISCALIBRATED'}
          </span>
        </div>
      </div>

      {/* 10-Bin Reliability Diagram */}
      <div className="grid grid-cols-10 gap-1.5 h-44 items-end bg-[#080A0F]/90 p-4 rounded border border-white/5">
        {data.bins.map((bin) => {
          const accHeight = bin.accuracy * 100;
          const confHeight = bin.confidence * 100;

          return (
            <div key={bin.binIndex} className="flex flex-col items-center h-full justify-end group relative">
              {/* Tooltip on hover */}
              <div className="absolute -top-12 z-20 hidden group-hover:flex flex-col items-center bg-[#131820] border border-[#00D9FF]/40 p-1.5 rounded text-[10px] font-mono text-white shadow-lg pointer-events-none whitespace-nowrap">
                <span>Conf: {(bin.confidence * 100).toFixed(0)}% | Acc: {(bin.accuracy * 100).toFixed(0)}%</span>
                <span className="text-[#00D9FF]">Samples: {bin.samples}</span>
              </div>

              {/* Confidence Target Marker (horizontal tick) */}
              <div
                className="w-full h-0.5 bg-white/40 absolute z-10"
                style={{ bottom: `${confHeight}%` }}
              />

              {/* Accuracy Bar */}
              <div
                className="w-full bg-gradient-to-t from-violet-600 to-[#00D9FF] rounded-t transition-all duration-200"
                style={{ height: `${accHeight}%` }}
              />

              <span className="text-[8px] font-mono text-[#94A3B8] mt-1 block truncate w-full text-center">
                {(bin.confidence * 10).toFixed(0)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Controls & Temperature Scaling Slider */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="space-y-1 flex-1 min-w-[200px]">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#94A3B8]">Logit Temperature Scaling (T):</span>
            <span className="text-[#D4AF37] font-bold">{temperature.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.05"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full accent-violet-500 bg-[#080A0F]"
          />
        </div>

        <div className="text-xs font-mono text-[#94A3B8]/80 flex items-center gap-2">
          <Target className="w-4 h-4 text-[#00D9FF]" />
          <span>Optimal calibration achieves diagonal: Acc(B_m) = Conf(B_m)</span>
        </div>
      </div>
    </div>
  );
}
