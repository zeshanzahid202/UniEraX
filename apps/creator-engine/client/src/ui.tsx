import type { ReactNode } from "react";

export function Btn({
  children, onClick, variant = "primary", disabled, disabledReason, className = "", type,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "ai" | "danger" | "soft";
  disabled?: boolean;
  disabledReason?: string;
  className?: string;
  type?: "button" | "submit";
}) {
  const styles: Record<string, string> = {
    primary:
      "bg-[var(--accent)] text-white font-semibold shadow-[0_6px_18px_rgba(0,126,166,0.28)] hover:brightness-110 hover:-translate-y-px active:translate-y-0 active:brightness-95",
    soft:
      "bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-[0_1px_2px_rgba(13,20,32,0.05)] hover:border-[var(--accent)] hover:text-[var(--accent)]",
    ghost: "text-[var(--dim)] hover:text-[var(--accent)]",
    ai:
      "bg-[var(--gold)] text-[#231a02] font-semibold shadow-[0_6px_18px_rgba(212,175,55,0.35)] hover:brightness-105 hover:-translate-y-px active:translate-y-0",
    danger:
      "bg-transparent border border-[var(--err)] text-[var(--err)] hover:bg-[rgba(220,38,38,0.06)]",
  };
  const isDisabled = disabled || !!disabledReason;
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type={type ?? "button"}
        onClick={onClick}
        disabled={isDisabled}
        className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[10px] px-4 py-2 text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:translate-y-0 ${styles[variant]} ${className}`}
      >
        {children}
      </button>
      {disabledReason ? <span className="text-[11px] leading-tight text-[var(--dim)]">{disabledReason}</span> : null}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`ce-rise rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_10px_28px_rgba(13,20,32,0.07)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = "dim" }: { children: ReactNode; tone?: "dim" | "violet" | "ok" | "warn" | "err" | "ai" }) {
  const tones: Record<string, string> = {
    dim: "bg-[var(--surface-2)] text-[var(--dim)] border border-[var(--border)]",
    violet: "bg-[rgba(0,126,166,0.09)] text-[var(--accent)] border border-[rgba(0,126,166,0.3)]",
    ok: "bg-[rgba(21,128,61,0.09)] text-[var(--ok)] border border-[rgba(21,128,61,0.3)]",
    warn: "bg-[rgba(212,175,55,0.14)] text-[var(--warn)] border border-[rgba(212,175,55,0.45)]",
    err: "bg-[rgba(220,38,38,0.08)] text-[var(--err)] border border-[rgba(220,38,38,0.3)]",
    ai: "bg-[rgba(0,126,166,0.09)] text-[var(--accent)] border border-[rgba(0,126,166,0.3)]",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label>{label}</label>
      {children}
      {hint ? <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">{hint}</p> : null}
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-[10px] border border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.06)] px-3.5 py-2.5 text-sm text-[var(--err)]">
      {message}
    </p>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="ce-rise rounded-2xl border border-dashed border-[#b9c9da] bg-[var(--surface)] px-5 py-10 text-center shadow-[0_10px_28px_rgba(13,20,32,0.05)]">
      <span aria-hidden className="mx-auto mb-4 block h-1 w-12 rounded-full bg-[var(--gold)]" />
      <p className="font-display text-lg font-bold">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--dim)]">{body}</p>
      {children ? <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}

export function statusTone(status: string): "dim" | "violet" | "ok" | "warn" | "err" {
  switch (status) {
    case "approved": return "ok";
    case "submitted": case "in_review": return "violet";
    case "changes_requested": return "err";
    case "failed": return "err";
    case "done": case "exported": return "ok";
    case "queued": return "warn";
    default: return "dim";
  }
}

export function shortHash(hash: string): string {
  return hash.slice(0, 10);
}
