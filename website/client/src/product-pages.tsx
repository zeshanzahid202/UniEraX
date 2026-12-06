import type { MouseEvent, ReactNode } from "react";
import { SIX_PRODUCTS_SPEC, PRODUCT_SLUG_ORDER, type ProductSpec } from "./products-data";
import type { Product } from "./shared";
import type { PageKey } from "./home-blocks";
import { ConceptDiagram } from "./diagrams";

function handleSpaClick(e: MouseEvent<HTMLAnchorElement>, fn: () => void) {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    fn();
  }
}

function ScopePanel({ spec, variant = "warm" }: { spec: ProductSpec; variant?: "warm" | "dark" }) {
  const isWarm = variant === "warm";
  return (
    <section aria-label={`${spec.name} scope and pre-launch status`} className="reveal-section">
      <div
        className={`${isWarm ? "warm-panel" : "glass"} rounded-3xl p-6 sm:p-9`}
        style={{ borderLeft: `5px solid ${spec.primaryAccent}` }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold tracking-wider uppercase ${
              isWarm
                ? "border border-[#009ec2] bg-[rgba(0,217,255,0.12)] text-[#0c4a6e]"
                : "border border-white/20 bg-white/5 text-[#e2e8f0]"
            }`}
          >
            {spec.phaseBadge}
          </span>
          {spec.commercial.trademarkNote ? (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isWarm
                  ? "border border-[rgba(16,21,29,0.2)] bg-white text-[#8A6500]"
                  : "border border-[rgba(212,175,55,0.3)] bg-[#141a22] text-[#e5c453]"
              }`}
            >
              {spec.commercial.trademarkNote}
            </span>
          ) : null}
        </div>
        <p className={`mt-4 text-base leading-[1.7] ${isWarm ? "text-[#10151D]" : "text-white"}`}>
          {spec.vision}
        </p>
        <div
          className={`mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2 ${
            isWarm ? "border-[rgba(16,21,29,0.12)]" : "border-white/10"
          }`}
        >
          <div className={isWarm ? "warm-subcard rounded-2xl p-4" : "rounded-2xl border border-white/10 bg-[#0b0f16] p-4"}>
            <p className={`text-xs font-bold tracking-wider uppercase ${isWarm ? "text-[#0e7490]" : "text-[#00D9FF]"}`}>
              Who it is for
            </p>
            <p className={`mt-1.5 text-base leading-[1.6] ${isWarm ? "text-[#2A3340]" : "text-[#CBD5E1]"}`}>
              {spec.reference.who}
            </p>
          </div>
          <div className={isWarm ? "warm-subcard rounded-2xl p-4" : "rounded-2xl border border-white/10 bg-[#0b0f16] p-4"}>
            <p className={`text-xs font-bold tracking-wider uppercase ${isWarm ? "text-[#8A6500]" : "text-[#e5c453]"}`}>
              Practical scenario
            </p>
            <p className={`mt-1.5 text-base leading-[1.6] ${isWarm ? "text-[#2A3340]" : "text-[#CBD5E1]"}`}>
              {spec.reference.example}
            </p>
          </div>
        </div>
        <p
          className={`mt-5 rounded-2xl px-4 py-3 text-[15px] leading-[1.65] ${
            isWarm
              ? "border border-[rgba(16,21,29,0.14)] bg-white text-[#2A3340]"
              : "border border-[rgba(212,175,55,0.28)] bg-[#141a22] text-[#E2E8F0]"
          }`}
        >
          {spec.honestyNotice}
        </p>
      </div>
    </section>
  );
}

function FlowBand({ spec, onPage }: { spec: ProductSpec; onPage: (p: PageKey) => void }) {
  return (
    <section
      id={`${spec.slug}-usp`}
      aria-label={spec.uspTitle}
      className="band-alt reveal-section -mx-4 scroll-mt-24 rounded-3xl px-4 py-10 sm:mx-0 sm:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="u-kicker" style={{ color: spec.secondaryAccent }}>
            Workflow Architecture
          </p>
          <h2 className="u-h2 mt-2 text-white">{spec.uspTitle}</h2>
          <p className="body-copy mt-3">{spec.uspSummary}</p>
        </div>
        <a
          href="/downloads"
          onClick={(e) => handleSpaClick(e, () => onPage("downloads"))}
          className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
        >
          Pre-launch specs →
        </a>
      </div>

      <ol className="mt-7 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {spec.uspFlow.map((stepText, idx) => (
          <li
            key={stepText}
            className="glass card-lift flex flex-col justify-between rounded-2xl p-5"
            style={{ borderTop: `3px solid ${idx % 2 === 0 ? spec.primaryAccent : spec.secondaryAccent}` }}
          >
            <span className="font-mono text-xs font-bold text-[#e5c453]">
              STEP {String(idx + 1).padStart(2, "0")}
            </span>
            <p className="font-display mt-2 text-base font-bold text-white">{stepText}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ModulesBlock({
  spec,
  onPage,
  compact = false,
}: {
  spec: ProductSpec;
  onPage: (p: PageKey) => void;
  compact?: boolean;
}) {
  return (
    <section aria-label={spec.modulesTitle} className="arctic-panel reveal-section rounded-[28px] p-6 sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="u-kicker text-[#0e7490]">Module Coverage</p>
          <h2 className="u-h2 mt-2 text-[#10151D]">{spec.modulesTitle}</h2>
        </div>
        <a
          href="/downloads"
          onClick={(e) => handleSpaClick(e, () => onPage("downloads"))}
          className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold"
        >
          Specification drafts →
        </a>
      </div>

      <div className={`mt-7 grid gap-3.5 ${compact ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {spec.modules.map((m, idx) => (
          <article key={m.name} className="arctic-subcard flex items-start gap-3.5 rounded-2xl px-4 py-4">
            <span className="font-mono mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[rgba(16,21,29,0.16)] bg-[#F4F7FA] text-xs font-bold text-[#0e7490]">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[15px] font-bold text-[#10151D]">{m.name}</h3>
              <p className="mt-1 text-sm leading-[1.55] text-[#2A3340]">{m.scope}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function HighlightsBlock({ spec }: { spec: ProductSpec }) {
  if (!spec.innovations.length) return null;
  return (
    <section
      aria-label={`${spec.name} architecture highlights`}
      className="rounded-[28px] border border-[rgba(212,175,55,0.28)] bg-[#0E131B] p-6 sm:p-9"
    >
      <p className="text-xs font-bold tracking-[0.2em] text-[#e5c453] uppercase">
        Core Design Choices
      </p>
      <h2 className="font-display mt-2 text-2xl font-bold text-white">
        {spec.highlightsTitle ?? `How ${spec.name} is structured`}
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {spec.innovations.map((inv, i) => (
          <article key={inv.name} className="rounded-2xl border border-[rgba(212,175,55,0.24)] bg-[#141A22] p-5">
            <p className="font-mono text-xs font-bold text-[#00D9FF]">0{i + 1}</p>
            <h3 className="font-display mt-1.5 text-base font-bold text-white">{inv.name}</h3>
            <p className="mt-2 text-sm leading-[1.65] text-[#C9D2DD]">{inv.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function CommercialProfile({ spec, sideSlot }: { spec: ProductSpec; sideSlot?: ReactNode }) {
  return (
    <section aria-label={`${spec.name} commercial and technical profile`} className="reveal-section">
      <div className={`grid gap-6 ${sideSlot ? "lg:grid-cols-2" : ""}`}>
        {sideSlot}
        <div className="warm-panel rounded-3xl p-6 sm:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-[#8A6500] uppercase">
            Commercial &amp; Technical Profile
          </p>
          <h2 className="font-display mt-2 text-xl font-bold text-[#10151D]">
            Deployment &amp; pre-launch status
          </h2>
          <dl className="mt-4 space-y-3 text-base leading-[1.6]">
            <div>
              <dt className="font-bold text-[#8A6500]">Intended Audience</dt>
              <dd className="text-[#2A3340]">{spec.commercial.buyers}</dd>
            </div>
            <div>
              <dt className="font-bold text-[#8A6500]">Decision-Makers</dt>
              <dd className="text-[#2A3340]">{spec.commercial.decisionMakers}</dd>
            </div>
            <div>
              <dt className="font-bold text-[#8A6500]">Technology Stack</dt>
              <dd className="text-[#2A3340]">{spec.commercial.techStack}</dd>
            </div>
            <div>
              <dt className="font-bold text-[#8A6500]">Pricing Status</dt>
              <dd className="text-[#2A3340]">{spec.commercial.targetLicense}</dd>
            </div>
            <div>
              <dt className="font-bold text-[#8A6500]">Proposed Subdomain</dt>
              <dd className="font-mono text-sm text-[#334155]">{spec.commercial.proposedSubdomain}</dd>
            </div>
            {spec.commercial.marketNote ? (
              <div>
                <dt className="font-bold text-[#8A6500]">Initial Rollout Focus</dt>
                <dd className="text-[#2A3340]">{spec.commercial.marketNote}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function ProductDetailSections({
  slug,
  allProducts,
  onOpenProduct,
  onPage,
  onContact,
}: {
  slug: string;
  allProducts: Product[];
  onOpenProduct: (p: Product) => void;
  onPage: (p: PageKey) => void;
  onContact: () => void;
}) {
  const spec = SIX_PRODUCTS_SPEC[slug];
  if (!spec) return null;

  const siblingProducts = PRODUCT_SLUG_ORDER.filter((s) => s !== slug)
    .map((s) => allProducts.find((p) => p.slug === s))
    .filter((p): p is Product => Boolean(p));

  const renderBody = () => {
    switch (slug) {
      case "business-os":
        return (
          <>
            <ScopePanel spec={spec} variant="warm" />
            <HighlightsBlock spec={spec} />
            <ModulesBlock spec={spec} onPage={onPage} />
            <FlowBand spec={spec} onPage={onPage} />
            <CommercialProfile spec={spec} />
          </>
        );

      case "creator-engine":
        return (
          <>
            <ModulesBlock spec={spec} onPage={onPage} />
            <FlowBand spec={spec} onPage={onPage} />
            <ScopePanel spec={spec} variant="dark" />
            <CommercialProfile spec={spec} sideSlot={<HighlightsBlock spec={spec} />} />
          </>
        );

      case "onecity":
        return (
          <>
            <FlowBand spec={spec} onPage={onPage} />
            <ScopePanel spec={spec} variant="warm" />
            <HighlightsBlock spec={spec} />
            <ModulesBlock spec={spec} onPage={onPage} compact />
            <CommercialProfile spec={spec} />
          </>
        );

      case "aura-safe":
        return (
          <>
            <ScopePanel spec={spec} variant="warm" />
            <FlowBand spec={spec} onPage={onPage} />
            <CommercialProfile spec={spec} sideSlot={<HighlightsBlock spec={spec} />} />
            <ModulesBlock spec={spec} onPage={onPage} compact />
          </>
        );

      case "trade-os":
        return (
          <>
            <ScopePanel spec={spec} variant="warm" />
            <section aria-label="Trade OS planned architecture schematic" className="reveal-section">
              <div className="glass rounded-3xl p-6 sm:p-8">
                <p className="u-kicker text-[#5EEAD4]">Conceptual System Diagram · Phase 2</p>
                <h2 className="u-h2 mt-2 text-white">Planned document verification flow</h2>
                <p className="body-copy mt-2 max-w-2xl">
                  Code implementation has not started. This schematic shows how invoice, packing list, and LC cross-checks are planned to route to executive sign-off.
                </p>
                <div className="mt-6 overflow-hidden rounded-2xl border border-white/12">
                  <ConceptDiagram kind="trade-os" caption="Schematic diagram of planned Phase 2 workflow — not built software" />
                </div>
              </div>
            </section>
            <ModulesBlock spec={spec} onPage={onPage} compact />
            <CommercialProfile spec={spec} />
          </>
        );

      case "trust-shield":
        return (
          <>
            <ScopePanel spec={spec} variant="warm" />
            <FlowBand spec={spec} onPage={onPage} />
            <section aria-label="Trust Shield planned architecture schematic" className="reveal-section">
              <div className="glass rounded-3xl p-6 sm:p-8">
                <p className="u-kicker text-[#38E3AA]">Conceptual Bilingual Flow · Phase 2</p>
                <h2 className="u-h2 mt-2 text-white">Planned Urdu &amp; English risk clarity loop</h2>
                <p className="body-copy mt-2 max-w-2xl">
                  Development is pending Phase 1 completion. The diagram outlines the planned flow before sending money or signing contracts.
                </p>
                <div className="mt-6 overflow-hidden rounded-2xl border border-white/12">
                  <ConceptDiagram kind="trust-shield" caption="Schematic diagram of planned Phase 2 workflow — not built software" />
                </div>
              </div>
            </section>
            <ModulesBlock spec={spec} onPage={onPage} compact />
            <CommercialProfile spec={spec} />
          </>
        );

      default:
        return (
          <>
            <ScopePanel spec={spec} />
            <ModulesBlock spec={spec} onPage={onPage} />
            <CommercialProfile spec={spec} />
          </>
        );
    }
  };

  return (
    <div className="mt-14 space-y-14">
      {renderBody()}

      <section aria-label="Explore sibling UniEraX products and research" className="glass-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
              Ecosystem Navigation
            </p>
            <h2 className="font-display mt-1.5 text-xl font-bold text-white">
              Explore the other 5 UniEraX platforms &amp; Q-Safe Research
            </h2>
          </div>
          <a
            href="/contact"
            onClick={(e) => handleSpaClick(e, onContact)}
            className="btn-gold rounded-xl px-5 py-2.5 text-sm"
          >
            Ask founder about {spec.name} →
          </a>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          {siblingProducts.map((sib) => (
            <a
              key={sib.slug}
              href={`/products/${sib.slug}`}
              onClick={(e) => handleSpaClick(e, () => onOpenProduct(sib))}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              {sib.name} →
            </a>
          ))}
          <a
            href="/qsafe"
            onClick={(e) => handleSpaClick(e, () => onPage("qsafe"))}
            className="rounded-xl border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.08)] px-4 py-2 text-sm font-bold text-[#8eeeff] transition hover:bg-[rgba(0,217,255,0.16)]"
          >
            Q-Safe Founder-Led Research (2027 Target) →
          </a>
        </div>
      </section>
    </div>
  );
}
