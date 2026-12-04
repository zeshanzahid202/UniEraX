import React from 'react';

/**
 * Quantum Gate Selection Palette
 * Displays clickable palette of available unitary gates
 */
export function GatePalette({ selectedGate = 'H', onSelectGate = () => {} }) {
  const gates = [
    { id: 'H', label: 'H', name: 'Hadamard', desc: 'Superposition creator' },
    { id: 'X', label: 'X', name: 'Pauli-X', desc: 'Bit-flip (NOT)' },
    { id: 'Y', label: 'Y', name: 'Pauli-Y', desc: 'Bit & phase flip' },
    { id: 'Z', label: 'Z', name: 'Pauli-Z', desc: 'Phase flip' },
    { id: 'S', label: 'S', name: 'Phase S', desc: 'π/2 phase gate' },
    { id: 'T', label: 'T', name: 'Phase T', desc: 'π/4 phase gate' },
    { id: 'Rx', label: 'Rx', name: 'Rotation X', desc: 'X-axis rotation' },
    { id: 'Ry', label: 'Ry', name: 'Rotation Y', desc: 'Y-axis rotation' },
    { id: 'Rz', label: 'Rz', name: 'Rotation Z', desc: 'Z-axis rotation' },
    { id: 'CNOT', label: 'CNOT', name: 'Controlled NOT', desc: 'Two-qubit entangler' },
    { id: 'M', label: 'M', name: 'Measure', desc: 'Projective readout' },
  ];

  return (
    <div className="rounded-sm bg-[#131820] border border-white/10 p-3 sm:p-4 space-y-3 min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <span className="font-display font-semibold text-xs text-white uppercase tracking-wider">
          Unitary Gate Palette
        </span>
        <span className="text-[10px] font-mono text-[#00D9FF]">
          SELECTED: {selectedGate}
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2 min-w-0">
        {gates.map((g) => {
          const isSelected = selectedGate === g.id;
          return (
            <button
              key={g.id}
              onClick={() => onSelectGate(g.id)}
              className={`min-w-0 overflow-hidden p-2 rounded border text-center transition-all ${
                isSelected
                  ? 'bg-[#00D9FF]/20 border-[#00D9FF] text-[#00D9FF] shadow-quantum-sm scale-105'
                  : 'bg-[#080A0F]/80 border-white/10 text-[#94A3B8] hover:text-white hover:border-white/30'
              }`}
              title={`${g.name}: ${g.desc}`}
            >
              <div className="font-mono font-bold text-sm leading-none">{g.label}</div>
              <div className="text-[9px] font-sans truncate mt-1 opacity-70">{g.name}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
