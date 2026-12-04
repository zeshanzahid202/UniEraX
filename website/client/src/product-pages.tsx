import { SIX_PRODUCTS_SPEC, PRODUCT_SLUG_ORDER } from "./products-data";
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
    <div className="mt-14 space-y-16">
      {/* 1. Honest status + inline Built-for / Example brief (Warm off-white LIGHT panel) */}
      <section aria-label={`${spec.name} scope and pre-launch status`}>
        <div
          className="warm-panel rounded-3xl p-6 sm:p-9"
          style={{ borderLeft: `5px solid ${spec.primaryAccent}` }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-[#009ec2] bg-[rgba(0,217,255,0.12)] px-3.5 py-1 text-xs font-bold tracking-wider text-[#0c4a6e] uppercase">
              {spec.phaseBadge}
            </span>
            {spec.commercial.trademarkNote ? (
              <span className="rounded-full border border-[rgba(16,21,29,0.2)] bg-white px-3 py-1 text-xs font-semibold text-[#8A6500]">
                {spec.commercial.trademarkNote}
              </span>
            ) : null}
          </div>
          <p className="mt-4 text-base leading-[1.7] text-[#10151D]">
            {spec.vision}
          </p>
          <div className="mt-5 grid gap-4 border-t border-[rgba(16,21,29,0.12)] pt-5 sm:grid-cols-2">
            <div className="warm-subcard rounded-2xl p-4">
              <p className="text-xs font-bold tracking-wider text-[#0e7490] uppercase">
                Who it is for
              </p>
              <p className="mt-1.5 text-base leading-[1.6] text-[#2A3340]">
                {spec.reference.who}
              </p>
            </div>
            <div className="warm-subcard rounded-2xl p-4">
              <p className="text-xs font-bold tracking-wider text-[#8A6500] uppercase">
                Practical example
              </p>
              <p className="mt-1.5 text-base leading-[1.6] text-[#2A3340]">
                {spec.reference.example}
              </p>
            </div>
          </div>
          <p className="mt-5 rounded-2xl border border-[rgba(16,21,29,0.14)] bg-white px-4 py-3 text-[15px] leading-[1.65] text-[#2A3340]">
            {spec.honestyNotice}
          </p>
        </div>
      </section>

      {/* 2. Signature USP Visual Flow (DARK alternating band) */}
      <section
        id={`${spec.slug}-usp`}
        aria-label={spec.uspTitle}
        className="band-alt -mx-4 scroll-mt-24 rounded-3xl px-4 py-10 sm:mx-0 sm:px-8"
      >
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-bold tracking-[0.2em] uppercase" style={{ color: spec.secondaryAccent }}>
            Signature Flow
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
            {spec.uspTitle}
          </h2>
          <p className="body-copy mt-3">{spec.uspSummary}</p>
        </div>

        <ol className="mt-7 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {spec.uspFlow.map((stepText, idx) => (
            <li
              key={stepText}
              className="glass card-lift flex flex-col justify-between rounded-2xl p-5"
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

      {/* 3. Scannable Key Modules / Engines (Arctic White LIGHT panel) */}
      <section aria-label={spec.modulesTitle} className="arctic-panel rounded-[28px] p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#0e7490] uppercase">
              Architecture Scope
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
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

        <div className="mt-7 grid gap-3.5 md:grid-cols-2">
          {spec.modules.map((m, idx) => (
            <article
              key={m.name}
              className="arctic-subcard flex items-start gap-4 rounded-2xl px-5 py-4"
            >
              <span className="font-mono mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[rgba(16,21,29,0.16)] bg-[#F4F7FA] text-xs font-bold text-[#0e7490]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-[#10151D]">{m.name}</h3>
                <p className="mt-1 text-[15px] leading-[1.6] text-[#2A3340]">{m.scope}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Five Standout Innovations (DARK panel alternating between two light panels) */}
      <section aria-label={`${spec.name} innovations`} className="rounded-[28px] border border-[rgba(212,175,55,0.28)] bg-[#0E131B] p-6 sm:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#e5c453] uppercase">
            Standout Innovations
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
            Five differentiators built into {spec.name}
          </h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {spec.innovations.map((inv, i) => (
            <article key={inv.name} className="rounded-2xl border border-[rgba(212,175,55,0.24)] bg-[#141A22] p-5">
              <p className="font-mono text-xs font-bold text-[#00D9FF]">0{i + 1}</p>
              <h3 className="font-display mt-1.5 text-base font-bold text-white">{inv.name}</h3>
              <p className="mt-2 text-base leading-[1.65] text-[#C9D2DD]">{inv.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Exact Design Identity (DARK) + Commercial Facts (Warm LIGHT) */}
      <section aria-label={`${spec.name} design identity and commercial scope`}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-3xl p-6 sm:p-8">
            <p className="text-xs font-bold tracking-[0.18em] text-[#00d9ff] uppercase">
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
                    <p className="font-mono text-xs text-[#C9D2DD]">{c.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="warm-panel rounded-3xl p-6 sm:p-8">
            <p className="text-xs font-bold tracking-[0.18em] text-[#8A6500] uppercase">
              Commercial &amp; Technical Profile
            </p>
            <h2 className="font-display mt-2 text-xl font-bold text-[#10151D]">
              Deployment &amp; illustrative target scope
            </h2>
            <dl className="mt-4 space-y-3 text-base leading-[1.65]">
              <div>
                <dt className="font-bold text-[#8A6500]">Target Buyers</dt>
                <dd className="text-[#2A3340]">{spec.commercial.buyers}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#8A6500]">Decision-Makers</dt>
                <dd className="text-[#2A3340]">{spec.commercial.decisionMakers}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#8A6500]">Revenue Model</dt>
                <dd className="text-[#2A3340]">{spec.commercial.revenueModel}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#8A6500]">Technology Stack</dt>
                <dd className="text-[#2A3340]">{spec.commercial.techStack}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#8A6500]">Competitive Segment</dt>
                <dd className="text-[#2A3340]">{spec.commercial.category}</dd>
              </div>
              <div>
                <dt className="font-bold text-[#8A6500]">Illustrative Target (Pending Gate F Pilot)</dt>
                <dd className="text-[#2A3340]">
                  {spec.commercial.targetLicense} — pricing is confirmed only after Gate F (commercial pilot validation with real customers).
                </dd>
              </div>
              <div>
                <dt className="font-bold text-[#8A6500]">Proposed Product Address</dt>
                <dd className="font-mono text-sm text-[#334155]">{spec.commercial.proposedSubdomain}</dd>
              </div>
              {spec.commercial.marketNote ? (
                <div>
                  <dt className="font-bold text-[#8A6500]">Initial Rollout Market</dt>
                  <dd className="text-[#2A3340]">{spec.commercial.marketNote}</dd>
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
