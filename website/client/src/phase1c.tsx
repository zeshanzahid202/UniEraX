// Phase 1C — Approved design fidelity components (20–21 Dec 2026):
// 1. ArchHero: two-zone viewport-filling hero with tall cyan→gold rimmed arch command panel.
// 2. StickyProductsShowcase: desktop sticky arch stage scrolling through all 6 products
//    with counter (01/06), progress bar, jump links, readable inactive steps, and stacked mobile view.
// 3. ProductsMegaMenu: keyboard-accessible header dropdown listing all 6 products.
// Palette strictly locked: #080A0F, #131820, #00D9FF, #D4AF37, #F4F7FA, #94A3B8.
// Zero gimmicks (no cursor follower, no magnetic buttons, no tilt, no easter eggs, no count-ups).

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { FOUNDER, type Product } from "./shared";
import type { PageKey } from "./home-blocks";

function spaClick(e: MouseEvent<HTMLAnchorElement>, fn: () => void) {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    fn();
  }
}

function statusMeta(product: Product): { label: string; phase: string; isPhase1: boolean } {
  const s = (product.status || "").toLowerCase();
  if (s === "in_development" || s === "active" || s === "beta") {
    return {
      label: "In Development",
      phase: product.slug === "business-os" ? "Phase 1 · Flagship" : "Phase 1",
      isPhase1: true,
    };
  }
  return { label: "Phase 2", phase: "Selected Idea", isPhase1: false };
}

function shortProductName(name: string): string {
  return name.replace(/^UniEraX\s+/i, "");
}

/* ---------------- 1. Two-Zone Arch Hero ---------------- */

export function ArchHero({
  products,
  heroSub,
  onOpenProduct,
}: {
  products: Product[];
  heroSub?: string | null;
  onOpenProduct: (p: Product) => void;
}) {
  const six = products.slice(0, 6);
  const activeCount = six.filter((p) => statusMeta(p).isPhase1).length;
  const phase2Count = Math.max(0, six.length - activeCount);

  return (
    <section
      aria-label="UniEraX ecosystem hero"
      className="relative overflow-x-clip border-b border-[rgba(244,247,250,0.06)] bg-[radial-gradient(ellipse_75%_65%_at_78%_38%,rgba(0,217,255,0.12),transparent_62%),radial-gradient(ellipse_60%_50%_at_18%_75%,rgba(212,175,55,0.10),transparent_60%),linear-gradient(180deg,#080A0F_0%,#0B1018_60%,#080A0F_100%)]"
    >
      <div className="mx-auto grid min-h-[calc(100svh-68px)] w-full max-w-6xl items-center gap-10 px-4 py-10 sm:py-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:py-10">
        {/* Left zone: eyebrow, headline, subcopy, CTAs, honest facts strip, founder line */}
        <div className="w-full min-w-0 space-y-6">
          <p className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-[rgba(212,175,55,0.38)] bg-[rgba(212,175,55,0.08)] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#E9C960] uppercase sm:rounded-full sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
            6 Platforms · 1 Ecosystem · Honest Pre-Launch
          </p>

          <h1 className="font-display text-[clamp(2.25rem,5.2vw,4.6rem)] leading-[1.04] font-extrabold tracking-[-0.03em] break-words">
            <span className="block text-[#F4F7FA]">A New Era.</span>
            <span className="mt-1 block bg-[linear-gradient(90deg,#F4F7FA_0%,#94A3B8_58%,#00D9FF_100%)] bg-clip-text text-transparent">
              Unlimited Possibilities.
            </span>
          </h1>

          <p className="max-w-full text-[15.5px] leading-[1.7] text-[#CBD5E1] sm:max-w-xl sm:text-[17px]">
            {heroSub ||
              "UniEraX builds six software platforms — Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS and Trust Shield — alongside founder-led Q-Safe security research."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#products"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#F4F7FA] px-6 py-3 text-sm font-bold text-[#080A0F] shadow-[0_10px_30px_rgba(244,247,250,0.12)] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
            >
              Explore the 6 Products ↓
            </a>
            <a
              href="#waitlist"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[rgba(212,175,55,0.55)] bg-[#131820] px-6 py-3 text-sm font-bold text-[#F4F7FA] transition hover:border-[#00D9FF] hover:text-[#00D9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
            >
              Join the Waitlist
            </a>
          </div>

          {/* Honest facts strip */}
          <dl className="grid grid-cols-2 gap-3 border-t border-[rgba(244,247,250,0.12)] pt-5 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { val: String(six.length || 6), label: "Products" },
              { val: String(activeCount || 4), label: "Phase 1" },
              { val: String(phase2Count || 2), label: "Phase 2" },
              { val: "1", label: "Founder" },
              { val: "0", label: "Invented claims" },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-xl border border-[rgba(244,247,250,0.09)] bg-[rgba(19,24,32,0.72)] px-3 py-2.5"
              >
                <dt className="font-mono text-[10px] font-semibold tracking-[0.12em] text-[#94A3B8] uppercase">
                  {f.label}
                </dt>
                <dd className="mt-0.5 font-display text-lg font-extrabold text-[#F4F7FA] tabular-nums">
                  {f.val}
                </dd>
              </div>
            ))}
          </dl>

          <p className="text-xs font-medium tracking-wide text-[#94A3B8]">
            {`Founded by ${FOUNDER.name} · ${FOUNDER.location}`}
          </p>
        </div>

        {/* Right zone: tall arch panel with cyan-to-gold rim + real-data command panel */}
        <div className="relative mx-auto w-full max-w-[460px] lg:max-w-[470px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-t-[999px] rounded-b-[40px] bg-[radial-gradient(ellipse_70%_55%_at_50%_28%,rgba(0,217,255,0.22),rgba(212,175,55,0.10)_52%,transparent_75%)] blur-2xl"
          />
          {/* Thin cyan-to-gold gradient rim */}
          <div className="relative rounded-t-[999px] rounded-b-[28px] bg-[linear-gradient(180deg,#00D9FF_0%,#49B8CF_36%,#D4AF37_100%)] p-[1.5px] shadow-[0_28px_80px_rgba(0,0,0,0.78)]">
            <div className="flex min-h-[420px] flex-col justify-between rounded-t-[999px] rounded-b-[26.5px] bg-[linear-gradient(180deg,#0D131D_0%,#0A0F16_58%,#080A0F_100%)] px-5 pt-16 pb-6 sm:min-h-[540px] sm:px-7 sm:pt-20 sm:pb-7 lg:min-h-[580px]">
              {/* Top command bar */}
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[rgba(244,247,250,0.10)] pb-3.5">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#00D9FF] uppercase">
                      Business OS · Command Surface
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#F4F7FA]">
                      Ecosystem Registry · Pre-Launch
                    </p>
                  </div>
                  <span className="rounded-full border border-[rgba(212,175,55,0.45)] bg-[rgba(212,175,55,0.12)] px-2.5 py-1 font-mono text-[10px] font-bold text-[#E9C960] uppercase">
                    Honest Status
                  </span>
                </div>

                {/* Six real product rows */}
                <ul className="mt-4 space-y-2.5" aria-label="Six UniEraX platforms status overview">
                  {six.map((p, idx) => {
                    const meta = statusMeta(p);
                    const num = String(idx + 1).padStart(2, "0");
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => onOpenProduct(p)}
                          className="group flex w-full items-center justify-between gap-3 rounded-xl border border-[rgba(244,247,250,0.09)] bg-[rgba(19,24,32,0.85)] px-3.5 py-2.5 text-left transition hover:border-[rgba(0,217,255,0.5)] hover:bg-[#161D28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-mono text-[11px] font-bold text-[#94A3B8] tabular-nums group-hover:text-[#00D9FF]">
                              {num}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-bold text-[#F4F7FA]">
                                {shortProductName(p.name)}
                              </p>
                              <p className="truncate text-[11px] text-[#94A3B8]">
                                {meta.phase}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              meta.isPhase1
                                ? "border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.10)] text-[#9BEFFF]"
                                : "border border-[rgba(212,175,55,0.42)] bg-[rgba(212,175,55,0.10)] text-[#F0D379]"
                            }`}
                          >
                            {meta.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Bottom honest status strip inside arch */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[rgba(244,247,250,0.10)] pt-4">
                <div className="rounded-lg bg-[rgba(244,247,250,0.03)] px-2.5 py-2">
                  <p className="font-mono text-[9px] tracking-[0.12em] text-[#94A3B8] uppercase">Gates</p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-[#F4F7FA]">A–G</p>
                </div>
                <div className="rounded-lg bg-[rgba(244,247,250,0.03)] px-2.5 py-2">
                  <p className="font-mono text-[9px] tracking-[0.12em] text-[#94A3B8] uppercase">Research</p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-[#00D9FF]">Q-Safe</p>
                </div>
                <div className="rounded-lg bg-[rgba(244,247,250,0.03)] px-2.5 py-2">
                  <p className="font-mono text-[9px] tracking-[0.12em] text-[#94A3B8] uppercase">For Sale</p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-[#D4AF37]">None</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 2. Sticky Six-Products Scroll Showcase ---------------- */

export function StickyProductsShowcase({
  products,
  onOpenProduct,
}: {
  products: Product[];
  onOpenProduct: (p: Product) => void;
}) {
  const items = products.slice(0, 6);
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    if (items.length === 0 || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const obs = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const idx = Number((e.target as HTMLElement).dataset.stepIdx ?? -1);
          if (idx >= 0 && e.intersectionRatio > bestRatio) {
            bestRatio = e.intersectionRatio;
            bestIdx = idx;
          }
        }
        if (bestIdx >= 0) setActiveIdx(bestIdx);
      },
      { rootMargin: "-22% 0px -38% 0px", threshold: [0.15, 0.4, 0.65] },
    );
    for (const el of stepRefs.current) {
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [items.length]);

  if (items.length === 0) return null;
  const active = items[activeIdx] ?? items[0]!;
  const activeMeta = statusMeta(active);
  const progressPct = Math.round(((activeIdx + 1) / items.length) * 100);

  function jumpToStep(idx: number) {
    setActiveIdx(idx);
    const el = stepRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <section
      id="products"
      className="warm-section reveal-section scroll-mt-20 pt-28 pb-24 sm:pt-32 sm:pb-28"
    >
      <div className="mx-auto max-w-6xl px-4">
        {/* Section header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="u-kicker text-[#7A5900]">The Six Products</p>
            <h2 className="u-h2 mt-2 text-[#0D131D]">Six platforms built step by step</h2>
            <p className="mt-3 text-[16px] leading-[1.7] text-[#1E293B]">
              Four Phase 1 builds in active development, plus two Phase 2 selected ideas — honestly labelled before launch.
            </p>
          </div>
          <p className="max-w-sm text-[15px] leading-[1.65] text-[#1E293B]">
            <strong className="text-[#0D131D]">Built for:</strong> enterprises, agencies, city operators, campuses, exporters &amp; consumers.
          </p>
        </div>

        {/* Desktop sticky two-column showcase */}
        <div className="mt-10 hidden gap-10 lg:grid lg:grid-cols-[1.02fr_0.98fr] lg:items-start">
          {/* Left: 6 scrollable steps — high readable contrast on BOTH active and inactive */}
          <div className="space-y-5">
            {items.map((p, idx) => {
              const meta = statusMeta(p);
              const isActive = idx === activeIdx;
              const num = String(idx + 1).padStart(2, "0");
              return (
                <article
                  key={p.id}
                  data-step-idx={idx}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveIdx(idx)}
                  className={`cursor-pointer rounded-2xl border p-6 transition ${
                    isActive
                      ? "border-[#080A0F] bg-[#0B1018] text-[#F4F7FA] shadow-[0_18px_48px_rgba(8,10,15,0.22)]"
                      : "border-[rgba(13,19,29,0.20)] bg-[#FFFFFF] text-[#0D131D] hover:border-[#0D131D]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold tracking-[0.14em] uppercase tabular-nums ${
                        isActive ? "text-[#00D9FF]" : "text-[#0B4F61]"
                      }`}
                    >
                      {`${num} / 0${items.length}`}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        isActive
                          ? meta.isPhase1
                            ? "border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.12)] text-[#9BEFFF]"
                            : "border border-[rgba(212,175,55,0.5)] bg-[rgba(212,175,55,0.14)] text-[#F0D379]"
                          : "border border-[rgba(13,19,29,0.22)] bg-[#F1F5F9] text-[#0F172A]"
                      }`}
                    >
                      {`${meta.phase} · ${meta.label}`}
                    </span>
                  </div>

                  <h3
                    className={`mt-3 font-display text-2xl font-bold tracking-tight ${
                      isActive ? "text-[#F4F7FA]!" : "text-[#0D131D]!"
                    }`}
                    style={{ color: isActive ? "#F4F7FA" : "#0D131D" }}
                  >
                    {shortProductName(p.name)}
                  </h3>
                  <p
                    className={`mt-2 text-[15px] leading-[1.68] ${
                      isActive ? "text-[#CBD5E1]!" : "text-[#1E293B]!"
                    }`}
                    style={{ color: isActive ? "#CBD5E1" : "#1E293B" }}
                  >
                    {p.tagline}
                  </p>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProduct(p);
                      }}
                      className={`inline-flex min-h-[40px] items-center rounded-xl px-4 py-2 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF] ${
                        isActive
                          ? "bg-[#D4AF37] text-[#080A0F] hover:bg-[#E9C960]"
                          : "border border-[#0D131D] bg-transparent text-[#0D131D] hover:bg-[#0D131D] hover:text-[#F4F7FA]"
                      }`}
                    >
                      {`Open ${shortProductName(p.name)} →`}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: sticky arch stage */}
          <div className="lg:sticky lg:top-24">
            <div className="rounded-t-[180px] rounded-b-[28px] bg-[linear-gradient(180deg,#00D9FF_0%,#49B8CF_38%,#D4AF37_100%)] p-[1.5px] shadow-[0_24px_70px_rgba(8,10,15,0.28)]">
              <div
                className={`rounded-t-[178.5px] rounded-b-[26.5px] px-8 pt-16 pb-7 text-[#F4F7FA] ${
                  activeMeta.isPhase1
                    ? "bg-[radial-gradient(ellipse_75%_50%_at_50%_18%,rgba(0,217,255,0.16),transparent_62%),linear-gradient(180deg,#0D131D_0%,#080A0F_100%)]"
                    : "bg-[radial-gradient(ellipse_75%_50%_at_50%_18%,rgba(212,175,55,0.16),transparent_62%),linear-gradient(180deg,#11151D_0%,#080A0F_100%)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <span
                    className="font-mono text-xs font-bold tracking-[0.14em] text-[#00D9FF] uppercase tabular-nums"
                    style={{ color: "#00D9FF" }}
                  >
                    {`STEP ${String(activeIdx + 1).padStart(2, "0")} / 0${items.length}`}
                  </span>
                  <span
                    className="rounded-full border border-[rgba(212,175,55,0.5)] bg-[rgba(212,175,55,0.14)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#F0D379] uppercase"
                    style={{ color: "#F0D379" }}
                  >
                    {activeMeta.label}
                  </span>
                </div>

                {/* Progress bar */}
                <div
                  className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(244,247,250,0.12)]"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#00D9FF,#D4AF37)] transition-[width] duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <h3
                  className="mt-6 font-display text-3xl font-extrabold tracking-tight text-[#F4F7FA]"
                  style={{ color: "#F4F7FA" }}
                >
                  {shortProductName(active.name)}
                </h3>
                <p
                  className="mt-2.5 text-[15px] leading-[1.7] text-[#CBD5E1]"
                  style={{ color: "#CBD5E1" }}
                >
                  {active.description}
                </p>

                {/* Module preview rows from real product features */}
                <div className="mt-5 space-y-2 rounded-2xl border border-[rgba(244,247,250,0.10)] bg-[rgba(19,24,32,0.88)] p-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#94A3B8] uppercase">
                    Planned Capabilities ({activeMeta.phase})
                  </p>
                  {(active.features ?? []).slice(0, 4).map((feat, fi) => (
                    <div
                      key={feat}
                      className="flex items-center justify-between gap-3 border-t border-[rgba(244,247,250,0.07)] pt-2 text-xs text-[#E2E8F0] first:border-t-0 first:pt-0"
                    >
                      <span className="truncate font-medium">{feat}</span>
                      <span className="shrink-0 font-mono text-[10px] text-[#00D9FF] tabular-nums">
                        {`0${fi + 1}`}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(active)}
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-bold text-[#080A0F] transition hover:bg-[#E9C960] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
                  >
                    Open Product Details →
                  </button>
                  <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                    {`${progressPct}% through catalog`}
                  </span>
                </div>

                {/* Jump links for all 6 */}
                <div
                  className="mt-5 flex flex-wrap gap-1.5 border-t border-[rgba(244,247,250,0.10)] pt-4"
                  role="group"
                  aria-label="Jump to product step"
                >
                  {items.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-current={idx === activeIdx ? "step" : undefined}
                      aria-label={`Show ${shortProductName(p.name)}`}
                      onClick={() => jumpToStep(idx)}
                      className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF] ${
                        idx === activeIdx
                          ? "bg-[#00D9FF] text-[#080A0F]"
                          : "border border-[rgba(244,247,250,0.16)] bg-[#131820] text-[#CBD5E1] hover:border-[#00D9FF] hover:text-white"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile (<lg): stacked 6 panels — NO sticky trap */}
        <div className="mt-8 space-y-5 lg:hidden">
          {items.map((p, idx) => {
            const meta = statusMeta(p);
            const num = String(idx + 1).padStart(2, "0");
            return (
              <article
                key={p.id}
                className="overflow-hidden rounded-2xl border border-[rgba(13,19,29,0.22)] bg-[#0B1018] p-5 text-[#F4F7FA] shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#00D9FF] tabular-nums">
                    {`${num} / 0${items.length}`}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      meta.isPhase1
                        ? "border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.10)] text-[#9BEFFF]"
                        : "border border-[rgba(212,175,55,0.42)] bg-[rgba(212,175,55,0.10)] text-[#F0D379]"
                    }`}
                  >
                    {meta.label}
                  </span>
                </div>
                <h3
                  className="mt-2.5 font-display text-xl font-bold text-[#F4F7FA]"
                  style={{ color: "#F4F7FA" }}
                >
                  {shortProductName(p.name)}
                </h3>
                <p
                  className="mt-1.5 text-sm leading-[1.65] text-[#CBD5E1]"
                  style={{ color: "#CBD5E1" }}
                >
                  {p.tagline}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenProduct(p)}
                  className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#080A0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
                >
                  {`Open ${shortProductName(p.name)} →`}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 3. Keyboard-Accessible Products Mega-Menu ---------------- */

export function ProductsMegaMenu({
  products,
  onOpenProduct,
  onPage,
}: {
  products: Product[];
  onOpenProduct: (p: Product) => void;
  onPage: (p: PageKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onDocClick = (e: Event) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDocClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [open]);

  const six = products.slice(0, 6);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="products-mega-menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap text-[#E2E8F0] transition hover:text-[#00D9FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF] lg:px-3"
      >
        Products
        <span aria-hidden="true" className="text-[11px] text-[#00D9FF]">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open ? (
        <div
          id="products-mega-menu"
          role="region"
          aria-label="Six UniEraX products menu"
          className="absolute top-full left-1/2 z-50 mt-2 w-[min(92vw,680px)] -translate-x-1/2 rounded-2xl border border-[rgba(0,217,255,0.28)] bg-[#0B1018] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[rgba(244,247,250,0.10)] pb-3">
            <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#D4AF37] uppercase">
              Six Software Platforms · Honest Pre-Launch
            </p>
            <a
              href="/products"
              onClick={(e) =>
                spaClick(e, () => {
                  setOpen(false);
                  onPage("products");
                })
              }
              className="text-xs font-bold text-[#00D9FF] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
            >
              View all 6 →
            </a>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {six.map((p, idx) => {
              const meta = statusMeta(p);
              return (
                <a
                  key={p.id}
                  href={`/products/${p.slug}`}
                  onClick={(e) =>
                    spaClick(e, () => {
                      setOpen(false);
                      onOpenProduct(p);
                    })
                  }
                  className="group rounded-xl border border-[rgba(244,247,250,0.09)] bg-[#131820] p-3.5 transition hover:border-[rgba(0,217,255,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#F4F7FA] group-hover:text-[#00D9FF]">
                      {`${String(idx + 1).padStart(2, "0")} · ${shortProductName(p.name)}`}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        meta.isPhase1
                          ? "bg-[rgba(0,217,255,0.12)] text-[#9BEFFF]"
                          : "bg-[rgba(212,175,55,0.12)] text-[#F0D379]"
                      }`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#CBD5E1]">
                    {p.tagline}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
