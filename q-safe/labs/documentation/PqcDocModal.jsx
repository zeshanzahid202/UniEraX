import React from "react";
import { ShieldCheck, X } from "../icons";

export function PqcDocModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A0F]/85 p-4 backdrop-blur-md">
      <div className="max-h-[85vh] w-full max-w-3xl space-y-6 overflow-y-auto rounded-2xl border border-[#D4AF37]/40 bg-[#131820] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#e5c453]" />
            <h3 className="font-display text-lg font-bold text-white">
              NIST Post-Quantum Cryptography Standards (FIPS 203, 204, 205)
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
              01. Why Classical Locks Need Upgrading
            </h4>
            <p>
              Large fault-tolerant quantum computers running Shor's algorithm can factor large primes (RSA) and compute discrete logarithms (ECC/Diffie-Hellman) in polynomial time O((log N)³). To stay ahead, NIST published final post-quantum standards in August 2024.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              02. NIST FIPS 203 — ML-KEM (Key Encapsulation)
            </h4>
            <p>
              ML-KEM uses Module Learning With Errors (M-LWE) lattices so two parties establish a shared symmetric key over an untrusted network. If an attacker tampers with the ciphertext, decapsulation triggers <em>implicit rejection</em> — returning a harmless pseudo-random key instead of leaking timing or padding clues.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              03. NIST FIPS 204 (ML-DSA) &amp; FIPS 205 (SLH-DSA)
            </h4>
            <p>
              ML-DSA provides fast lattice-based digital signatures to verify software and messages. SLH-DSA (SPHINCS+) acts as a conservative backup whose security relies purely on hash-function properties.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="font-display text-base font-bold text-white">
              04. Industry Migration Horizon (CNSA 2.0)
            </h4>
            <p className="rounded-xl border border-[#00D9FF]/25 bg-[#00D9FF]/10 p-4 text-sm text-[#e2f8ff]">
              Published guidance like CNSA 2.0 recommends beginning the transition toward ML-KEM-768/1024 and ML-DSA-65/87 well ahead of 2030–2033 cutovers. Q-Safe demonstrates these key/signature mechanics purely for educational study.
            </p>
          </section>
        </div>

        <div className="flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="btn-gold rounded-xl px-5 py-2.5 font-mono text-xs font-bold"
          >
            Close Reference
          </button>
        </div>
      </div>
    </div>
  );
}
