import { SIX_PRODUCTS_SPEC, PRODUCT_SLUG_ORDER } from "./products-data";
import { SectionReference } from "./reference";
import type { Product } from "./shared";
import type { PageKey } from "./home-blocks";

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

  return (
    <div className="mt-12 space-y-12">
      {/* 1. Honest status + binding disclaimer */}
      <section aria-label={`${spec.name} honesty and phase status`}>
        <div
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            background: `linear-gradient(155deg, ${spec.primaryAccent}1c, rgba(16, 22, 32, 0.94) 60%)`,
            borderColor: `${spec.primaryAccent}66`,
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-bold tracking-wider uppercase"
              style={{
                borderColor: `${spec.secondaryAccent}66`,
                color: spec.secondaryAccent,
                backgroundColor: `${spec.primaryAccent}22`,
              }}
            >
              {spec.phaseBadge}
            </span>
            {spec.commercial.trademarkNote ? (
              <span className="rounded-full border border-white/15 bg-[#0d121b] px-3 py-1 text-xs font-semibold text-[#e5c453]">
                {spec.commercial.trademarkNote}
              </span>
            ) : null}
          </div>
          <p className="mt-4 text-[15.5px] leading-[1.75] text-[#f1f5f9]">
            {spec.vision}
          </p>
          <p className="mt-3 rounded-2xl border border-white/12 bg-[#0b0f16]/90 px-4 py-3 text-sm leading-[1.65] text-[#e2e8f0]">
            {spec.honestyNotice}
          </p>
        </div>

        <SectionReference
          what={spec.reference.what}
          who={spec.reference.who}
          example={spec.reference.example}
          nextLabel="Review signature workflow & modules below →"
          href={`#${spec.slug}-usp`}
          accentColor={spec.secondaryAccent}
        />
      </section>

      {/* 2. Signature USP Visual Flow */}
      <section id={`${spec.slug}-usp`} aria-label={spec.uspTitle} className="scroll-mt-24">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-bold tracking-[0.2em] uppercase" style={{ color: spec.secondaryAccent }}>
            Signature Flow
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
            {spec.uspTitle}
          </h2>
          <p className="body-copy mt-3">{spec.uspSummary}</p>
        </div>

        <ol className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {spec.uspFlow.map((stepText, idx) => (
            <li
              key={stepText}
              className="glass flex flex-col justify-between rounded-2xl p-5"
              style={{ borderTop: `3px solid ${idx % 2 === 0 ? spec.primaryAccent : spec.secondaryAccent}` }}
            >
              <span className="font-mono text-xs font-bold text-[#e5c453]">
                STEP {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="font-display mt-2 text-base font-bold text-white">
                {stepText}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Scannable Key Modules / Engines */}
      <section aria-label={spec.modulesTitle}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold tracking-[0.2em] uppercase" style={{ color: spec.secondaryAccent }}>
              Architecture Scope
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
              {spec.modulesTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onPage("downloads")}
            className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-bold"
          >
            Full specification in Downloads →
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spec.modules.map((m) => (
            <article key={m.name} className="glass rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-white">{m.name}</h3>
              <p className="mt-2 text-sm leading-[1.65] text-[#cbd5e1]">{m.scope}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Five Standout Innovations */}
      <section aria-label={`${spec.name} innovations`}>
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#e5c453] uppercase">
            Standout Innovations
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
            Five differentiators built into {spec.name}
          </h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spec.innovations.map((inv, i) => (
            <article key={inv.name} className="glass-gold rounded-2xl p-5">
              <p className="font-mono text-xs font-bold text-[#e5c453]">0{i + 1}</p>
              <h3 className="font-display mt-1.5 text-base font-bold text-white">{inv.name}</h3>
              <p className="mt-2 text-sm leading-[1.65] text-[#e2e8f0]">{inv.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Exact Design Identity + Commercial Facts */}
      <section aria-label={`${spec.name} design identity and commercial scope`}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6 sm:p-8">
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#00d9ff] uppercase">
              Product Design Identity
            </p>
            <h2 className="font-display mt-2 text-xl font-bold text-white">
              Dedicated 5-colour specification
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {spec.palette.map((c) => (
                <div
                  key={c.hex + c.name}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b0f16] p-3"
                >
                  <span
                    aria-hidden
                    className="h-9 w-9 shrink-0 rounded-lg border border-white/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div>
                    <p className="text-sm font-bold text-white">{c.name}</p>
                    <p className="font-mono text-xs text-[#cbd5e1]">{c.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 sm:p-8">
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
              Commercial &amp; Technical Profile
            </p>
            <h2 className="font-display mt-2 text-xl font-bold text-white">
              Deployment &amp; licensing model
            </h2>
            <dl className="mt-4 space-y-3 text-sm leading-[1.65]">
              <div>
                <dt className="font-bold text-[#e5c453]">Target Buyers</dt>
                <dd className="text-[#e2e8f0]">{spec.commercial.buyers}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#e5c453]">Decision-Makers</dt>
                <dd className="text-[#e2e8f0]">{spec.commercial.decisionMakers}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#e5c453]">Revenue Model</dt>
                <dd className="text-[#e2e8f0]">{spec.commercial.revenueModel}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#e5c453]">Technology Stack</dt>
                <dd className="text-[#e2e8f0]">{spec.commercial.techStack}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#e5c453]">Competitive Segment</dt>
                <dd className="text-[#e2e8f0]">{spec.commercial.category}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#e5c453]">Target License Guidance</dt>
                <dd className="text-[#e2e8f0]">{spec.commercial.targetLicense}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#e5c453]">Proposed Product Address</dt>
                <dd className="font-mono text-xs text-[#cbd5e1]">{spec.commercial.proposedSubdomain}</dd>
              </div>
              {spec.commercial.marketNote ? (
                <div>
                  <dt className="font-bold text-[#e5c453]">Initial Rollout Market</dt>
                  <dd className="text-[#e2e8f0]">{spec.commercial.marketNote}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </section>

      {/* 6. Internal Cross-Links across all 6 Products + Q-Safe Research + Waitlist/Contact */}
      <section aria-label="Explore sibling UniEraX products and research" className="glass-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
              Ecosystem Navigation
            </p>
            <h2 className="font-display mt-1.5 text-xl font-bold text-white">
              Explore the other 5 UniEraX products &amp; Q-Safe Research
            </h2>
          </div>
          <button
            type="button"
            onClick={onContact}
            className="btn-gold rounded-xl px-5 py-2.5 text-sm"
          >
            Ask the founder about {spec.name} →
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          {siblingProducts.map((sib) => (
            <button
              key={sib.slug}
              type="button"
              onClick={() => onOpenProduct(sib)}
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            >
              {sib.name} →
            </button>
          ))}
          <button
            type="button"
            onClick={() => onPage("qsafe")}
            className="rounded-xl border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.08)] px-4 py-2 text-sm font-bold text-[#8eeeff] transition hover:bg-[rgba(0,217,255,0.16)]"
          >
            Q-Safe Independent Research (Jan 2027) →
          </button>
        </div>
      </section>
    </div>
  );
}
