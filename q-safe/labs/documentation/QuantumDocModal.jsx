import React from "react";
import { BookOpen, X } from "../icons";

export function QuantumDocModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A0F]/85 p-4 backdrop-blur-md">
      <div className="max-h-[85vh] w-full max-w-3xl space-y-6 overflow-y-auto rounded-2xl border border-[#00D9FF]/40 bg-[#131820] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#00D9FF]" />
            <h3 className="font-display text-lg font-bold text-white">
              Quantum Computing Lab Reference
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
              01. What a Qubit Holds
            </h4>
            <p>
              Unlike a classical bit fixed at 0 or 1, a qubit exists in a blend (superposition) of both states until measured. Two complex numbers (α and β) track the probability weights of seeing |0⟩ or |1⟩.
            </p>
            <div className="rounded-xl border border-white/10 bg-[#0b0f16] p-3.5 font-mono text-xs text-[#00D9FF]">
              |ψ⟩ = α|0⟩ + β|1⟩, where |α|² + |β|² = 1
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              02. The Bloch Sphere Visual
            </h4>
            <p>
              Any single-qubit pure state maps to a point on a 3D unit sphere using tilt angle θ (0 to π) and phase rotation φ (0 to 2π).
            </p>
            <div className="rounded-xl border border-white/10 bg-[#0b0f16] p-3.5 font-mono text-xs text-[#e5c453]">
              |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)·sin(θ/2)|1⟩ · Coordinates: x = sin(θ)cos(φ), y = sin(θ)sin(φ), z = cos(θ)
            </div>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              03. Common Quantum Gates
            </h4>
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              <li><strong className="text-white">Hadamard (H):</strong> Puts |0⟩ into an equal 50/50 superposition |+⟩ = (|0⟩ + |1⟩) / √2.</li>
              <li><strong className="text-white">Pauli-X:</strong> Quantum NOT gate — flips |0⟩ and |1⟩ amplitudes.</li>
              <li><strong className="text-white">Pauli-Z:</strong> Flips the relative phase of |1⟩ to −|1⟩.</li>
              <li><strong className="text-white">CNOT:</strong> Flips the target qubit whenever the control qubit is |1⟩, creating entanglement.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              04. Educational Simulator Notice
            </h4>
            <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              <strong>Local Learning Engine:</strong> This workbench runs deterministic classical linear algebra across 2^n state amplitudes directly in your browser. It is designed purely for learning and is not connected to physical quantum hardware.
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
