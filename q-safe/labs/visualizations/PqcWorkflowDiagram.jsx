import React, { useState } from 'react';
import { Key, Lock, Unlock, ShieldAlert, CheckCircle, AlertTriangle, ArrowRight, RefreshCw, FileText } from '../icons';
import { PqcEngine, PQC_SPECIFICATIONS } from '../utils/pqcAlgorithms';

/**
 * Interactive Post-Quantum Cryptography Workflow Studio
 * Demonstrates ML-KEM encapsulation/decapsulation and ML-DSA signature verification with real tampering
 */
export function PqcWorkflowDiagram() {
  const [activeTab, setActiveTab] = useState('kem'); // 'kem' or 'dsa'
  const [variant, setVariant] = useState('ML-KEM-768');
  const [dsaVariant, setDsaVariant] = useState('ML-DSA-65');

  // KEM State
  const [keyPair, setKeyPair] = useState(() => PqcEngine.generateKemKeyPair('ML-KEM-768'));
  const [encapResult, setEncapResult] = useState(() => PqcEngine.encapsulate(keyPair.publicKey, 'ML-KEM-768'));
  const [isTampered, setIsTampered] = useState(false);
  const [decapResult, setDecapResult] = useState(() =>
    PqcEngine.decapsulate(encapResult.ciphertext, keyPair.secretKey, encapResult.sharedSecret, false)
  );

  // DSA State
  const [dsaKeyPair, setDsaKeyPair] = useState(() => PqcEngine.generateSignatureKeyPair('ML-DSA-65'));
  const [message, setMessage] = useState('CRITICAL_INFRASTRUCTURE_AUTHORIZATION_TOKEN_#904');
  const [signature, setSignature] = useState(() =>
    PqcEngine.signMessage(message, dsaKeyPair.secretKey, 'ML-DSA-65')
  );
  const [tamperedMessage, setTamperedMessage] = useState(false);

  // Handlers for KEM
  const handleRegenerateKeys = () => {
    const kp = PqcEngine.generateKemKeyPair(variant, Date.now());
    const enc = PqcEngine.encapsulate(kp.publicKey, variant);
    const dec = PqcEngine.decapsulate(enc.ciphertext, kp.secretKey, enc.sharedSecret, false);
    setKeyPair(kp);
    setEncapResult(enc);
    setIsTampered(false);
    setDecapResult(dec);
  };

  const handleToggleTamper = (tamper) => {
    setIsTampered(tamper);
    const dec = PqcEngine.decapsulate(
      encapResult.ciphertext,
      keyPair.secretKey,
      encapResult.sharedSecret,
      tamper
    );
    setDecapResult(dec);
  };

  // Handlers for DSA
  const handleRegenerateDsa = () => {
    const kp = PqcEngine.generateSignatureKeyPair(dsaVariant, Date.now());
    const sig = PqcEngine.signMessage(message, kp.secretKey, dsaVariant);
    setDsaKeyPair(kp);
    setSignature(sig);
    setTamperedMessage(false);
  };

  const dsaVerifyResult = PqcEngine.verifySignature(
    tamperedMessage ? message + '_TAMPERED' : message,
    signature.signature,
    dsaKeyPair.publicKey,
    message
  );

  const spec = PQC_SPECIFICATIONS[variant];
  const dsaSpec = PQC_SPECIFICATIONS[dsaVariant];

  return (
    <div className="rounded-2xl bg-[#131820] border border-white/12 p-5 sm:p-6 space-y-6 min-w-0 max-w-full overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="font-display font-bold text-base text-white">
            Standardized NIST Post-Quantum Cryptography Pipeline
          </h3>
          <p className="text-xs font-mono text-[#00D9FF] mt-0.5">
            NIST FIPS 203 (ML-KEM) & FIPS 204 (ML-DSA) Educational Cryptoprocessor
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#080A0F] border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('kem')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
              activeTab === 'kem'
                ? 'bg-[#00D9FF] text-[#03151b] font-bold'
                : 'text-[#cbd5e1] hover:text-white'
            }`}
          >
            ML-KEM (Key Encapsulation)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dsa')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
              activeTab === 'dsa'
                ? 'bg-[#e6b832] text-[#171106] font-bold'
                : 'text-[#cbd5e1] hover:text-white'
            }`}
          >
            ML-DSA (Digital Signatures)
          </button>
        </div>
      </div>

      {activeTab === 'kem' ? (
        /* KEM WORKFLOW */
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded bg-[#080A0F]/80 border border-white/5">
            <div className="flex items-center gap-3">
              <label className="text-xs font-mono text-[#94A3B8]">Algorithm Variant:</label>
              <select
                value={variant}
                onChange={(e) => {
                  setVariant(e.target.value);
                  setTimeout(handleRegenerateKeys, 50);
                }}
                className="text-xs font-mono bg-[#131820] border border-white/10 rounded px-2.5 py-1 text-white focus:border-[#00D9FF] focus:outline-none"
              >
                <option value="ML-KEM-512">ML-KEM-512 (NIST Level 1)</option>
                <option value="ML-KEM-768">ML-KEM-768 (NIST Level 3 - Primary)</option>
                <option value="ML-KEM-1024">ML-KEM-1024 (NIST Level 5)</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleToggleTamper(!isTampered)}
                className={`text-xs font-mono px-3 py-1.5 rounded border transition-colors flex items-center gap-1.5 ${
                  isTampered
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-[#131820] border-white/10 text-[#94A3B8] hover:border-white/20'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                {isTampered ? 'Tampering Active (Bit-Flipped)' : 'Simulate MITM Tampering'}
              </button>

              <button
                onClick={handleRegenerateKeys}
                className="text-xs font-mono flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#131820] hover:bg-white/10 border border-white/10 text-[#00D9FF]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate Keys
              </button>
            </div>
          </div>

          {/* 3-Stage Workflow Architecture */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Stage 1: Key Generation (Alice) */}
            <div className="p-4 rounded bg-[#131820]/90 border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#00D9FF] font-mono text-xs font-bold">
                  <Key className="w-4 h-4" />
                  <span>01. KEYGEN (Alice)</span>
                </div>
                <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                  Generates public key pk over polynomial ring R_q = Z_q[X]/(X^256 + 1) and secret key sk.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5 font-mono text-[10px]">
                <div className="bg-[#080A0F] p-2 rounded">
                  <span className="text-[#94A3B8] block">Public Key ({keyPair.publicKeyBytes} bytes):</span>
                  <span className="text-[#00D9FF] truncate block">{keyPair.publicKey.slice(0, 24)}...</span>
                </div>
                <div className="bg-[#080A0F] p-2 rounded">
                  <span className="text-[#94A3B8] block">Secret Key ({keyPair.secretKeyBytes} bytes):</span>
                  <span className="text-[#D4AF37] truncate block">[ISOLATED ENCLAVE]</span>
                </div>
              </div>
            </div>

            {/* Stage 2: Encapsulation (Bob) */}
            <div className="p-4 rounded bg-[#131820]/90 border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#D4AF37] font-mono text-xs font-bold">
                  <Lock className="w-4 h-4" />
                  <span>02. ENCAPS (Bob)</span>
                </div>
                <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                  Bob samples random message m, computes shared secret ss = H(m), and encrypts m into ciphertext ct.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5 font-mono text-[10px]">
                <div className="bg-[#080A0F] p-2 rounded">
                  <span className="text-[#94A3B8] block">Ciphertext ({encapResult.ciphertextBytes} bytes):</span>
                  <span className="text-amber-400 truncate block">
                    {isTampered ? '0xDEADBEEF...[MUTATED]' : `${encapResult.ciphertext.slice(0, 24)}...`}
                  </span>
                </div>
                <div className="bg-[#080A0F] p-2 rounded">
                  <span className="text-[#94A3B8] block">Bob's Shared Secret ({encapResult.sharedSecretBytes} bytes):</span>
                  <span className="text-[#00D9FF] truncate block">{encapResult.sharedSecret.slice(0, 22)}...</span>
                </div>
              </div>
            </div>

            {/* Stage 3: Decapsulation (Alice) */}
            <div className="p-4 rounded bg-[#131820]/90 border border-white/10 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#00D9FF] font-mono text-xs font-bold">
                  <Unlock className="w-4 h-4" />
                  <span>03. DECAPS (Alice)</span>
                </div>
                <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                  Alice decrypts ct using sk. Re-encrypts to verify integrity. Derives identical shared secret ss′.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5 font-mono text-[10px]">
                <div className="bg-[#080A0F] p-2 rounded">
                  <span className="text-[#94A3B8] block">Alice's Recovered Secret:</span>
                  <span className={`truncate block font-bold ${decapResult.success ? 'text-[#00D9FF]' : 'text-rose-400'}`}>
                    {decapResult.sharedSecret.slice(0, 22)}...
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  {decapResult.success ? (
                    <span className="text-[#00D9FF] flex items-center gap-1 text-[11px] font-bold">
                      <CheckCircle className="w-3.5 h-3.5" /> SECURE SESSION KEY ESTABLISHED
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-1 text-[11px] font-bold">
                      <AlertTriangle className="w-3.5 h-3.5" /> IMPLICIT REJECTION TRIGGERED
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* DSA WORKFLOW */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded bg-[#080A0F]/80 border border-white/5">
            <div className="flex items-center gap-3">
              <label className="text-xs font-mono text-[#94A3B8]">Algorithm Variant:</label>
              <select
                value={dsaVariant}
                onChange={(e) => {
                  setDsaVariant(e.target.value);
                  setTimeout(handleRegenerateDsa, 50);
                }}
                className="text-xs font-mono bg-[#131820] border border-white/10 rounded px-2.5 py-1 text-white focus:border-violet-400 focus:outline-none"
              >
                <option value="ML-DSA-44">ML-DSA-44 (NIST Level 2)</option>
                <option value="ML-DSA-65">ML-DSA-65 (NIST Level 3 - Primary Standard)</option>
                <option value="ML-DSA-87">ML-DSA-87 (NIST Level 5)</option>
                <option value="SLH-DSA-128s">SLH-DSA-128s (Stateless Hash SPHINCS+)</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setTamperedMessage(!tamperedMessage)}
                className={`text-xs font-mono px-3 py-1.5 rounded border transition-colors flex items-center gap-1.5 ${
                  tamperedMessage
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-[#131820] border-white/10 text-[#94A3B8] hover:border-white/20'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                {tamperedMessage ? 'Message Forged / Tampered' : 'Simulate Message Forgery'}
              </button>

              <button
                onClick={handleRegenerateDsa}
                className="text-xs font-mono flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#131820] hover:bg-white/10 border border-white/10 text-[#D4AF37]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate Signature
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Signing Side */}
            <div className="p-4 rounded bg-[#131820]/90 border border-white/10 space-y-4">
              <div className="flex items-center gap-2 text-[#D4AF37] font-mono text-xs font-bold">
                <FileText className="w-4 h-4" />
                <span>SIGNING AUTHORITY (Sign with sk)</span>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-mono text-[#94A3B8] block">
                  Original Document Payload:
                </label>
                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setSignature(PqcEngine.signMessage(e.target.value, dsaKeyPair.secretKey, dsaVariant));
                  }}
                  rows={2}
                  className="w-full text-xs font-mono bg-[#080A0F] border border-white/10 rounded p-2 text-white focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div className="p-2.5 rounded bg-[#080A0F] font-mono text-[10px] space-y-1">
                <span className="text-[#94A3B8] block">
                  Generated Signature ({signature.signatureBytes} bytes):
                </span>
                <span className="text-[#ffc300] truncate block">{signature.signature.slice(0, 36)}...</span>
              </div>
            </div>

            {/* Verification Side */}
            <div className="p-4 rounded bg-[#131820]/90 border border-white/10 space-y-4">
              <div className="flex items-center gap-2 text-[#00D9FF] font-mono text-xs font-bold">
                <CheckCircle className="w-4 h-4" />
                <span>VERIFYING RELYING PARTY (Verify with pk)</span>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-mono text-[#94A3B8] block">
                  Received Document:
                </span>
                <div className={`p-2 rounded font-mono text-xs border ${
                  tamperedMessage ? 'bg-rose-950/30 border-rose-500 text-rose-300' : 'bg-[#080A0F] border-white/10 text-white'
                }`}>
                  {tamperedMessage ? message + ' [UNAUTHORIZED_FORGED_APPEND]' : message}
                </div>
              </div>

              <div className="p-3 rounded bg-[#080A0F] border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#94A3B8]">Verification Outcome:</span>
                  <span className={`font-bold ${dsaVerifyResult.valid ? 'text-[#00D9FF]' : 'text-rose-400'}`}>
                    {dsaVerifyResult.status}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#94A3B8]/70">
                  Verification latency: {dsaVerifyResult.verificationTimeMs} ms • Hardness: {dsaSpec.hardness}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
