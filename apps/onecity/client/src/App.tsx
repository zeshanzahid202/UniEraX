import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
BadgeCheck,
Building2,
ChevronRight,
Clock3,
ShieldAlert,
Sparkles,
UserRound,
Wrench,
} from "lucide-react";
import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { CustomerApp } from "./customer";
import { ProviderApp } from "./provider";
import { AdminApp } from "./admin";
import {
Card,
DemoBadge,
ErrorNote,
ghostBtnCls,
inputCls,
labelCls,
mintBtnCls,
primaryBtnCls,
type Account,
type Catalog,
} from "./shared";

const FIELDS = actionFields<typeof Actions>();
const SESSION_KEY = "onecity-session-user-id";

export function App() {
  const queryClient = useQueryClient();
  const bootstrapQ = useQuery({ queryKey: ["bootstrap"], queryFn: () => api.getBootstrap({}) });
  const accountsQ = useQuery({ queryKey: ["accounts"], queryFn: () => api.getAccounts({}) });
  const [userId, setUserId] = useState<number | null>(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? Number(raw) : null;
  });

  const accounts = accountsQ.data?.accounts ?? [];
  const account = accounts.find((a) => a.id === userId) ?? null;

  useEffect(() => {
    if (userId != null && accountsQ.data && !account) {
      localStorage.removeItem(SESSION_KEY);
      setUserId(null);
    }
  }, [userId, accountsQ.data, account]);

  const signIn = (id: number) => {
    localStorage.setItem(SESSION_KEY, String(id));
    setUserId(id);
    queryClient.invalidateQueries();
  };
  const signOut = () => {
    localStorage.removeItem(SESSION_KEY);
    setUserId(null);
  };

  if (bootstrapQ.isPending || accountsQ.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6">
        <p className="text-base font-semibold text-[var(--dim)]">Loading OneCity…</p>
      </div>
    );
  }
  if (bootstrapQ.error || !bootstrapQ.data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <ErrorNote error={bootstrapQ.error ?? "Could not load the catalog."} />
      </div>
    );
  }
  const catalog = bootstrapQ.data;

  if (account) {
    if (account.role === "customer")
      return <CustomerApp account={account} catalog={catalog} onSignOut={signOut} />;
    if (account.role === "provider")
      return <ProviderApp account={account} catalog={catalog} onSignOut={signOut} />;
    return <AdminApp account={account} catalog={catalog} onSignOut={signOut} />;
  }

  return (
    <AccountPicker
      accounts={accounts}
      catalog={catalog}
      onSignIn={signIn}
    />
  );
}

function AccountPicker({
  accounts,
  catalog,
  onSignIn,
}: {
  accounts: Account[];
  catalog: Catalog;
  onSignIn: (id: number) => void;
}) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"pick" | "customer" | "provider">("pick");
  const [seedError, setSeedError] = useState<string | null>(null);
  const seed = useMutation({
    mutationFn: async () => api.seedDemo({}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["bootstrap"] });
    },
    onError: (e) => setSeedError(e instanceof Error ? e.message : String(e)),
  });

  const customers = accounts.filter((a) => a.role === "customer");
  const providers = accounts.filter((a) => a.role === "provider");
  const admins = accounts.filter((a) => a.role === "admin");

  return (
    <div className="anim-fade mx-auto min-h-screen w-full max-w-xl bg-[var(--bg)] px-4 pb-12 pt-8">
      <div className="text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-[#080a0f] text-[#00d9ff] shadow-[0_18px_36px_-12px_rgba(8,10,15,0.55)] ring-1 ring-[#d4af37]/60">
          <Building2 size={32} aria-hidden />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text)]">OneCity</h1>
        <p className="mx-auto mt-2 max-w-sm text-base text-[var(--dim)]">
          Book verified local electricians, plumbers and AC technicians — request, track, confirm and
          review, all in one app.
        </p>
        <p className="mx-auto mt-3 max-w-sm rounded-xl bg-[#fdf8e7] px-3.5 py-2.5 text-sm font-medium text-[#8a6d1f]">
          Pilot build (MVP). Payments are cash on completion — no online payment. Not yet
          production-ready.
        </p>
      </div>

      {mode === "customer" ? (
        <CustomerRegister
          onDone={onSignIn}
          onBack={() => setMode("pick")}
        />
      ) : mode === "provider" ? (
        <ProviderOnboard catalog={catalog} onDone={onSignIn} onBack={() => setMode("pick")} />
      ) : (
        <div className="mt-8 space-y-7">
          {accounts.length === 0 ? (
            <Card className="space-y-3 p-5 text-center">
              <Sparkles size={28} className="mx-auto text-[#d4af37]" aria-hidden />
              <h2 className="text-lg font-extrabold text-[var(--text)]">Start with the demo workspace</h2>
              <p className="text-sm text-[var(--dim)]">
                Loads the Bahawalpur pilot catalog (4 areas, 3 categories, 9 services), demo customer,
                provider and admin accounts, and one completed demo booking showing the full
                booking-to-commission flow. Everything from the demo is labeled DEMO.
              </p>
              {seedError ? <ErrorNote error={seedError} /> : null}
              <button
                type="button"
                className={`${mintBtnCls} w-full`}
                disabled={seed.isPending}
                onClick={() => seed.mutate()}
              >
                {seed.isPending ? "Setting up…" : "Load demo workspace"}
              </button>
            </Card>
          ) : (
            <>
              <AccountGroup title="Customer accounts" accounts={customers} onSignIn={onSignIn} />
              <AccountGroup title="Provider accounts" accounts={providers} onSignIn={onSignIn} />
              <AccountGroup title="Admin" accounts={admins} onSignIn={onSignIn} />
            </>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("customer")}
              className="rounded-2xl border border-[var(--border)] bg-white p-4 text-left shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[#0090b8] hover:shadow-[0_14px_30px_-18px_rgba(0,126,166,0.55)] active:scale-[0.99]"
            >
              <UserRound size={24} className="text-[#007ea6]" aria-hidden />
              <p className="mt-2 font-extrabold text-[var(--text)]">New customer</p>
              <p className="text-sm text-[var(--dim)]">Create an account and book a service.</p>
            </button>
            <button
              type="button"
              onClick={() => setMode("provider")}
              className="rounded-2xl border border-[var(--border)] bg-white p-4 text-left shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[#0090b8] hover:shadow-[0_14px_30px_-18px_rgba(0,126,166,0.55)] active:scale-[0.99]"
            >
              <Wrench size={24} className="text-[#007ea6]" aria-hidden />
              <p className="mt-2 font-extrabold text-[var(--text)]">Work with OneCity</p>
              <p className="text-sm text-[var(--dim)]">
                Apply as a provider. Jobs unlock after verification approval.
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AccountGroup({
  title,
  accounts,
  onSignIn,
}: {
  title: string;
  accounts: Account[];
  onSignIn: (id: number) => void;
}) {
  if (accounts.length === 0) return null;
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--dim)]">{title}</h2>
      <div className="space-y-2">
        {accounts.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onSignIn(a.id)}
            className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[#0090b8] hover:shadow-[0_14px_30px_-18px_rgba(0,126,166,0.55)] active:scale-[0.99]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e1f4fa] font-extrabold text-[#007ea6]">
              {a.name.charAt(0)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 font-bold text-[var(--text)]">
                {a.businessName ?? a.name}
                {a.isDemo ? <DemoBadge /> : null}
                {a.providerStatus === "approved" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e1f4fa] px-2 py-0.5 text-[11px] font-bold text-[#007ea6]">
                    <BadgeCheck size={12} aria-hidden /> Verified
                  </span>
                ) : a.providerStatus === "pending" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf3d5] px-2 py-0.5 text-[11px] font-bold text-[#8a6d1f]">
                    <Clock3 size={12} aria-hidden /> Pending verification
                  </span>
                ) : a.providerStatus === "rejected" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fde8e8] px-2 py-0.5 text-[11px] font-bold text-[#b42318]">
                    <ShieldAlert size={12} aria-hidden /> Rejected
                  </span>
                ) : null}
              </span>
              <span className="block truncate text-sm text-[var(--dim)]">
                {a.businessName ? `${a.name} · ` : ""}
                {a.phone}
              </span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        ))}
      </div>
    </section>
  );
}

function CustomerRegister({
  onDone,
  onBack,
}: {
  onDone: (id: number) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const register = useMutation({
    mutationFn: async () => {
      if (name.trim().length < 2) throw new Error("Please enter your full name.");
      if (phone.trim().length < 7) throw new Error("Please enter a valid phone number.");
      return api.registerCustomer({ name: name.trim(), phone: phone.trim() });
    },
    onSuccess: (res) => onDone(res.id),
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });
  return (
    <Card className="mt-8 space-y-4 p-5">
      <div>
        <h2 className="text-lg font-extrabold text-[var(--text)]">Create your customer account</h2>
        <p className="text-sm text-[var(--dim)]">
          This pilot uses name + phone sign-in (no password). Your address is only ever shared with
          the provider who accepts your job.
        </p>
      </div>
      <div>
        <label htmlFor="reg-name" className={labelCls}>Full name</label>
        <input
          id="reg-name"
          {...FIELDS.registerCustomer.name}
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Fatima Noor"
          autoComplete="name"
        />
      </div>
      <div>
        <label htmlFor="reg-phone" className={labelCls}>Phone number</label>
        <input
          id="reg-phone"
          {...FIELDS.registerCustomer.phone}
          className={inputCls}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="03xx-xxxxxxx"
          autoComplete="tel"
          inputMode="tel"
        />
      </div>
      {error ? <ErrorNote error={error} /> : null}
      <button type="button" className={`${primaryBtnCls} w-full`} disabled={register.isPending} onClick={() => register.mutate()}>
        {register.isPending ? "Creating…" : "Create account & start booking"}
      </button>
      <button type="button" className={`${ghostBtnCls} w-full`} onClick={onBack}>
        Back to accounts
      </button>
    </Card>
  );
}

function ProviderOnboard({
  catalog,
  onDone,
  onBack,
}: {
  catalog: Catalog;
  onDone: (id: number) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [business, setBusiness] = useState("");
  const [bio, setBio] = useState("");
  const [docLabel, setDocLabel] = useState("");
  const [serviceIds, setServiceIds] = useState<number[]>([]);
  const [zoneIds, setZoneIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const toggle = (list: number[], setList: (v: number[]) => void, id: number) =>
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const onboard = useMutation({
    mutationFn: async () => {
      if (name.trim().length < 2) throw new Error("Enter your full name.");
      if (phone.trim().length < 7) throw new Error("Enter a valid phone number.");
      if (business.trim().length < 2) throw new Error("Enter your business / trade name.");
      if (docLabel.trim().length < 3)
        throw new Error("Add a verification document reference (e.g. 'CNIC copy submitted').");
      if (serviceIds.length === 0) throw new Error("Select at least one service you offer.");
      if (zoneIds.length === 0) throw new Error("Select at least one area you cover.");
      return api.providerOnboard({
        name: name.trim(),
        phone: phone.trim(),
        businessName: business.trim(),
        bio: bio.trim(),
        docLabel: docLabel.trim(),
        serviceIds,
        zoneIds,
      });
    },
    onSuccess: (res) => onDone(res.id),
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });

  return (
    <Card className="mt-8 space-y-4 p-5">
      <div>
        <h2 className="text-lg font-extrabold text-[var(--text)]">Apply as a provider</h2>
        <p className="text-sm text-[var(--dim)]">
          Your application starts as <strong>pending verification</strong>. You will not see or
          receive jobs until the OneCity team approves your documents.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prov-name" className={labelCls}>Your full name</label>
          <input id="prov-name" {...FIELDS.providerOnboard.name} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="prov-phone" className={labelCls}>Phone number</label>
          <input id="prov-phone" {...FIELDS.providerOnboard.phone} className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="prov-business" className={labelCls}>Business / trade name</label>
        <input id="prov-business" {...FIELDS.providerOnboard.businessName} className={inputCls} value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="e.g. Ahmed Electric Works" />
      </div>
      <div>
        <label htmlFor="prov-bio" className={labelCls}>About your work</label>
        <textarea id="prov-bio" {...FIELDS.providerOnboard.bio} className={inputCls} rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Experience, certifications…" />
      </div>
      <div>
        <label htmlFor="prov-doc" className={labelCls}>Verification document reference</label>
        <input
          id="prov-doc"
          {...FIELDS.providerOnboard.docLabel}
          className={inputCls}
          value={docLabel}
          onChange={(e) => setDocLabel(e.target.value)}
          placeholder="e.g. CNIC copy + electrician licence submitted"
        />
        <p className="mt-1 text-sm text-[var(--dim)]">
          Private: this reference is visible only to the OneCity verification team — never to
          customers or other providers.
        </p>
      </div>
      <fieldset>
        <legend className={labelCls}>Services you offer</legend>
        <div className="space-y-3">
          {catalog.categories
            .filter((c) => c.enabled)
            .map((c) => (
              <div key={c.id}>
                <p className="mb-1 text-sm font-bold text-[var(--text)]">{c.name}</p>
                <div className="flex flex-wrap gap-2">
                  {c.services
                    .filter((s) => s.enabled)
                    .map((s) => (
                      <label
                        key={s.id}
                        className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                          serviceIds.includes(s.id)
                            ? "border-[#007ea6] bg-[#e1f4fa] text-[#007ea6]"
                            : "border-[var(--border)] bg-white text-[var(--text)]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#007ea6]"
                          checked={serviceIds.includes(s.id)}
                          onChange={() => toggle(serviceIds, setServiceIds, s.id)}
                        />
                        {s.name}
                      </label>
                    ))}
                </div>
              </div>
            ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={labelCls}>Areas you cover</legend>
        <div className="space-y-3">
          {catalog.cities
            .filter((c) => c.enabled)
            .map((c) => (
              <div key={c.id}>
                <p className="mb-1 text-sm font-bold text-[var(--text)]">{c.name}</p>
                <div className="flex flex-wrap gap-2">
                  {c.zones
                    .filter((z) => z.enabled)
                    .map((z) => (
                      <label
                        key={z.id}
                        className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                          zoneIds.includes(z.id)
                            ? "border-[#007ea6] bg-[#e1f4fa] text-[#007ea6]"
                            : "border-[var(--border)] bg-white text-[var(--text)]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#007ea6]"
                          checked={zoneIds.includes(z.id)}
                          onChange={() => toggle(zoneIds, setZoneIds, z.id)}
                        />
                        {z.name}
                      </label>
                    ))}
                </div>
              </div>
            ))}
        </div>
      </fieldset>
      {error ? <ErrorNote error={error} /> : null}
      <button type="button" className={`${primaryBtnCls} w-full`} disabled={onboard.isPending} onClick={() => onboard.mutate()}>
        {onboard.isPending ? "Submitting…" : "Submit application"}
      </button>
      <button type="button" className={`${ghostBtnCls} w-full`} onClick={onBack}>
        Back to accounts
      </button>
    </Card>
  );
}
