import React, { useState } from 'react';
import { PQC_SPECIFICATIONS, CLASSICAL_BASELINES, PqcEngine } from '../utils/pqcAlgorithms';
import { BarChart3, ShieldCheck, ArrowRight, Network } from '../icons';

/**
 * Standardized PQC Comparison Matrix & Wire Migration Overhead Calculator
 */
export function PqcComparisonTable() {
  const [selectedClassical, setSelectedClassical] = useState('RSA-2048');
  const [selectedPqc, setSelectedPqc] = useState('ML-KEM-768');

  const migrationMetrics = PqcEngine.calculateMigrationMetrics(selectedClassical, selectedPqc);

  return (
    <div className="space-y-6">
      {/* Comparative Specification Matrix */}
      <div className="rounded-sm bg-[#131820] border border-white/10 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00D9FF]" />
            <span className="font-display font-semibold text-sm text-white">
              NIST Post-Quantum Cryptography Specifications (FIPS 203, 204, 205)
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#00D9FF]">
            CNSA 2.0 TIMELINE COMPLIANT
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#94A3B8] text-[11px]">
                <th className="py-2.5 px-3">Algorithm</th>
                <th className="py-2.5 px-3">Standard</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Public Key</th>
                <th className="py-2.5 px-3">Ciphertext / Sig</th>
                <th className="py-2.5 px-3">Hardness Problem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {Object.entries(PQC_SPECIFICATIONS).map(([name, spec]) => (
                <tr key={name} className="hover:bg-white/5 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-[#00D9FF]">{name}</td>
                  <td className="py-2.5 px-3 text-[#94A3B8]">{spec.standard}</td>
                  <td className="py-2.5 px-3 text-white">{spec.category}</td>
                  <td className="py-2.5 px-3 text-[#00D9FF]">{spec.publicKeyBytes} B</td>
                  <td className="py-2.5 px-3 text-[#ffc300]">
                    {spec.ciphertextBytes ? `${spec.ciphertextBytes} B (CT)` : `${spec.signatureBytes} B (Sig)`}
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-[#94A3B8]/80">{spec.hardness}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Migration Overhead Calculator */}
      <div className="rounded-sm bg-[#131820] border border-white/10 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-[#D4AF37]" />
            <span className="font-display font-semibold text-sm text-white">
              Classical vs. Post-Quantum Wire Overhead & TLS Fragmentation Estimator
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#94A3B8]">Classical Cipher Suite:</label>
            <select
              value={selectedClassical}
              onChange={(e) => setSelectedClassical(e.target.value)}
              className="w-full text-xs font-mono bg-[#080A0F] border border-white/10 rounded p-2 text-white focus:border-[#00D9FF] focus:outline-none"
            >
              {Object.keys(CLASSICAL_BASELINES).map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-[#94A3B8]">Migrating Post-Quantum Standard:</label>
            <select
              value={selectedPqc}
              onChange={(e) => setSelectedPqc(e.target.value)}
              className="w-full text-xs font-mono bg-[#080A0F] border border-white/10 rounded p-2 text-white focus:border-[#00D9FF] focus:outline-none"
            >
              {Object.keys(PQC_SPECIFICATIONS).map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Calculated Results Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded bg-[#080A0F] border border-white/5 space-y-1">
            <span className="text-[10px] font-mono text-[#94A3B8] block">Classical Wire Size:</span>
            <span className="text-sm font-bold font-mono text-white">
              {migrationMetrics.classicalTotalBytes} Bytes
            </span>
          </div>

          <div className="p-3 rounded bg-[#080A0F] border border-white/5 space-y-1">
            <span className="text-[10px] font-mono text-[#94A3B8] block">PQC Wire Size:</span>
            <span className="text-sm font-bold font-mono text-[#00D9FF]">
              {migrationMetrics.pqcTotalBytes} Bytes
            </span>
          </div>

          <div className="p-3 rounded bg-[#080A0F] border border-white/5 space-y-1">
            <span className="text-[10px] font-mono text-[#94A3B8] block">Wire Overhead Factor:</span>
            <span className="text-sm font-bold font-mono text-[#D4AF37]">
              {migrationMetrics.overheadFactor}
            </span>
          </div>

          <div className="p-3 rounded bg-[#080A0F] border border-white/5 space-y-1">
            <span className="text-[10px] font-mono text-[#94A3B8] block">TCP/IP Fragmentation:</span>
            <span className={`text-xs font-bold font-mono ${
              migrationMetrics.requiresFragmentation ? 'text-amber-400' : 'text-[#00D9FF]'
            }`}>
              {migrationMetrics.requiresFragmentation ? 'Exceeds MTU (2 Packets)' : 'Fits in single MTU'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
