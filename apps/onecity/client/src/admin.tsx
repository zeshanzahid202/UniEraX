import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
BookOpenText,
ChevronLeft,
ClipboardList,
Download,
LayoutDashboard,
LifeBuoy,
Package,
Settings as SettingsIcon,
UsersRound,
Wallet,
} from "lucide-react";
import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import {
DemoBadge,
StatusPill,
Timeline,
fmtDateTime,
fmtScheduled,
pkr,
type Account,
type Catalog,
} from "./shared";

const FIELDS = actionFields<typeof Actions>();

type Section =
  | "overview"
  | "orders"
  | "providers"
  | "delivery"
  | "directory"
  | "finance"
  | "support"
  | "settings";

const aInput =
  "w-full rounded-[12px] border border-[#dce5ee] bg-white px-3.5 py-2.5 text-base text-[#0a0f16] shadow-[inset_0_1px_2px_rgba(8,10,15,0.03)] outline-none transition placeholder:text-[#94a3b8] focus:border-[#0090b8] focus:ring-4 focus:ring-[#00d9ff]/20";
const aLabel = "block text-sm font-semibold text-[#0a0f16] mb-1.5";
const aPrimary =
  "inline-flex items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#007ea6] to-[#0090b8] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(0,126,166,0.7)] transition hover:shadow-[0_12px_26px_-8px_rgba(0,126,166,0.75)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";
const aGhost =
  "inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#dce5ee] bg-white px-4 py-2.5 text-sm font-semibold text-[#0a0f16] transition hover:border-[#0090b8] hover:text-[#007ea6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const aDanger =
  "inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#f0c9b8] bg-[#fdf3ec] px-4 py-2.5 text-sm font-semibold text-[#9a3412] transition hover:border-[#e0a184] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const panel =
  "rounded-2xl border border-[#dce5ee] bg-[#ffffff] p-4 shadow-[0_1px_2px_rgba(8,10,15,0.05),0_16px_36px_-24px_rgba(8,10,15,0.28)]";

function AError({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-xl bg-[#fdf3ec] px-3.5 py-2.5 text-sm font-medium text-[#9a3412]">
      {error instanceof Error ? error.message : String(error)}
    </p>
  );
}

const NAV: Array<{ id: Section; label: string; icon: React.ReactNode }> = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={19} /> },
  { id: "orders", label: "Orders", icon: <ClipboardList size={19} /> },
  { id: "providers", label: "Providers", icon: <UsersRound size={19} /> },
  { id: "delivery", label: "Delivery", icon: <Package size={19} /> },
  { id: "directory", label: "Directory", icon: <BookOpenText size={19} /> },
  { id: "finance", label: "Finance", icon: <Wallet size={19} /> },
  { id: "support", label: "Support", icon: <LifeBuoy size={19} /> },
  { id: "settings", label: "Settings", icon: <SettingsIcon size={19} /> },
];

export function AdminApp({
  account,
  catalog,
  onSignOut,
}: {
  account: Account;
  catalog: Catalog;
  onSignOut: () => void;
}) {
  const [section, setSection] = useState<Section>("overview");
  const overviewQ = useQuery({
    queryKey: ["admin-overview", account.id],
    queryFn: () => api.adminOverview({ actorId: account.id }),
  });
  const pendingProviders = overviewQ.data?.providersPending ?? 0;
  const awaiting = overviewQ.data?.awaitingAssignment ?? 0;
  const openTickets = overviewQ.data?.openTickets ?? 0;

  return (
    <div className="min-h-screen bg-[#f4f7fa] text-[#0a0f16]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col md:flex-row">
        <aside className="shrink-0 border-b border-[#dce5ee] bg-[#ffffff] md:sticky md:top-0 md:flex md:h-screen md:w-60 md:flex-col md:border-b-0 md:border-r">
          <div className="h-[3px] bg-gradient-to-r from-[#00d9ff] via-[#0090b8] to-[#d4af37]" aria-hidden />
          <div className="flex items-center justify-between px-4 pt-4 md:pt-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#007ea6]">OneCity Admin</p>
              <p className="text-base font-extrabold">{account.name}</p>
              <p className="text-xs text-[#5b6b7f]">
                Operations console {account.isDemo ? "· demo workspace" : ""}
              </p>
            </div>
            <button type="button" onClick={onSignOut} className={`${aGhost} md:hidden`}>
              Switch
            </button>
          </div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 py-3 md:flex-col md:overflow-visible md:px-3">
            {NAV.map((item) => {
              const badge =
                item.id === "providers"
                  ? pendingProviders
                  : item.id === "orders"
                    ? awaiting
                    : item.id === "support"
                      ? openTickets
                      : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  aria-current={section === item.id ? "page" : undefined}
                  className={`relative flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    section === item.id
                      ? "bg-gradient-to-r from-[#007ea6] to-[#0090b8] text-white shadow-[0_8px_20px_-8px_rgba(0,126,166,0.7)]"
                      : "text-[#3d5266] hover:bg-[#eaf1f7] hover:text-[#0a0f16]"
                  }`}
                >
                  {item.icon}
                  {item.label}
                  {(item.id === "delivery" || item.id === "directory") && (
                    <span className="rounded bg-[#d4af37] px-1.5 py-0.5 text-[10px] font-bold text-[#080a0f]">
                      P1
                    </span>
                  )}
                  {badge > 0 ? (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d4af37] px-1 text-[11px] font-bold text-[#080a0f]">
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
          <div className="mt-auto hidden px-4 pb-5 md:block">
            <button type="button" onClick={onSignOut} className={`${aGhost} w-full`}>
              Switch account
            </button>
            <p className="mt-3 text-xs leading-relaxed text-[#5b6b7f]">
              MVP pilot build. Not production-ready until reliability, privacy, security and buyer
              gates pass.
            </p>
          </div>
        </aside>

        <main key={section} className="anim-fade min-w-0 flex-1 px-4 py-5 md:px-7 md:py-7">
          {section === "overview" && (
            <OverviewSection actorId={account.id} onGo={setSection} />
          )}
          {section === "orders" && <OrdersSection actorId={account.id} />}
          {section === "providers" && <ProvidersSection actorId={account.id} catalog={catalog} />}
          {section === "delivery" && (
            <RoadmapSection
              title="Delivery — parcels & delivery partners"
              body="Parcel pickup/drop-off, delivery partner assignments and proof of delivery are P1 in the OneCity blueprint. They are not built in this P0 build, and no fake delivery data is shown. The booking-to-commission core (Orders, Providers, Finance) is the live pilot scope."
            />
          )}
          {section === "directory" && (
            <RoadmapSection
              title="Directory — business listings & appointments"
              body="Public business listings, opening hours and appointment booking are P1 in the OneCity blueprint. They are not built in this P0 build. Services and coverage are managed today in Settings → Catalog."
            />
          )}
          {section === "finance" && <FinanceSection actorId={account.id} />}
          {section === "support" && <SupportSection actorId={account.id} />}
          {section === "settings" && (
            <SettingsSection actorId={account.id} catalog={catalog} />
          )}
        </main>
      </div>
    </div>
  );
}

function RoadmapSection({ title, body }: { title: string; body: string }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <div className={panel}>
        <span className="rounded bg-[#d4af37] px-2 py-1 text-xs font-bold text-[#080a0f]">ROADMAP · P1</span>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#3d5266]">{body}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className={panel}>
      <p className="text-xs font-bold uppercase tracking-wider text-[#5b6b7f]">{label}</p>
      <p className="pkr mt-1 text-3xl font-extrabold">{value}</p>
      {hint ? <p className="mt-1 text-sm text-[#5b6b7f]">{hint}</p> : null}
    </div>
  );
}

function OverviewSection({
  actorId,
  onGo,
}: {
  actorId: number;
  onGo: (s: Section) => void;
}) {
  const overviewQ = useQuery({
    queryKey: ["admin-overview", actorId],
    queryFn: () => api.adminOverview({ actorId }),
  });
  const bookingsQ = useQuery({
    queryKey: ["admin-bookings", actorId, "all"],
    queryFn: () => api.adminListBookings({ actorId }),
  });
  if (overviewQ.isPending) return <p className="text-sm text-[#5b6b7f]">Loading overview…</p>;
  if (overviewQ.error || !overviewQ.data) return <AError error={overviewQ.error ?? "Could not load overview."} />;
  const o = overviewQ.data;
  const pipeline: Array<[string, string]> = [
    ["requested", "Requested"],
    ["assigned", "Assigned"],
    ["accepted", "Accepted"],
    ["quote_pending", "Quote pending"],
    ["quote_approved", "Quote approved"],
    ["in_progress", "In progress"],
    ["completed_pending", "To confirm"],
    ["completed", "Completed"],
    ["disputed", "Disputed"],
    ["cancelled", "Cancelled"],
  ];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-extrabold">Overview</h2>
        <p className="text-sm text-[#5b6b7f]">Every number below is computed live from the database.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total bookings" value={String(o.totalBookings)} />
        <StatCard label="Awaiting assignment" value={String(o.awaitingAssignment)} hint="Bookings in Requested state" />
        <StatCard label="Approved providers" value={String(o.providersApproved)} hint={`${o.providersPending} pending verification`} />
        <StatCard label="Open support tickets" value={String(o.openTickets)} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Ledger gross" value={pkr(o.ledgerGross)} hint="Completed bookings, net of reversals" />
        <StatCard label="Platform fees" value={pkr(o.ledgerFees)} />
        <StatCard label="Provider net" value={pkr(o.ledgerNet)} />
      </div>

      <div className={panel}>
        <h3 className="mb-3 font-extrabold">Booking pipeline</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {pipeline.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onGo("orders")}
              className="rounded-xl border border-[#dce5ee] bg-[#f4f7fa] px-3 py-3 text-left hover:border-[#0090b8]"
            >
              <p className="text-2xl font-extrabold">{o.byStatus[key] ?? 0}</p>
              <p className="text-xs font-semibold text-[#5b6b7f]">{label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className={panel}>
        <h3 className="mb-3 font-extrabold">Latest bookings</h3>
        <div className="space-y-2">
          {(bookingsQ.data?.bookings ?? []).slice(0, 5).map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4f7fa] px-3.5 py-2.5">
              <p className="text-sm">
                <span className="font-bold">{b.ref}</span> · {b.serviceName} · {b.customerName}
                {b.isDemo ? " " : ""}
                {b.isDemo ? <DemoBadge /> : null}
              </p>
              <StatusPill status={b.status} />
            </div>
          ))}
          {(bookingsQ.data?.bookings.length ?? 0) === 0 ? (
            <p className="text-sm text-[#5b6b7f]">No bookings yet. New customer requests will appear here.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const STATUS_FILTERS = [
  "",
  "requested",
  "assigned",
  "accepted",
  "quote_pending",
  "quote_approved",
  "in_progress",
  "completed_pending",
  "completed",
  "disputed",
  "cancelled",
] as const;

function OrdersSection({ actorId }: { actorId: number }) {
  const [filter, setFilter] = useState<string>("");
  const [openId, setOpenId] = useState<number | null>(null);
  const bookingsQ = useQuery({
    queryKey: ["admin-bookings", actorId, filter],
    queryFn: () => api.adminListBookings({ actorId, status: filter || undefined }),
  });

  if (openId != null) {
    return <OrderDetail actorId={actorId} bookingId={openId} onBack={() => setOpenId(null)} />;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold">Orders</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full px-3.5 py-2 text-sm font-bold ${
              filter === s ? "bg-[#0090b8] text-[#ffffff]" : "border border-[#dce5ee] text-[#3d5266]"
            }`}
          >
            {s === "" ? "All" : s.replace(/_/g, " ")}
          </button>
        ))}
      </div>
      {bookingsQ.isPending ? (
        <p className="text-sm text-[#5b6b7f]">Loading orders…</p>
      ) : bookingsQ.error ? (
        <AError error={bookingsQ.error} />
      ) : (bookingsQ.data?.bookings.length ?? 0) === 0 ? (
        <div className={panel}>
          <p className="text-sm text-[#5b6b7f]">No bookings in this state.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {bookingsQ.data?.bookings.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setOpenId(b.id)}
              className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dce5ee] bg-[#ffffff] px-4 py-3 text-left hover:border-[#0090b8]"
            >
              <div>
                <p className="font-bold">
                  {b.ref} · {b.serviceName} {b.isDemo ? <DemoBadge /> : null}
                </p>
                <p className="text-sm text-[#5b6b7f]">
                  {b.customerName} · {b.zoneName}, {b.cityName} · {fmtScheduled(b.scheduledAt)}
                </p>
                <p className="text-sm text-[#5b6b7f]">
                  {b.providerBusiness ? `Provider: ${b.providerBusiness}` : "No provider assigned"}
                  {b.agreedAmount != null ? ` · ${pkr(b.agreedAmount)}` : ""}
                </p>
              </div>
              <StatusPill status={b.status} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OrderDetail({
  actorId,
  bookingId,
  onBack,
}: {
  actorId: number;
  bookingId: number;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const detailQ = useQuery({
    queryKey: ["booking", bookingId, actorId],
    queryFn: () => api.getBooking({ bookingId, actorId }),
  });
  const eligibleQ = useQuery({
    queryKey: ["eligible", actorId, bookingId],
    queryFn: () => api.adminEligibleProviders({ actorId, bookingId }),
  });
  const [error, setError] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [resolveNote, setResolveNote] = useState("");
  const [payMethod, setPayMethod] = useState<"cash" | "sandbox">("cash");
  const [payAmount, setPayAmount] = useState("");
  const [payRef, setPayRef] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["booking", bookingId, actorId] });
    queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    queryClient.invalidateQueries({ queryKey: ["admin-ledger"] });
    queryClient.invalidateQueries({ queryKey: ["eligible", actorId, bookingId] });
  };
  const opts = {
    onSuccess: invalidate,
    onError: (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
  };
  const assign = useMutation({
    mutationFn: async (profileId: number) => api.adminAssign({ actorId, bookingId, profileId }),
    ...opts,
  });
  const resolve = useMutation({
    mutationFn: async () => api.adminResolveCompletion({ actorId, bookingId, note: resolveNote.trim() }),
    ...opts,
  });
  const cancel = useMutation({
    mutationFn: async () => {
      if (cancelReason.trim().length < 3) throw new Error("Give a cancellation reason.");
      return api.cancelBooking({ bookingId, actorId, reason: cancelReason.trim() });
    },
    ...opts,
  });
  const recordPay = useMutation({
    mutationFn: async () => {
      const amount = Number(payAmount);
      if (!Number.isFinite(amount) || amount < 1) throw new Error("Enter the payment amount.");
      return api.adminRecordPayment({
        actorId,
        bookingId,
        method: payMethod,
        amount: Math.round(amount),
        reference: payRef.trim(),
      });
    },
    ...opts,
  });
  const refund = useMutation({
    mutationFn: async () => {
      if (refundReason.trim().length < 3) throw new Error("Give a refund reason.");
      return api.adminRefund({ actorId, bookingId, reason: refundReason.trim() });
    },
    ...opts,
  });

  if (detailQ.isPending) return <p className="text-sm text-[#5b6b7f]">Loading order…</p>;
  if (detailQ.error || !detailQ.data) return <AError error={detailQ.error ?? "Order not found."} />;
  const d = detailQ.data;
  const b = d.booking;
  const busy = assign.isPending || resolve.isPending || cancel.isPending || recordPay.isPending || refund.isPending;
  const assignable = ["requested", "assigned", "accepted", "quote_pending"].includes(b.status);
  const hasReversal = d.ledger.some((l) => l.kind === "reversal");

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} className={aGhost} aria-label="Back to orders">
          <ChevronLeft size={18} aria-hidden /> Orders
        </button>
        <div>
          <h2 className="text-xl font-extrabold leading-tight">
            {b.ref} · {b.serviceName} {b.isDemo ? <DemoBadge /> : null}
          </h2>
          <p className="text-sm text-[#5b6b7f]">
            {b.customerName} · {b.zoneName}, {b.cityName} · {fmtScheduled(b.scheduledAt)}
          </p>
        </div>
        <span className="ml-auto">
          <StatusPill status={b.status} />
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${panel} space-y-2 text-sm`}>
          <h3 className="font-extrabold">Job details</h3>
          <p>
            <span className="text-[#5b6b7f]">Address (admin only): </span>
            {b.addressText ?? "—"}
          </p>
          <p>
            <span className="text-[#5b6b7f]">Description: </span>
            {b.description || "—"}
          </p>
          <p>
            <span className="text-[#5b6b7f]">Pricing: </span>
            {b.pricingType === "fixed" ? "Fixed price" : "Quote-based"}
            {b.agreedAmount != null ? ` · ${pkr(b.agreedAmount)}` : ""}
          </p>
          {d.quote ? (
            <p>
              <span className="text-[#5b6b7f]">Latest quote: </span>
              {pkr(d.quote.amount)} ({d.quote.status}) — {d.quote.description}
            </p>
          ) : null}
          {b.completionNote ? (
            <p>
              <span className="text-[#5b6b7f]">Completion evidence: </span>
              {b.completionNote}
            </p>
          ) : null}
          {b.cancelReason ? (
            <p>
              <span className="text-[#5b6b7f]">Cancel reason: </span>
              {b.cancelReason}
            </p>
          ) : null}
          {b.disputeReason ? (
            <p>
              <span className="text-[#5b6b7f]">Dispute: </span>
              {b.disputeReason}
            </p>
          ) : null}
          {d.payment ? (
            <p>
              <span className="text-[#5b6b7f]">Payment: </span>
              {d.payment.method === "cash" ? "Cash" : "Sandbox (test)"} · {pkr(d.payment.amount)} ·{" "}
              {d.payment.status}
              {d.payment.reference ? ` · ${d.payment.reference}` : ""}
            </p>
          ) : null}
          {d.review ? (
            <p>
              <span className="text-[#5b6b7f]">Review: </span>
              {d.review.rating}/5 — {d.review.text || "(no text)"}
            </p>
          ) : null}
          {d.ledger.length > 0 ? (
            <div className="border-t border-[#dce5ee] pt-2">
              <p className="font-bold">Ledger for this booking</p>
              {d.ledger.map((l, i) => (
                <p key={i} className="pkr mt-1">
                  {l.kind}: gross {pkr(l.gross)} · fee {pkr(l.platformFee)} · net {pkr(l.providerNet)} @{" "}
                  {l.commissionRate}%
                </p>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          {assignable ? (
            <div className={panel}>
              <h3 className="font-extrabold">Assignment desk</h3>
              <p className="mt-1 text-sm text-[#5b6b7f]">
                Ranked by exact-service match, workload and rating. Only approved providers who cover{" "}
                {b.zoneName} and offer this category are listed.
              </p>
              {eligibleQ.isPending ? (
                <p className="mt-2 text-sm text-[#5b6b7f]">Checking eligible providers…</p>
              ) : eligibleQ.error ? (
                <div className="mt-2">
                  <AError error={eligibleQ.error} />
                </div>
              ) : (eligibleQ.data?.eligible.length ?? 0) === 0 ? (
                <p className="mt-2 rounded-xl bg-[#fbf3d5] px-3.5 py-2.5 text-sm font-medium text-[#8a6d1f]">
                  No eligible provider covers this booking yet. Approve a provider for this category and
                  area, or wait for one to become available.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {eligibleQ.data?.eligible.map((p) => (
                    <div key={p.profileId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4f7fa] px-3.5 py-3">
                      <div>
                        <p className="font-bold">
                          {p.businessName} <span className="font-medium text-[#5b6b7f]">· {p.name}</span>
                        </p>
                        <p className="text-xs text-[#5b6b7f]">{p.reasons.join(" · ")}</p>
                      </div>
                      <button
                        type="button"
                        className={aPrimary}
                        disabled={busy}
                        onClick={() => assign.mutate(p.profileId)}
                      >
                        {d.assignment?.providerId === p.profileId ? "Reassign" : "Assign"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {d.assignment ? (
                <p className="mt-2 text-sm text-[#5b6b7f]">
                  Current assignment: {d.assignment.status}
                  {d.assignment.status === "active"
                    ? ` · accept window ends ${fmtDateTime(d.assignment.expiresAt)}`
                    : ""}
                </p>
              ) : null}
            </div>
          ) : null}

          {["completed_pending", "disputed"].includes(b.status) ? (
            <div className={panel}>
              <h3 className="font-extrabold">Dispatcher resolution</h3>
              <p className="mt-1 text-sm text-[#5b6b7f]">
                Resolve as completed only when the work is verified done. This writes the commission
                ledger entry set exactly once.
              </p>
              <label htmlFor="resolve-note" className={`${aLabel} mt-3`}>
                Resolution note
              </label>
              <input
                id="resolve-note"
                {...FIELDS.adminResolveCompletion.note}
                className={aInput}
                value={resolveNote}
                onChange={(e) => setResolveNote(e.target.value)}
                placeholder="e.g. Verified with customer on call"
              />
              <button type="button" className={`${aPrimary} mt-3 w-full`} disabled={busy} onClick={() => resolve.mutate()}>
                Resolve as completed
              </button>
            </div>
          ) : null}

          {b.status === "completed" && !d.payment ? (
            <div className={panel}>
              <h3 className="font-extrabold">Record payment (P0)</h3>
              <p className="mt-1 text-sm text-[#5b6b7f]">
                Cash collected in person, or a sandbox test record. OneCity does not process online
                payments in P0.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Payment method">
                <button
                  type="button"
                  onClick={() => setPayMethod("cash")}
                  className={`rounded-xl px-3 py-2.5 text-sm font-bold ${payMethod === "cash" ? "bg-[#0090b8] text-[#ffffff]" : "border border-[#dce5ee]"}`}
                >
                  Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod("sandbox")}
                  className={`rounded-xl px-3 py-2.5 text-sm font-bold ${payMethod === "sandbox" ? "bg-[#0090b8] text-[#ffffff]" : "border border-[#dce5ee]"}`}
                >
                  Sandbox (test)
                </button>
              </div>
              <label htmlFor="pay-amount" className={`${aLabel} mt-3`}>
                Amount (PKR)
              </label>
              <input
                id="pay-amount"
                type="number"
                inputMode="numeric"
                className={aInput}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder={b.agreedAmount != null ? String(b.agreedAmount) : ""}
              />
              <label htmlFor="pay-ref" className={`${aLabel} mt-3`}>
                Reference (optional)
              </label>
              <input id="pay-ref" {...FIELDS.adminRecordPayment.reference} className={aInput} value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="Receipt no. / note" />
              <button type="button" className={`${aPrimary} mt-3 w-full`} disabled={busy} onClick={() => recordPay.mutate()}>
                Record payment
              </button>
            </div>
          ) : null}

          {b.status === "completed" && !hasReversal ? (
            <div className={panel}>
              <h3 className="font-extrabold">Refund</h3>
              <p className="mt-1 text-sm text-[#5b6b7f]">
                Creates a reversal entry set in the ledger — the original commission entry is never
                edited or deleted.
              </p>
              <label htmlFor="refund-reason" className={`${aLabel} mt-3`}>
                Refund reason
              </label>
              <input id="refund-reason" {...FIELDS.adminRefund.reason} className={aInput} value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Why is this being refunded?" />
              <button type="button" className={`${aDanger} mt-3 w-full`} disabled={busy} onClick={() => refund.mutate()}>
                Issue refund (reversal)
              </button>
            </div>
          ) : null}
          {hasReversal ? (
            <p className="rounded-xl bg-[#fdf3ec] px-4 py-3 text-sm font-medium text-[#9a3412]">
              This booking has been refunded — see the reversal entries in Finance.
            </p>
          ) : null}

          {!["completed", "cancelled"].includes(b.status) ? (
            <div className={panel}>
              <h3 className="font-extrabold">Cancel order</h3>
              <label htmlFor="admin-cancel-reason" className={`${aLabel} mt-2`}>
                Reason
              </label>
              <input
                id="admin-cancel-reason"
                {...FIELDS.cancelBooking.reason}
                className={aInput}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Cancellation reason (customer is notified)"
              />
              <button type="button" className={`${aDanger} mt-3 w-full`} disabled={busy} onClick={() => cancel.mutate()}>
                Cancel this order
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {error ? <AError error={error} /> : null}

      <div className={panel}>
        <h3 className="mb-3 font-extrabold">Status history</h3>
        <div className="[&_p]:!text-[#0a0f16]">
          <Timeline detail={d} />
        </div>
      </div>
    </div>
  );
}

function ProvidersSection({ actorId, catalog }: { actorId: number; catalog: Catalog }) {
  const queryClient = useQueryClient();
  const providersQ = useQuery({
    queryKey: ["admin-providers", actorId],
    queryFn: () => api.adminListProviders({ actorId }),
  });
  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const verify = useMutation({
    mutationFn: async (args: { profileId: number; decision: "approved" | "rejected" }) =>
      api.adminVerifyProvider({
        actorId,
        profileId: args.profileId,
        decision: args.decision,
        reason: reasons[args.profileId] ?? "",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-providers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });

  const serviceName = (id: number) =>
    catalog.categories.flatMap((c) => c.services).find((s) => s.id === id)?.name ?? `#${id}`;
  const zoneName = (id: number) => {
    for (const c of catalog.cities) {
      const z = c.zones.find((z) => z.id === id);
      if (z) return `${z.name}, ${c.name}`;
    }
    return `#${id}`;
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold">Providers</h2>
      <p className="max-w-2xl text-sm text-[#5b6b7f]">
        Verification document references below are private operational data — visible only in this
        admin console, never to customers or other providers.
      </p>
      {error ? <AError error={error} /> : null}
      {providersQ.isPending ? (
        <p className="text-sm text-[#5b6b7f]">Loading providers…</p>
      ) : (providersQ.data?.providers.length ?? 0) === 0 ? (
        <div className={panel}>
          <p className="text-sm text-[#5b6b7f]">No provider applications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {providersQ.data?.providers.map((p) => (
            <div key={p.profileId} className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-extrabold">
                    {p.businessName} {p.isDemo ? <DemoBadge /> : null}
                  </p>
                  <p className="text-sm text-[#5b6b7f]">
                    {p.name} · {p.phone}
                  </p>
                  {p.bio ? <p className="mt-1 max-w-xl text-sm">{p.bio}</p> : null}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    p.verificationStatus === "approved"
                      ? "bg-[#0090b8] text-[#ffffff]"
                      : p.verificationStatus === "rejected"
                        ? "bg-[#f0c9b8] text-[#9a3412]"
                        : "bg-[#d4af37] text-[#080a0f]"
                  }`}
                >
                  {p.verificationStatus.toUpperCase()}
                </span>
              </div>
              <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <p>
                  <span className="text-[#5b6b7f]">Services: </span>
                  {p.serviceIds.map(serviceName).join(", ") || "—"}
                </p>
                <p>
                  <span className="text-[#5b6b7f]">Coverage: </span>
                  {p.zoneIds.map(zoneName).join(", ") || "—"}
                </p>
                <p>
                  <span className="text-[#5b6b7f]">Verification document: </span>
                  {p.docLabel || "—"}
                </p>
                <p>
                  <span className="text-[#5b6b7f]">Workload: </span>
                  {p.activeJobs} active · {p.completedJobs} completed
                  {p.avgRating != null ? ` · rated ${p.avgRating} (${p.reviewCount})` : ""}
                  {" · "}
                  {p.available ? "Available" : "Unavailable"}
                </p>
              </div>
              {p.verificationStatus === "rejected" && p.verificationReason ? (
                <p className="mt-2 text-sm text-[#9a3412]">Rejection reason: {p.verificationReason}</p>
              ) : null}
              {p.verificationStatus !== "approved" ? (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    aria-label={`Decision note for ${p.businessName}`}
                    {...FIELDS.adminVerifyProvider.reason}
                    className={aInput}
                    placeholder="Reason (required to reject)"
                    value={reasons[p.profileId] ?? ""}
                    onChange={(e) => setReasons((r) => ({ ...r, [p.profileId]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className={aPrimary}
                    disabled={verify.isPending}
                    onClick={() => verify.mutate({ profileId: p.profileId, decision: "approved" })}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className={aDanger}
                    disabled={verify.isPending}
                    onClick={() => verify.mutate({ profileId: p.profileId, decision: "rejected" })}
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    aria-label={`Rejection reason for ${p.businessName}`}
                    {...FIELDS.adminVerifyProvider.reason}
                    className={aInput}
                    placeholder="Reason to revoke approval (required)"
                    value={reasons[p.profileId] ?? ""}
                    onChange={(e) => setReasons((r) => ({ ...r, [p.profileId]: e.target.value }))}
                  />
                  <button
                    type="button"
                    className={aDanger}
                    disabled={verify.isPending}
                    onClick={() => verify.mutate({ profileId: p.profileId, decision: "rejected" })}
                  >
                    Revoke approval
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FinanceSection({ actorId }: { actorId: number }) {
  const ledgerQ = useQuery({
    queryKey: ["admin-ledger", actorId],
    queryFn: () => api.adminLedger({ actorId }),
  });
  const [error, setError] = useState<string | null>(null);
  const exportCsv = useMutation({
    mutationFn: async () => api.adminExportLedgerCsv({ actorId }),
    onSuccess: (res) => {
      const url = URL.createObjectURL(new Blob([res.csv], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(url);
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });
  if (ledgerQ.isPending) return <p className="text-sm text-[#5b6b7f]">Loading ledger…</p>;
  if (ledgerQ.error || !ledgerQ.data) return <AError error={ledgerQ.error ?? "Could not load the ledger."} />;
  const { entries, totals } = ledgerQ.data;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">Finance — commission ledger</h2>
        <button type="button" className={aPrimary} disabled={exportCsv.isPending} onClick={() => exportCsv.mutate()}>
          <Download size={16} aria-hidden /> Export CSV
        </button>
      </div>
      {error ? <AError error={error} /> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Gross (net of reversals)" value={pkr(totals.gross)} />
        <StatCard label="Platform fees" value={pkr(totals.platformFee)} />
        <StatCard label="Provider net" value={pkr(totals.providerNet)} />
      </div>
      <p className="max-w-2xl text-sm text-[#5b6b7f]">
        The ledger is append-only: one commission entry set per completed booking, and refunds appear
        as reversal entries. Entries are never edited or deleted, so gross − reversals always
        reconciles. Ledger records are not payout transfers.
      </p>
      {entries.length === 0 ? (
        <div className={panel}>
          <p className="text-sm text-[#5b6b7f]">No ledger entries yet. Completing a booking creates the first one.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#dce5ee]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#eaf1f7] text-[#5b6b7f]">
              <tr>
                <th className="px-4 py-3 font-semibold">Booking</th>
                <th className="px-4 py-3 font-semibold">Provider</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Gross</th>
                <th className="px-4 py-3 font-semibold">Fee</th>
                <th className="px-4 py-3 font-semibold">Net</th>
                <th className="px-4 py-3 font-semibold">Rate</th>
                <th className="px-4 py-3 font-semibold">When</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-t border-[#dce5ee] bg-[#ffffff]">
                  <td className="px-4 py-3 font-bold">{e.bookingRef}</td>
                  <td className="px-4 py-3">{e.providerBusiness}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        e.kind === "reversal" ? "bg-[#f0c9b8] text-[#9a3412]" : "bg-[#0090b8] text-[#ffffff]"
                      }`}
                    >
                      {e.kind}
                    </span>
                  </td>
                  <td className="pkr px-4 py-3">{pkr(e.gross)}</td>
                  <td className="pkr px-4 py-3">{pkr(e.platformFee)}</td>
                  <td className="pkr px-4 py-3">{pkr(e.providerNet)}</td>
                  <td className="px-4 py-3">{e.commissionRate}%</td>
                  <td className="px-4 py-3 text-[#5b6b7f]">{fmtDateTime(e.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SupportSection({ actorId }: { actorId: number }) {
  const queryClient = useQueryClient();
  const ticketsQ = useQuery({
    queryKey: ["admin-tickets", actorId],
    queryFn: () => api.adminListTickets({ actorId }),
  });
  const resolve = useMutation({
    mutationFn: async (ticketId: number) => api.adminResolveTicket({ actorId, ticketId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
  });
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold">Support</h2>
      {ticketsQ.isPending ? (
        <p className="text-sm text-[#5b6b7f]">Loading tickets…</p>
      ) : (ticketsQ.data?.tickets.length ?? 0) === 0 ? (
        <div className={panel}>
          <p className="text-sm text-[#5b6b7f]">No support tickets yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ticketsQ.data?.tickets.map((t) => (
            <div key={t.id} className={panel}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">
                    {t.subject}{" "}
                    <span className="font-medium text-[#5b6b7f]">
                      — {t.userName} ({t.userRole})
                      {t.bookingRef ? ` · ${t.bookingRef}` : ""}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-[#3d5266]">{t.message}</p>
                  <p className="mt-1 text-xs text-[#5b6b7f]">{fmtDateTime(t.createdAt)}</p>
                </div>
                {t.status === "open" ? (
                  <button type="button" className={aPrimary} disabled={resolve.isPending} onClick={() => resolve.mutate(t.id)}>
                    Mark resolved
                  </button>
                ) : (
                  <span className="rounded-full bg-[#0090b8] px-2.5 py-1 text-xs font-bold text-[#ffffff]">RESOLVED</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsSection({ actorId, catalog }: { actorId: number; catalog: Catalog }) {
  const queryClient = useQueryClient();
  const [rate, setRate] = useState(String(catalog.commissionRate));
  const [windowMin, setWindowMin] = useState(String(catalog.acceptWindowMinutes));
  const [cancelPolicy, setCancelPolicy] = useState(catalog.cancellationPolicy);
  const [refundPolicy, setRefundPolicy] = useState(catalog.refundPolicy);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const ledgerQ = useQuery({ queryKey: ["task-ledger"], queryFn: () => api.getTaskLedger({}) });

  const save = useMutation({
    mutationFn: async () =>
      api.adminUpdateSettings({
        actorId,
        commissionRate: Number(rate),
        acceptWindowMinutes: Number(windowMin),
        cancellationPolicy: cancelPolicy,
        refundPolicy: refundPolicy,
      }),
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-extrabold">Settings</h2>

      <div className={panel}>
        <h3 className="font-extrabold">Commission & assignment rules</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-rate" className={aLabel}>
              Platform commission (%)
            </label>
            <input
              id="set-rate"
              {...FIELDS.adminUpdateSettings.commissionRate}
              type="number"
              className={aInput}
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
            <p className="mt-1 text-sm text-[#5b6b7f]">
              Snapshotted onto each booking when it completes — changing this never alters past
              ledger entries.
            </p>
          </div>
          <div>
            <label htmlFor="set-window" className={aLabel}>
              Provider accept window (minutes)
            </label>
            <input
              id="set-window"
              {...FIELDS.adminUpdateSettings.acceptWindowMinutes}
              type="number"
              className={aInput}
              value={windowMin}
              onChange={(e) => setWindowMin(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="set-cancel" className={aLabel}>
            Cancellation policy (shown to customers before booking — never hidden)
          </label>
          <textarea id="set-cancel" {...FIELDS.adminUpdateSettings.cancellationPolicy} className={aInput} rows={2} value={cancelPolicy} onChange={(e) => setCancelPolicy(e.target.value)} />
        </div>
        <div className="mt-4">
          <label htmlFor="set-refund" className={aLabel}>
            Refund policy
          </label>
          <textarea id="set-refund" {...FIELDS.adminUpdateSettings.refundPolicy} className={aInput} rows={2} value={refundPolicy} onChange={(e) => setRefundPolicy(e.target.value)} />
        </div>
        {saved ? (
          <p className="mt-3 rounded-lg bg-[#f4f7fa] px-3 py-2 text-sm font-semibold text-[#0090b8]">
            Settings saved.
          </p>
        ) : null}
        {error ? (
          <div className="mt-3">
            <AError error={error} />
          </div>
        ) : null}
        <button type="button" className={`${aPrimary} mt-4`} disabled={save.isPending} onClick={() => save.mutate()}>
          Save settings
        </button>
      </div>

      <CatalogManager actorId={actorId} catalog={catalog} />

      <div className={panel}>
        <h3 className="font-extrabold">P0 implementation ledger</h3>
        <p className="mt-1 text-sm text-[#5b6b7f]">
          Every P0 requirement from the OneCity blueprint, with its build status. Statuses are set by
          the build record — nothing here is marked tested without a run.
        </p>
        {ledgerQ.isPending ? (
          <p className="mt-3 text-sm text-[#5b6b7f]">Loading…</p>
        ) : (
          <div className="mt-3 space-y-2">
            {ledgerQ.data?.items.map((item) => (
              <div key={item.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-[#f4f7fa] px-3.5 py-3">
                <div className="max-w-2xl">
                  <p className="text-sm font-bold">
                    <span className="text-[#5b6b7f]">{item.area} · </span>
                    {item.requirement}
                  </p>
                  {item.note ? <p className="mt-0.5 text-sm text-[#5b6b7f]">{item.note}</p> : null}
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    item.status === "implemented" || item.status === "tested"
                      ? "bg-[#0090b8] text-[#ffffff]"
                      : item.status === "deferred"
                        ? "bg-[#d4af37] text-[#080a0f]"
                        : item.status === "blocked"
                          ? "bg-[#f0c9b8] text-[#9a3412]"
                          : "bg-[#dce5ee] text-[#3d5266]"
                  }`}
                >
                  {item.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CatalogManager({ actorId, catalog }: { actorId: number; catalog: Catalog }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [cityName, setCityName] = useState("");
  const [zoneName, setZoneName] = useState("");
  const [zoneCityId, setZoneCityId] = useState<number>(catalog.cities[0]?.id ?? 0);
  const [catName, setCatName] = useState("");
  const [svcName, setSvcName] = useState("");
  const [svcCatId, setSvcCatId] = useState<number>(catalog.categories[0]?.id ?? 0);
  const [svcType, setSvcType] = useState<"fixed" | "quote">("fixed");
  const [svcPrice, setSvcPrice] = useState("");
  const [svcDesc, setSvcDesc] = useState("");

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
  const opts = {
    onSuccess: invalidate,
    onError: (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
  };
  const toggle = useMutation({
    mutationFn: async (args: { kind: "city" | "zone" | "category" | "service"; id: number; enabled: boolean }) =>
      api.adminSetEnabled({ actorId, ...args }),
    ...opts,
  });
  const addCity = useMutation({
    mutationFn: async () => {
      if (cityName.trim().length < 2) throw new Error("Enter a city name.");
      return api.adminAddCity({ actorId, name: cityName.trim() });
    },
    onSuccess: () => {
      setCityName("");
      invalidate();
    },
    onError: opts.onError,
  });
  const addZone = useMutation({
    mutationFn: async () => {
      if (zoneName.trim().length < 2) throw new Error("Enter a zone name.");
      return api.adminAddZone({ actorId, cityId: zoneCityId, name: zoneName.trim() });
    },
    onSuccess: () => {
      setZoneName("");
      invalidate();
    },
    onError: opts.onError,
  });
  const addCategory = useMutation({
    mutationFn: async () => {
      if (catName.trim().length < 2) throw new Error("Enter a category name.");
      return api.adminAddCategory({ actorId, name: catName.trim(), icon: "wrench" });
    },
    onSuccess: () => {
      setCatName("");
      invalidate();
    },
    onError: opts.onError,
  });
  const addService = useMutation({
    mutationFn: async () => {
      if (svcName.trim().length < 2) throw new Error("Enter a service name.");
      const price = Number(svcPrice);
      if (!Number.isFinite(price) || price < 1)
        throw new Error(svcType === "fixed" ? "Enter the fixed price." : "Enter the starting estimate.");
      return api.adminAddService({
        actorId,
        categoryId: svcCatId,
        name: svcName.trim(),
        description: svcDesc.trim(),
        pricingType: svcType,
        fixedPrice: svcType === "fixed" ? Math.round(price) : undefined,
        estimateFrom: svcType === "quote" ? Math.round(price) : undefined,
      });
    },
    onSuccess: () => {
      setSvcName("");
      setSvcPrice("");
      setSvcDesc("");
      invalidate();
    },
    onError: opts.onError,
  });

  const Toggle = ({
    kind,
    id,
    enabled,
    label,
  }: {
    kind: "city" | "zone" | "category" | "service";
    id: number;
    enabled: boolean;
    label: string;
  }) => (
    <span className="inline-flex items-center gap-2">
      <span className={enabled ? "" : "text-[#5b6b7f] line-through"}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={`${label} enabled`}
        disabled={toggle.isPending}
        onClick={() => toggle.mutate({ kind, id, enabled: !enabled })}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${enabled ? "bg-[#0090b8]" : "bg-[#dce5ee]"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${enabled ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </span>
  );

  return (
    <div className={panel}>
      <h3 className="font-extrabold">Catalog — cities, areas, categories, services</h3>
      <p className="mt-1 text-sm text-[#5b6b7f]">
        Disabled items disappear from the customer app immediately. Bookings can only be placed in
        enabled areas.
      </p>
      {error ? (
        <div className="mt-3">
          <AError error={error} />
        </div>
      ) : null}

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#5b6b7f]">Cities & areas</h4>
          <div className="space-y-2 text-sm">
            {catalog.cities.map((c) => (
              <div key={c.id} className="rounded-xl bg-[#f4f7fa] px-3.5 py-2.5">
                <Toggle kind="city" id={c.id} enabled={c.enabled} label={c.name} />
                <div className="ml-2 mt-1.5 space-y-1.5 border-l border-[#dce5ee] pl-3">
                  {c.zones.map((z) => (
                    <Toggle key={z.id} kind="zone" id={z.id} enabled={z.enabled} label={z.name} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-2">
            <label htmlFor="new-city" className={aLabel}>New city</label>
            <div className="flex gap-2">
              <input id="new-city" {...FIELDS.adminAddCity.name} className={aInput} value={cityName} onChange={(e) => setCityName(e.target.value)} placeholder="City name" />
              <button type="button" className={aPrimary} disabled={addCity.isPending} onClick={() => addCity.mutate()}>
                Add
              </button>
            </div>
            <label htmlFor="new-zone" className={aLabel}>New area</label>
            <div className="flex gap-2">
              <select id="new-zone-city" aria-label="City for new area" className={aInput} value={zoneCityId} onChange={(e) => setZoneCityId(Number(e.target.value))}>
                {catalog.cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input id="new-zone" {...FIELDS.adminAddZone.name} className={aInput} value={zoneName} onChange={(e) => setZoneName(e.target.value)} placeholder="Area name" />
              <button type="button" className={aPrimary} disabled={addZone.isPending} onClick={() => addZone.mutate()}>
                Add
              </button>
            </div>
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#5b6b7f]">Categories & services</h4>
          <div className="space-y-2 text-sm">
            {catalog.categories.map((c) => (
              <div key={c.id} className="rounded-xl bg-[#f4f7fa] px-3.5 py-2.5">
                <Toggle kind="category" id={c.id} enabled={c.enabled} label={c.name} />
                <div className="ml-2 mt-1.5 space-y-1.5 border-l border-[#dce5ee] pl-3">
                  {c.services.map((s) => (
                    <span key={s.id} className="flex items-center justify-between gap-2">
                      <Toggle kind="service" id={s.id} enabled={s.enabled} label={s.name} />
                      <span className="pkr text-xs text-[#5b6b7f]">
                        {s.pricingType === "fixed" ? pkr(s.fixedPrice ?? 0) : `from ${pkr(s.estimateFrom ?? 0)}`}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-2">
            <label htmlFor="new-category" className={aLabel}>New category</label>
            <div className="flex gap-2">
              <input id="new-category" {...FIELDS.adminAddCategory.name} className={aInput} value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category name" />
              <button type="button" className={aPrimary} disabled={addCategory.isPending} onClick={() => addCategory.mutate()}>
                Add
              </button>
            </div>
            <label htmlFor="new-service" className={aLabel}>New service</label>
            <select id="new-service-cat" aria-label="Category for new service" className={aInput} value={svcCatId} onChange={(e) => setSvcCatId(Number(e.target.value))}>
              {catalog.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input id="new-service" {...FIELDS.adminAddService.name} className={aInput} value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="Service name" />
            <input aria-label="Service description" {...FIELDS.adminAddService.description} className={aInput} value={svcDesc} onChange={(e) => setSvcDesc(e.target.value)} placeholder="Short description" />
            <div className="flex gap-2">
              <select aria-label="Pricing type" className={aInput} value={svcType} onChange={(e) => setSvcType(e.target.value as "fixed" | "quote")}>
                <option value="fixed">Fixed price</option>
                <option value="quote">Quote-based</option>
              </select>
              <input
                aria-label={svcType === "fixed" ? "Fixed price in PKR" : "Starting estimate in PKR"}
                type="number"
                inputMode="numeric"
                className={aInput}
                value={svcPrice}
                onChange={(e) => setSvcPrice(e.target.value)}
                placeholder={svcType === "fixed" ? "Price (PKR)" : "Estimate from (PKR)"}
              />
              <button type="button" className={aPrimary} disabled={addService.isPending} onClick={() => addService.mutate()}>
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
