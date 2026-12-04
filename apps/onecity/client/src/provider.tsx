import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
BadgeCheck,
CalendarDays,
ChevronLeft,
CircleAlert,
ClipboardList,
Clock3,
MapPin,
Play,
ShieldAlert,
UserRound,
Wallet,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { SupportForm } from "./customer";
import {
Card,
DemoBadge,
EmptyState,
ErrorNote,
StatusPill,
Timeline,
dangerBtnCls,
fmtDateTime,
fmtScheduled,
ghostBtnCls,
inputCls,
labelCls,
minutesLeft,
pkr,
primaryBtnCls,
mintBtnCls,
type Account,
type Catalog,
} from "./shared";

const FIELDS = actionFields<typeof Actions>();

type Tab = "today" | "jobs" | "earnings" | "profile";

export function ProviderApp({
  account,
  catalog,
  onSignOut,
}: {
  account: Account;
  catalog: Catalog;
  onSignOut: () => void;
}) {
  const [tab, setTab] = useState<Tab>("today");
  const [openBookingId, setOpenBookingId] = useState<number | null>(null);

  const stateQ = useQuery({
    queryKey: ["provider-state", account.id],
    queryFn: () => api.getProviderState({ userId: account.id }),
  });
  const jobsQ = useQuery({
    queryKey: ["provider-jobs", account.id],
    queryFn: () => api.getProviderJobs({ userId: account.id }),
    enabled: stateQ.data?.verificationStatus === "approved",
  });
  const notificationsQ = useQuery({
    queryKey: ["notifications", account.id],
    queryFn: () => api.getNotifications({ userId: account.id }),
  });
  const unread = notificationsQ.data?.notifications.filter((n) => !n.read).length ?? 0;

  if (openBookingId != null) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-xl bg-[var(--bg)] px-4 pb-28 pt-4">
        <ProviderJobDetail
          bookingId={openBookingId}
          account={account}
          onBack={() => setOpenBookingId(null)}
        />
      </div>
    );
  }

  const status = stateQ.data?.verificationStatus;

  return (
    <div className="mx-auto min-h-screen w-full max-w-xl bg-[var(--bg)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/90 px-4 pb-3 pt-4 shadow-[0_10px_30px_-24px_rgba(8,10,15,0.4)] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#007ea6]">OneCity Provider</p>
            <p className="text-lg font-extrabold leading-tight text-[var(--text)]">
              {stateQ.data?.businessName ?? account.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {account.isDemo ? <DemoBadge /> : null}
            {status === "approved" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e1f4fa] px-2.5 py-1 text-xs font-bold text-[#007ea6]">
                <BadgeCheck size={14} aria-hidden /> Verified
              </span>
            ) : status === "pending" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf3d5] px-2.5 py-1 text-xs font-bold text-[#8a6d1f]">
                <Clock3 size={14} aria-hidden /> Pending
              </span>
            ) : status === "rejected" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fde8e8] px-2.5 py-1 text-xs font-bold text-[#b42318]">
                <ShieldAlert size={14} aria-hidden /> Rejected
              </span>
            ) : null}
          </div>
        </div>
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#00d9ff] via-[#0090b8] to-[#d4af37]"
        />
      </header>

      <main className="px-4 pb-28 pt-4">
        {stateQ.isPending ? (
          <p className="text-sm text-[var(--dim)]">Loading your provider profile…</p>
        ) : stateQ.error ? (
          <ErrorNote error={stateQ.error} />
        ) : status !== "approved" ? (
          <VerificationGate
            status={status ?? "pending"}
            reason={stateQ.data?.verificationReason ?? null}
            account={account}
            onSignOut={onSignOut}
          />
        ) : (
          <>
            {tab === "today" && (
              <TodayTab
                jobs={jobsQ.data?.jobs ?? []}
                loading={jobsQ.isPending}
                available={stateQ.data?.available ?? true}
                userId={account.id}
                onOpen={setOpenBookingId}
              />
            )}
            {tab === "jobs" && (
              <div className="anim-rise space-y-3">
                <h2 className="text-xl font-extrabold text-[var(--text)]">My jobs</h2>
                {jobsQ.isPending ? (
                  <p className="text-sm text-[var(--dim)]">Loading jobs…</p>
                ) : (jobsQ.data?.jobs.length ?? 0) === 0 ? (
                  <EmptyState
                    title="No jobs right now"
                    body="When the OneCity team assigns you a booking, it will appear here with an accept window."
                  />
                ) : (
                  jobsQ.data?.jobs.map((j) => (
                    <JobRow key={j.assignmentId} job={j} onOpen={() => setOpenBookingId(j.id)} />
                  ))
                )}
              </div>
            )}
            {tab === "earnings" && <EarningsTab userId={account.id} />}
            {tab === "profile" && (
              <ProviderProfileTab
                account={account}
                catalog={catalog}
                state={stateQ.data}
                notifications={notificationsQ.data?.notifications ?? []}
                onSignOut={onSignOut}
              />
            )}
          </>
        )}
      </main>

      <nav aria-label="Provider" className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-white/95 pb-safe shadow-[0_-12px_30px_-24px_rgba(8,10,15,0.45)] backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-4">
          <ProvTabButton active={tab === "today"} label="Today" icon={<CalendarDays size={22} />} onClick={() => setTab("today")} />
          <ProvTabButton active={tab === "jobs"} label="Jobs" icon={<ClipboardList size={22} />} onClick={() => setTab("jobs")} />
          <ProvTabButton active={tab === "earnings"} label="Earnings" icon={<Wallet size={22} />} onClick={() => setTab("earnings")} />
          <ProvTabButton active={tab === "profile"} label="Profile" icon={<UserRound size={22} />} onClick={() => setTab("profile")} badge={unread} />
        </div>
      </nav>
    </div>
  );
}

function ProvTabButton({
  active,
  label,
  icon,
  onClick,
  badge = 0,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-semibold transition active:scale-[0.96] ${
        active ? "text-[#007ea6]" : "text-[var(--dim)]"
      }`}
    >
      {active ? (
        <span
          aria-hidden
          className="absolute inset-x-9 top-0 h-[3px] rounded-full bg-gradient-to-r from-[#00d9ff] to-[#0090b8]"
        />
      ) : null}
      {icon}
      {label}
      {badge > 0 ? (
        <span className="absolute right-[22%] top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d4af37] px-1 text-[11px] font-bold text-[#080a0f] shadow-sm">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function VerificationGate({
  status,
  reason,
  account,
  onSignOut,
}: {
  status: string;
  reason: string | null;
  account: Account;
  onSignOut: () => void;
}) {
  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-5 text-center">
        {status === "pending" ? (
          <>
            <Clock3 size={40} className="mx-auto text-[#d4af37]" aria-hidden />
            <h2 className="text-lg font-extrabold text-[var(--text)]">Verification in progress</h2>
            <p className="text-sm text-[var(--dim)]">
              Your documents are with the OneCity verification team. You will not see or receive any
              jobs until your account is approved — this protects customers and verified providers.
            </p>
          </>
        ) : (
          <>
            <ShieldAlert size={40} className="mx-auto text-[#b42318]" aria-hidden />
            <h2 className="text-lg font-extrabold text-[var(--text)]">Application rejected</h2>
            <p className="text-sm text-[var(--text)]">
              Reason given by the verification team: <span className="font-semibold">{reason ?? "Not specified"}</span>
            </p>
            <p className="text-sm text-[var(--dim)]">
              You cannot receive jobs with a rejected application. Contact support if you believe this
              is a mistake.
            </p>
          </>
        )}
        <button type="button" className={ghostBtnCls} onClick={onSignOut}>
          Switch account
        </button>
      </Card>
      <SupportForm userId={account.id} />
    </div>
  );
}

type Job = ApiResponse<typeof api, "getProviderJobs">["jobs"][number];

function JobRow({ job, onOpen }: { job: Job; onOpen: () => void }) {
  const left = minutesLeft(job.expiresAt);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="block w-full rounded-2xl border border-[var(--border)] bg-white p-4 text-left shadow-[0_1px_2px_rgba(8,10,15,0.05),0_16px_36px_-24px_rgba(8,10,15,0.28)] transition hover:border-[#0090b8] hover:shadow-[0_18px_38px_-22px_rgba(0,126,166,0.5)] active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-[var(--text)]">{job.serviceName}</p>
          <p className="text-sm text-[var(--dim)]">
            {job.ref} · {job.zoneName}, {job.cityName}
          </p>
        </div>
        <StatusPill status={job.status} />
      </div>
      <p className="mt-2 text-sm text-[var(--dim)]">{fmtScheduled(job.scheduledAt)}</p>
      {job.assignmentStatus === "active" ? (
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#fbf3d5] px-2.5 py-1.5 text-sm font-bold text-[#8a6d1f]">
          <Clock3 size={15} aria-hidden />
          {left > 0 ? `Accept within ${left} min` : "Accept window closing — check now"}
        </p>
      ) : null}
      {job.pricingType === "fixed" && job.agreedAmount != null ? (
        <p className="pkr mt-1 text-sm font-bold text-[#007ea6]">{pkr(job.agreedAmount)} fixed price</p>
      ) : job.pricingType === "quote" ? (
        <p className="mt-1 text-sm font-bold text-[#8a6d1f]">Quote-based job</p>
      ) : null}
    </button>
  );
}

function TodayTab({
  jobs,
  loading,
  available,
  userId,
  onOpen,
}: {
  jobs: Job[];
  loading: boolean;
  available: boolean;
  userId: number;
  onOpen: (id: number) => void;
}) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const toggle = useMutation({
    mutationFn: async (next: boolean) => api.providerSetAvailability({ userId, available: next }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["provider-state", userId] }),
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });
  const awaiting = jobs.filter((j) => j.assignmentStatus === "active");
  const active = jobs.filter((j) => j.assignmentStatus === "accepted");
  return (
    <div className="anim-rise space-y-5">
      <Card className="flex items-center justify-between gap-3 p-4">
        <div>
          <p className="font-extrabold text-[var(--text)]">
            {available ? "You are available" : "You are unavailable"}
          </p>
          <p className="text-sm text-[var(--dim)]">
            {available
              ? "The dispatch team can assign you new jobs."
              : "You will not be offered new assignments while unavailable."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={available}
          aria-label="Availability for new jobs"
          disabled={toggle.isPending}
          onClick={() => toggle.mutate(!available)}
          className={`relative h-9 w-16 shrink-0 rounded-full transition ${available ? "bg-[#0090b8] shadow-[0_6px_16px_-6px_rgba(0,144,184,0.7)]" : "bg-[#cbd8e3]"}`}
        >
          <span
            className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${available ? "left-8" : "left-1"}`}
          />
        </button>
      </Card>
      {error ? <ErrorNote error={error} /> : null}

      {awaiting.length > 0 ? (
        <div>
          <h2 className="mb-2 flex items-center gap-2 text-base font-extrabold text-[#8a6d1f]">
            <CircleAlert size={18} aria-hidden /> New requests — respond in time
          </h2>
          <div className="space-y-3">
            {awaiting.map((j) => (
              <JobRow key={j.assignmentId} job={j} onOpen={() => onOpen(j.id)} />
            ))}
          </div>
        </div>
      ) : null}

      <div>
        <h2 className="mb-2 text-base font-extrabold text-[var(--text)]">Your active jobs</h2>
        {loading ? (
          <p className="text-sm text-[var(--dim)]">Loading…</p>
        ) : active.length === 0 ? (
          <EmptyState
            title="No active jobs"
            body="Accepted jobs you are working on will appear here."
          />
        ) : (
          <div className="space-y-3">
            {active.map((j) => (
              <JobRow key={j.assignmentId} job={j} onOpen={() => onOpen(j.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EarningsTab({ userId }: { userId: number }) {
  const earningsQ = useQuery({
    queryKey: ["provider-earnings", userId],
    queryFn: () => api.getProviderEarnings({ userId }),
  });
  if (earningsQ.isPending) return <p className="text-sm text-[var(--dim)]">Loading earnings…</p>;
  if (earningsQ.error || !earningsQ.data) return <ErrorNote error={earningsQ.error ?? "Could not load earnings."} />;
  const { entries, totals } = earningsQ.data;
  return (
    <div className="anim-rise space-y-4">
      <h2 className="text-xl font-extrabold text-[var(--text)]">Earnings</h2>
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center">
          <p className="pkr text-lg font-extrabold text-[var(--text)]">{pkr(totals.gross)}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">Gross</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="pkr text-lg font-extrabold text-[#8a6d1f]">−{pkr(totals.platformFee)}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">Platform fee</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="pkr text-lg font-extrabold text-[#007ea6]">{pkr(totals.providerNet)}</p>
          <p className="text-xs font-semibold text-[var(--dim)]">Your net</p>
        </Card>
      </div>
      <p className="text-sm text-[var(--dim)]">
        {totals.completedJobs} completed job{totals.completedJobs === 1 ? "" : "s"}. These are ledger
        records of what you earned — a payout transfer is a separate step handled by the OneCity team
        and is not claimed here.
      </p>
      {entries.length === 0 ? (
        <EmptyState title="No earnings yet" body="Complete a job and have the customer confirm it — your net earning will be recorded here." />
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e.id} className="rounded-xl border border-[var(--border)] bg-white px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="font-bold text-[var(--text)]">{e.bookingRef}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    e.kind === "reversal" ? "bg-[#fde8e8] text-[#b42318]" : "bg-[#e1f4fa] text-[#007ea6]"
                  }`}
                >
                  {e.kind === "reversal" ? "Refund reversal" : "Commission"}
                </span>
              </div>
              <p className="pkr mt-1 text-sm text-[var(--dim)]">
                Gross {pkr(e.gross)} · Fee {pkr(e.platformFee)} ({e.commissionRate}%) · Net{" "}
                <span className="font-bold text-[var(--text)]">{pkr(e.providerNet)}</span>
              </p>
              <p className="text-xs text-[var(--dim)]">{fmtDateTime(e.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProviderProfileTab({
  account,
  catalog,
  state,
  notifications,
  onSignOut,
}: {
  account: Account;
  catalog: Catalog;
  state: { businessName: string; bio: string; serviceIds: number[]; zoneIds: number[] } | undefined;
  notifications: Array<{ id: number; message: string; read: boolean; createdAt: string }>;
  onSignOut: () => void;
}) {
  const queryClient = useQueryClient();
  const markRead = useMutation({
    mutationFn: async () => api.markNotificationsRead({ userId: account.id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", account.id] }),
  });
  const serviceNames = catalog.categories.flatMap((c) =>
    c.services.filter((s) => state?.serviceIds.includes(s.id)).map((s) => s.name),
  );
  const zoneNames = catalog.cities.flatMap((c) =>
    c.zones.filter((z) => state?.zoneIds.includes(z.id)).map((z) => `${z.name}, ${c.name}`),
  );
  return (
    <div className="anim-rise space-y-5">
      <Card className="p-4">
        <p className="text-lg font-extrabold text-[var(--text)]">{state?.businessName ?? account.name}</p>
        <p className="text-sm text-[var(--dim)]">
          {account.name} · {account.phone} {account.isDemo ? <DemoBadge /> : null}
        </p>
        {state?.bio ? <p className="mt-2 text-sm text-[var(--text)]">{state.bio}</p> : null}
        <button type="button" className={`${ghostBtnCls} mt-3`} onClick={onSignOut}>
          Switch account
        </button>
      </Card>
      <div>
        <h3 className="mb-2 text-base font-extrabold text-[var(--text)]">Services you offer</h3>
        <div className="flex flex-wrap gap-2">
          {serviceNames.map((n) => (
            <span key={n} className="rounded-full bg-[#e1f4fa] px-3 py-1.5 text-sm font-semibold text-[#007ea6]">
              {n}
            </span>
          ))}
          {serviceNames.length === 0 ? <p className="text-sm text-[var(--dim)]">None recorded.</p> : null}
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-base font-extrabold text-[var(--text)]">Coverage areas</h3>
        <div className="flex flex-wrap gap-2">
          {zoneNames.map((n) => (
            <span key={n} className="rounded-full bg-white border border-[var(--border)] px-3 py-1.5 text-sm font-semibold text-[var(--text)]">
              {n}
            </span>
          ))}
          {zoneNames.length === 0 ? <p className="text-sm text-[var(--dim)]">None recorded.</p> : null}
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          To change services or coverage, contact support — changes are verified by the admin team.
        </p>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[var(--text)]">Notifications</h3>
          {notifications.some((n) => !n.read) ? (
            <button type="button" className="text-sm font-bold text-[#007ea6]" onClick={() => markRead.mutate()}>
              Mark all read
            </button>
          ) : null}
        </div>
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border px-4 py-3 text-sm ${
                n.read ? "border-[var(--border)] bg-white text-[var(--dim)]" : "border-[#a8dff0] bg-[#eaf8fc] font-medium text-[var(--text)]"
              }`}
            >
              <p>{n.message}</p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">{fmtDateTime(n.createdAt)}</p>
            </div>
          ))}
          {notifications.length === 0 ? (
            <p className="text-sm text-[var(--dim)]">No notifications yet. Assignment updates appear here in-app.</p>
          ) : null}
        </div>
      </div>
      <SupportForm userId={account.id} />
    </div>
  );
}

function ProviderJobDetail({
  bookingId,
  account,
  onBack,
}: {
  bookingId: number;
  account: Account;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const detailQ = useQuery({
    queryKey: ["booking", bookingId, account.id],
    queryFn: () => api.getBooking({ bookingId, actorId: account.id }),
  });
  const jobsQ = useQuery({
    queryKey: ["provider-jobs", account.id],
    queryFn: () => api.getProviderJobs({ userId: account.id }),
  });
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteDesc, setQuoteDesc] = useState("");
  const [completeNote, setCompleteNote] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const job = jobsQ.data?.jobs.find((j) => j.id === bookingId);
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["booking", bookingId, account.id] });
    queryClient.invalidateQueries({ queryKey: ["provider-jobs", account.id] });
    queryClient.invalidateQueries({ queryKey: ["provider-earnings", account.id] });
  };
  const opts = {
    onSuccess: invalidate,
    onError: (e: unknown) => setActionError(e instanceof Error ? e.message : String(e)),
  };
  const respond = useMutation({
    mutationFn: async (accept: boolean) => {
      if (!job) throw new Error("Assignment not loaded yet.");
      return api.providerRespond({ userId: account.id, assignmentId: job.assignmentId, accept });
    },
    ...opts,
  });
  const submitQuote = useMutation({
    mutationFn: async () => {
      const amount = Number(quoteAmount);
      if (!Number.isFinite(amount) || amount < 100) throw new Error("Enter a quote amount of at least PKR 100.");
      if (quoteDesc.trim().length < 3) throw new Error("Describe what the quote covers.");
      return api.providerSubmitQuote({
        userId: account.id,
        bookingId,
        amount: Math.round(amount),
        description: quoteDesc.trim(),
      });
    },
    ...opts,
  });
  const start = useMutation({
    mutationFn: async () => api.providerStartJob({ userId: account.id, bookingId }),
    ...opts,
  });
  const complete = useMutation({
    mutationFn: async () => {
      if (completeNote.trim().length < 3) throw new Error("Add a short completion note as evidence.");
      return api.providerCompleteJob({ userId: account.id, bookingId, note: completeNote.trim() });
    },
    ...opts,
  });

  if (detailQ.isPending) return <p className="text-sm text-[var(--dim)]">Loading job…</p>;
  if (detailQ.error || !detailQ.data) return <ErrorNote error={detailQ.error ?? "Job not found."} />;
  const d = detailQ.data;
  const b = d.booking;
  const busy = respond.isPending || submitQuote.isPending || start.isPending || complete.isPending;
  const left = job ? minutesLeft(job.expiresAt) : 0;

  return (
    <div className="anim-rise space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} className={ghostBtnCls} aria-label="Back to jobs">
          <ChevronLeft size={18} aria-hidden /> Back
        </button>
        <div>
          <h2 className="text-xl font-extrabold leading-tight text-[var(--text)]">{b.serviceName}</h2>
          <p className="text-sm text-[var(--dim)]">{b.ref} · {b.categoryName}</p>
        </div>
      </div>

      <Card className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[var(--dim)]">Status</span>
          <StatusPill status={b.status} />
        </div>
        <p className="text-sm text-[var(--text)]">{fmtScheduled(b.scheduledAt)}</p>
        <p className="text-sm text-[var(--text)]">Customer: <span className="font-bold">{b.customerName}</span></p>
        <p className="flex items-start gap-1.5 text-sm text-[var(--text)]">
          <MapPin size={15} className="mt-0.5 shrink-0" aria-hidden />
          {b.addressText ?? (
            <span>
              {b.zoneName}, {b.cityName} —{" "}
              <span className="font-semibold text-[#8a6d1f]">full address unlocks when you accept this job</span>
            </span>
          )}
        </p>
        {b.description ? <p className="text-sm text-[var(--dim)]">“{b.description}”</p> : null}
        {b.pricingType === "fixed" ? (
          <p className="pkr text-sm font-bold text-[#007ea6]">Fixed price: {pkr(b.agreedAmount ?? 0)}</p>
        ) : (
          <p className="text-sm font-bold text-[#8a6d1f]">
            Quote-based{b.agreedAmount != null ? ` — accepted quote: ${pkr(b.agreedAmount)}` : ""}
          </p>
        )}
      </Card>

      {b.status === "assigned" && job?.assignmentStatus === "active" ? (
        <Card className="space-y-3 border-[#d4af37] p-4">
          <h3 className="font-extrabold text-[var(--text)]">New job request</h3>
          <p className="flex items-center gap-1.5 text-sm font-bold text-[#8a6d1f]">
            <Clock3 size={16} aria-hidden />
            {left > 0 ? `${left} minutes left to accept` : "The accept window has closed or is closing"}
          </p>
          <p className="text-sm text-[var(--dim)]">
            If you decline or the window expires, the booking returns to the dispatch queue — no penalty
            is recorded in this pilot.
          </p>
          <div className="flex gap-2">
            <button type="button" className={`${mintBtnCls} flex-1`} disabled={busy} onClick={() => respond.mutate(true)}>
              Accept job
            </button>
            <button type="button" className={dangerBtnCls} disabled={busy} onClick={() => respond.mutate(false)}>
              Decline
            </button>
          </div>
        </Card>
      ) : null}

      {b.status === "accepted" && b.pricingType === "quote" ? (
        <Card className="space-y-3 p-4">
          <h3 className="font-extrabold text-[var(--text)]">Send your quote</h3>
          <p className="text-sm text-[var(--dim)]">
            Inspect the job, then quote the full price. The customer must accept before you start work.
          </p>
          <div>
            <label htmlFor="quote-amount" className={labelCls}>Quote amount (PKR)</label>
            <input
              id="quote-amount"
              {...FIELDS.providerSubmitQuote.amount}
              type="number"
              inputMode="numeric"
              className={inputCls}
              value={quoteAmount}
              onChange={(e) => setQuoteAmount(e.target.value)}
              placeholder="e.g. 6500"
            />
          </div>
          <div>
            <label htmlFor="quote-desc" className={labelCls}>What does it cover?</label>
            <textarea
              id="quote-desc"
              {...FIELDS.providerSubmitQuote.description}
              className={inputCls}
              rows={3}
              value={quoteDesc}
              onChange={(e) => setQuoteDesc(e.target.value)}
              placeholder="Parts, labour, warranty…"
            />
          </div>
          <button type="button" className={`${primaryBtnCls} w-full`} disabled={busy} onClick={() => submitQuote.mutate()}>
            Send quote to customer
          </button>
        </Card>
      ) : null}

      {b.status === "quote_pending" && d.quote ? (
        <Card className="p-4">
          <p className="font-bold text-[var(--text)]">Quote sent — waiting for the customer</p>
          <p className="pkr mt-1 text-xl font-extrabold text-[#007ea6]">{pkr(d.quote.amount)}</p>
          <p className="text-sm text-[var(--dim)]">{d.quote.description}</p>
          <p className="mt-2 text-sm font-medium text-[#8a6d1f]">
            You cannot start work until the customer accepts this quote.
          </p>
        </Card>
      ) : null}

      {(b.status === "accepted" && b.pricingType === "fixed") || b.status === "quote_approved" ? (
        <button type="button" className={`${mintBtnCls} w-full`} disabled={busy} onClick={() => start.mutate()}>
          <Play size={18} aria-hidden /> Start work
        </button>
      ) : null}

      {b.status === "in_progress" ? (
        <Card className="space-y-3 p-4">
          <h3 className="font-extrabold text-[var(--text)]">Finish the job</h3>
          <div>
            <label htmlFor="complete-note" className={labelCls}>Completion note (evidence)</label>
            <textarea
              id="complete-note"
              {...FIELDS.providerCompleteJob.note}
              className={inputCls}
              rows={3}
              value={completeNote}
              onChange={(e) => setCompleteNote(e.target.value)}
              placeholder="What was done, parts fitted, readings taken…"
            />
          </div>
          <button type="button" className={`${primaryBtnCls} w-full`} disabled={busy} onClick={() => complete.mutate()}>
            Mark job complete
          </button>
          <p className="text-sm text-[var(--dim)]">
            The booking completes only after the customer confirms (or the dispatcher resolves it).
          </p>
        </Card>
      ) : null}

      {b.status === "completed_pending" ? (
        <p className="rounded-xl bg-[#fbf3d5] px-4 py-3 text-sm font-medium text-[#8a6d1f]">
          You marked this complete. Waiting for the customer to confirm — your earnings are recorded at
          confirmation.
        </p>
      ) : null}
      {b.status === "completed" ? (
        <p className="rounded-xl bg-[#e1f4fa] px-4 py-3 text-sm font-semibold text-[#007ea6]">
          Completed. Check the Earnings tab for the recorded gross, fee and net.
        </p>
      ) : null}
      {b.status === "cancelled" ? (
        <p className="rounded-xl bg-[#fdf3ec] px-4 py-3 text-sm text-[#9a3412]">
          This booking was cancelled{b.cancelReason ? `: ${b.cancelReason}` : ""}.
        </p>
      ) : null}

      {actionError ? <ErrorNote error={actionError} /> : null}

      <div>
        <h3 className="mb-3 text-base font-extrabold text-[var(--text)]">Job history</h3>
        <Timeline detail={d} />
      </div>
      <p className="flex items-center gap-1.5 text-xs text-[var(--dim)]">
        <Clock3 size={13} aria-hidden /> Last updated {fmtDateTime(d.events[d.events.length - 1]?.createdAt ?? new Date().toISOString())}
      </p>
    </div>
  );
}
