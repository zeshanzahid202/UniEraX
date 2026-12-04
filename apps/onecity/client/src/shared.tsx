import type { ReactNode } from "react";
import {
AirVent,
Droplets,
Snowflake,
Wrench,
Zap,
type LucideIcon,
} from "lucide-react";
import type { ApiResponse } from "./api";
import type { api } from "./api";

export type Catalog = ApiResponse<typeof api, "getBootstrap">;
export type Category = Catalog["categories"][number];
export type Service = Category["services"][number];
export type BookingSummary = ApiResponse<typeof api, "getCustomerBookings">["bookings"][number];
export type BookingDetail = ApiResponse<typeof api, "getBooking">;
export type Account = ApiResponse<typeof api, "getAccounts">["accounts"][number];

export const pkr = (n: number) =>
  `PKR ${n.toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;

export const STATUS_LABEL: Record<string, string> = {
  requested: "Requested",
  assigned: "Assigned — awaiting provider",
  accepted: "Accepted",
  quote_pending: "Quote awaiting your approval",
  quote_approved: "Quote approved",
  in_progress: "Work in progress",
  completed_pending: "Awaiting confirmation",
  completed: "Completed",
  cancelled: "Cancelled",
  disputed: "Disputed",
};

export const PIPELINE = [
  "requested",
  "assigned",
  "accepted",
  "quote_pending",
  "quote_approved",
  "in_progress",
  "completed_pending",
  "completed",
] as const;

export function statusTone(status: string): string {
  switch (status) {
    case "completed":
      return "bg-[#007ea6] text-white";
    case "cancelled":
      return "bg-[#f3e2d8] text-[#9a3412]";
    case "disputed":
      return "bg-[#fde8e8] text-[#b42318]";
    case "quote_pending":
    case "completed_pending":
      return "bg-[#fbf3d5] text-[#8a6d1f]";
    case "in_progress":
      return "bg-[#0090b8] text-white";
    default:
      return "bg-[#e1f4fa] text-[#007ea6]";
  }
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold shadow-[inset_0_0_0_1px_rgba(8,10,15,0.05)] ${statusTone(status)}`}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

const ICONS: Record<string, LucideIcon> = {
  zap: Zap,
  droplets: Droplets,
  snowflake: Snowflake,
  "air-vent": AirVent,
  wrench: Wrench,
};

export function CategoryIcon({ icon, size = 22 }: { icon: string; size?: number }) {
  const Icon = ICONS[icon] ?? Wrench;
  return <Icon size={size} strokeWidth={2.2} aria-hidden />;
}

export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** scheduledAt is stored as the local wall-clock the customer picked ("2026-12-05T14:30"). */
export function fmtScheduled(s: string): string {
  const [datePart, timePart] = s.split("T");
  if (!datePart) return s;
  const d = new Date(`${datePart}T00:00:00`);
  const dateStr = Number.isNaN(d.getTime())
    ? datePart
    : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  if (!timePart) return dateStr;
  const [h = "0", m = "0"] = timePart.split(":");
  const hour = Number(h);
  const ampm = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${dateStr}, ${h12}:${m.padStart(2, "0")} ${ampm}`;
}

export function minutesLeft(expiresAtIso: string): number {
  return Math.max(0, Math.round((new Date(expiresAtIso).getTime() - Date.now()) / 60000));
}

export const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-base text-[var(--text)] shadow-[inset_0_1px_2px_rgba(8,10,15,0.03)] outline-none transition placeholder:text-[#94a3b8] focus:border-[#0090b8] focus:ring-4 focus:ring-[#00d9ff]/20";
export const labelCls = "block text-sm font-semibold text-[var(--text)] mb-1.5";
export const primaryBtnCls =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#007ea6] to-[#0090b8] px-5 py-3 text-base font-bold text-white shadow-[0_10px_24px_-10px_rgba(0,126,166,0.65)] transition hover:shadow-[0_14px_30px_-10px_rgba(0,126,166,0.7)] active:scale-[0.98] active:from-[#005f7a] active:to-[#007ea6] disabled:cursor-not-allowed disabled:from-[#cbd8e3] disabled:to-[#cbd8e3] disabled:text-[#5b6b7f] disabled:shadow-none";
export const mintBtnCls =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#e6c65c] px-5 py-3 text-base font-bold text-[#080a0f] shadow-[0_10px_24px_-10px_rgba(212,175,55,0.85)] transition hover:shadow-[0_14px_30px_-10px_rgba(212,175,55,0.9)] active:scale-[0.98] active:from-[#b8942a] active:to-[#d4af37] disabled:cursor-not-allowed disabled:from-[#cbd8e3] disabled:to-[#cbd8e3] disabled:text-[#5b6b7f] disabled:shadow-none";
export const ghostBtnCls =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(8,10,15,0.04)] transition hover:border-[#0090b8] hover:text-[#007ea6] active:scale-[0.98] active:bg-[var(--surface-alt)] disabled:cursor-not-allowed disabled:opacity-50";
export const dangerBtnCls =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#f0c9b8] bg-[#fdf3ec] px-4 py-2.5 text-sm font-semibold text-[#9a3412] transition hover:border-[#e0a184] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

export function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-[#d4af37] px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-[#080a0f] shadow-sm">
      DEMO
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_16px_36px_-24px_rgba(8,10,15,0.28)] ${className}`}
    >
      {children}
    </div>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null;
  const msg = error instanceof Error ? error.message : String(error);
  return (
    <p role="alert" className="rounded-xl border border-[#f0c9b8] bg-[#fdf3ec] px-3.5 py-2.5 text-sm font-medium text-[#9a3412]">
      {msg}
    </p>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#b9cbdd] bg-white/70 px-5 py-8 text-center">
      <p className="text-base font-bold text-[var(--text)]">{title}</p>
      <p className="mt-1 text-sm text-[var(--dim)]">{body}</p>
    </div>
  );
}

export function Timeline({ detail }: { detail: BookingDetail }) {
  return (
    <ol className="relative ml-2 space-y-4 border-l-2 border-[var(--border)] pl-5">
      {detail.events.map((e) => (
        <li key={e.id} className="relative">
          <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-gradient-to-br from-[#00d9ff] to-[#007ea6] shadow-[0_0_0_3px_#e1f4fa]" />
          <p className="text-sm font-semibold text-[var(--text)]">
            {STATUS_LABEL[e.toStatus] ?? e.toStatus}
            <span className="ml-2 font-normal text-[var(--dim)]">{fmtDateTime(e.createdAt)}</span>
          </p>
          <p className="text-sm text-[var(--dim)]">
            by {e.actorName} ({e.actorRole})
          </p>
          {e.note ? <p className="mt-0.5 text-sm text-[var(--text)]">{e.note}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function PriceBreakdown({
  pricingType,
  fixedPrice,
  estimateFrom,
  agreedAmount,
  commissionRate,
}: {
  pricingType: string;
  fixedPrice?: number | null;
  estimateFrom?: number | null;
  agreedAmount?: number | null;
  commissionRate: number;
}) {
  const total = agreedAmount ?? fixedPrice ?? null;
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm">
      {pricingType === "fixed" ? (
        <>
          <div className="flex items-center justify-between py-1">
            <span className="text-[var(--dim)]">Fixed service price</span>
            <span className="pkr font-bold text-[var(--text)]">{total != null ? pkr(total) : "—"}</span>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border)] py-1 pt-2">
            <span className="font-semibold text-[var(--text)]">Total due on completion</span>
            <span className="pkr font-extrabold text-[#007ea6]">{total != null ? pkr(total) : "—"}</span>
          </div>
          <p className="pt-1 text-[var(--dim)]">
            No platform charge is added to your bill. The provider pays a {commissionRate}% platform
            fee out of this amount after completion — it is never added on top.
          </p>
        </>
      ) : (
        <>
          {estimateFrom != null ? (
            <div className="flex items-center justify-between py-1">
              <span className="text-[var(--dim)]">Estimate starts from</span>
              <span className="pkr font-bold text-[var(--text)]">{pkr(estimateFrom)}</span>
            </div>
          ) : null}
          {agreedAmount != null ? (
            <div className="flex items-center justify-between border-t border-[var(--border)] py-1 pt-2">
              <span className="font-semibold text-[var(--text)]">Quote you accepted</span>
              <span className="pkr font-extrabold text-[#007ea6]">{pkr(agreedAmount)}</span>
            </div>
          ) : (
            <p className="pt-1 font-medium text-[#8a6d1f]">
              This is quote-based: the provider inspects first and sends a priced quote. Work cannot
              start until you accept the quote — you will never be charged an unapproved amount.
            </p>
          )}
        </>
      )}
    </div>
  );
}
