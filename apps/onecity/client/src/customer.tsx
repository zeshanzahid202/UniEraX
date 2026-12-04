import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
Bell,
CalendarClock,
ChevronLeft,
ClipboardList,
Compass,
Home,
MapPin,
MessageSquareWarning,
Paperclip,
Search,
Star,
UserRound,
} from "lucide-react";
import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import {
Card,
CategoryIcon,
DemoBadge,
EmptyState,
ErrorNote,
PriceBreakdown,
StatusPill,
Timeline,
dangerBtnCls,
fmtDateTime,
fmtScheduled,
ghostBtnCls,
inputCls,
labelCls,
mintBtnCls,
pkr,
primaryBtnCls,
type Account,
type BookingSummary,
type Catalog,
type Service,
} from "./shared";

const FIELDS = actionFields<typeof Actions>();

type Tab = "home" | "bookings" | "discover" | "profile";

export function CustomerApp({
  account,
  catalog,
  onSignOut,
}: {
  account: Account;
  catalog: Catalog;
  onSignOut: () => void;
}) {
  const [tab, setTab] = useState<Tab>("home");
  const [wizardService, setWizardService] = useState<Service | null>(null);
  const [openBookingId, setOpenBookingId] = useState<number | null>(null);
  const [discoverCategory, setDiscoverCategory] = useState<number | null>(null);

  const bookingsQ = useQuery({
    queryKey: ["customer-bookings", account.id],
    queryFn: () => api.getCustomerBookings({ customerId: account.id }),
  });
  const notificationsQ = useQuery({
    queryKey: ["notifications", account.id],
    queryFn: () => api.getNotifications({ userId: account.id }),
  });
  const unread = notificationsQ.data?.notifications.filter((n) => !n.read).length ?? 0;

  const enabledZones = catalog.cities.flatMap((c) =>
    c.zones.filter((z) => z.enabled).map((z) => ({ ...z, cityName: c.name })),
  );

  if (openBookingId != null) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-xl bg-[var(--bg)] px-4 pb-28 pt-4">
        <BookingDetail
          bookingId={openBookingId}
          account={account}
          catalog={catalog}
          onBack={() => setOpenBookingId(null)}
        />
      </div>
    );
  }

  if (wizardService) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-xl bg-[var(--bg)] px-4 pb-10 pt-4">
        <BookingWizard
          account={account}
          catalog={catalog}
          service={wizardService}
          zones={enabledZones}
          onCancel={() => setWizardService(null)}
          onDone={(bookingId) => {
            setWizardService(null);
            setOpenBookingId(bookingId);
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-xl bg-[var(--bg)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/90 px-4 pb-3 pt-4 shadow-[0_10px_30px_-24px_rgba(8,10,15,0.4)] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#007ea6]">OneCity</p>
            <p className="text-lg font-extrabold leading-tight text-[var(--text)]">
              Assalam-o-Alaikum, {account.name.split(" ")[0]}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {account.isDemo ? <DemoBadge /> : null}
            <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#e1f4fa] text-[#007ea6]">
              <Bell size={20} aria-hidden />
              {unread > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d4af37] px-1 text-[11px] font-bold text-[#080a0f] shadow-sm">
                  {unread}
                </span>
              ) : null}
            </span>
          </div>
        </div>
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#00d9ff] via-[#0090b8] to-[#d4af37]"
        />
      </header>

      <main className="px-4 pb-28 pt-4">
        {tab === "home" && (
          <HomeTab
            catalog={catalog}
            bookings={bookingsQ.data?.bookings ?? []}
            bookingsLoading={bookingsQ.isPending}
            onBook={(s) => setWizardService(s)}
            onOpenBooking={setOpenBookingId}
            onCategory={(id) => {
              setDiscoverCategory(id);
              setTab("discover");
            }}
          />
        )}
        {tab === "discover" && (
          <DiscoverTab
            catalog={catalog}
            initialCategory={discoverCategory}
            onBook={(s) => setWizardService(s)}
          />
        )}
        {tab === "bookings" && (
          <div className="anim-rise space-y-3">
            <h2 className="text-xl font-extrabold text-[var(--text)]">My bookings</h2>
            {bookingsQ.isPending ? (
              <p className="text-sm text-[var(--dim)]">Loading your bookings…</p>
            ) : bookingsQ.error ? (
              <ErrorNote error={bookingsQ.error} />
            ) : (bookingsQ.data?.bookings.length ?? 0) === 0 ? (
              <EmptyState
                title="No bookings yet"
                body="Pick a service from Home or Discover and your bookings will appear here with live status."
              />
            ) : (
              bookingsQ.data?.bookings.map((b) => (
                <BookingRow key={b.id} booking={b} onOpen={() => setOpenBookingId(b.id)} />
              ))
            )}
          </div>
        )}
        {tab === "profile" && (
          <ProfileTab account={account} catalog={catalog} onSignOut={onSignOut} />
        )}
      </main>

      <nav
        aria-label="Customer"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border)] bg-white/95 pb-safe shadow-[0_-12px_30px_-24px_rgba(8,10,15,0.45)] backdrop-blur"
      >
        <div className="mx-auto grid max-w-xl grid-cols-4">
          <TabButton active={tab === "home"} label="Home" icon={<Home size={22} />} onClick={() => setTab("home")} />
          <TabButton active={tab === "bookings"} label="Bookings" icon={<ClipboardList size={22} />} onClick={() => setTab("bookings")} />
          <TabButton active={tab === "discover"} label="Discover" icon={<Compass size={22} />} onClick={() => setTab("discover")} />
          <TabButton active={tab === "profile"} label="Profile" icon={<UserRound size={22} />} onClick={() => setTab("profile")} badge={unread} />
        </div>
      </nav>
    </div>
  );
}

function TabButton({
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

export function BookingRow({
  booking,
  onOpen,
}: {
  booking: BookingSummary;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="block w-full rounded-2xl border border-[var(--border)] bg-white p-4 text-left shadow-[0_1px_2px_rgba(8,10,15,0.05),0_16px_36px_-24px_rgba(8,10,15,0.28)] transition hover:border-[#0090b8] hover:shadow-[0_18px_38px_-22px_rgba(0,126,166,0.5)] active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-[var(--text)]">{booking.serviceName}</p>
          <p className="text-sm text-[var(--dim)]">
            {booking.ref} · {booking.zoneName}, {booking.cityName}
          </p>
        </div>
        <StatusPill status={booking.status} />
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--dim)]">
        <CalendarClock size={15} aria-hidden /> {fmtScheduled(booking.scheduledAt)}
      </p>
      {booking.providerBusiness ? (
        <p className="mt-1 text-sm font-medium text-[var(--text)]">
          Provider: {booking.providerBusiness}
        </p>
      ) : null}
      {booking.isDemo ? (
        <p className="mt-2">
          <DemoBadge />
        </p>
      ) : null}
    </button>
  );
}

function HomeTab({
  catalog,
  bookings,
  bookingsLoading,
  onBook,
  onOpenBooking,
  onCategory,
}: {
  catalog: Catalog;
  bookings: BookingSummary[];
  bookingsLoading: boolean;
  onBook: (s: Service) => void;
  onOpenBooking: (id: number) => void;
  onCategory: (id: number) => void;
}) {
  const [zoneId, setZoneId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const zones = catalog.cities.flatMap((c) =>
    c.zones.filter((z) => z.enabled).map((z) => ({ ...z, cityName: c.name })),
  );
  const activeZone = zones.find((z) => z.id === zoneId) ?? zones[0];
  const upcoming = bookings.find(
    (b) => !["completed", "cancelled"].includes(b.status),
  );
  const services = catalog.categories
    .filter((c) => c.enabled)
    .flatMap((c) => c.services.filter((s) => s.enabled).map((s) => ({ ...s, categoryName: c.name })));
  const filtered = search.trim()
    ? services.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.categoryName.toLowerCase().includes(search.toLowerCase()),
      )
    : services;

  return (
    <div className="anim-rise space-y-5">
      <div>
        <label htmlFor="home-zone" className={labelCls}>
          <MapPin size={14} className="mr-1 inline" aria-hidden /> Your service area
        </label>
        <select
          id="home-zone"
          className={inputCls}
          value={activeZone?.id ?? ""}
          onChange={(e) => setZoneId(Number(e.target.value))}
        >
          {zones.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}, {z.cityName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="home-search" className={labelCls}>
          What do you need done?
        </label>
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
          <input
            id="home-search"
            className={`${inputCls} pl-10`}
            placeholder="Search services — e.g. AC service"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {upcoming ? (
        <div>
          <h2 className="mb-2 text-base font-extrabold text-[var(--text)]">Your next booking</h2>
          <BookingRow booking={upcoming} onOpen={() => onOpenBooking(upcoming.id)} />
        </div>
      ) : bookingsLoading ? (
        <p className="text-sm text-[var(--dim)]">Loading…</p>
      ) : null}

      <div>
        <h2 className="mb-2 text-base font-extrabold text-[var(--text)]">Categories</h2>
        <div className="grid grid-cols-3 gap-3">
          {catalog.categories
            .filter((c) => c.enabled)
            .map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onCategory(c.id)}
                className="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-white px-2 py-4 text-center shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[#0090b8] hover:shadow-[0_16px_32px_-20px_rgba(0,126,166,0.55)] active:scale-[0.97]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#e1f4fa] to-[#c9ecf9] text-[#007ea6] ring-1 ring-[#a8dff0]">
                  <CategoryIcon icon={c.icon} />
                </span>
                <span className="text-sm font-bold leading-tight text-[var(--text)]">{c.name}</span>
              </button>
            ))}
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-base font-extrabold text-[var(--text)]">
          {search.trim() ? "Search results" : "Popular services"}
        </h2>
        {filtered.length === 0 ? (
          <EmptyState
            title="No services match"
            body={`Nothing found for "${search}" in ${activeZone?.name ?? "your area"}. Try another search, or open a support ticket from your Profile.`}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((s) => (
              <ServiceCard key={s.id} service={s} onBook={() => onBook(s)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ServiceCard({
  service,
  onBook,
}: {
  service: Service & { categoryName?: string };
  onBook: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-[var(--text)]">{service.name}</p>
          {service.categoryName ? (
            <p className="text-xs font-semibold uppercase tracking-wide text-[#007ea6]">
              {service.categoryName}
            </p>
          ) : null}
        </div>
        {service.reviewCount > 0 && service.avgRating != null ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fbf3d5] px-2 py-1 text-xs font-bold text-[#8a6d1f]">
            <Star size={13} fill="currentColor" aria-hidden /> {service.avgRating} ({service.reviewCount})
          </span>
        ) : (
          <span className="rounded-full bg-[var(--surface-alt)] px-2 py-1 text-xs font-semibold text-[var(--dim)]">
            New service
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm text-[var(--dim)]">{service.description}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {service.pricingType === "fixed" ? (
          <span className="pkr font-extrabold text-[#007ea6]">{pkr(service.fixedPrice ?? 0)} fixed</span>
        ) : (
          <span className="font-extrabold text-[#8a6d1f]">
            Quote-based · from <span className="pkr">{pkr(service.estimateFrom ?? 0)}</span>
          </span>
        )}
        <span className="text-[var(--dim)]">≈ {service.durationMin} min</span>
      </div>
      {expanded ? (
        <div className="mt-3 space-y-1.5 rounded-xl bg-[var(--surface-alt)] px-3.5 py-3 text-sm">
          {service.inclusions ? (
            <p>
              <span className="font-semibold text-[var(--text)]">Included: </span>
              {service.inclusions}
            </p>
          ) : null}
          {service.exclusions ? (
            <p>
              <span className="font-semibold text-[var(--text)]">Not included: </span>
              {service.exclusions}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="mt-3 flex gap-2">
        <button type="button" className={`${primaryBtnCls} flex-1`} onClick={onBook}>
          Book this service
        </button>
        <button
          type="button"
          className={ghostBtnCls}
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Hide details" : "Details"}
        </button>
      </div>
    </Card>
  );
}

function DiscoverTab({
  catalog,
  initialCategory,
  onBook,
}: {
  catalog: Catalog;
  initialCategory: number | null;
  onBook: (s: Service) => void;
}) {
  const [categoryId, setCategoryId] = useState<number | null>(initialCategory);
  const [search, setSearch] = useState("");
  const categories = catalog.categories.filter((c) => c.enabled);
  const services = categories
    .filter((c) => categoryId == null || c.id === categoryId)
    .flatMap((c) => c.services.filter((s) => s.enabled).map((s) => ({ ...s, categoryName: c.name })))
    .filter(
      (s) =>
        !search.trim() ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()),
    );
  return (
    <div className="anim-rise space-y-4">
      <h2 className="text-xl font-extrabold text-[var(--text)]">Discover services</h2>
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
        <input
          aria-label="Search services"
          className={`${inputCls} pl-10`}
          placeholder="Search all services"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => setCategoryId(null)}
          className={`rounded-full px-4 py-2 text-sm font-bold ${
            categoryId == null ? "bg-[#007ea6] text-white" : "bg-white text-[var(--text)] border border-[var(--border)]"
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryId(c.id)}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              categoryId === c.id ? "bg-[#007ea6] text-white" : "bg-white text-[var(--text)] border border-[var(--border)]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>
      {services.length === 0 ? (
        <EmptyState title="No services found" body="No enabled services match this filter right now." />
      ) : (
        <div className="space-y-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} onBook={() => onBook(s)} />
          ))}
        </div>
      )}
    </div>
  );
}

function BookingWizard({
  account,
  catalog,
  service,
  zones,
  onCancel,
  onDone,
}: {
  account: Account;
  catalog: Catalog;
  service: Service;
  zones: Array<{ id: number; name: string; cityName: string }>;
  onCancel: () => void;
  onDone: (bookingId: number) => void;
}) {
  const queryClient = useQueryClient();
  const addressesQ = useQuery({
    queryKey: ["addresses", account.id],
    queryFn: () => api.listAddresses({ customerId: account.id }),
  });
  const [addressMode, setAddressMode] = useState<"saved" | "new">("new");
  const [savedAddressId, setSavedAddressId] = useState<number | null>(null);
  const [label, setLabel] = useState("Home");
  const [zoneId, setZoneId] = useState<number>(zones[0]?.id ?? 0);
  const [addressText, setAddressText] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const savedAddresses = addressesQ.data?.addresses ?? [];
  const chosenSaved = savedAddresses.find((a) => a.id === savedAddressId) ?? savedAddresses[0];

  const create = useMutation({
    mutationFn: async () => {
      let finalZone = zoneId;
      let finalAddress = addressText.trim();
      if (addressMode === "saved" && chosenSaved) {
        finalZone = chosenSaved.zoneId;
        finalAddress = chosenSaved.addressText;
      } else {
        if (finalAddress.length < 8) {
          throw new Error("Please enter your full address (street, house number, area).");
        }
        await api.addAddress({
          customerId: account.id,
          label: label.trim() || "Home",
          zoneId: finalZone,
          addressText: finalAddress,
        });
      }
      if (!date || !time) throw new Error("Please pick a preferred date and time.");
      return api.createBooking({
        customerId: account.id,
        serviceId: service.id,
        zoneId: finalZone,
        addressText: finalAddress,
        scheduledAt: `${date}T${time}`,
        description: description.trim(),
        attachmentName: attachmentName || undefined,
      });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["customer-bookings", account.id] });
      queryClient.invalidateQueries({ queryKey: ["addresses", account.id] });
      onDone(res.id);
    },
    onError: (e) => setFormError(e instanceof Error ? e.message : String(e)),
  });

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="anim-rise space-y-5">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onCancel} className={ghostBtnCls} aria-label="Back to services">
          <ChevronLeft size={18} aria-hidden /> Back
        </button>
        <h2 className="text-xl font-extrabold text-[var(--text)]">Book: {service.name}</h2>
      </div>

      <PriceBreakdown
        pricingType={service.pricingType}
        fixedPrice={service.fixedPrice}
        estimateFrom={service.estimateFrom}
        commissionRate={catalog.commissionRate}
      />

      <Card className="space-y-4 p-4">
        <h3 className="font-extrabold text-[var(--text)]">Where & when</h3>
        {savedAddresses.length > 0 ? (
          <div className="flex gap-2" role="group" aria-label="Address choice">
            <button
              type="button"
              onClick={() => setAddressMode("saved")}
              className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-bold ${addressMode === "saved" ? "bg-[#007ea6] text-white" : "border border-[var(--border)] bg-white text-[var(--text)]"}`}
            >
              Saved address
            </button>
            <button
              type="button"
              onClick={() => setAddressMode("new")}
              className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-bold ${addressMode === "new" ? "bg-[#007ea6] text-white" : "border border-[var(--border)] bg-white text-[var(--text)]"}`}
            >
              New address
            </button>
          </div>
        ) : null}

        {addressMode === "saved" && savedAddresses.length > 0 ? (
          <div>
            <label htmlFor="wiz-saved" className={labelCls}>Saved addresses</label>
            <select
              id="wiz-saved"
              className={inputCls}
              value={chosenSaved?.id ?? ""}
              onChange={(e) => setSavedAddressId(Number(e.target.value))}
            >
              {savedAddresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} — {a.addressText} ({a.zoneName})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="wiz-label" className={labelCls}>Address label</label>
              <input id="wiz-label" {...FIELDS.addAddress.label} className={inputCls} value={label} onChange={(e) => setLabel(e.target.value)} />
            </div>
            <div>
              <label htmlFor="wiz-zone" className={labelCls}>Service area</label>
              <select id="wiz-zone" className={inputCls} value={zoneId} onChange={(e) => setZoneId(Number(e.target.value))}>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}, {z.cityName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="wiz-address" className={labelCls}>Full address</label>
              <textarea
                id="wiz-address"
                {...FIELDS.createBooking.addressText}
                className={inputCls}
                rows={2}
                placeholder="House, street, block, nearby landmark"
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
              />
              <p className="mt-1 text-sm text-[var(--dim)]">
                Privacy: your full address is only shared with the provider who accepts your job —
                never with unassigned providers.
              </p>
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="wiz-date" className={labelCls}>Preferred date</label>
            <input id="wiz-date" type="date" min={today} className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label htmlFor="wiz-time" className={labelCls}>Preferred time</label>
            <input id="wiz-time" type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="wiz-desc" className={labelCls}>Describe the problem</label>
          <textarea
            id="wiz-desc"
            {...FIELDS.createBooking.description}
            className={inputCls}
            rows={3}
            placeholder="e.g. Kitchen tap leaks constantly, worse at night…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="wiz-file" className={labelCls}>
            <Paperclip size={14} className="mr-1 inline" aria-hidden /> Photo reference (optional)
          </label>
          <input
            id="wiz-file"
            type="file"
            accept="image/*"
            className="block w-full text-sm text-[var(--dim)] file:mr-3 file:rounded-lg file:border-0 file:bg-[#e1f4fa] file:px-3 file:py-2 file:font-semibold file:text-[#007ea6]"
            onChange={(e) => setAttachmentName(e.target.files?.[0]?.name ?? "")}
          />
          <p className="mt-1 text-sm text-[var(--dim)]">
            In this pilot the file name is saved with your request — show the photo to your provider on site.
          </p>
        </div>
      </Card>

      <div className="rounded-xl border border-[#ebd894] bg-[#fdf8e7] px-4 py-3 text-sm text-[#8a6d1f]">
        <p className="font-bold">Cancellation & refund policy</p>
        <p className="mt-1">{catalog.cancellationPolicy}</p>
        <p className="mt-1">{catalog.refundPolicy}</p>
      </div>

      {formError ? <ErrorNote error={formError} /> : null}
      <button
        type="button"
        className={`${mintBtnCls} w-full`}
        disabled={create.isPending}
        onClick={() => {
          setFormError(null);
          create.mutate();
        }}
      >
        {create.isPending ? "Sending request…" : "Confirm booking request"}
      </button>
      <p className="text-center text-sm text-[var(--dim)]">
        Payment is cash on completion in this pilot — no online payment is taken or claimed.
      </p>
    </div>
  );
}

function BookingDetail({
  bookingId,
  account,
  catalog,
  onBack,
}: {
  bookingId: number;
  account: Account;
  catalog: Catalog;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const detailQ = useQuery({
    queryKey: ["booking", bookingId, account.id],
    queryFn: () => api.getBooking({ bookingId, actorId: account.id }),
  });
  const [cancelReason, setCancelReason] = useState("");
  const [issueReason, setIssueReason] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["booking", bookingId, account.id] });
    queryClient.invalidateQueries({ queryKey: ["customer-bookings", account.id] });
  };
  const mutationOpts = {
    onSuccess: invalidate,
    onError: (e: unknown) => setActionError(e instanceof Error ? e.message : String(e)),
  };
  const acceptQuote = useMutation({
    mutationFn: async () => api.acceptQuote({ bookingId, customerId: account.id }),
    ...mutationOpts,
  });
  const rejectQuote = useMutation({
    mutationFn: async () => api.rejectQuote({ bookingId, customerId: account.id }),
    ...mutationOpts,
  });
  const confirm = useMutation({
    mutationFn: async () => api.confirmCompletion({ bookingId, customerId: account.id }),
    ...mutationOpts,
  });
  const report = useMutation({
    mutationFn: async () => {
      if (issueReason.trim().length < 3) throw new Error("Please describe the issue briefly.");
      return api.reportIssue({ bookingId, customerId: account.id, reason: issueReason.trim() });
    },
    ...mutationOpts,
  });
  const cancel = useMutation({
    mutationFn: async () => {
      if (cancelReason.trim().length < 3) throw new Error("Please give a cancellation reason.");
      return api.cancelBooking({ bookingId, actorId: account.id, reason: cancelReason.trim() });
    },
    ...mutationOpts,
  });
  const review = useMutation({
    mutationFn: async () =>
      api.submitReview({ bookingId, customerId: account.id, rating, text: reviewText.trim() }),
    ...mutationOpts,
  });

  if (detailQ.isPending) return <p className="text-sm text-[var(--dim)]">Loading booking…</p>;
  if (detailQ.error || !detailQ.data) return <ErrorNote error={detailQ.error ?? "Booking not found."} />;
  const d = detailQ.data;
  const b = d.booking;
  const busy = acceptQuote.isPending || rejectQuote.isPending || confirm.isPending || report.isPending || cancel.isPending || review.isPending;

  return (
    <div className="anim-rise space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} className={ghostBtnCls} aria-label="Back to bookings">
          <ChevronLeft size={18} aria-hidden /> Back
        </button>
        <div>
          <h2 className="text-xl font-extrabold leading-tight text-[var(--text)]">{b.serviceName}</h2>
          <p className="text-sm text-[var(--dim)]">
            {b.ref} · {b.categoryName} {b.isDemo ? <DemoBadge /> : null}
          </p>
        </div>
      </div>

      <Card className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[var(--dim)]">Status</span>
          <StatusPill status={b.status} />
        </div>
        <p className="flex items-center gap-1.5 text-sm text-[var(--text)]">
          <CalendarClock size={15} aria-hidden /> {fmtScheduled(b.scheduledAt)}
        </p>
        <p className="flex items-start gap-1.5 text-sm text-[var(--text)]">
          <MapPin size={15} className="mt-0.5 shrink-0" aria-hidden />
          {b.addressText ?? `${b.zoneName}, ${b.cityName}`}
        </p>
        {b.providerBusiness ? (
          <p className="text-sm text-[var(--text)]">
            Provider: <span className="font-bold">{b.providerBusiness}</span>
            {b.providerName ? ` (${b.providerName})` : ""}
          </p>
        ) : (
          <p className="text-sm text-[var(--dim)]">A provider is being matched by the OneCity team.</p>
        )}
        {b.description ? <p className="text-sm text-[var(--dim)]">“{b.description}”</p> : null}
        {b.attachmentName ? (
          <p className="flex items-center gap-1.5 text-sm text-[var(--dim)]">
            <Paperclip size={14} aria-hidden /> {b.attachmentName}
          </p>
        ) : null}
        {b.completionNote ? (
          <p className="rounded-lg bg-[var(--surface-alt)] px-3 py-2 text-sm">
            <span className="font-semibold">Completion note: </span>
            {b.completionNote}
          </p>
        ) : null}
      </Card>

      <PriceBreakdown
        pricingType={b.pricingType}
        agreedAmount={b.agreedAmount}
        commissionRate={b.commissionRate ?? catalog.commissionRate}
      />

      {b.status === "quote_pending" && d.quote ? (
        <Card className="space-y-3 border-[#d4af37] p-4">
          <h3 className="font-extrabold text-[var(--text)]">Quote from {d.quote.providerName}</h3>
          <p className="pkr text-2xl font-extrabold text-[#007ea6]">{pkr(d.quote.amount)}</p>
          <p className="text-sm text-[var(--text)]">{d.quote.description}</p>
          <p className="text-sm font-medium text-[#8a6d1f]">
            Work will not start until you accept this quote. If you reject it, the provider may send a
            revised quote, or you can cancel.
          </p>
          <div className="flex gap-2">
            <button type="button" className={`${primaryBtnCls} flex-1`} disabled={busy} onClick={() => acceptQuote.mutate()}>
              Accept quote
            </button>
            <button type="button" className={dangerBtnCls} disabled={busy} onClick={() => rejectQuote.mutate()}>
              Reject
            </button>
          </div>
        </Card>
      ) : null}

      {b.status === "completed_pending" ? (
        <Card className="space-y-3 border-[#d4af37] p-4">
          <h3 className="font-extrabold text-[var(--text)]">Is the work complete?</h3>
          <p className="text-sm text-[var(--dim)]">
            The provider marked this job complete. Confirm to finish the booking — this is when the
            provider's earnings and the platform commission are recorded.
          </p>
          <button type="button" className={`${mintBtnCls} w-full`} disabled={busy} onClick={() => confirm.mutate()}>
            Confirm completion
          </button>
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <label htmlFor="issue-reason" className={labelCls}>
              <MessageSquareWarning size={14} className="mr-1 inline" aria-hidden /> Or report an issue
            </label>
            <textarea
              id="issue-reason"
              {...FIELDS.reportIssue.reason}
              className={inputCls}
              rows={2}
              placeholder="What is wrong with the work?"
              value={issueReason}
              onChange={(e) => setIssueReason(e.target.value)}
            />
            <button type="button" className={`${dangerBtnCls} w-full`} disabled={busy} onClick={() => report.mutate()}>
              Report issue — send to dispatcher
            </button>
          </div>
        </Card>
      ) : null}

      {b.status === "completed" && !d.review ? (
        <Card className="space-y-3 p-4">
          <h3 className="font-extrabold text-[var(--text)]">Rate your experience</h3>
          <div className="flex gap-1" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n === 1 ? "" : "s"}`}
                onClick={() => setRating(n)}
                className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--surface-alt)]"
              >
                <Star
                  size={26}
                  className={n <= rating ? "fill-[#d4af37] text-[#d4af37]" : "text-[#cbd8e3]"}
                  aria-hidden
                />
              </button>
            ))}
          </div>
          <textarea
            aria-label="Review text"
            {...FIELDS.submitReview.text}
            className={inputCls}
            rows={2}
            placeholder="How was the work? (optional)"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />
          <button type="button" className={`${primaryBtnCls} w-full`} disabled={busy} onClick={() => review.mutate()}>
            Submit review
          </button>
          <p className="text-sm text-[var(--dim)]">One review per completed booking.</p>
        </Card>
      ) : null}

      {b.status === "completed" && d.review ? (
        <Card className="p-4">
          <p className="flex items-center gap-1.5 font-bold text-[var(--text)]">
            Your review: {d.review.rating} <Star size={15} className="fill-[#d4af37] text-[#d4af37]" aria-hidden />
          </p>
          {d.review.text ? <p className="mt-1 text-sm text-[var(--dim)]">“{d.review.text}”</p> : null}
        </Card>
      ) : null}

      {d.payment ? (
        <Card className="p-4 text-sm">
          <p className="font-bold text-[var(--text)]">Payment record</p>
          <p className="mt-1 text-[var(--dim)]">
            {d.payment.method === "cash" ? "Cash paid on completion" : "Sandbox record (test mode — no real money moved)"}
            {" — "}
            <span className="pkr font-bold text-[var(--text)]">{pkr(d.payment.amount)}</span>
            {d.payment.status === "refunded" ? " · Refunded" : ""}
            {d.payment.reference ? ` · ${d.payment.reference}` : ""}
          </p>
        </Card>
      ) : null}

      {!["completed", "cancelled"].includes(b.status) ? (
        <Card className="space-y-2 p-4">
          <h3 className="font-extrabold text-[var(--text)]">Cancel this booking</h3>
          <p className="text-sm text-[var(--dim)]">{catalog.cancellationPolicy}</p>
          <label htmlFor="cancel-reason" className={labelCls}>Reason</label>
          <input
            id="cancel-reason"
            {...FIELDS.cancelBooking.reason}
            className={inputCls}
            placeholder="Why are you cancelling?"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
          <button type="button" className={`${dangerBtnCls} w-full`} disabled={busy} onClick={() => cancel.mutate()}>
            Cancel booking
          </button>
        </Card>
      ) : null}

      {b.status === "cancelled" && b.cancelReason ? (
        <p className="rounded-xl bg-[#fdf3ec] px-4 py-3 text-sm text-[#9a3412]">
          Cancelled. Reason: {b.cancelReason}
        </p>
      ) : null}
      {b.status === "disputed" ? (
        <p className="rounded-xl bg-[#fde8e8] px-4 py-3 text-sm font-medium text-[#b42318]">
          This booking is with the dispatcher for resolution.
          {b.disputeReason ? ` Issue: ${b.disputeReason}` : ""}
        </p>
      ) : null}

      {actionError ? <ErrorNote error={actionError} /> : null}

      <div>
        <h3 className="mb-3 text-base font-extrabold text-[var(--text)]">Status history</h3>
        <Timeline detail={d} />
      </div>

      <SupportForm userId={account.id} bookingId={bookingId} />
    </div>
  );
}

export function SupportForm({
  userId,
  bookingId,
}: {
  userId: number;
  bookingId?: number;
}) {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = useMutation({
    mutationFn: async () => {
      if (subject.trim().length < 3 || message.trim().length < 3)
        throw new Error("Please add a subject and a short message.");
      return api.createTicket({
        userId,
        bookingId,
        subject: subject.trim(),
        message: message.trim(),
      });
    },
    onSuccess: () => {
      setSent(true);
      setSubject("");
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : String(e)),
  });
  return (
    <Card className="space-y-3 p-4">
      <h3 className="font-extrabold text-[var(--text)]">Contact support</h3>
      {sent ? (
        <p className="rounded-lg bg-[#e1f4fa] px-3 py-2 text-sm font-semibold text-[#007ea6]">
          Ticket sent. The support team can see it in the admin console.
        </p>
      ) : null}
      <div>
        <label htmlFor={`ticket-subject-${bookingId ?? "general"}`} className={labelCls}>Subject</label>
        <input
          id={`ticket-subject-${bookingId ?? "general"}`}
          {...FIELDS.createTicket.subject}
          className={inputCls}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Provider has not arrived"
        />
      </div>
      <div>
        <label htmlFor={`ticket-message-${bookingId ?? "general"}`} className={labelCls}>Message</label>
        <textarea
          id={`ticket-message-${bookingId ?? "general"}`}
          {...FIELDS.createTicket.message}
          className={inputCls}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what happened…"
        />
      </div>
      {error ? <ErrorNote error={error} /> : null}
      <button type="button" className={`${primaryBtnCls} w-full`} disabled={create.isPending} onClick={() => create.mutate()}>
        {create.isPending ? "Sending…" : "Send support ticket"}
      </button>
    </Card>
  );
}

function ProfileTab({
  account,
  catalog,
  onSignOut,
}: {
  account: Account;
  catalog: Catalog;
  onSignOut: () => void;
}) {
  const queryClient = useQueryClient();
  const addressesQ = useQuery({
    queryKey: ["addresses", account.id],
    queryFn: () => api.listAddresses({ customerId: account.id }),
  });
  const notificationsQ = useQuery({
    queryKey: ["notifications", account.id],
    queryFn: () => api.getNotifications({ userId: account.id }),
  });
  const [label, setLabel] = useState("");
  const [zoneId, setZoneId] = useState<number>(0);
  const [addressText, setAddressText] = useState("");
  const [addrError, setAddrError] = useState<string | null>(null);
  const zones = catalog.cities.flatMap((c) =>
    c.zones.filter((z) => z.enabled).map((z) => ({ ...z, cityName: c.name })),
  );
  const addAddr = useMutation({
    mutationFn: async () => {
      if (addressText.trim().length < 8) throw new Error("Enter the full address first.");
      return api.addAddress({
        customerId: account.id,
        label: label.trim() || "Address",
        zoneId: zoneId || (zones[0]?.id ?? 0),
        addressText: addressText.trim(),
      });
    },
    onSuccess: () => {
      setLabel("");
      setAddressText("");
      queryClient.invalidateQueries({ queryKey: ["addresses", account.id] });
    },
    onError: (e) => setAddrError(e instanceof Error ? e.message : String(e)),
  });
  const markRead = useMutation({
    mutationFn: async () => api.markNotificationsRead({ userId: account.id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", account.id] }),
  });
  const unread = notificationsQ.data?.notifications.some((n) => !n.read);

  return (
    <div className="anim-rise space-y-5">
      <Card className="p-4">
        <p className="text-lg font-extrabold text-[var(--text)]">{account.name}</p>
        <p className="text-sm text-[var(--dim)]">
          Customer · {account.phone} {account.isDemo ? <DemoBadge /> : null}
        </p>
        <button type="button" className={`${ghostBtnCls} mt-3`} onClick={onSignOut}>
          Switch account
        </button>
      </Card>

      <div>
        <h3 className="mb-2 text-base font-extrabold text-[var(--text)]">Saved addresses</h3>
        <div className="space-y-2">
          {addressesQ.data?.addresses.map((a) => (
            <div key={a.id} className="rounded-xl border border-[var(--border)] bg-white px-4 py-3">
              <p className="text-sm font-bold text-[var(--text)]">
                {a.label} <span className="font-medium text-[var(--dim)]">· {a.zoneName}, {a.cityName}</span>
              </p>
              <p className="text-sm text-[var(--dim)]">{a.addressText}</p>
            </div>
          ))}
          {(addressesQ.data?.addresses.length ?? 0) === 0 ? (
            <p className="text-sm text-[var(--dim)]">No saved addresses yet — add one below or during booking.</p>
          ) : null}
        </div>
        <Card className="mt-3 space-y-3 p-4">
          <p className="font-bold text-[var(--text)]">Add an address</p>
          <div>
            <label htmlFor="addr-label" className={labelCls}>Label</label>
            <input id="addr-label" {...FIELDS.addAddress.label} className={inputCls} placeholder="Home, Office…" value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>
          <div>
            <label htmlFor="addr-zone" className={labelCls}>Service area</label>
            <select id="addr-zone" className={inputCls} value={zoneId || zones[0]?.id || ""} onChange={(e) => setZoneId(Number(e.target.value))}>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}, {z.cityName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="addr-text" className={labelCls}>Full address</label>
            <textarea id="addr-text" {...FIELDS.addAddress.addressText} className={inputCls} rows={2} value={addressText} onChange={(e) => setAddressText(e.target.value)} placeholder="House, street, block, landmark" />
          </div>
          {addrError ? <ErrorNote error={addrError} /> : null}
          <button type="button" className={`${primaryBtnCls} w-full`} disabled={addAddr.isPending} onClick={() => addAddr.mutate()}>
            Save address
          </button>
        </Card>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[var(--text)]">Notifications</h3>
          {unread ? (
            <button type="button" className="text-sm font-bold text-[#007ea6]" onClick={() => markRead.mutate()}>
              Mark all read
            </button>
          ) : null}
        </div>
        <div className="space-y-2">
          {notificationsQ.data?.notifications.map((n) => (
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
          {(notificationsQ.data?.notifications.length ?? 0) === 0 ? (
            <p className="text-sm text-[var(--dim)]">
              No notifications yet. Booking updates will appear here in-app (push/SMS are on the roadmap, not live).
            </p>
          ) : null}
        </div>
      </div>

      <SupportForm userId={account.id} />

      <div className="rounded-xl bg-[var(--surface-alt)] px-4 py-3 text-sm text-[var(--dim)]">
        <p className="font-bold text-[var(--text)]">Policies</p>
        <p className="mt-1">{catalog.cancellationPolicy}</p>
        <p className="mt-1">{catalog.refundPolicy}</p>
      </div>
    </div>
  );
}
