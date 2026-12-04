import React from 'react';
import { Play, RotateCcw, Sliders, Layers, Sparkles } from '../icons';
import { QuantumSimulator } from '../utils/quantumSimulator';

/**
 * Circuit Execution Controls & Template Switcher
 */
export function CircuitControls({
  qubitCount = 2,
  onChangeQubits = () => {},
  selectedTemplate = '',
  onSelectTemplate = () => {},
  shots = 1024,
  onChangeShots = () => {},
  onRunSimulation = () => {},
  onResetCircuit = () => {},
  isSimulating = false,
}) {
  return (
    <div className="rounded-sm bg-[#131820] border border-white/10 p-4 sm:p-5 space-y-4 min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 shrink-0 text-[#00D9FF]" />
          <span className="font-display font-semibold text-sm text-white">
            Circuit Execution & Simulation Controls
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onResetCircuit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#080A0F] hover:bg-white/10 text-[#94A3B8] hover:text-white text-xs font-mono border border-white/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset State
          </button>

          <button
            onClick={onRunSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#00D9FF] hover:bg-[#00D9FF]/90 text-background-primary font-bold text-xs font-mono shadow-quantum-sm hover:shadow-quantum transition-all disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {isSimulating ? 'Simulating...' : 'Execute Circuit'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-w-0">
        {/* Template Selector */}
        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1">
            <Layers className="w-3 h-3 text-[#00D9FF]" />
            Preset Experiment Template:
          </label>
          <select
            value={selectedTemplate}
            onChange={(e) => onSelectTemplate(e.target.value)}
            className="w-full text-xs font-mono bg-[#080A0F] border border-white/10 rounded px-2.5 py-1.5 text-white focus:border-[#00D9FF] focus:outline-none"
          >
            <option value="">-- Custom Circuit --</option>
            {QuantumSimulator.TEMPLATES.map((tmpl) => (
              <option key={tmpl.id} value={tmpl.id}>
                {tmpl.name} ({tmpl.qubitCount}Q)
              </option>
            ))}
          </select>
        </div>

        {/* Qubit Count */}
        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1">
            <Sliders className="w-3 h-3 text-[#D4AF37]" />
            Quantum Register Dimension (Qubits):
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((num) => (
              <button
                key={num}
                onClick={() => onChangeQubits(num)}
                className={`flex-1 py-1 rounded text-xs font-mono font-bold border transition-colors ${
                  qubitCount === num
                    ? 'bg-[#D4AF37]/30 border-violet-400 text-[#ffc300]'
                    : 'bg-[#080A0F] border-white/10 text-[#94A3B8] hover:text-white'
                }`}
              >
                {num} Qubit{num > 1 ? 's' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Monte Carlo Shot Count */}
        <div className="space-y-1.5 min-w-0">
          <label className="text-[11px] font-mono text-[#94A3B8]">
            Measurement Shot Sampling Count:
          </label>
          <select
            value={shots}
            onChange={(e) => onChangeShots(Number(e.target.value))}
            className="w-full text-xs font-mono bg-[#080A0F] border border-white/10 rounded px-2.5 py-1.5 text-white focus:border-[#00D9FF] focus:outline-none"
          >
            <option value={100}>100 Shots (Rapid)</option>
            <option value={1024}>1024 Shots (Standard)</option>
            <option value={4096}>4096 Shots (High Precision)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
