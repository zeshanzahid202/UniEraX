import React from 'react';
import { Trash2, Plus } from '../icons';

/**
 * Interactive Visual Quantum Circuit Grid
 * Renders horizontal qubit wires, discrete time slices, and quantum gate nodes
 */
export function CircuitGrid({
  qubitCount = 2,
  steps = [],
  activeStep = null,
  onAddGate = () => {},
  onRemoveGate = () => {},
  onAddStep = () => {},
  onRemoveStep = () => {},
  selectedGate = 'H',
}) {
  const maxSteps = Math.max(steps.length, 5);

  return (
    <div className="w-full max-w-full min-w-0 overflow-hidden rounded-xl bg-[#161d28] border border-white/12 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-3">
          <span className="font-display font-semibold text-sm text-white">
            Quantum Circuit Wire Canvas
          </span>
          <span className="text-[11px] font-mono text-[#00D9FF] bg-[#00D9FF]/10 px-2 py-0.5 rounded border border-[#00D9FF]/20">
            {qubitCount} Qubits • {steps.length} Gates
          </span>
        </div>

        <button
          onClick={onAddStep}
          className="text-xs font-mono flex items-center gap-1 px-2.5 py-1 rounded bg-[#080A0F] hover:bg-[#00D9FF]/20 text-white hover:text-[#00D9FF] border border-white/10 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Column
        </button>
      </div>

      <div className="w-full overflow-x-auto">
      <div className="min-w-[520px] space-y-6 py-2">
        {Array.from({ length: qubitCount }).map((_, qIdx) => (
          <div key={qIdx} className="flex items-center gap-4 relative">
            {/* Qubit Label */}
            <div className="w-14 flex items-center gap-1.5 font-mono text-xs text-[#00D9FF] font-bold select-none">
              <span>q[{qIdx}]</span>
              <span className="text-[#94A3B8]/60 text-[10px]">|0⟩</span>
            </div>

            {/* Horizontal Wire Line */}
            <div className="flex-1 h-0.5 bg-white/20 relative flex items-center justify-between">
              {Array.from({ length: maxSteps }).map((_, stepIdx) => {
                const stepGates = steps[stepIdx] || [];
                const gateAtQubit = stepGates.find(
                  (g) => g.target === qIdx || (g.gate === 'CNOT' && g.control === qIdx)
                );
                const isActive = activeStep === stepIdx;

                return (
                  <div
                    key={stepIdx}
                    className={`relative z-10 w-11 h-11 rounded flex items-center justify-center transition-all ${
                      isActive ? 'ring-2 ring-quantum-cyan scale-105' : ''
                    }`}
                  >
                    {gateAtQubit ? (
                      <div className="relative group">
                        {gateAtQubit.gate === 'CNOT' && gateAtQubit.control === qIdx ? (
                          // CNOT Control Node (solid black/cyan dot)
                          <div className="w-4 h-4 rounded-full bg-[#00D9FF] ring-4 ring-background-primary shadow-sm" />
                        ) : gateAtQubit.gate === 'CNOT' && gateAtQubit.target === qIdx ? (
                          // CNOT Target Node (circled plus)
                          <div className="w-8 h-8 rounded-full bg-[#D4AF37] border border-violet-400 flex items-center justify-center text-white font-bold text-base shadow-sm">
                            ⊕
                          </div>
                        ) : (
                          // Standard 1-Qubit Gate Box
                          <div className="w-9 h-9 rounded bg-[#080A0F] border border-[#00D9FF]/50 text-[#00D9FF] font-mono font-bold text-xs flex items-center justify-center shadow-quantum-sm hover:border-[#00D9FF] transition-colors">
                            {gateAtQubit.gate}
                          </div>
                        )}

                        {/* Hover Remove Action */}
                        <button
                          onClick={() => onRemoveGate(stepIdx, qIdx)}
                          className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500"
                          title="Remove Gate"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ) : (
                      // Empty Wire Slot Clickable to Place Selected Gate
                      <button
                        onClick={() => onAddGate(stepIdx, qIdx, selectedGate)}
                        className="w-7 h-7 rounded hover:bg-[#00D9FF]/20 border border-dashed border-white/10 hover:border-[#00D9FF]/60 flex items-center justify-center transition-colors group"
                        title={`Place ${selectedGate} gate`}
                      >
                        <span className="text-[10px] font-mono text-white/20 group-hover:text-[#00D9FF] font-bold">
                          +
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#94A3B8]/80 pt-2 border-t border-white/10">
        <span>Click any dashed slot to drop the selected gate</span>
        <span>Drag or hover to inspect and delete</span>
      </div>
    </div>
  );
}
