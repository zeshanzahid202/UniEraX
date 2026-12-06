import { useState, type MouseEvent, type ReactNode } from "react";

/**
 * Contextual, single-per-page collapsible orientation bar (replaces the old
 * repeated 4-column Quick Guide template box). Used at most once per page.
 */
export function SectionReference({
  what,
  who,
  example,
  nextLabel,
  href,
  onAction,
  accentColor = "#00d9ff",
  defaultOpen = false,
  label = "Orientation & Example",
}: {
  what: string;
  who: string;
  example: string;
  nextLabel: string;
  href?: string;
  onAction?: () => void;
  accentColor?: string;
  defaultOpen?: boolean;
  label?: string;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);

  const actionEl: ReactNode =
    href ? (
      <a
        href={href}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          if (onAction && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
            e.preventDefault();
            onAction();
          }
        }}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#e5c453] underline decoration-[rgba(212,175,55,0.45)] underline-offset-4 transition hover:text-[#ffe27a]"
      >
        {nextLabel}
      </a>
    ) : onAction ? (
      <button
        type="button"
        onClick={onAction}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#e5c453] underline decoration-[rgba(212,175,55,0.45)] underline-offset-4 transition hover:text-[#ffe27a]"
      >
        {nextLabel}
      </button>
    ) : (
      <span className="text-sm font-semibold text-[#e5c453]">{nextLabel}</span>
    );

  return (
    <aside
      aria-label={label}
      className="mt-5 rounded-2xl border border-[rgba(212,175,55,0.22)] bg-[#111722] px-5 py-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex min-h-[44px] flex-wrap items-center gap-x-2.5 gap-y-1 text-left text-sm font-bold text-white transition hover:text-[#00d9ff]"
        >
          <span
            aria-hidden
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <span>{label}:</span>
          <span className="font-normal text-[#c9d2dd]">{what}</span>
          <span aria-hidden className="ml-1 font-mono text-xs text-[#00d9ff]">
            {expanded ? "▲ Hide" : "▼ Details"}
          </span>
        </button>
        {actionEl}
      </div>

      {expanded ? (
        <div className="mt-3 grid gap-4 border-t border-white/10 pt-3.5 sm:grid-cols-2">
          <div>
            <p className="font-mono text-xs font-bold tracking-wide text-[#00d9ff] uppercase">
              Who it is for
            </p>
            <p className="mt-1 text-[15px] leading-[1.6] text-[#c9d2dd]">{who}</p>
          </div>
          <div>
            <p className="font-mono text-xs font-bold tracking-wide text-[#e5c453] uppercase">
              Practical example
            </p>
            <p className="mt-1 text-[15px] leading-[1.6] text-[#c9d2dd]">{example}</p>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
