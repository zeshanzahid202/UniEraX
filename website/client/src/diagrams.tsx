// Honest code-built schematic diagrams for Phase 2 selected ideas,
// Q-Safe educational concepts, and API architecture — zero AI renders,
// zero invented figures, and clearly labelled as concept diagrams.

export type DiagramKind =
  | "trade-os"
  | "trust-shield"
  | "qsafe-vault"
  | "qsafe-classical-vs-pqc"
  | "qsafe-quantum"
  | "qsafe-pqc"
  | "qsafe-ai"
  | "developers-api"
  | "service-business-systems"
  | "service-seo";

export function ConceptDiagram({
  kind,
  caption = "Concept diagram — not a product screenshot",
  compact = false,
  hideCaption = false,
}: {
  kind: DiagramKind;
  caption?: string;
  compact?: boolean;
  hideCaption?: boolean;
}) {
  const pad = compact ? "p-4 sm:p-5" : "p-5 sm:p-7";

  const renderInner = () => {
    switch (kind) {
      case "trade-os":
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>Phase 2 Concept · Trade OS</span>
              <span className="text-[#e5c453]">Development Pending</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { step: "01", title: "Trade Packet", sub: "Invoice, BL, LC" },
                { step: "02", title: "Cross-Check", sub: "Qty & HS rules" },
                { step: "03", title: "Flag Mismatch", sub: "Source line link" },
                { step: "04", title: "Human Sign-Off", sub: "Approval gate" },
              ].map((n, i) => (
                <div
                  key={n.step}
                  className={`rounded-xl border px-2.5 py-2 ${
                    i === 3
                      ? "border-[rgba(212,175,55,0.55)] bg-[rgba(212,175,55,0.1)]"
                      : "border-white/15 bg-[#0d121a]"
                  }`}
                >
                  <p className="font-mono text-[10px] font-bold text-[#00d9ff]">{n.step}</p>
                  <p className="mt-0.5 text-xs font-bold text-white">{n.title}</p>
                  <p className="text-[11px] text-[#94A3B8]">{n.sub}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "trust-shield":
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>Phase 2 Concept · Trust Shield</span>
              <span className="text-[#e5c453]">Development Pending</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { step: "01", title: "Detect", sub: "Links & hidden fees" },
                { step: "02", title: "Explain", sub: "Urdu & English" },
                { step: "03", title: "Act", sub: "User-approved draft" },
                { step: "04", title: "Track", sub: "Dispute evidence" },
              ].map((n, i) => (
                <div
                  key={n.step}
                  className={`rounded-xl border px-2.5 py-2 ${
                    i === 1
                      ? "border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.08)]"
                      : "border-white/15 bg-[#0d121a]"
                  }`}
                >
                  <p className="font-mono text-[10px] font-bold text-[#e5c453]">{n.step}</p>
                  <p className="mt-0.5 text-xs font-bold text-white">{n.title}</p>
                  <p className="text-[11px] text-[#94A3B8]">{n.sub}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "qsafe-vault":
      case "qsafe-classical-vs-pqc":
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span aria-hidden className="h-2 w-2 rounded-full bg-[#00d9ff] shadow-[0_0_8px_#00d9ff]" />
                <span className="font-mono text-xs font-bold tracking-[0.16em] text-white uppercase">
                  NIST Post-Quantum Transition
                </span>
              </div>
              <span className="rounded-full border border-[rgba(0,217,255,0.4)] bg-[rgba(0,217,255,0.08)] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[#7ce9ff] uppercase">
                FIPS 203 · 204 · 205
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0b0f16] p-4" style={{ borderTopWidth: 2, borderTopColor: "#94A3B8" }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-bold tracking-wider text-[#94A3B8] uppercase">
                      Legacy Layer
                    </p>
                    <span className="font-mono text-[10.5px] font-bold text-[#64748B]">01</span>
                  </div>
                  <p className="font-display mt-2 text-base font-bold text-white">RSA / ECC</p>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#a6b4c6]">
                  Vulnerable to future Shor algorithms
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0d121a] p-4" style={{ borderTopWidth: 2, borderTopColor: "#00d9ff" }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-bold tracking-wider text-[#00d9ff] uppercase">
                      Key Exchange
                    </p>
                    <span className="font-mono text-[10.5px] font-bold text-[#00d9ff]">02 →</span>
                  </div>
                  <p className="font-display mt-2 text-base font-bold text-white">ML-KEM (FIPS 203)</p>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#cbd5e1]">
                  Hybrid migration ready
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0d121a] p-4" style={{ borderTopWidth: 2, borderTopColor: "#d4af37" }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-bold tracking-wider text-[#e5c453] uppercase">
                      Signatures
                    </p>
                    <span className="font-mono text-[10.5px] font-bold text-[#e5c453]">03 ✓</span>
                  </div>
                  <p className="font-display mt-2 text-base font-bold text-white">ML-DSA / SLH-DSA</p>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#cbd5e1]">
                  Tamper-evident checks
                </p>
              </div>
            </div>
          </div>
        );

      case "qsafe-quantum":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>Single-Qubit Model</span>
              <span className="text-[#00d9ff]">|ψ⟩ = α|0⟩ + β|1⟩</span>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-[#0d121a] p-3">
              <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0" aria-hidden="true">
                <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(212,175,55,0.45)" strokeWidth="1.5" />
                <ellipse cx="40" cy="40" rx="30" ry="10" fill="none" stroke="rgba(0,217,255,0.45)" strokeWidth="1.2" strokeDasharray="3 2" />
                <line x1="40" y1="6" x2="40" y2="74" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <line x1="40" y1="40" x2="58" y2="20" stroke="#00d9ff" strokeWidth="2.2" />
                <circle cx="58" cy="20" r="3.5" fill="#d4af37" />
              </svg>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-bold text-white">Quantum State Notation (Research Overview)</p>
                <p className="text-[11px] text-[#94A3B8]">Conceptual diagram illustrating single-qubit superposition notation</p>
              </div>
            </div>
          </div>
        );

      case "qsafe-pqc":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>FIPS 203 · 204 Flow</span>
              <span className="text-[#e5c453]">Implicit Rejection</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "KeyGen", note: "(pk, sk)" },
                { label: "Encaps", note: "Ciphertext c" },
                { label: "Decaps", note: "Shared key K" },
              ].map((s, idx) => (
                <div
                  key={s.label}
                  className={`rounded-xl border px-2.5 py-2.5 text-center ${
                    idx === 1
                      ? "border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.08)]"
                      : "border-white/15 bg-[#0d121a]"
                  }`}
                >
                  <p className="text-xs font-bold text-white">{s.label}</p>
                  <p className="mt-0.5 font-mono text-[10.5px] text-[#94A3B8]">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "qsafe-ai":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>Defensive AI Evaluation</span>
              <span className="text-[#00d9ff]">Smoothing Margin ε</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Input + Noise", note: "Bounded perturbation" },
                { label: "Smoothing", note: "Majority stability" },
                { label: "Calibration", note: "Abstain if unsure" },
              ].map((s, idx) => (
                <div
                  key={s.label}
                  className={`rounded-xl border px-2.5 py-2.5 ${
                    idx === 2
                      ? "border-[rgba(212,175,55,0.45)] bg-[rgba(212,175,55,0.08)]"
                      : "border-white/15 bg-[#0d121a]"
                  }`}
                >
                  <p className="text-xs font-bold text-white">{s.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "developers-api":
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>Proposed Boundary Layers</span>
              <span className="text-[#e5c453]">Design Draft</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { title: "Identity & Auth", sub: "Scoped session & keys", accent: "#00d9ff" },
                { title: "Tenant Boundary", sub: "Per-branch isolation", accent: "#3b82f6" },
                { title: "Business Core", sub: "POS, CRM, Ledger", accent: "#d4af37" },
                { title: "Audit & Events", sub: "Append-only log", accent: "#38e3aa" },
              ].map((b) => (
                <div
                  key={b.title}
                  className="rounded-xl border border-white/15 bg-[#0d121a] px-3 py-2.5"
                  style={{ borderTopWidth: 2, borderTopColor: b.accent }}
                >
                  <p className="text-xs font-bold text-white">{b.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">{b.sub}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "service-business-systems":
        return (
          <div className="flex flex-1 flex-col justify-center space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>ERP &amp; POS Architecture</span>
              <span className="text-[#e5c453]">Modular Schema</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { title: "CRM & Pipeline", sub: "Leads to quotes" },
                { title: "Stock & Batches", sub: "Expiry & reorder rules" },
                { title: "POS & Billing", sub: "Receipts & returns" },
                { title: "Double-Entry", sub: "Ledger & expenses" },
              ].map((b) => (
                <div key={b.title} className="rounded-xl border border-white/15 bg-[#0d121a] px-3 py-2" style={{ borderTopWidth: 2, borderTopColor: "rgba(212,175,55,0.7)" }}>
                  <p className="text-xs font-bold text-white">{b.title}</p>
                  <p className="text-[11px] text-[#94A3B8]">{b.sub}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "service-seo":
        return (
          <div className="flex flex-1 flex-col justify-center space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
              <span>20-Point Technical SEO</span>
              <span className="text-[#00d9ff]">Audit &amp; Fixes</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { title: "Crawl & Index", sub: "Sitemap, robots, links" },
                { title: "On-Page", sub: "Headings & metadata" },
                { title: "Core Vitals", sub: "Speed & mobile check" },
              ].map((b) => (
                <div key={b.title} className="rounded-xl border border-white/15 bg-[#0d121a] px-2.5 py-2.5" style={{ borderTopWidth: 2, borderTopColor: "rgba(0,217,255,0.7)" }}>
                  <p className="text-xs font-bold text-white">{b.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#94A3B8]">{b.sub}</p>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`diag-backdrop flex h-full w-full flex-col justify-between bg-[#0a0f17] ${pad}`}
      role="img"
      aria-label={`${caption} (${kind})`}
    >
      {renderInner()}
      {!hideCaption ? (
        <p className="mt-3 border-t border-white/10 pt-2 font-mono text-[10.5px] tracking-wide text-[#94A3B8]">
          {caption}
        </p>
      ) : null}
    </div>
  );
}
