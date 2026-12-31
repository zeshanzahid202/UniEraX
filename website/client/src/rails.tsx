// Approved Phase 1B UI chrome for the public site:
// 1. Opposite vertical scrolling-text rails (left: top->bottom, right: bottom->top)
//    Hidden below 1440px (xl+) to avoid any horizontal overflow or crowding; calm static
//    fallback under prefers-reduced-motion; aria-hidden decorative labels.
// 2. Scroll progress pill + accessible Back-to-Top button.

import { useEffect, useState } from "react";

const LEFT_RAIL_ITEMS = [
  "UNIERAX",
  "BUSINESS OS",
  "PHASE 1 FLAGSHIP",
  "CREATOR ENGINE",
  "ONECITY",
  "AURA SAFE",
  "IN DEVELOPMENT",
];

const RIGHT_RAIL_ITEMS = [
  "TRADE OS",
  "PHASE 2",
  "TRUST SHIELD",
  "Q-SAFE RESEARCH",
  "HONEST STATUS",
  "WAITLIST OPEN",
  "UNIERAX",
];

export function SideTextRails() {
  return (
    <>
      <div
        aria-hidden="true"
        className="ux-rail ux-rail-left pointer-events-none fixed top-0 left-3 z-20 hidden h-screen w-9 overflow-hidden border-r border-[rgba(244,247,250,0.08)] bg-[rgba(8,10,15,0.58)] 2xl:flex 2xl:flex-col"
      >
        <div className="ux-rail-track-down flex flex-col items-center gap-12 py-8">
          {[...LEFT_RAIL_ITEMS, ...LEFT_RAIL_ITEMS].map((item, idx) => (
            <span
              key={`l-${idx}`}
              className="ux-rail-label font-mono text-[10px] font-semibold tracking-[0.26em] text-[#CBD5E1]/90 uppercase"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="ux-rail ux-rail-right pointer-events-none fixed top-0 right-3 z-20 hidden h-screen w-9 overflow-hidden border-l border-[rgba(244,247,250,0.08)] bg-[rgba(8,10,15,0.58)] 2xl:flex 2xl:flex-col"
      >
        <div className="ux-rail-track-up flex flex-col items-center gap-12 py-8">
          {[...RIGHT_RAIL_ITEMS, ...RIGHT_RAIL_ITEMS].map((item, idx) => (
            <span
              key={`r-${idx}`}
              className="ux-rail-label font-mono text-[10px] font-semibold tracking-[0.26em] text-[#7FE9FF]/90 uppercase"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

export function ScrollProgressPill() {
  const [pct, setPct] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const y = window.scrollY || doc.scrollTop || 0;
      const p = Math.min(100, Math.max(0, Math.round((y / max) * 100)));
      setPct(p);
      setShowTop(y > 420);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!showTop) return null;

  return (
    <div
      className="fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full border border-[rgba(0,217,255,0.32)] bg-[#0d121a]/92 px-3 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.6)] backdrop-blur-md"
      role="region"
      aria-label="Page reading progress"
    >
      <span
        className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#00d9ff] tabular-nums"
        aria-live="polite"
      >
        {pct}%
      </span>
      <span aria-hidden="true" className="h-3.5 w-px bg-[rgba(244,247,250,0.18)]" />
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.08em] text-[#f4f7fa] uppercase transition hover:text-[#d4af37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00d9ff]"
        aria-label="Back to top"
      >
        ↑ Top
      </button>
    </div>
  );
}
