import { Suspense, lazy, useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import {
  FOUNDER,
  PRODUCT_ACCENTS,
  PRODUCT_IMAGES,
  ResponsiveImg,
  SERVICE_IMAGES,
  StatusBadge,
  UniEraXLogo,
  founderImg,
  heroImg,
  type Product,
} from "./shared";
import { ContactForm } from "./contact";
import { QSafePublicLaunch, QSafePublicSections, QSafeTeaser } from "./qsafe-public";
import { TeamSection } from "./team";
import { SIX_PRODUCTS_SPEC } from "./products-data";
import {
  FutureSection,
  GatesRoadmap,
  PageSkeleton,
  StatusStrip,
  type PageKey,
} from "./home-blocks";

const ProductDetailSections = lazy(async () => {
  const m = await import("./product-pages");
  return { default: m.ProductDetailSections };
});

const QSafeLabsHub = lazy(async () => {
  const m = await import("../../../q-safe/QSafeLabsHub");
  return { default: m.QSafeLabsHub };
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
          <option value="q-safe-research">Q-Safe Research (Independent · Jan 2027)</option>
          <option value="careers">Careers &amp; Future Hiring Updates</option>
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

const PRIMARY_NAV: Array<{ id?: string; page?: PageKey; label: string }> = [
  { id: "products", label: "Products" },
  { id: "qsafe", label: "Q-Safe" },
  { id: "services", label: "Services" },
  { page: "careers", label: "Careers" },
  { page: "contact", label: "Contact Us" },
];

type DrawerLink =
  | { kind: "section"; id: string; label: string; hint: string }
  | { kind: "page"; page: PageKey; label: string; hint: string };

const DRAWER_GROUPS: Array<{ title: string; links: DrawerLink[] }> = [
  {
    title: "Explore",
    links: [
      { kind: "section", id: "products", label: "The 6 Products", hint: "Business OS · Creator Engine · OneCity · AURA SAFE · Trade OS · Trust Shield" },
      { kind: "page", page: "qsafe", label: "Q-Safe Research (Jan 2027)", hint: "Independent defensive research + interactive educational labs" },
      { kind: "page", page: "services", label: "All 20 Services", hint: "AI automation, React/Next.js apps, ERP, SEO & brand design" },
      { kind: "page", page: "careers", label: "Careers — Hiring Soon", hint: "Future team expansion & honest joining route (no invented roles)" },
      { kind: "page", page: "contact", label: "Contact Form", hint: "The one UniEraX contact form — emailed directly to the founder" },
    ],
  },
  {
    title: "Pages",
    links: [
      { kind: "page", page: "strategy", label: "Strategy & Blueprint", hint: "Core architecture, AIX-650 overview & 7 launch gates" },
      { kind: "page", page: "brain", label: "Brain Blueprint", hint: "The AIX-650 local AI brain — proposed architecture" },
      { kind: "page", page: "solutions", label: "Solutions & Industries", hint: "Ten Business OS industry presets" },
      { kind: "page", page: "developers", label: "Developers", hint: "Proposed API families — a design proposal" },
      { kind: "page", page: "pricing", label: "Pricing", hint: "Honest pre-launch & per-project service pricing" },
      { kind: "page", page: "hub", label: "UniEraX Hub", hint: "Unified status board across the 6 products" },
      { kind: "page", page: "resources", label: "Resources", hint: "Blueprints, panels and proposals" },
      { kind: "page", page: "downloads", label: "Downloads", hint: "Markdown product specifications" },
      { kind: "page", page: "research", label: "Research — Private", hint: "Founder only — research sits behind the passcode" },
    ],
  },
  {
    title: "Company",
    links: [
      { kind: "page", page: "about", label: "About UniEraX", hint: "Mission, vision, founder & honest status policy" },
      { kind: "page", page: "team", label: "Team Panel", hint: "Founder Zeshan Zahid & verified team structure" },
      { kind: "section", id: "roadmap", label: "Roadmap Gates", hint: "Seven gates from local review to scale" },
      { kind: "section", id: "contact", label: "Contact", hint: "Talk to UniEraX directly" },
    ],
  },
  {
    title: "Policies",
    links: [
      { kind: "page", page: "privacy", label: "Privacy Policy", hint: "What is collected, and what never is" },
      { kind: "page", page: "terms", label: "Terms of Use", hint: "Honest pre-launch status terms" },
      { kind: "page", page: "disclosure", label: "Responsible Disclosure", hint: "Report a security issue the right way" },
      { kind: "page", page: "accessibility", label: "Accessibility", hint: "Inclusive layout and contrast standards" },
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
      <header className="sticky top-0 z-40 border-b border-[rgba(212,175,55,0.22)] bg-[rgba(8,10,15,0.97)] pt-safe">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <button
            type="button"
            onClick={onHome}
            className="flex shrink-0 items-center gap-2.5"
            aria-label="UniEraX home"
          >
            <UniEraXLogo size={34} />
            <span className="font-display text-base font-bold tracking-wide text-white">
              Uni<span className="text-[#d4af37]">EraX</span>
            </span>
          </button>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-1 lg:flex lg:gap-2"
          >
            {PRIMARY_NAV.map((n) => (
              <button
                key={n.label}
                type="button"
                onClick={() => (n.page ? onPage(n.page) : n.id ? onSection(n.id) : undefined)}
                className="rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap text-[#e2e8f0] transition hover:text-[#00d9ff] lg:px-3"
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onSection("waitlist")}
              className="btn-gold hidden shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm sm:inline-flex sm:items-center"
            >
              Join Waitlist
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label="Open all sections menu"
              className="btn-ghost flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold"
            >
              <span aria-hidden className="text-base leading-none text-[#00d9ff]">☰</span>
              <span className="sr-only sm:not-sr-only">Menu</span>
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
            className="drawer-scrim absolute inset-0 h-full w-full bg-[rgba(5,5,5,0.82)]"
          />
          <aside className="drawer-panel glass absolute top-0 right-0 flex h-full w-[min(88vw,380px)] flex-col overflow-y-auto border-l border-[rgba(255,195,0,0.25)] bg-[rgba(14,13,11,0.96)] p-5 pb-safe">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-base font-bold text-white">
                Uni<span className="text-[#d4af37]">EraX</span>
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
                <p className="text-xs font-bold tracking-[0.24em] text-[#ffc300] uppercase">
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
              <p className="px-1 pt-1 text-center text-[13px] leading-relaxed text-[#a6b4c6]">
                Private research fields, collaborator rosters, and founder
                planning notes remain passcode-gated and never appear on public
                pages.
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

const PRODUCT_VISUAL_ALTS: Record<string, string> = {
  "business-os": "UniEraX Business OS — multi-panel enterprise dashboard showing revenue, CRM pipeline, inventory and invoice approval",
  "creator-engine": "UniEraX Creator Engine — video production studio with cinema camera, editing timeline, captions and content calendar",
  onecity: "OneCity by UniEraX — connected city skyline with local shops, delivery routes and map location pins",
  "aura-safe": "AURA SAFE by UniEraX — personal safety platform showing live location pin, protective aura and trusted guardian beacons",
  "trade-os": "UniEraX Trade OS — maritime container port, global trade route map and compliance approval dossier",
  "trust-shield": "UniEraX Trust Shield — safe checkout terminal, fraud-blocked alert and bilingual agreement inspection lens",
};

function ProductCard({
  product,
  onOpen,
  featured = false,
}: {
  product: Product;
  onOpen: (p: Product) => void;
  featured?: boolean;
}) {
  const img = PRODUCT_IMAGES[product.image_key];
  const accent = PRODUCT_ACCENTS[product.slug];
  const spec = SIX_PRODUCTS_SPEC[product.slug];

  if (featured) {
    return (
      <article className="glass card-lift group overflow-hidden rounded-3xl lg:grid lg:grid-cols-[1.1fr_1.15fr]">
        {img ? (
          <div className="relative h-56 overflow-hidden sm:h-64 lg:h-full">
            <ResponsiveImg
              src={img}
              alt={PRODUCT_VISUAL_ALTS[product.slug] ?? `${product.name} — platform visual`}
              width={1120}
              height={630}
              sizes="(max-width: 1024px) 100vw, 560px"
              className="product-visual-img h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.82)] via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              <StatusBadge status={product.status} />
              <span className="rounded-full border border-[rgba(212,175,55,0.45)] bg-[rgba(8,10,15,0.88)] px-3 py-1 font-mono text-xs font-bold text-[#e5c453] uppercase">
                Phase 1 Flagship
              </span>
            </div>
          </div>
        ) : null}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#a6b4c6] uppercase">
              {accent ? (
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: accent.color }}
                />
              ) : null}
              {product.category}
            </p>
            <h3 className="font-display mt-2 text-2xl font-bold text-white">{product.name}</h3>
            <p className="mt-1.5 text-base font-semibold text-[#e2e8f0]">{product.tagline}</p>
            <p className="body-copy mt-3">{product.description}</p>
            {product.features.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {product.features.slice(0, 4).map((f) => (
                  <span
                    key={f}
                    className="rounded-full border border-white/15 bg-[#0d121a] px-3 py-1 text-xs font-semibold text-[#c9d2dd]"
                  >
                    {f}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="text-[13px] font-semibold text-[#a6b4c6]">
              Waitlist open · Pre-launch
            </span>
            <button
              type="button"
              onClick={() => onOpen(product)}
              className="btn-gold rounded-xl px-5 py-2.5 text-sm"
              aria-label={`Explore ${product.name}`}
            >
              Open Business OS →
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="glass card-lift group flex h-full flex-col overflow-hidden rounded-3xl">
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
        <div className="relative h-44 overflow-hidden sm:h-48">
          <ResponsiveImg
            src={img}
            alt={PRODUCT_VISUAL_ALTS[product.slug] ?? `${product.name} — platform visual`}
            width={680}
            height={380}
            sizes="(max-width: 768px) 680px, 420px"
            className="product-visual-img h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.82)] via-transparent to-transparent" />
          <div className="absolute bottom-3 left-4 flex flex-wrap gap-1.5">
            {spec?.isPhase2Idea ? (
              <span className="inline-flex items-center rounded-full border border-[rgba(212,175,55,0.5)] bg-[rgba(14,19,27,0.92)] px-2.5 py-1 text-xs font-bold text-[#e5c453]">
                Selected idea · Pending
              </span>
            ) : (
              <StatusBadge status={product.status} />
            )}
          </div>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#a6b4c6] uppercase">
          {accent ? (
            <span
              aria-hidden
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: accent.color }}
            />
          ) : null}
          {product.category}
        </p>
        <h3 className="font-display mt-2 text-xl font-bold text-white">{product.name}</h3>
        <p className="mt-1.5 text-[15px] font-semibold text-[#e2e8f0]">{product.tagline}</p>
        <p className="body-copy mt-2.5 line-clamp-2 text-[15px] leading-[1.6]">
          {product.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-[13px] font-semibold text-[#a6b4c6]">
            Waitlist open
          </span>
          <button
            type="button"
            onClick={() => onOpen(product)}
            className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
            aria-label={`Explore ${product.name}`}
          >
            Open {product.name.replace("UniEraX ", "").replace(" by UniEraX", "")} →
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductPage({
  product,
  products,
  onBack,
  onOpenProduct,
  onPage,
}: {
  product: Product;
  products: Product[];
  onBack: () => void;
  onOpenProduct: (p: Product) => void;
  onPage: (p: PageKey) => void;
}) {
  const img = PRODUCT_IMAGES[product.image_key];
  const spec = SIX_PRODUCTS_SPEC[product.slug];
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <button
        type="button"
        onClick={onBack}
        className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← All 6 UniEraX Products
      </button>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          {img ? (
            <div className="glass overflow-hidden rounded-3xl">
              <ResponsiveImg
                src={img}
                alt={PRODUCT_VISUAL_ALTS[product.slug] ?? `${product.name} — platform visual`}
                eager
                className="h-64 w-full object-cover sm:h-80"
              />
            </div>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {spec?.isPhase2Idea ? (
              <span className="inline-flex items-center rounded-full border border-[rgba(212,175,55,0.5)] bg-[rgba(212,175,55,0.1)] px-3 py-1 text-xs font-bold tracking-wide text-[#e5c453] uppercase">
                Selected idea · Development pending
              </span>
            ) : (
              <StatusBadge status={product.status} />
            )}
            <span className="text-xs font-bold tracking-[0.16em] text-[#cbd5e1] uppercase">
              {product.category}
            </span>
            {PRODUCT_ACCENTS[product.slug] ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold"
                style={{
                  color: PRODUCT_ACCENTS[product.slug]?.color,
                  borderColor: `${PRODUCT_ACCENTS[product.slug]?.color}88`,
                }}
              >
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ background: PRODUCT_ACCENTS[product.slug]?.color }}
                />
                {PRODUCT_ACCENTS[product.slug]?.label}
              </span>
            ) : null}
            <span className="text-[13px] font-semibold text-[#a6b4c6]">
              Waitlist open
            </span>
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-2 text-lg font-semibold text-[#e2e8f0]">{product.tagline}</p>
          <p className="body-copy mt-4">{product.description}</p>
          <p className="mt-5 flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-bold tracking-[0.16em] text-[#cbd5e1] uppercase">
              License Target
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
              <h2 className="font-display text-base font-bold text-white">Core highlights</h2>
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
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="body-copy mb-3">
            No sales or pre-orders yet. Join the waitlist below to hear directly when {product.name} enters pilot release.
          </p>
          <WaitlistForm
            products={products}
            defaultInterest={product.slug}
            heading={`Join the ${product.name} Waitlist`}
          />
          <button
            type="button"
            onClick={() => onPage("contact")}
            className="btn-ghost mt-3 w-full rounded-xl px-5 py-3 text-sm font-bold"
          >
            Ask founder about {product.name} →
          </button>
        </div>
      </div>

      {spec ? (
        <Suspense fallback={<PageSkeleton label={product.name} />}>
          <ProductDetailSections
            slug={product.slug}
            allProducts={products}
            onOpenProduct={onOpenProduct}
            onPage={onPage}
            onContact={() => onPage("contact")}
          />
        </Suspense>
      ) : null}

      {product.slug === "q-safe-research" ? (
        <div className="mt-12 space-y-10">
          <QSafePublicLaunch onContact={() => onPage("contact")} />
          <QSafePublicSections onContact={() => onPage("contact")} />
          <Suspense fallback={<PageSkeleton label="Q-Safe Guided Laboratories" />}>
            <QSafeLabsHub />
          </Suspense>
        </div>
      ) : null}
    </main>
  );
}

/* ---------------- home highlights ---------------- */

const CORE_SERVICE_HIGHLIGHTS = [
  {
    title: "AI Automation & Agents",
    tag: "AI & Automation",
    body: "Custom workflows, support assistants trained on your docs (RAG), and inbox/data automation built with human oversight.",
    img: SERVICE_IMAGES["ai-automation"],
  },
  {
    title: "Web, SaaS & Mobile Apps",
    tag: "Web & Software",
    body: "Fast React / Next.js websites, custom admin dashboards, e-commerce stores, REST APIs, and cross-platform apps.",
    img: SERVICE_IMAGES["web-development"],
  },
  {
    title: "ERP & Business Systems",
    tag: "Business Systems",
    body: "Tailored CRM, inventory, accounting, POS, pharmacy ERP, and defensive website security audits.",
    img: SERVICE_IMAGES["business-systems"],
  },
  {
    title: "SEO, Growth & Brand Design",
    tag: "Growth & Design",
    body: "Technical 20-point SEO, content systems, UI/UX interfaces, brand identity, and short-form video repurposing.",
    img: SERVICE_IMAGES["seo"],
  },
];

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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(244,247,250,0.12)] bg-[#141A22] px-5 py-3.5">
        <span className="font-mono text-xs text-[#C9D2DD]">Next: {label}</span>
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
  useEffect(() => {
    if (!sectionRequest) return;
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
        onOpenProduct={onOpenProduct}
        onPage={onPage}
      />
    );
  }

  // Strictly show only the SIX commercial products from §8 (never Digital Marketplace or Q-Safe here)
  const commercialProducts = products.filter(
    (p) => p.slug !== "digital-marketplace" && p.slug !== "q-safe-research",
  );
  const flagshipProduct = commercialProducts[0] ?? null;
  const remainingProducts = commercialProducts.slice(1);

  return (
    <main id="top">
      {/* 1. Hero — flows directly into the 6 product cards (zero status/orientation strips here) */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-10 sm:pt-8">
        <div className="rise hero-glow relative">
          <div className="hero-panel relative overflow-hidden rounded-[28px]">
            <ResponsiveImg
              src={heroImg}
              alt="Abstract frosted-glass towers with golden light — the UniEraX ecosystem visual"
              eager
              className="product-visual-img absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(8,10,15,0.94)_0%,rgba(14,19,27,0.8)_50%,rgba(14,19,27,0.44)_84%,rgba(14,19,27,0.3)_100%)]" />
            <div className="hero-3d-stage relative px-6 pt-10 pb-10 sm:px-10 sm:pt-14 sm:pb-12 lg:px-14 lg:pt-16 lg:pb-14">
              <p className="text-xs font-bold tracking-[0.24em] text-[#e5c453] uppercase sm:text-[13px]">
                {siteInfo?.site_tagline || "UniEraX Technology Ecosystem · Honest Pre-Launch"}
              </p>
              <h1 className="font-display hero-3d-text text-3d mt-4 max-w-3xl text-[32px] leading-[1.15] font-bold text-white sm:text-5xl lg:text-[54px]">
                {siteInfo?.hero_heading || (
                  <>
                    A New Era.
                    <br />
                    <span className="text-3d-gold">Unlimited Possibilities.</span>
                  </>
                )}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-[1.7] text-[#f1f5f9] sm:text-[17px]">
                {siteInfo?.hero_sub ||
                  "UniEraX builds six software platforms — Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS and Trust Shield — alongside independent Q-Safe security research."}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#products" className="btn-gold inline-flex items-center rounded-xl px-7 py-3.5 text-base">
                  Explore the 6 Products
                </a>
                <a href="#waitlist" className="btn-ghost inline-flex items-center rounded-xl px-7 py-3.5 text-base font-bold">
                  Join the Waitlist
                </a>
              </div>
              <p className="mt-5 text-sm font-semibold text-[#c9d2dd]">
                Founded by {FOUNDER.name} · {FOUNDER.location}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Six Commercial Products (§8) — Warm Off-White #F5F1E8 LIGHT band directly under Hero */}
      <section id="products" className="warm-section scroll-mt-28 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.2em] text-[#8A6500] uppercase">
                The Six Products
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#10151D] sm:text-3xl">
                Six platforms built step by step
              </h2>
              <p className="warm-copy mt-3">
                Four Phase 1 builds in active development, plus two Phase 2 selected ideas — honestly labelled before launch.
              </p>
            </div>
            <p className="max-w-sm text-base leading-relaxed text-[#2A3340]">
              <strong className="text-[#10151D]">Built for:</strong> enterprises, agencies, city operators, campuses, exporters &amp; consumers. Open any platform to inspect its modules and workflow.
            </p>
          </div>

          {flagshipProduct ? (
            <div className="mt-8">
              <ProductCard product={flagshipProduct} onOpen={onOpenProduct} featured />
            </div>
          ) : null}

          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {remainingProducts.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={onOpenProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Services Highlights (DARK band) */}
      <section id="services" className="band-alt scroll-mt-28 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              kicker="Client Engineering Services"
              title="Core services — available today"
              sub="Real web, AI, ERP and SEO engineering delivered per project to fund product development."
            />
            <button
              type="button"
              onClick={() => onPage("services")}
              className="btn-gold shrink-0 rounded-xl px-5 py-3 text-sm"
            >
              View All 20 Services →
            </button>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {CORE_SERVICE_HIGHLIGHTS.map((srv) => (
              <article
                key={srv.title}
                className="glass card-lift group grid overflow-hidden rounded-3xl sm:grid-cols-[0.8fr_1.2fr]"
              >
                {srv.img ? (
                  <div className="relative h-44 overflow-hidden sm:h-full">
                    <ResponsiveImg
                      src={srv.img}
                      alt={`${srv.title} visual`}
                      width={680}
                      height={380}
                      sizes="(max-width: 768px) 680px, 320px"
                      className="product-visual-img h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.82)] via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-[rgba(8,10,15,0.9)] px-2.5 py-0.5 text-xs font-bold text-[#00d9ff]">
                      {srv.tag}
                    </span>
                  </div>
                ) : null}
                <div className="flex flex-col justify-center p-5 sm:p-6">
                  <h3 className="font-display text-lg font-bold text-white">{srv.title}</h3>
                  <p className="body-copy mt-2 text-base leading-[1.65]">{srv.body}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(212,175,55,0.24)] bg-[#131820] px-5 py-4">
            <p className="text-base text-[#c9d2dd]">
              <strong className="text-white">Example scope:</strong> 20-point technical SEO audit or custom pharmacy ERP &amp; POS quoted per project directly with {FOUNDER.name}.
            </p>
            <button
              type="button"
              onClick={() => onPage("services")}
              className="text-sm font-bold text-[#00d9ff] underline decoration-[rgba(0,217,255,0.45)] underline-offset-4 transition hover:text-[#7eeeff]"
            >
              Browse all 20 services →
            </button>
          </div>
        </div>
      </section>

      {/* 4. Milestone Log (LIGHT) + Platform Status (DARK) */}
      <StatusStrip />

      {/* 5. Q-Safe Independent Research (DARK vault) */}
      <QSafeTeaser onOpen={() => onPage("qsafe")} />

      {/* 6. Roadmap & Strategy Summary (LIGHT #F5F1E8 band) */}
      <GatesRoadmap />

      {/* 7. Future Concepts (DARK band) */}
      <FutureSection />

      {/* 6. Careers / Hiring Opening Soon (§12) — Warm Off-White #F5F1E8 contrast band */}
      <section id="careers" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
        <div className="warm-panel rounded-[28px] p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_0.9fr]">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#9a7208] uppercase">
                Careers · Hiring Opening Soon
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
                Build with UniEraX as quality gates clear
              </h2>
              <p className="mt-3">
                Hiring opens soon once initial Phase 1 commercial pilots clear Gate F. We never post fake openings or invented salaries — engineers, designers and researchers can introduce themselves anytime through our single Contact Form.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onPage("careers")}
                  className="btn-gold rounded-xl px-5 py-3 text-sm"
                >
                  View Hiring Process &amp; Direction →
                </button>
                <button
                  type="button"
                  onClick={() => onPage("contact")}
                  className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold"
                >
                  Send Portfolio via Contact Form
                </button>
              </div>
            </div>
            <div className="warm-subcard space-y-3 rounded-2xl p-5">
              <p className="font-mono text-xs font-bold tracking-wider text-[#9a7208] uppercase">
                What to send early
              </p>
              <ul className="space-y-2 text-[15px]">
                <li className="flex gap-2">
                  <span aria-hidden className="text-[#9a7208]">◆</span>
                  <span>Your GitHub, portfolio, or shipped work samples</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden className="text-[#9a7208]">◆</span>
                  <span>Your primary craft (Full-Stack, AI, UI/UX, or Security)</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden className="text-[#9a7208]">◆</span>
                  <span>Preferred collaboration style (Bahawalpur / remote)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Founder & Team (founderImg rendered ONCE on the entire homepage) */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <div className="glass-gold rounded-[28px] p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <img
                src={founderImg}
                alt={`${FOUNDER.name} — founder of UniEraX`}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                className="mb-5 h-28 w-28 rounded-full border-2 border-[#d4af37] object-cover shadow-[0_10px_28px_rgba(8,10,15,0.45)]"
              />
              <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#00d9ff] uppercase">
                The Founder
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                {FOUNDER.name}
              </h2>
              <p className="mt-1 text-base font-bold text-[#e5c453]">{FOUNDER.role}</p>
              <p className="mt-1 text-sm text-[#a6b4c6]">{FOUNDER.location}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={FOUNDER.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
                >
                  LinkedIn
                </a>
                <a
                  href={FOUNDER.portfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-bold"
                >
                  Portfolio
                </a>
              </div>
            </div>
            <div className="space-y-4">
              <p className="body-copy">
                UniEraX is Zeshan Zahid's founder-led technology vision: practical, honest software built cleanly without invented claims or borrowed dashboards.
              </p>
              <p className="body-copy">
                Built from Bahawalpur with hands-on full-stack experience in React, Next.js, Node.js, SEO growth, AI automation and pharmacy ERP — strictly separate from his employment at Neffto IT Solutions.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onPage("about")}
                  className="btn-ghost rounded-xl px-4 py-2 text-sm font-bold"
                >
                  Read full About &amp; Strategy Story →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TeamSection showSunPhoto={false} />

      {/* 8. Waitlist & Contact */}
      <NextDirectionBar label="Ready to Connect" targetId="waitlist" actionLabel="Join Waitlist or Contact Zeshan" />

      <section id="waitlist" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div>
            <SectionHeading
              kicker="Waitlist"
              title="Be first when it launches"
              sub="Pick any of our 6 products or Q-Safe Research — one clear update when early access opens."
            />
            <ul className="mt-5 space-y-3">
              <li className="body-copy flex gap-2.5">
                <span aria-hidden className="text-[#00d9ff]">◆</span>
                Early pilot notifications per product
              </li>
              <li className="body-copy flex gap-2.5">
                <span aria-hidden className="text-[#00d9ff]">◆</span>
                Real progress across quality gates A–G
              </li>
            </ul>
          </div>
          <WaitlistForm products={commercialProducts} defaultInterest="general" />
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-16">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div>
            <SectionHeading
              kicker="Contact"
              title="Talk to UniEraX"
              sub="One contact form site-wide: saved in Admin and sent straight to founder Zeshan Zahid."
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
              <p className="text-[13px] font-medium text-[#cbd5e1]">{FOUNDER.location}</p>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}

export function SiteFooter({
  onPage,
  onSection,
  onHome,
  publicTheme = false,
}: {
  onAdmin?: () => void;
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onHome: () => void;
  publicTheme?: boolean;
}) {
  const colTitle = publicTheme
    ? "text-xs font-bold tracking-[0.2em] text-[#e2e8f0] uppercase"
    : "text-xs font-bold tracking-[0.22em] text-[#ffc300] uppercase";
  const linkCls = publicTheme
    ? "flex w-full items-center py-1.5 text-left text-sm text-[#cbd5e1] transition hover:text-[#00d9ff]"
    : "block py-1 text-left text-sm text-[#cbd5e1] transition hover:text-[#ffc300]";

  return (
    <footer
      className={
        publicTheme
          ? "relative border-t border-[rgba(212,175,55,0.2)] bg-[#080a0f]"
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
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#c9d2dd]">
              A New Era. Unlimited Possibilities. Business software, creator
              AI and quantum-safe security — built by one founder, labelled
              honestly.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#c9d2dd]">
              Founded by {FOUNDER.name} · {FOUNDER.location}
              <br />
              <a href={`mailto:${FOUNDER.email}`} className="font-semibold text-[#e5c453]">
                {FOUNDER.email}
              </a>
            </p>
          </div>

          <nav aria-label="Products in footer">
            <p className={colTitle}>Six Products</p>
            <div className="mt-3">
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                Business OS
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                Creator Engine
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                OneCity
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                AURA SAFE
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                Trade OS
              </button>
              <button type="button" className={linkCls} onClick={() => onSection("products")}>
                Trust Shield
              </button>
            </div>
          </nav>

          <nav aria-label="Explore in footer">
            <p className={colTitle}>Explore</p>
            <div className="mt-3">
              <button type="button" className={linkCls} onClick={() => onPage("qsafe")}>
                Q-Safe Research (Jan 2027)
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("strategy")}>
                Strategy &amp; Blueprint
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("brain")}>
                Brain Blueprint
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("solutions")}>
                Solutions &amp; Industries
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("pricing")}>
                Pricing
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("developers")}>
                Developers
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
              <button type="button" className={linkCls} onClick={() => onPage("careers")}>
                Careers — Hiring Soon
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("services")}>
                All 20 Services
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("team")}>
                Team Panel
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("research")}>
                Research — Private
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("hub")}>
                UniEraX Hub
              </button>
              <button type="button" className={linkCls} onClick={() => onPage("contact")}>
                Contact Form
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

        <div className="mt-10 flex flex-col gap-4 border-t border-[rgba(255,255,255,0.08)] pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13.5px] leading-relaxed text-[#a6b4c6]">
              Honest status: every UniEraX product is in development or
              research — nothing is launched or on sale. Figures shown as
              "Reported" come from the founder's local build reports and are
              not independently verified.
            </p>
            <p className="mt-2 text-[13px] text-[#a6b4c6]">
              © 2026 UniEraX · Founded and built by {FOUNDER.name}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a
              href={FOUNDER.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
            >
              LinkedIn
            </a>
            <a
              href={FOUNDER.portfolio}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
            >
              Portfolio
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
