import { Suspense, lazy, useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import {
  Evidence,
  FOUNDER,
  PRODUCT_ACCENTS,
  PRODUCT_IMAGES,
  ResponsiveImg,
  SECTION_IMAGES,
  SERVICE_IMAGES,
  StatusBadge,
  UniEraXLogo,
  formatDate,
  founderImg,
  heroImg,
  type Product,
} from "./shared";
import { Tilt } from "./tilt";
import { ContactForm } from "./contact";
import { QSafePublicLaunch, QSafePublicSections, QSafeTeaser } from "./qsafe-public";
import { TeamSection } from "./team";
import {
  FutureSection,
  GatesRoadmap,
  StatusStrip,
  type PageKey,
} from "./home-blocks";

const QSafeLabsHub = lazy(async () => {
  const m = await import("../../../q-safe/QSafeLabsHub");
  return { default: m.QSafeLabsHub };
});

const BusinessOsDetail = lazy(async () => {
  const m = await import("./pages");
  return { default: m.BusinessOsDetail };
});

const CreatorDetail = lazy(async () => {
  const m = await import("./pages");
  return { default: m.CreatorDetail };
});

const FIELDS = actionFields<typeof Actions>();

type SiteInfo = ApiResponse<typeof api, "getSiteInfo">;

/* ---------------- forms ---------------- */

export function WaitlistForm({
  products,
  defaultInterest,
  heading,
}: {
  products: Product[];
  defaultInterest: string;
  heading?: string;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState(defaultInterest);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const join = useMutation({
    mutationFn: async () =>
      await api.joinWaitlist({
        name: name.trim(),
        email: email.trim(),
        interest,
        note: note.trim(),
      }),
    onSuccess: () => {
      setDone(true);
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Try again."),
  });

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (!email.trim()) return setError("Please enter your email.");
    join.mutate();
  }

  if (done) {
    return (
      <div className="arctic-panel rounded-2xl p-6 text-center">
        <p className="font-display text-lg font-bold text-[#080a0f]">
          You're on the list.
        </p>
        <p className="mt-2.5 text-[15.5px] leading-[1.7] text-[#131820]">
          Thank you, {name.split(" ")[0]}. You'll be among the first to know
          when this launches.
        </p>
        <button
          type="button"
          className="btn-ghost mt-4 rounded-xl px-4 py-2 text-sm font-semibold"
          onClick={() => {
            setDone(false);
            setName("");
            setEmail("");
            setNote("");
          }}
        >
          Add another signup
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="arctic-panel rounded-2xl p-6 sm:p-7" noValidate>
      {heading ? (
        <p className="font-display text-base font-bold tracking-wide text-[#080a0f]">{heading}</p>
      ) : null}
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`wl-name-${defaultInterest}`} className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
            Your name
          </label>
          <input
            id={`wl-name-${defaultInterest}`}
            className="field"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            {...FIELDS.joinWaitlist.name}
          />
        </div>
        <div>
          <label htmlFor={`wl-email-${defaultInterest}`} className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
            Email
          </label>
          <input
            id={`wl-email-${defaultInterest}`}
            className="field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...FIELDS.joinWaitlist.email}
          />
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor={`wl-interest-${defaultInterest}`} className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
          I'm interested in
        </label>
        <select
          id={`wl-interest-${defaultInterest}`}
          className="field"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
          aria-label="Product interest"
        >
          <option value="general">The whole UniEraX ecosystem</option>
          {products.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <label htmlFor={`wl-note-${defaultInterest}`} className="mb-1.5 block text-xs font-bold tracking-wide text-[#334155] uppercase">
          Anything you want first? <span className="font-normal normal-case">(optional)</span>
        </label>
        <textarea
          id={`wl-note-${defaultInterest}`}
          className="field"
          rows={2}
          placeholder="A feature, a use case, a question…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          {...FIELDS.joinWaitlist.note}
        />
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-semibold text-[#b91c1c]">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={join.isPending}
        className="btn-gold mt-5 w-full rounded-xl px-5 py-3 text-sm"
      >
        {join.isPending ? "Joining…" : "Join the Waitlist"}
      </button>
    </form>
  );
}

/* ---------------- chrome ---------------- */

/* Compact header: only four primary sections live in the bar — everything
   else slides in from the side panel. Headers are short; the sliding
   sections carry the rest. */

const PRIMARY_NAV: Array<{ id: string; label: string }> = [
  { id: "products", label: "Products" },
  { id: "qsafe", label: "Q-Safe" },
  { id: "marketplace", label: "Marketplace" },
  { id: "services", label: "Services" },
];

type DrawerLink =
  | { kind: "section"; id: string; label: string; hint: string }
  | { kind: "page"; page: PageKey; label: string; hint: string };

const DRAWER_GROUPS: Array<{ title: string; links: DrawerLink[] }> = [
  {
    title: "Explore",
    links: [
      { kind: "section", id: "ecosystem", label: "The Ecosystem", hint: "Three flagships, one UniEraX" },
      { kind: "section", id: "products", label: "Products", hint: "Business OS · Creator Engine · Q-Safe Research" },
      { kind: "section", id: "qsafe", label: "Q-Safe Research", hint: "Quantum-safe security — launching January 2027" },
      { kind: "page", page: "qsafe", label: "Q-Safe — Launching January 2027", hint: "What Q-Safe is, and when it launches — the research itself is private" },
      { kind: "page", page: "team", label: "Team Panel", hint: "The founder & the solar-system team" },
      { kind: "page", page: "contact", label: "Contact Form", hint: "The one UniEraX contact form — emailed straight to the founder" },
      { kind: "section", id: "future", label: "Future / On Hold", hint: "AI Hub · Marketplace · Cloud IDE · Sentinel · Academy" },
      { kind: "section", id: "roadmap", label: "Roadmap Gates", hint: "Seven gates from local review to scale" },
      { kind: "section", id: "journey", label: "The Journey", hint: "The recorded road so far" },
      { kind: "section", id: "team", label: "The Team", hint: "One sun — tap an orbit" },
    ],
  },
  {
    title: "Pages",
    links: [
      { kind: "page", page: "strategy", label: "Strategy & Blueprint", hint: "Intelligence Core · AIX-650 bots · stack · 7-phase roadmap" },
      { kind: "page", page: "brain", label: "Brain Blueprint", hint: "The AIX-650 local AI brain — research · proposed" },
      { kind: "page", page: "solutions", label: "Solutions & Industries", hint: "Ten Business OS industry presets" },
      { kind: "page", page: "research", label: "Research — Private", hint: "Founder only — the research panel sits behind the passcode" },
      { kind: "page", page: "developers", label: "Developers", hint: "Proposed API families — a design proposal" },
      { kind: "page", page: "pricing", label: "Pricing", hint: "Announced at launch — honestly" },
      { kind: "page", page: "hub", label: "UniEraX Hub", hint: "The ecosystem's front door — web prototype concept" },
      { kind: "page", page: "resources", label: "Resources", hint: "Blueprints, panels and proposals" },
      { kind: "page", page: "downloads", label: "Downloads", hint: "Nothing yet — and this page says so" },
    ],
  },
  {
    title: "Company",
    links: [
      { kind: "page", page: "about", label: "About UniEraX", hint: "Mission, vision, founder, philosophy" },
      { kind: "page", page: "services", label: "All 20 Services", hint: "Full catalog — AI, SEO, design, marketing, development" },
      { kind: "section", id: "about", label: "The Founder", hint: "Zeshan Zahid — founder & developer" },
      { kind: "section", id: "contact", label: "Contact", hint: "Talk to UniEraX directly" },
    ],
  },
  {
    title: "Policies",
    links: [
      { kind: "page", page: "privacy", label: "Privacy Policy", hint: "What is collected, and what never is" },
      { kind: "page", page: "terms", label: "Terms of Use", hint: "The terms for using this site" },
      { kind: "page", page: "disclosure", label: "Responsible Disclosure", hint: "Report a security issue the right way" },
      { kind: "page", page: "accessibility", label: "Accessibility", hint: "The accessibility commitment" },
      { kind: "page", page: "contribution", label: "Contribution Policy", hint: "How contributions are reviewed" },
    ],
  },
];

export function SiteHeader({
  onPage,
  onSection,
  onHome,
}: {
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onHome: () => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[rgba(244,247,250,0.12)] bg-[rgba(14,19,27,0.88)] pt-safe backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:gap-3">
          <button
            type="button"
            onClick={onHome}
            className="flex shrink-0 items-center gap-2.5"
            aria-label="UniEraX home"
          >
            <UniEraXLogo size={34} />
            <span className="font-display text-3d hidden text-base font-bold tracking-wide text-white min-[420px]:block">
              Uni<span className="text-3d-gold">EraX</span>
            </span>
          </button>
          <nav
            aria-label="Primary sections"
            className="ml-2 hidden items-center gap-0.5 md:flex lg:gap-1"
          >
            {PRIMARY_NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onSection(n.id)}
                className="rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap text-[#cbd5e1] transition hover:text-[#00d9ff] lg:px-3"
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onPage("contact")}
              className="btn-ghost hidden shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold md:block lg:px-4"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => onSection("waitlist")}
              className="btn-gold hidden shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm lg:block"
            >
              Join Waitlist
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label="Open all sections menu"
              className="btn-ghost flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold lg:px-4"
            >
              <span aria-hidden className="text-base leading-none text-[#00d9ff]">☰</span>
              <span className="hidden sm:inline">All Sections</span>
              <span className="sm:hidden">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="All site sections">
          <button
            type="button"
            aria-label="Close sections menu"
            onClick={() => setOpen(false)}
            className="drawer-scrim absolute inset-0 h-full w-full bg-[rgba(5,5,5,0.72)] backdrop-blur-sm"
          />
          <aside className="drawer-panel glass absolute top-0 right-0 flex h-full w-[min(88vw,380px)] flex-col overflow-y-auto border-l border-[rgba(255,195,0,0.25)] bg-[rgba(14,13,11,0.96)] p-5 pb-safe">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-3d text-base font-bold">
                Uni<span className="text-3d-gold">EraX</span>
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="btn-ghost flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--dim)]">
              A New Era. Unlimited Possibilities.
            </p>
            {DRAWER_GROUPS.map((g) => (
              <nav key={g.title} aria-label={g.title} className="mt-6">
                <p className="text-[11px] font-bold tracking-[0.24em] text-[#ffc300] uppercase">
                  {g.title}
                </p>
                <div className="mt-2.5 space-y-1.5">
                  {g.links.map((l) => (
                    <button
                      key={l.label}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        if (l.kind === "page") onPage(l.page);
                        else onSection(l.id);
                      }}
                      className="glass block w-full rounded-2xl px-4 py-3 text-left transition hover:border-[rgba(255,195,0,0.45)]"
                    >
                      <span className="font-display block text-sm font-bold">{l.label}</span>
                      <span className="mt-0.5 block text-xs text-[var(--dim)]">{l.hint}</span>
                    </button>
                  ))}
                </div>
              </nav>
            ))}
            <div className="mt-7 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onPage("contact");
                }}
                className="btn-gold block w-full rounded-xl px-5 py-3 text-center text-sm"
              >
                Get Started — Contact Us
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSection("waitlist");
                }}
                className="btn-ghost block w-full rounded-xl px-5 py-3 text-center text-sm font-bold"
              >
                Join the Waitlist
              </button>
              <p className="px-1 pt-1 text-center text-[11px] leading-relaxed text-[var(--dim)]">
                Founder admin access — and the private Research Panel —
                live in the footer, behind the founder passcode. Research
                is never public on this site.
              </p>
            </div>
            <p className="mt-auto pt-8 text-xs leading-relaxed text-[var(--dim)]">
              Founded by {FOUNDER.name} · {FOUNDER.location}
            </p>
          </aside>
        </div>
      ) : null}
    </>
  );
}

/* PRIVACY: the sliding band of Q-Safe's twenty research fields that used
   to run under the hero was REMOVED in the 2 Dec 2026 privacy redesign —
   research field names are private founder work and never appear on a
   public page. The hero is followed directly by the ecosystem section. */

function SectionHeading({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="sig-chip">{kicker}</p>
      <h2 className="t-section mt-3">{title}</h2>
      <span aria-hidden className="sig-underline mt-3" />
      {sub ? <p className="body-copy mt-4">{sub}</p> : null}
    </div>
  );
}

/* ---------------- product views ---------------- */

function ProductCard({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: (p: Product) => void;
}) {
  const img = PRODUCT_IMAGES[product.image_key];
  const accent = PRODUCT_ACCENTS[product.slug];
  return (
    <Tilt max={6} className="h-full rounded-3xl">
    <article className="glass group flex h-full flex-col overflow-hidden rounded-3xl">
      {accent ? (
        <div
          aria-hidden
          className="h-[3px] w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${accent.color}, transparent 75%)`,
          }}
        />
      ) : null}
      {img ? (
        <div className="relative h-44 overflow-hidden sm:h-52">
          <ResponsiveImg
            src={img}
            alt={`${product.name} — abstract glass visual`}
            width={680}
            height={380}
            sizes="(max-width: 768px) 680px, 420px"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,10,10,0.75)] to-transparent" />
          <div className="absolute bottom-3 left-4">
            <StatusBadge status={product.status} />
          </div>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[var(--dim)] uppercase">
          {accent ? (
            <span
              aria-hidden
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: accent.color }}
            />
          ) : null}
          {product.category}
          {accent ? (
            <span className="tracking-[0.08em] normal-case" style={{ color: accent.color }}>
              · {accent.label}
            </span>
          ) : null}
        </p>
        <h3 className="font-display mt-2 text-xl font-bold text-white">{product.name}</h3>
        <p className="mt-1.5 text-sm font-semibold text-[#cbd5e1]">{product.tagline}</p>
        <p className="body-copy mt-3 line-clamp-3">
          {product.description}
        </p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="text-[11px] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
            Pricing
          </span>
          <span className="font-display text-sm font-bold text-[#e5c453]">
            {product.price_label || "Announced at launch"}
          </span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-xs font-semibold text-[var(--dim)]">
            {product.waitlist_count > 0
              ? `${product.waitlist_count} on the waitlist`
              : "Waitlist open"}
          </span>
          <button
            type="button"
            onClick={() => onOpen(product)}
            className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            aria-label={`View ${product.name}`}
          >
            Explore →
          </button>
        </div>
      </div>
    </article>
    </Tilt>
  );
}

function ProductPage({
  product,
  products,
  onBack,
  onPage,
}: {
  product: Product;
  products: Product[];
  onBack: () => void;
  onPage: (p: PageKey) => void;
}) {
  const img = PRODUCT_IMAGES[product.image_key];
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <button
        type="button"
        onClick={onBack}
        className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← All products
      </button>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          {img ? (
            <Tilt max={5} className="rounded-3xl">
              <div className="glass overflow-hidden rounded-3xl">
                <ResponsiveImg
                  src={img}
                  alt={`${product.name} — abstract glass visual`}
                  eager
                  className="h-64 w-full object-cover sm:h-80"
                />
              </div>
            </Tilt>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <StatusBadge status={product.status} />
            <span className="text-xs font-bold tracking-[0.18em] text-[var(--dim)] uppercase">
              {product.category}
            </span>
            {PRODUCT_ACCENTS[product.slug] ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold"
                style={{
                  color: PRODUCT_ACCENTS[product.slug]?.color,
                  borderColor: `${PRODUCT_ACCENTS[product.slug]?.color}88`,
                }}
              >
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: PRODUCT_ACCENTS[product.slug]?.color }}
                />
                Sub-brand accent · {PRODUCT_ACCENTS[product.slug]?.label}
              </span>
            ) : null}
            {product.waitlist_count > 0 ? (
              <span className="text-xs font-semibold text-[var(--dim)]">
                {product.waitlist_count} already waiting
              </span>
            ) : null}
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-2 text-lg font-semibold text-[#cbd5e1]">{product.tagline}</p>
          <p className="body-copy mt-4">{product.description}</p>
          <p className="mt-5 flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
              Pricing
            </span>
            <span className="font-display text-base font-bold text-[#e5c453]">
              {product.price_label || "Announced at launch — no pre-orders, no sales yet"}
            </span>
          </p>
          {product.audience ? (
            <p className="body-copy mt-4">
              <span className="font-bold text-white">Built for: </span>
              <span>{product.audience}</span>
            </p>
          ) : null}
          {product.features.length > 0 ? (
            <div className="mt-7">
              <h2 className="font-display text-base font-bold text-white">What's inside</h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {product.features.map((f) => (
                  <li
                    key={f}
                    className="glass flex items-start gap-2.5 rounded-xl px-4 py-3 text-[15px] leading-[1.6] font-medium text-[#f1f5f9]"
                  >
                    <span aria-hidden className="mt-0.5 text-[#00d9ff]">◆</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="body-copy mb-3">
            {product.status === "live"
              ? "This product is live. Join the list for updates and early offers."
              : "This product hasn't launched yet — no sales, no pre-orders. Join the waitlist and you'll be first to know when it does."}
          </p>
          <WaitlistForm
            products={products}
            defaultInterest={product.slug}
            heading={`Waitlist — ${product.name}`}
          />
          <button
            type="button"
            onClick={() => onPage("contact")}
            className="btn-ghost mt-3 w-full rounded-xl px-5 py-3 text-sm font-bold"
          >
            Contact Us about {product.name}
          </button>
        </div>
      </div>
      {product.slug === "business-os" ? (
        <Suspense fallback={<div className="glass mt-10 rounded-2xl p-8 text-center body-copy">Loading Business OS specification…</div>}>
          <BusinessOsDetail />
        </Suspense>
      ) : null}
      {product.slug === "creator-engine" ? (
        <Suspense fallback={<div className="glass mt-10 rounded-2xl p-8 text-center body-copy">Loading Creator Engine workflow…</div>}>
          <CreatorDetail />
        </Suspense>
      ) : null}
      {product.slug === "q-safe-research" ? (
        /* Public product page matches the standalone Q-Safe page (launch panel,
           plain-language overview, principles, roadmap, FAQ, and educational labs).
           Private research fields/collaborators/blueprint stay behind the founder passcode. */
        <div className="mt-12 space-y-10">
          <QSafePublicLaunch onContact={() => onPage("contact")} />
          <QSafePublicSections onContact={() => onPage("contact")} />
          <Suspense
            fallback={
              <div className="glass rounded-2xl p-8 text-center body-copy">
                Loading Q-Safe educational laboratories…
              </div>
            }
          >
            <QSafeLabsHub />
          </Suspense>
        </div>
      ) : null}
    </main>
  );
}

/* ---------------- home sections ---------------- */

const PILLARS = [
  {
    title: "Business Software",
    body: "Systems that run real operations — Business OS brings CRM, inventory, accounting, POS and HR into one premium platform.",
    img: SECTION_IMAGES.pillarBusiness,
    alt: "A business team reviewing an analytics dashboard together — the operations Business OS is built to run",
  },
  {
    title: "Creator Tools",
    body: "AI that turns one long video into a week of content — Creator Engine handles clipping, captions and repurposing.",
    img: SECTION_IMAGES.pillarCreator,
    alt: "A creator being filmed in a professional studio — the production Creator Engine turns into a week of content",
  },
  {
    title: "Security Research",
    body: "Q-Safe Research works on the defensive side of the quantum era: post-quantum cryptography and quantum-safe security.",
    img: SECTION_IMAGES.pillarSecurity,
    alt: "The golden chandelier hardware of a real quantum computer — the machine Q-Safe Research prepares defences against",
  },
  {
    title: "Digital Services",
    body: "Client work that funds the mission — web, software, AI automation and SEO, delivered with the same craft as the products.",
    img: SECTION_IMAGES.pillarServices,
    alt: "A developer at work on dual monitors at night — the craft behind UniEraX client services",
  },
];

const WHY = [
  {
    title: "One ecosystem, not scattered tools",
    body: "Every UniEraX product is designed to connect — one account, one design language, one way of working across business, content and research.",
    img: SECTION_IMAGES.whyEcosystem,
    alt: "Earth at night wrapped in a glowing network — one connected ecosystem, not scattered tools",
  },
  {
    title: "Premium, but affordable",
    body: "Enterprise-grade polish without enterprise-grade pricing. UniEraX is built so small businesses and solo creators can afford serious software.",
    img: SECTION_IMAGES.whyPremium,
    alt: "A small shop owner running his business from a laptop at the counter — the people UniEraX pricing is built for",
  },
  {
    title: "Honest status, always",
    body: "If a product is Coming Soon, it says Coming Soon. No fake listings, no invented clients, no borrowed screenshots — what you see is what exists.",
    img: SECTION_IMAGES.whyHonest,
    alt: "A firm business handshake — honest status, kept like an agreement",
  },
  {
    title: "Founder-led, heavily automated",
    body: "UniEraX is built and run by its founder with automation doing the heavy lifting — so quality stays high and prices stay low.",
    img: SECTION_IMAGES.whyAutomated,
    alt: "Robotic arms assembling a machine intelligence core — automation doing the heavy lifting (illustration)",
  },
];


const JOURNEY = [
  {
    when: "The idea",
    title: "One ecosystem, not scattered tools",
    body: "The UniEraX idea is born from Zeshan's own work: businesses juggling separate tools for accounts, stock, customers and content, and creators losing hours to repetitive editing. One premium, affordable ecosystem — business software, creator AI and security research under one roof — becomes the founder vision he starts building toward.",
  },
  {
    when: "The craft years",
    title: "Python & full-stack foundations",
    body: "Six months of Python development and learning at Microtech, then six months of full-stack web development — React, Next.js, Node.js and SEO — at Intellix.",
  },
  {
    when: "Today",
    title: "Full-stack developer & SEO at Neffto IT Solutions",
    body: "Zeshan works at Neffto IT Solutions (as an employee — a separate identity from UniEraX) on full-stack development and SEO growth, while building his own products after hours.",
  },
  {
    when: "30 November 2026",
    title: "UniEraX goes public",
    body: "The UniEraX website launches: the full ecosystem, the strategy documents, waitlists and this journey — honest statuses and all. Q-Safe's research itself stays private founder work, behind his passcode.",
  },
  {
    when: "From November 2026 · target",
    title: "First products in development",
    body: "Business OS and Creator Engine move first, MVP-first. A planning target — it can move, and this page will say so.",
  },
  {
    when: "1 December 2026",
    title: "The AIX-500 registry & the own-brain decision",
    body: "The 500-bot AIX-500 registry (20 departments, draft — not deployed) becomes the agent architecture, and the founder decides the agents' brain will be built in-house on local open models: no external or paid APIs, no Google services. The Brain Blueprint and Strategy pages publish the agent-brain findings, labelled as research.",
  },
  {
    when: "2 December 2026",
    title: "AIX-650: 650 agents, voice management & the founder guide",
    body: "The registry grows to the AIX-650 (v0.2.0-draft): the original 500 bots unchanged, plus 150 new draft bots in six new departments — website SEO, content & posting, website design, website QA & debugging, browser research and browser operations. The Bots Workspace gains a Voice Assistant Management panel (per-agent voice flags, engine status, command log — the local engines are not installed yet, and nothing is shown as running) and a Settings & Guide dashboard that explains the whole system in plain words.",
  },
  {
    when: "January 2027 · target",
    title: "Q-Safe Research launches",
    body: "Q-Safe Research is planned to launch in January 2027 — its status until then is In Development. The research itself is private: it is never published on this public website.",
  },
  {
    when: "From January 2027 · target",
    title: "Early launch, product by product",
    body: "Waitlist members get access first as each product becomes genuinely ready.",
  },
  {
    when: "By November 2027 · target",
    title: "The broader ecosystem",
    body: "Marketplace open with real products, Q-Safe launched, divisions staffed orbit by orbit.",
  },
];

const CORE_SERVICE_HIGHLIGHTS = [
  {
    title: "AI Automation & Agents",
    tag: "AI & Automation",
    body: "Custom workflows, support assistants trained on your docs (RAG), and inbox/data automation built with human oversight.",
    img: SERVICE_IMAGES["service-ai"],
  },
  {
    title: "Web, SaaS & Mobile Apps",
    tag: "Web & Software",
    body: "Fast React / Next.js websites, custom admin dashboards, e-commerce stores, REST APIs, and cross-platform apps.",
    img: SERVICE_IMAGES["service-web"],
  },
  {
    title: "ERP & Business Systems",
    tag: "Business Systems",
    body: "Tailored CRM, inventory, accounting, POS, pharmacy ERP, and defensive website security audits.",
    img: SERVICE_IMAGES["business-os"],
  },
  {
    title: "SEO, Growth & Brand Design",
    tag: "Growth & Design",
    body: "Technical 20-point SEO, content systems, UI/UX interfaces, brand identity, and short-form video repurposing.",
    img: SERVICE_IMAGES["service-design"],
  },
];

/* Quick-jump section bar for the single unified Home page (replaces the
   hidden 6-view pager so every section stays visible and scannable). */
const HOME_SECTIONS = [
  { id: "top", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "qsafe", label: "Q-Safe" },
  { id: "services", label: "Services" },
  { id: "roadmap", label: "Roadmap" },
  { id: "about", label: "Founder & Team" },
  { id: "waitlist", label: "Join & Contact" },
] as const;

function NextDirectionBar({
  label,
  targetId,
  actionLabel,
}: {
  label: string;
  targetId: string;
  actionLabel: string;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(244,247,250,0.1)] bg-[rgba(22,29,40,0.55)] px-5 py-3.5">
        <span className="font-mono text-xs text-[#94a3b8]">Next step · {label}</span>
        <a
          href={`#${targetId}`}
          className="text-sm font-bold text-[#00d9ff] transition hover:text-[#bdf4ff]"
        >
          {actionLabel} ↓
        </a>
      </div>
    </div>
  );
}

export function SiteView({
  products,
  siteInfo,
  selected,
  sectionRequest,
  onOpenProduct,
  onCloseProduct,
  onPage,
}: {
  products: Product[];
  siteInfo: SiteInfo | undefined;
  selected: Product | null;
  sectionRequest: { id: string; n: number } | null;
  onOpenProduct: (p: Product) => void;
  onCloseProduct: () => void;
  onPage: (p: PageKey) => void;
}) {
  const [activeJump, setActiveJump] = useState<string>("top");
  const [fullJourney, setFullJourney] = useState(false);

  useEffect(() => {
    if (!sectionRequest) return;
    setActiveJump(sectionRequest.id);
    const t = window.setTimeout(() => {
      document
        .getElementById(sectionRequest.id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
    return () => window.clearTimeout(t);
  }, [sectionRequest]);

  if (selected) {
    return (
      <ProductPage
        product={selected}
        products={products}
        onBack={onCloseProduct}
        onPage={onPage}
      />
    );
  }

  const marketplace = products.find((p) => p.slug === "digital-marketplace");
  const qsafe = products.find((p) => p.slug === "q-safe-research");
  const flagships = products.filter((p) => p.slug !== "digital-marketplace");

  function jumpTo(id: string) {
    setActiveJump(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main id="top">
      {/* Compact quick-jump strip (bar 2) */}
      <div className="mx-auto max-w-6xl px-4 pt-5">
        <nav
          aria-label="Page sections"
          className="glass flex flex-wrap gap-1.5 rounded-2xl p-1.5"
        >
          {HOME_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jumpTo(s.id)}
              className={`rounded-xl px-4 py-2 text-sm font-bold whitespace-nowrap transition ${
                activeJump === s.id
                  ? "btn-sig"
                  : "text-[var(--dim)] hover:text-[#e5c453]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-6 sm:pt-8">
        <div className="rise relative">
          <div className="hero-panel relative overflow-hidden rounded-[28px]">
            <ResponsiveImg
              src={heroImg}
              alt="Abstract frosted-glass towers with golden light — the UniEraX ecosystem visual"
              eager
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(14,19,27,0.92)_0%,rgba(16,22,32,0.78)_48%,rgba(16,22,32,0.42)_82%,rgba(16,22,32,0.28)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[rgba(14,19,27,0.85)] to-transparent" />
            <div className="hero-3d-stage relative px-6 pt-12 pb-10 sm:px-10 sm:pt-16 sm:pb-12 lg:px-14 lg:pt-20 lg:pb-14">
              <p className="hero-3d-sub text-xs font-bold tracking-[0.26em] text-[#e5c453] uppercase sm:text-[13px]">
                {siteInfo?.site_tagline || "Software Company · Ecosystem · Marketplace"}
              </p>
              <h1 className="font-display hero-3d-text text-3d mt-5 max-w-3xl text-[34px] leading-[1.14] font-bold text-white sm:text-5xl lg:text-[54px]">
                {siteInfo?.hero_heading || (
                  <>
                    A New Era.
                    <br />
                    <span className="text-3d-gold">Unlimited Possibilities.</span>
                  </>
                )}
              </h1>
              <p className="hero-3d-sub hero-copy mt-5 max-w-xl text-base leading-[1.72] text-[#f1f5f9] sm:text-[17px]">
                {siteInfo?.hero_sub ||
                  "UniEraX is a software ecosystem built in the open — Business OS, Creator Engine, and Q-Safe security research, labelled honestly."}
              </p>
              <div className="hero-3d-cta mt-8 flex flex-wrap gap-3">
                <a href="#waitlist" className="btn-gold rounded-xl px-7 py-3.5 text-base inline-flex items-center">
                  Join the Waitlist
                </a>
                <a href="#products" className="btn-ghost rounded-xl px-7 py-3.5 text-base font-bold inline-flex items-center">
                  Explore the Ecosystem
                </a>
              </div>
              <p className="hero-3d-sub mt-6 text-[13px] font-semibold text-[#cbd5e1]">
                Founded by {FOUNDER.name} · {FOUNDER.location}
              </p>
            </div>
          </div>
          <div aria-hidden className="float-chip absolute top-10 right-8 hidden lg:block">
            <span className="glass font-display block rounded-2xl px-4 py-2.5 text-xs font-bold text-[#e5c453]">
              ◆ Business OS
            </span>
          </div>
          <div aria-hidden className="float-chip float-chip-slow absolute right-16 bottom-16 hidden lg:block">
            <span className="glass font-display block rounded-2xl px-4 py-2.5 text-xs font-bold text-white">
              ◆ Q-Safe Research
            </span>
          </div>
        </div>
      </section>

      <StatusStrip />

      {/* Ecosystem Pillars */}
      <section id="ecosystem" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <SectionHeading
          kicker="The Ecosystem"
          title="Three flagships. One UniEraX."
          sub="Business software, creator AI, and quantum-safe research connected under one honest standard — funded by client engineering services."
        />
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {PILLARS.map((p, i) => (
            <Tilt key={p.title} max={6} className="h-full rounded-3xl">
              <article className="glass group flex h-full flex-col overflow-hidden rounded-3xl">
                <div className="relative h-44 shrink-0 overflow-hidden sm:h-48">
                  <ResponsiveImg
                    src={p.img}
                    alt={p.alt}
                    width={680}
                    height={380}
                    sizes="(max-width: 768px) 680px, 540px"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.94)] via-[rgba(8,10,15,0.22)] to-transparent" />
                  <span className="font-display absolute bottom-3 left-5 rounded-lg bg-[rgba(8,10,15,0.88)] px-2 py-1 text-sm font-bold text-[#e5c453]">
                    0{i + 1}
                  </span>
                </div>
                <div className="p-6 pt-5">
                  <h3 className="font-display text-lg font-bold text-white">{p.title}</h3>
                  <p className="body-copy mt-2.5">{p.body}</p>
                </div>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      <NextDirectionBar label="Flagship Products" targetId="products" actionLabel="Explore Flagship Products" />

      {/* Products */}
      <section id="products" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <SectionHeading
          kicker="Products"
          title="Three flagship products"
          sub="Real work, honest development statuses, and open waitlists — nothing is sold or released until quality gates pass."
        />
        {flagships.length === 0 ? (
          <div className="glass mt-7 rounded-3xl p-8 text-center">
            <p className="font-display text-base font-semibold">Catalog loading…</p>
            <p className="mt-2 text-sm text-[var(--dim)]">
              The product lineup will appear here in a moment.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {flagships.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={onOpenProduct} />
            ))}
          </div>
        )}
      </section>

      {/* Q-SAFE flagship teaser */}
      {qsafe ? <QSafeTeaser onOpen={() => onPage("qsafe")} /> : null}

      {/* Future / On hold */}
      <FutureSection marketplace={marketplace} />

      <NextDirectionBar label="Why UniEraX & Roadmap" targetId="roadmap" actionLabel="See Roadmap & Blueprint" />

      {/* Why UniEraX */}
      <section id="why" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <SectionHeading kicker="Why UniEraX" title="Built different, on purpose" />
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {WHY.map((w) => (
            <Tilt key={w.title} max={6} className="h-full rounded-3xl">
              <article className="glass group flex h-full flex-col overflow-hidden rounded-3xl">
                <div className="relative h-40 shrink-0 overflow-hidden">
                  <ResponsiveImg
                    src={w.img}
                    alt={w.alt}
                    width={680}
                    height={380}
                    sizes="(max-width: 768px) 680px, 540px"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.72)] to-transparent" />
                </div>
                <div className="p-6 pt-5">
                  <h3 className="font-display text-lg font-bold text-white">{w.title}</h3>
                  <p className="body-copy mt-2.5">{w.body}</p>
                </div>
              </article>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Roadmap Gates A–G */}
      <GatesRoadmap />

      {/* Blueprint Teaser */}
      <section id="blueprint" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-8" aria-label="Strategy and engineering blueprint">
        <Tilt max={4} className="rounded-3xl">
          <div className="glass-gold rounded-3xl p-6 sm:p-9">
            <div className="grid items-center gap-7 lg:grid-cols-[1.25fr_1fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="sig-chip">Strategy Document</span>
                  <Evidence kind="target" />
                </div>
                <h2 className="font-display mt-4 text-2xl font-bold text-white sm:text-3xl">
                  The complete strategy &amp; engineering blueprint
                </h2>
                <p className="body-copy mt-3 max-w-2xl">
                  Explore the planned Intelligence Core, 10 shared platform modules, AIX-650 draft architecture, stack choices, and 7-gate launch path — clearly labelled as planning scope.
                </p>
                <button
                  type="button"
                  onClick={() => onPage("strategy")}
                  className="btn-gold mt-5 rounded-xl px-6 py-3 text-sm"
                >
                  Read the full blueprint →
                </button>
              </div>
              <div className="relative min-h-52 overflow-hidden rounded-2xl border border-[rgba(255,195,0,0.22)] lg:min-h-64">
                <ResponsiveImg
                  src={SECTION_IMAGES.strategyBlueprint}
                  alt="A strategy blueprint spread on a dark desk with drafting tools"
                  width={680}
                  height={380}
                  sizes="(max-width: 768px) 680px, 500px"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.92)] via-[rgba(8,10,15,0.3)] to-transparent" />
                <span className="absolute bottom-3 left-4 rounded-md bg-[rgba(8,10,15,0.85)] px-2 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#f0ead8] uppercase">
                  Master blueprint · Planning scope
                </span>
              </div>
            </div>
          </div>
        </Tilt>
      </section>

      <NextDirectionBar label="Client Engineering & AI Services" targetId="services" actionLabel="See Core Service Highlights" />

      {/* Featured Services Highlights (full 20-service catalog lives on /services view) */}
      <section id="services" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            kicker="Work With Us"
            title="Core services — built to fund the mission"
            sub="Highlights of our 20 engineering, AI, ERP, SEO, and design capabilities — explore the full interactive catalog anytime."
          />
          <button
            type="button"
            onClick={() => onPage("services")}
            className="btn-gold shrink-0 rounded-xl px-5 py-3 text-sm"
          >
            View All 20 Services →
          </button>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_SERVICE_HIGHLIGHTS.map((srv) => (
            <article key={srv.title} className="glass group flex flex-col overflow-hidden rounded-3xl">
              {srv.img ? (
                <div className="relative h-36 shrink-0 overflow-hidden">
                  <ResponsiveImg
                    src={srv.img}
                    alt={`${srv.title} visual`}
                    width={680}
                    height={380}
                    sizes="(max-width: 768px) 680px, 320px"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.82)] to-transparent" />
                  <span className="absolute bottom-2.5 left-3.5 rounded-full border border-white/20 bg-[rgba(14,19,27,0.88)] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#00d9ff] uppercase">
                    {srv.tag}
                  </span>
                </div>
              ) : null}
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-base font-bold text-white">{srv.title}</h3>
                <p className="body-copy mt-2 text-sm leading-[1.65]">{srv.body}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[rgba(20,27,38,0.8)] px-5 py-4">
          <p className="text-sm text-[#cbd5e1]">
            Want deliverables, pricing guidance, and all <strong className="text-white">20 services</strong> by category?
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onPage("services")}
              className="btn-sig rounded-xl px-4 py-2 text-xs font-bold"
            >
              Browse Full 20-Service Catalog →
            </button>
            <a
              href="#contact"
              className="btn-ghost rounded-xl px-4 py-2 text-xs font-bold"
            >
              Start a Project
            </a>
          </div>
        </div>
      </section>

      {/* Announcements */}
      {siteInfo && siteInfo.announcements.length > 0 ? (
        <section id="updates" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
          <SectionHeading kicker="Updates" title="Latest from UniEraX" />
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {siteInfo.announcements.map((a) => (
              <Tilt key={a.id} max={5} className="h-full rounded-3xl">
                <article className="glass h-full rounded-3xl p-6">
                  <p className="text-xs font-bold text-[var(--dim)]">
                    {formatDate(a.created_at)}
                  </p>
                  <h3 className="font-display mt-1.5 text-base font-bold text-white">{a.title}</h3>
                  {a.body ? (
                    <p className="mt-2 body-copy">{a.body}</p>
                  ) : null}
                </article>
              </Tilt>
            ))}
          </div>
        </section>
      ) : null}

      <NextDirectionBar label="Founder Story & Team" targetId="about" actionLabel="Meet Zeshan & The Team" />

      {/* Founder */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <Tilt max={3} scale={1.004} className="rounded-[28px]">
          <div className="arctic-panel rounded-[28px] p-6 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <img
                  src={founderImg}
                  alt={`${FOUNDER.name} — founder of UniEraX`}
                  width={200}
                  height={200}
                  loading="lazy"
                  decoding="async"
                  className="tz-2 mb-5 h-28 w-28 rounded-full border-2 border-[#d4af37] object-cover shadow-[0_10px_28px_rgba(8,10,15,0.18)]"
                />
                <p className="text-xs font-bold tracking-[0.2em] text-[#334155] uppercase">
                  The Founder
                </p>
                <h2 className="font-display mt-2 text-2xl font-bold text-[#080a0f] sm:text-3xl">
                  {FOUNDER.name}
                </h2>
                <p className="mt-1 text-base font-bold text-[#9a7208]">{FOUNDER.role}</p>
                <p className="arctic-muted mt-1">{FOUNDER.location}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={FOUNDER.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold rounded-xl px-5 py-2.5 text-sm inline-flex items-center"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={FOUNDER.portfolio}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-bold inline-flex items-center"
                  >
                    Portfolio
                  </a>
                </div>
              </div>
              <div className="space-y-4">
                <p>
                  UniEraX is Zeshan Zahid's long-term founder vision: one affordable software ecosystem spanning business management, creator AI tools, and post-quantum security research.
                </p>
                <p>
                  With hands-on full-stack experience across React, Next.js, Node.js, SEO growth, AI automation, and pharmacy ERP systems, Zeshan builds UniEraX step by step in the open — keeping UniEraX cleanly separate from his employment at Neffto IT Solutions.
                </p>
                <p>
                  Everything here carries honest status labels: no invented clients, no fake live releases, and direct waitlist/founder contact until each product ships.
                </p>
              </div>
            </div>
          </div>
        </Tilt>
      </section>

      {/* Journey */}
      <section id="journey" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            kicker="The Journey"
            title="Key milestones — recorded, not decorated"
            sub="Real engineering steps first, target launch milestones labelled clearly as targets."
          />
          <button
            type="button"
            onClick={() => setFullJourney((v) => !v)}
            className="btn-ghost shrink-0 rounded-xl px-4 py-2 text-xs font-bold"
          >
            {fullJourney ? "Compact View" : `Show All ${JOURNEY.length} Milestones`}
          </button>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {(fullJourney ? JOURNEY : JOURNEY.filter((_, idx) => idx === 0 || idx === 2 || idx === 3 || idx === 7)).map((j, i) => (
            <article key={j.title} className="glass rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
                {i + 1}. {j.when}
              </p>
              <h3 className="font-display mt-1.5 text-base font-bold text-white">{j.title}</h3>
              <p className="body-copy mt-2 text-sm leading-[1.65]">{j.body}</p>
            </article>
          ))}
        </div>
      </section>

      <TeamSection />

      <NextDirectionBar label="Ready to Connect" targetId="waitlist" actionLabel="Join Waitlist or Send Message" />

      {/* Waitlist CTA */}
      <section id="waitlist" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div>
            <SectionHeading
              kicker="Waitlist"
              title="Be first when it launches"
              sub="Join the waitlist for the full ecosystem or pick a specific product — one email when your product is ready, zero spam."
            />
            <ul className="mt-5 space-y-3">
              <li className="body-copy flex gap-2.5">
                <span aria-hidden className="text-[#00d9ff]">◆</span>
                Early access before public launch
              </li>
              <li className="body-copy flex gap-2.5">
                <span aria-hidden className="text-[#00d9ff]">◆</span>
                Your feedback shapes the roadmap
              </li>
              <li className="body-copy flex gap-2.5">
                <span aria-hidden className="text-[#00d9ff]">◆</span>
                Honest updates as each gate passes
              </li>
            </ul>
          </div>
          <WaitlistForm products={products} defaultInterest="general" />
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-16">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div>
            <SectionHeading
              kicker="Contact"
              title="Talk to UniEraX"
              sub="This is the site's one contact form: your message saves directly to the panel and routes to Zeshan."
            />
            <div className="mt-5 space-y-3">
              <p className="body-copy">
                Email:{" "}
                <a
                  href={`mailto:${FOUNDER.email}`}
                  className="font-bold text-[#00d9ff] underline decoration-[rgba(0,217,255,0.4)] underline-offset-4"
                >
                  {FOUNDER.email}
                </a>
              </p>
              <p className="body-copy">
                LinkedIn:{" "}
                <a
                  href={FOUNDER.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#00d9ff] underline decoration-[rgba(0,217,255,0.4)] underline-offset-4"
                >
                  {FOUNDER.name}
                </a>
              </p>
              <p className="meta-label">{FOUNDER.location}</p>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}

export function SiteFooter({
  onAdmin,
  onPage,
  onSection,
  onHome,
  publicTheme = false,
}: {
  onAdmin: () => void;
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onHome: () => void;
  publicTheme?: boolean;
}) {
  const colTitle = publicTheme
    ? "text-[11px] font-bold tracking-[0.2em] text-[#e2e8f0] uppercase"
    : "text-[11px] font-bold tracking-[0.22em] text-[#ffc300] uppercase";
  const linkCls = publicTheme
    ? "flex w-full items-center py-1.5 text-left text-sm text-[#cbd5e1] transition hover:text-[#00d9ff]"
    : "block py-1 text-left text-sm text-[var(--dim)] transition hover:text-[#ffc300]";

  return (
    <footer
      className={
        publicTheme
          ? "relative border-t border-[rgba(244,247,250,0.12)] bg-[linear-gradient(180deg,#111722_0%,#0b0f16_55%)]"
          : "relative border-t border-[rgba(255,195,0,0.22)] bg-[linear-gradient(180deg,#12161f_0%,#0a0c11_45%)]"
      }
    >
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-8">
        {/* CTA strip — the same three calls to action close every page
            on the site, because this footer is the only footer. */}
        <div
          className={
            publicTheme
              ? "glass-gold mb-10 flex flex-col gap-4 rounded-3xl p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
              : "glass-gold mb-10 flex flex-col gap-4 rounded-3xl p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between"
          }
        >
          <div className="max-w-xl">
            <p
              className={
                publicTheme
                  ? "font-display text-lg font-bold text-white sm:text-xl"
                  : "font-display text-lg font-bold sm:text-xl"
              }
            >
              Start something with UniEraX
            </p>
            <p
              className={
                publicTheme
                  ? "body-copy mt-1.5"
                  : "mt-1 text-sm leading-relaxed text-[var(--dim)]"
              }
            >
              A project to build, a service to hire, or a place on a product
              waitlist — every road starts with the one contact form.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onPage("contact")}
              className="btn-gold rounded-xl px-5 py-3 text-sm"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => onSection("waitlist")}
              className="btn-sig rounded-xl px-5 py-3 text-sm"
            >
              Join the Waitlist
            </button>
            <button
              type="button"
              onClick={() => onPage("contact")}
              className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold"
            >
              Contact Us
            </button>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
          <div>
            <button
              type="button"
              onClick={onHome}
              className="flex items-center gap-2.5"
              aria-label="UniEraX home"
            >
              <UniEraXLogo size={38} />
              <span className="font-display text-base font-bold">
                Uni<span className="text-[#ffc300]">EraX</span>
              </span>
            </button>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--dim)]">
              A New Era. Unlimited Possibilities. Business software, creator
              AI and quantum-safe security — built by one founder, labelled
              honestly.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[var(--dim)]">
              Founded by {FOUNDER.name} · {FOUNDER.location}
              <br />
              <a href={`mailto:${FOUNDER.email}`} className="font-semibold text-[#ffc300]">
                {FOUNDER.email}
              </a>
            </p>
          </div>

          <nav aria-label="Products in footer">
            <p className={colTitle}>Products</p>
            <div className="mt-3">
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                Business OS
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                Creator Engine
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("qsafe")}>
                Q-Safe Research
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("future")}>
                Future / On Hold
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("pricing")}>
                Pricing
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("waitlist")}>
                Join the Waitlist
              </button>
            </div>
          </nav>

          <nav aria-label="Explore in footer">
            <p className={colTitle}>Explore</p>
            <div className="mt-3">
              <button type="button" className={linkCls} onClick={() => onPage("strategy")}>
                Strategy & Blueprint
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("brain")}>
                Brain Blueprint
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("solutions")}>
                Solutions & Industries
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("research")}>
                Research — Private
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("developers")}>
                Developers
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("hub")}>
                UniEraX Hub
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("resources")}>
                Resources
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("downloads")}>
                Downloads
              </button>
            </div>
          </nav>

          <nav aria-label="Company in footer">
            <p className={colTitle}>Company</p>
            <div className="mt-3">
              <button type="button" className={linkCls} onClick={() => onPage("about")}>
                About UniEraX
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("qsafe")}>
                Q-Safe — Launching January 2027
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("team")}>
                Team Panel
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("contact")}>
                Contact Form
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("journey")}>
                The Journey
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("team")}>
                The Team
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("services")}>
                All 20 Services
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("contact")}>
                Contact
              </button>
            </div>
          </nav>

          <nav aria-label="Governance in footer">
            <p className={colTitle}>Governance</p>
            <div className="mt-3">
              <button type="button" className={linkCls} onClick={() => onPage("privacy")}>
                Privacy Policy
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("terms")}>
                Terms of Use
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("disclosure")}>
                Responsible Disclosure
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("accessibility")}>
                Accessibility
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("contribution")}>
                Contribution Policy
              </button>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[rgba(255,255,255,0.07)] pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs leading-relaxed text-[var(--dim)]">
              Honest status: every UniEraX product is in development or
              research — nothing is launched or on sale. Figures shown as
              "Reported" come from the founder's local build reports and are
              not independently verified.
            </p>
            <p className="mt-2 text-xs text-[var(--dim)]">
              © 2026 UniEraX · Founded and built by {FOUNDER.name}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {/* The Researcher Panel has NO public entry: it opens only
                from inside the passcode-gated Admin Panel (privacy
                redesign, 2 Dec 2026). */}
            <button
              type="button"
              onClick={onAdmin}
              className="btn-sig rounded-xl px-4 py-2 text-sm"
              aria-label="Open the founder admin panel"
            >
              Admin Panel — Founder Only
            </button>
            <a
              href={FOUNDER.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
