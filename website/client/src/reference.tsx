import type { ReactNode } from "react";

export function SectionReference({
  what,
  who,
  example,
  nextLabel,
  href,
  onAction,
  accentColor = "#00d9ff",
}: {
  what: string;
  who: string;
  example: string;
  nextLabel: string;
  href?: string;
  onAction?: () => void;
  accentColor?: string;
}) {
  const actionEl: ReactNode = onAction ? (
    <button
      type="button"
      onClick={onAction}
      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#e5c453] underline decoration-[rgba(212,175,55,0.45)] underline-offset-4 transition hover:text-[#ffe27a]"
    >
      {nextLabel}
    </button>
  ) : href ? (
    <a
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#e5c453] underline decoration-[rgba(212,175,55,0.45)] underline-offset-4 transition hover:text-[#ffe27a]"
    >
      {nextLabel}
    </a>
  ) : (
    <span className="text-sm font-semibold text-[#e5c453]">{nextLabel}</span>
  );

  return (
    <aside
      aria-label="Quick section guide"
      className="mt-6 rounded-2xl border border-[rgba(244,247,250,0.14)] bg-[#111722] p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center gap-2">
        <span
          aria-hidden
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
        <span className="font-mono text-xs font-bold tracking-wider text-[#cbd5e1] uppercase">
          Quick Guide
        </span>
      </div>
      <dl className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/8 bg-[#0b0f16] p-3.5">
          <dt className="font-mono text-xs font-bold tracking-wide text-[#00d9ff] uppercase">
            What this is
          </dt>
          <dd className="mt-1.5 text-[13.5px] leading-[1.6] text-[#e2e8f0]">
            {what}
          </dd>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#0b0f16] p-3.5">
          <dt className="font-mono text-xs font-bold tracking-wide text-[#00d9ff] uppercase">
            Who it is for
          </dt>
          <dd className="mt-1.5 text-[13.5px] leading-[1.6] text-[#e2e8f0]">
            {who}
          </dd>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#0b0f16] p-3.5">
          <dt className="font-mono text-xs font-bold tracking-wide text-[#00d9ff] uppercase">
            Example
          </dt>
          <dd className="mt-1.5 text-[13.5px] leading-[1.6] text-[#e2e8f0]">
            {example}
          </dd>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#0b0f16] p-3.5">
          <dt className="font-mono text-xs font-bold tracking-wide text-[#e5c453] uppercase">
            What to do next
          </dt>
          <dd className="mt-1.5">{actionEl}</dd>
        </div>
      </dl>
    </aside>
  );
}
