import { Suspense, lazy, useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import {
  FOUNDER,
  PRODUCT_ACCENTS,
  PRODUCT_IMAGES,
  PRODUCT_VISUAL_LABELS,
  ResponsiveImg,
  SERVICE_IMAGES,
  StatusBadge,
  UniCard,
  UniEraXLogo,
  founderImg,
  type Product,
} from "./shared";
import { ConceptDiagram, type DiagramKind } from "./diagrams";
import { ContactForm } from "./contact";
import { Tilt } from "./tilt";
import { QSafePublicLaunch, QSafePublicSections, QSafeTeaser } from "./qsafe-public";
import { TeamSection } from "./team";
import { SIX_PRODUCTS_SPEC } from "./products-data";
import {
  FutureSection,
  GatesRoadmap,
  PageSkeleton,
  StatusStrip,
  eagerLazy,
  type PageKey,
} from "./home-blocks";
import { QSafeLabsHub } from "./direct-pages";

function handleSpaNav(e: MouseEvent<HTMLAnchorElement>, fn: () => void) {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    fn();
  }
}

const PAGE_HREF: Record<PageKey, string> = {
  products: "/products",
  strategy: "/strategy",
  brain: "/brain",
  qsafe: "/qsafe",
  services: "/services",
  careers: "/careers",
  contact: "/contact",
  team: "/team",
  solutions: "/solutions",
  research: "/research-private",
  developers: "/developers",
  pricing: "/pricing",
  about: "/about",
  resources: "/resources",
  downloads: "/downloads",
  hub: "/hub",
  privacy: "/privacy",
  terms: "/terms",
  disclosure: "/disclosure",
  accessibility: "/accessibility",
  contribution: "/contribution",
};

const HeroPolyhedron = lazy(async () => {
  const m = await import("./hero-3d");
  return { default: m.HeroPolyhedron };
});

const productDetailLazy = eagerLazy(async () => {
  const m = await import("./product-pages");
  return { default: m.ProductDetailSections };
});
const ProductDetailSections = productDetailLazy.Component;
export const preloadProductDetailSections = productDetailLazy.preload;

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

  useEffect(() => {
    setInterest(defaultInterest);
    setDone(false);
    setError("");
  }, [defaultInterest]);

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
          <option value="q-safe-research">Q-Safe Research (Founder-Led · 2027 Target)</option>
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
  { page: "products", label: "Products" },
  { page: "qsafe", label: "Q-Safe" },
  { page: "services", label: "Services" },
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
      { kind: "page", page: "qsafe", label: "Q-Safe Research (2027 Target)", hint: "Founder-led defensive research + interactive educational labs" },
      { kind: "page", page: "services", label: "All 20 Services", hint: "AI automation, React/Next.js apps, ERP, SEO & brand design" },
      { kind: "page", page: "careers", label: "Careers — Future Team Direction", hint: "Solo-built today; honest future hiring direction" },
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
      { kind: "page", page: "pricing", label: "Pricing", hint: "Honest pre-launch & per-project service quoting" },
      { kind: "page", page: "hub", label: "UniEraX Hub", hint: "Unified status board across the 6 products" },
      { kind: "page", page: "resources", label: "Resources", hint: "Blueprints, panels and proposals" },
      { kind: "page", page: "downloads", label: "Downloads", hint: "Pre-launch specification proposals" },
      { kind: "page", page: "research", label: "Research — Private", hint: "Founder only — research sits behind the passcode" },
    ],
  },
  {
    title: "Company",
    links: [
      { kind: "page", page: "about", label: "About UniEraX", hint: "Mission, vision, founder & honest status policy" },
      { kind: "page", page: "team", label: "Founder & Team", hint: "Built by Zeshan Zahid in Bahawalpur — solo today" },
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
      { kind: "page", page: "accessibility", label: "Accessibility", hint: "Inclusive layout and keyboard standards" },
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
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      closeRef.current?.focus();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[rgba(212,175,55,0.28)] bg-[#080A0F] shadow-[0_8px_24px_rgba(0,0,0,0.82)] pt-safe">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-4">
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, onHome)}
            className="flex shrink-0 items-center gap-2 sm:gap-2.5"
            aria-label="UniEraX home"
          >
            <UniEraXLogo size={34} />
            <span className="font-display text-sm font-bold tracking-wide text-white sm:text-base">
              Uni<span className="text-[#d4af37]">EraX</span>
            </span>
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-1 lg:flex lg:gap-2"
          >
            {PRIMARY_NAV.map((n) => {
              const href = n.page ? PAGE_HREF[n.page] : `/#${n.id ?? ""}`;
              return (
                <a
                  key={n.label}
                  href={href}
                  onClick={(e) =>
                    handleSpaNav(e, () =>
                      n.page ? onPage(n.page) : n.id ? onSection(n.id) : undefined,
                    )
                  }
                  className="rounded-lg px-2.5 py-2 text-sm font-semibold whitespace-nowrap text-[#e2e8f0] transition hover:text-[#00d9ff] lg:px-3"
                >
                  {n.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href="/#waitlist"
              onClick={(e) => handleSpaNav(e, () => onSection("waitlist"))}
              className="btn-gold inline-flex shrink-0 items-center whitespace-nowrap rounded-xl px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
            >
              Join Waitlist
            </a>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-sections-drawer"
              aria-label="Open all sections menu"
              className="btn-ghost flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-bold sm:px-3.5 sm:py-2"
            >
              <span aria-hidden="true" className="text-base leading-none text-[#00d9ff]">☰</span>
              <span className="sr-only sm:not-sr-only">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="site-sections-drawer"
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="All site sections"
        >
          <button
            type="button"
            tabIndex={-1}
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
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="btn-ghost flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--dim)]">
              Pre-launch platforms · Services available today
            </p>
            {DRAWER_GROUPS.map((g) => (
              <nav key={g.title} aria-label={g.title} className="mt-6">
                <p className="text-xs font-bold tracking-[0.24em] text-[#ffc300] uppercase">
                  {g.title}
                </p>
                <div className="mt-2.5 space-y-1.5">
                  {g.links.map((l) => {
                    const href = l.kind === "page" ? PAGE_HREF[l.page] : `/#${l.id}`;
                    return (
                      <a
                        key={l.label}
                        href={href}
                        onClick={(e) =>
                          handleSpaNav(e, () => {
                            setOpen(false);
                            if (l.kind === "page") onPage(l.page);
                            else onSection(l.id);
                          })
                        }
                        className="glass block w-full rounded-2xl px-4 py-3 text-left transition hover:border-[rgba(255,195,0,0.45)]"
                      >
                        <span className="font-display block text-sm font-bold">{l.label}</span>
                        <span className="mt-0.5 block text-xs text-[var(--dim)]">{l.hint}</span>
                      </a>
                    );
                  })}
                </div>
              </nav>
            ))}
            <div className="mt-7 space-y-2">
              <a
                href="/contact"
                onClick={(e) =>
                  handleSpaNav(e, () => {
                    setOpen(false);
                    onPage("contact");
                  })
                }
                className="btn-gold block w-full rounded-xl px-5 py-3 text-center text-sm"
              >
                Get Started — Contact Us
              </a>
              <a
                href="/#waitlist"
                onClick={(e) =>
                  handleSpaNav(e, () => {
                    setOpen(false);
                    onSection("waitlist");
                  })
                }
                className="btn-ghost block w-full rounded-xl px-5 py-3 text-center text-sm font-bold"
              >
                Join the Waitlist
              </a>
              <p className="px-1 pt-1 text-center text-[13px] leading-relaxed text-[#a6b4c6]">
                Private research fields and founder planning notes remain passcode-gated and never appear on public pages.
              </p>
            </div>
            <p className="mt-auto pt-8 text-xs leading-relaxed text-[var(--dim)]">
              {`Founded by ${FOUNDER.name} · ${FOUNDER.location}`}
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
  "business-os": "Real screenshot of UniEraX Business OS local P0 workspace setup screen",
  "creator-engine": "Real screenshot of UniEraX Creator Engine local P0 MVP workspace",
  onecity: "Real screenshot of OneCity by UniEraX local pilot build",
  "aura-safe": "Real screenshot of AURA SAFE by UniEraX local Flutter application dashboard",
};

function getProductVisualProps(product: Product, compactDiagram = false) {
  const realImg = PRODUCT_IMAGES[product.slug] ?? PRODUCT_IMAGES[product.image_key];
  const caption = PRODUCT_VISUAL_LABELS[product.slug];
  if (product.slug === "trade-os") {
    return {
      visual: <ConceptDiagram kind="trade-os" compact={compactDiagram} />,
    };
  }
  if (product.slug === "trust-shield") {
    return {
      visual: <ConceptDiagram kind="trust-shield" compact={compactDiagram} />,
    };
  }
  return {
    image: realImg,
    imageAlt: PRODUCT_VISUAL_ALTS[product.slug] ?? `${product.name} — real local build screenshot`,
    visualContain: product.slug === "aura-safe",
    visualCaption: caption,
  };
}

function ProductCard({
  product,
  onOpen,
  featured = false,
  index = 0,
}: {
  product: Product;
  onOpen: (p: Product) => void;
  featured?: boolean;
  index?: number;
}) {
  const accent = PRODUCT_ACCENTS[product.slug];
  const spec = SIX_PRODUCTS_SPEC[product.slug];
  const tagline = spec?.tagline ?? product.tagline;
  const media = getProductVisualProps(product, !featured);
  const shortTitle = product.name.replace("UniEraX ", "").replace(" by UniEraX", "");

  const badgeNode = spec?.isPhase2Idea ? (
    <span className="inline-flex items-center rounded-full border border-[rgba(212,175,55,0.5)] bg-[rgba(14,19,27,0.92)] px-2.5 py-1 text-xs font-bold text-[#e5c453]">
      Selected idea · Pending
    </span>
  ) : (
    <StatusBadge status={product.status} />
  );

  const eyebrowNode = (
    <>
      {accent ? (
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: accent.color }}
        />
      ) : null}
      {product.category}
    </>
  );

  if (featured) {
    return (
      <Tilt max={2} scale={1.005} className="rounded-[24px]">
        <UniCard
          surface="dark"
          horizontal
          {...media}
          accentColor={accent?.color}
          badge={
            <>
              {badgeNode}
              <span className="rounded-full border border-[rgba(212,175,55,0.45)] bg-[rgba(8,10,15,0.9)] px-3 py-1 font-mono text-xs font-bold text-[#e5c453] uppercase">
                Phase 1 Flagship
              </span>
            </>
          }
          eyebrow={eyebrowNode}
          title={product.name}
          tagline={tagline}
          description={product.description}
          pills={product.features.slice(0, 4)}
          footerLeft="Waitlist open · Pre-launch"
          actions={
            <a
              href={`/products/${product.slug}`}
              onClick={(e) => handleSpaNav(e, () => onOpen(product))}
              className="btn-gold inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
              aria-label={`Explore ${product.name}`}
            >
              {`Open ${shortTitle} →`}
            </a>
          }
        />
      </Tilt>
    );
  }

  return (
    <UniCard
      surface="dark"
      {...media}
      accentColor={accent?.color}
      revealDelay={(index % 3) * 90}
      badge={badgeNode}
      eyebrow={eyebrowNode}
      title={product.name}
      tagline={tagline}
      description={product.description}
      footerLeft="Waitlist open"
      actions={
        <a
          href={`/products/${product.slug}`}
          onClick={(e) => handleSpaNav(e, () => onOpen(product))}
          className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
          aria-label={`Explore ${product.name}`}
        >
          {`Open ${shortTitle} →`}
        </a>
      }
    />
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
  const realImg = PRODUCT_IMAGES[product.slug] ?? PRODUCT_IMAGES[product.image_key];
  const caption = PRODUCT_VISUAL_LABELS[product.slug];
  const spec = SIX_PRODUCTS_SPEC[product.slug];
  const tagline = spec?.tagline ?? product.tagline;
  const diagramKind: DiagramKind | null =
    product.slug === "trade-os"
      ? "trade-os"
      : product.slug === "trust-shield"
        ? "trust-shield"
        : null;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <a
        href="/#products"
        onClick={(e) => handleSpaNav(e, onBack)}
        className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← All 6 UniEraX Products
      </a>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          {diagramKind ? (
            <div className="glass overflow-hidden rounded-3xl">
              <ConceptDiagram kind={diagramKind} caption={`Conceptual architecture schematic — ${product.name} is Phase 2 (development pending)`} />
            </div>
          ) : realImg ? (
            <div className="glass overflow-hidden rounded-3xl bg-[#0b0f16]">
              <ResponsiveImg
                src={realImg}
                alt={PRODUCT_VISUAL_ALTS[product.slug] ?? `${product.name} — real local build screenshot`}
                eager
                className={`w-full ${
                  product.slug === "aura-safe"
                    ? "h-72 object-contain p-3 sm:h-88"
                    : "h-64 object-cover object-top sm:h-80"
                }`}
              />
              {caption ? (
                <p className="border-t border-white/10 bg-[#0b0f16] px-4 py-2 text-xs font-medium text-[#CBD5E1]">
                  {caption}
                </p>
              ) : null}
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
                className="inline-flex items-center gap-1.5 rounded-full border bg-[#0d121a] px-3 py-1 text-xs font-bold text-[#E2E8F0]"
                style={{
                  borderColor: `${PRODUCT_ACCENTS[product.slug]?.color}88`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ background: PRODUCT_ACCENTS[product.slug]?.color }}
                />
                {PRODUCT_ACCENTS[product.slug]?.label}
              </span>
            ) : null}
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-2 text-lg font-semibold text-[#e2e8f0]">{tagline}</p>
          <p className="body-copy mt-4">{product.description}</p>
          <p className="mt-5 flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-bold tracking-[0.16em] text-[#cbd5e1] uppercase">
              Availability
            </span>
            <span className="font-display text-base font-bold text-[#e5c453]">
              Pre-launch — quoted per project after pilot validation; no sales yet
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
                {product.features.map((rawFeat) => {
                  const f = rawFeat.replace(/Live Coordinates/i, "Bounded Coordinates");
                  return (
                    <li
                      key={rawFeat}
                      className="glass flex items-start gap-2.5 rounded-xl px-4 py-3 text-[15px] leading-[1.6] font-medium text-[#f1f5f9]"
                    >
                      <span aria-hidden="true" className="mt-0.5 text-[#00d9ff]">◆</span>
                      {f}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="body-copy mb-3">
            {`No sales or pre-orders yet. Join the waitlist below to hear directly when ${product.name} enters pilot release.`}
          </p>
          <WaitlistForm
            key={product.slug}
            products={products}
            defaultInterest={product.slug}
            heading={`Join the ${product.name} Waitlist`}
          />
          <a
            href="/contact"
            onClick={(e) => handleSpaNav(e, () => onPage("contact"))}
            className="btn-ghost mt-3 inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-bold"
          >
            {`Ask founder about ${product.name} →`}
          </a>
        </div>
      </div>

      {spec ? (
        <Suspense
          fallback={
            <div
              className="mt-14 min-h-[180px] rounded-3xl border border-white/10 bg-[#0d121a]/60 p-6 sm:p-8"
              aria-hidden="true"
            />
          }
        >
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
        <div id="qsafe-labs" className="mt-12 space-y-10 scroll-mt-24">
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

const CORE_SERVICE_HIGHLIGHTS: Array<{
  title: string;
  tag: string;
  tagline: string;
  body: string;
  img?: string;
  imgAlt?: string;
  diagram?: DiagramKind;
}> = [
  {
    title: "AI Automation & Agents",
    tag: "AI & Automation",
    tagline: "Workflows that do the repetitive work for you",
    body: "Custom workflows, support assistants trained on your docs (RAG), and inbox/data automation built with human oversight.",
    img: SERVICE_IMAGES["ai-automation"],
    imgAlt: "Articulated KUKA industrial robotics arms representing automated engineering workflows",
  },
  {
    title: "Web, SaaS & Mobile Apps",
    tag: "Web & Software",
    tagline: "Fast, premium websites & web apps in React / Next.js",
    body: "Fast React / Next.js websites, custom admin dashboards, e-commerce stores, REST APIs, and cross-platform apps.",
    img: SERVICE_IMAGES["web-development"],
    imgAlt: "Software engineer writing web application code on a laptop display",
  },
  {
    title: "ERP & Business Systems",
    tag: "Business Systems",
    tagline: "CRM, inventory, accounting, POS & HR in one system",
    body: "Tailored CRM, inventory, accounting, POS, pharmacy ERP, and defensive website security audits.",
    diagram: "service-business-systems",
  },
  {
    title: "SEO, Growth & Brand Design",
    tag: "Growth & Design",
    tagline: "Get found on Google for what your customers search",
    body: "Technical 20-point SEO, content systems, UI/UX interfaces, brand identity, and short-form video repurposing.",
    diagram: "service-seo",
  },
];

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
      {/* 1. Hero — APPROVED Vercel-style minimal centered hero (fits cleanly above fold at 1280x800, 1440x900, 1920x842) */}
      <section className="hero-minimal relative overflow-hidden pt-5 pb-6 sm:pt-7 sm:pb-8">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-4xl text-center">
            <p className="u-kicker text-[#D4AF37]">
              6 PLATFORMS · 1 ECOSYSTEM · HONEST PRE-LAUNCH
            </p>
            <h1 className="u-hero-title mt-2.5">
              <span className="block text-white">{"A New Era. "}</span>
              <span className="mt-0.5 block text-[#94A3B8]">Unlimited Possibilities.</span>
            </h1>
            <p className="body-copy mx-auto mt-3 max-w-2xl text-[#CBD5E1]">
              {siteInfo?.hero_sub ||
                "UniEraX builds six software platforms — Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS and Trust Shield — alongside founder-led Q-Safe security research."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#products"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#F4F7FA] px-5 py-2.5 text-sm font-bold text-[#080A0F] shadow-[0_8px_24px_rgba(255,255,255,0.08)] transition hover:bg-white"
              >
                Explore the 6 Products
              </a>
              <a
                href="#waitlist"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/20 bg-[#0D1118] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[rgba(212,175,55,0.65)] hover:bg-[#131820]"
              >
                Join the Waitlist
              </a>
            </div>
          </div>

          <div className="relative mt-4 grid items-center gap-4 lg:mt-3 lg:grid-cols-[1fr_auto_1fr]">
            <div className="hidden lg:block" aria-hidden="true" />

            {/* Centered floating 3D faceted obsidian-and-gold polyhedron — viewport-scaled to never clip */}
            <div className="relative mx-auto flex flex-col items-center justify-center">
              <div
                aria-hidden="true"
                className="hero-halo absolute inset-[-36px] rounded-full sm:inset-[-52px]"
              />
              <div className="relative h-[clamp(168px,22vh,228px)] w-[clamp(168px,22vh,228px)]">
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
                      <svg viewBox="0 0 220 220" className="h-[85%] w-[85%]">
                        <polygon
                          points="110,16 190,62 190,158 110,204 30,158 30,62"
                          fill="#101319"
                          stroke="#D4AF37"
                          strokeWidth="1.5"
                        />
                        <polyline
                          points="30,62 110,98 190,62 110,16 110,98 110,204 30,158 110,98 190,158"
                          fill="none"
                          stroke="#D4AF37"
                          strokeWidth="1.2"
                          opacity="0.85"
                        />
                      </svg>
                    </div>
                  }
                >
                  <HeroPolyhedron />
                </Suspense>
              </div>
              <div
                aria-hidden="true"
                className="hero-floor-shadow -mt-2 h-5 w-40 rounded-full sm:w-44"
              />
            </div>

            <div className="space-y-0.5 text-center text-sm leading-relaxed text-[#CBD5E1] lg:justify-self-end lg:text-right">
              <p className="font-semibold text-white">Built by one founder</p>
              <p>Clear scope. Honest status.</p>
              <p className="text-[#94A3B8]">Reviewed against public NIST guidance.</p>
            </div>
          </div>

          <p className="mt-4 text-center text-xs font-medium tracking-wide text-[#94A3B8] sm:mt-5">
            {`Founded by ${FOUNDER.name} · ${FOUNDER.location}`}
          </p>
        </div>
      </section>

      {/* 2. Six Commercial Products (§8) — Seamless #F5F1E8→#EFE9DC band */}
      <section id="products" className="warm-section reveal-section scroll-mt-24 pt-36 pb-32">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="u-kicker text-[#8A6500]">
                The Six Products
              </p>
              <h2 className="u-h2 mt-2 text-[#10151D]">
                Six platforms built step by step
              </h2>
              <p className="warm-copy mt-3">
                Four Phase 1 builds in active development, plus two Phase 2 selected ideas — honestly labelled before launch.
              </p>
            </div>
            <p className="max-w-sm text-base leading-[1.68] text-[#2A3340]">
              <strong className="text-[#10151D]">Built for:</strong> enterprises, agencies, city operators, campuses, exporters &amp; consumers. Open any platform to inspect its modules and workflow.
            </p>
          </div>

          {flagshipProduct ? (
            <div className="mt-9">
              <ProductCard product={flagshipProduct} onOpen={onOpenProduct} featured />
            </div>
          ) : null}

          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {remainingProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} onOpen={onOpenProduct} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Services Highlights (DARK band) */}
      <section id="services" className="band-alt reveal-section scroll-mt-24 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              kicker="Client Engineering Services"
              title="Core services — available today"
              sub="Real web, AI, ERP and SEO engineering delivered per project to fund product development."
            />
            <a
              href="/services"
              onClick={(e) => handleSpaNav(e, () => onPage("services"))}
              className="btn-gold inline-flex shrink-0 items-center rounded-xl px-5 py-3 text-sm"
            >
              View All 20 Services →
            </a>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {CORE_SERVICE_HIGHLIGHTS.map((srv, idx) => (
              <UniCard
                key={srv.title}
                surface="dark"
                image={srv.img}
                imageAlt={srv.imgAlt ?? `${srv.title} visual`}
                visual={srv.diagram ? <ConceptDiagram kind={srv.diagram} compact hideCaption /> : undefined}
                revealDelay={(idx % 2) * 80}
                eyebrow={srv.tag}
                title={srv.title}
                tagline={srv.tagline}
                description={srv.body}
                actions={
                  <a
                    href="/services"
                    onClick={(e) => handleSpaNav(e, () => onPage("services"))}
                    className="btn-sig inline-flex items-center rounded-xl px-4 py-2.5 text-sm"
                  >
                    Explore service →
                  </a>
                }
              />
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(212,175,55,0.24)] bg-[#131820] px-5 py-4">
            <p className="body-copy">
              <strong className="text-white">Example scope:</strong> 20-point technical SEO audit or custom pharmacy ERP &amp; POS quoted per project directly with {FOUNDER.name}.
            </p>
            <a
              href="/services"
              onClick={(e) => handleSpaNav(e, () => onPage("services"))}
              className="text-sm font-bold text-[#00d9ff] underline decoration-[rgba(0,217,255,0.45)] underline-offset-4 transition hover:text-[#7eeeff]"
            >
              Browse all 20 services →
            </a>
          </div>
        </div>
      </section>

      {/* 4. Milestone Log + Quality Gates A–G (Unified LIGHT Editorial Ledger) */}
      <StatusStrip />

      {/* 5. Q-Safe Founder-Led Research (DARK vault) */}
      <QSafeTeaser onOpen={() => onPage("qsafe")} />

      {/* 6. Roadmap & Strategy Summary (LIGHT #F5F1E8 band) */}
      <GatesRoadmap />

      {/* 7. Future Concepts (DARK band) */}
      <FutureSection />

      {/* 6. Careers / Hiring Direction (§12) — Warm Off-White #F5F1E8 contrast band */}
      <section id="careers" className="reveal-section mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
        <div className="warm-panel rounded-[28px] p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_0.9fr]">
            <div>
              <p className="u-kicker text-[#8A6500]">
                Careers · Solo Founder Today
              </p>
              <h2 className="u-h2 mt-2.5 text-[#10151D]">
                Solo-built today; future roles follow validation
              </h2>
              <p className="body-copy mt-3 text-[#2A3340]">
                UniEraX is currently built by one founder, with zero active job openings yet. Once Phase 1 pilots clear Gate F, engineers, designers, and researchers can introduce themselves anytime through our single Contact Form.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/careers"
                  onClick={(e) => handleSpaNav(e, () => onPage("careers"))}
                  className="btn-gold inline-flex items-center rounded-xl px-5 py-3 text-sm"
                >
                  View Hiring Direction →
                </a>
                <a
                  href="/contact"
                  onClick={(e) => handleSpaNav(e, () => onPage("contact"))}
                  className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold"
                >
                  Send Portfolio via Contact Form
                </a>
              </div>
            </div>
            <div className="warm-subcard space-y-3 rounded-2xl p-5">
              <p className="u-kicker text-[#8A6500]">
                What to send early
              </p>
              <ul className="space-y-2 text-[15px] leading-[1.6] text-[#2A3340]">
                <li className="flex gap-2">
                  <span aria-hidden className="text-[#8A6500]">◆</span>
                  <span>Your GitHub, portfolio, or shipped work samples</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden className="text-[#8A6500]">◆</span>
                  <span>Your primary craft (Full-Stack, AI, UI/UX, or Security)</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden className="text-[#8A6500]">◆</span>
                  <span>Preferred collaboration style (Bahawalpur / remote)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Founder & Team (founderImg rendered ONCE on the entire homepage) */}
      <section id="about" className="reveal-section mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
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
              <p className="u-kicker text-[#00d9ff]">
                The Founder
              </p>
              <h2 className="u-h2 mt-2 text-white">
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
                <a
                  href="/about"
                  onClick={(e) => handleSpaNav(e, () => onPage("about"))}
                  className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
                >
                  Read full About &amp; Strategy Story →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TeamSection showSunPhoto />

      {/* 8. Waitlist & Contact — Consolidated inside one seamlessly blended light band */}
      <section className="warm-section reveal-section pt-36 pb-32">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-start gap-8 lg:grid-cols-2">
            <div id="waitlist" className="scroll-mt-24 space-y-5">
              <div>
                <p className="u-kicker text-[#8A6500]">
                  Waitlist
                </p>
                <h2 className="u-h2 mt-2 text-[#10151D]">
                  Be first when it launches
                </h2>
                <p className="warm-copy mt-2">
                  Pick any of our 6 products or Q-Safe Research — one clear update when early access opens.
                </p>
              </div>
              <WaitlistForm products={commercialProducts} defaultInterest="general" />
            </div>

            <div id="contact" className="scroll-mt-24 space-y-5">
              <div>
                <p className="u-kicker text-[#0e7490]">
                  Contact
                </p>
                <h2 className="u-h2 mt-2 text-[#10151D]">
                  Talk to UniEraX
                </h2>
                <p className="warm-copy mt-2">
                  One contact form site-wide: delivered directly to founder{" "}
                  <a
                    href={`mailto:${FOUNDER.email}`}
                    className="font-bold text-[#0e7490] underline underline-offset-4"
                  >
                    {FOUNDER.email}
                  </a>{" "}
                  — nothing is shared or sold.
                </p>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function SiteFooter({
  onPage,
  onSection,
  onHome,
  onOpenProductSlug,
  publicTheme = false,
}: {
  onAdmin?: () => void;
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onHome: () => void;
  onOpenProductSlug?: (slug: string) => void;
  publicTheme?: boolean;
}) {
  const colTitle = publicTheme
    ? "text-xs font-bold tracking-[0.2em] text-[#e2e8f0] uppercase"
    : "text-xs font-bold tracking-[0.22em] text-[#ffc300] uppercase";
  const linkCls = publicTheme
    ? "flex w-full items-center py-1.5 text-left text-sm text-[#cbd5e1] transition hover:text-[#00d9ff]"
    : "block py-1 text-left text-sm text-[#cbd5e1] transition hover:text-[#ffc300]";

  const openProd = (slug: string) => {
    if (onOpenProductSlug) onOpenProductSlug(slug);
    else onSection("products");
  };

  return (
    <footer
      className={
        publicTheme
          ? "relative bg-[#080a0f]"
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
            <a
              href="/contact"
              onClick={(e) => handleSpaNav(e, () => onPage("contact"))}
              className="btn-gold inline-flex items-center rounded-xl px-5 py-3 text-sm"
            >
              Get Started
            </a>
            <a
              href="/#waitlist"
              onClick={(e) => handleSpaNav(e, () => onSection("waitlist"))}
              className="btn-sig inline-flex items-center rounded-xl px-5 py-3 text-sm"
            >
              Join the Waitlist
            </a>
            <a
              href="/contact"
              onClick={(e) => handleSpaNav(e, () => onPage("contact"))}
              className="btn-ghost inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold"
            >
              Contact Us
            </a>
          </div>
        </div>

        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
          <div>
            <a
              href="/"
              onClick={(e) => handleSpaNav(e, onHome)}
              className="flex items-center gap-2.5"
              aria-label="UniEraX home"
            >
              <UniEraXLogo size={38} />
              <span className="font-display text-base font-bold">
                Uni<span className="text-[#ffc300]">EraX</span>
              </span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#c9d2dd]">
              Business software, creator tools, local marketplace systems, and
              quantum-safe security research — built by one founder, labelled honestly.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#c9d2dd]">
              {`Founded by ${FOUNDER.name} · ${FOUNDER.location}`}
              <br />
              <a href={`mailto:${FOUNDER.email}`} className="font-semibold text-[#e5c453]">
                {FOUNDER.email}
              </a>
            </p>
          </div>

          <nav aria-label="Products in footer">
            <p className={colTitle}>Six Products</p>
            <div className="mt-3">
              {[
                { slug: "business-os", label: "Business OS" },
                { slug: "creator-engine", label: "Creator Engine" },
                { slug: "onecity", label: "OneCity" },
                { slug: "aura-safe", label: "AURA SAFE" },
                { slug: "trade-os", label: "Trade OS" },
                { slug: "trust-shield", label: "Trust Shield" },
              ].map((item) => (
                <a
                  key={item.slug}
                  href={`/products/${item.slug}`}
                  className={linkCls}
                  onClick={(e) => handleSpaNav(e, () => openProd(item.slug))}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <nav aria-label="Explore in footer">
            <p className={colTitle}>Explore</p>
            <div className="mt-3">
              {(
                [
                  { page: "qsafe", label: "Q-Safe Research (2027 Target)" },
                  { page: "strategy", label: "Strategy & Blueprint" },
                  { page: "brain", label: "Brain Blueprint" },
                  { page: "solutions", label: "Solutions & Industries" },
                  { page: "pricing", label: "Pricing" },
                  { page: "developers", label: "Developers" },
                  { page: "resources", label: "Resources" },
                  { page: "downloads", label: "Downloads" },
                ] as const
              ).map((item) => (
                <a
                  key={item.page}
                  href={PAGE_HREF[item.page]}
                  className={linkCls}
                  onClick={(e) => handleSpaNav(e, () => onPage(item.page))}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <nav aria-label="Company in footer">
            <p className={colTitle}>Company</p>
            <div className="mt-3">
              {(
                [
                  { page: "about", label: "About UniEraX" },
                  { page: "careers", label: "Careers" },
                  { page: "services", label: "All 20 Services" },
                  { page: "team", label: "Founder & Team" },
                  { page: "research", label: "Research — Private" },
                  { page: "hub", label: "UniEraX Hub" },
                  { page: "contact", label: "Contact Form" },
                ] as const
              ).map((item) => (
                <a
                  key={item.page}
                  href={PAGE_HREF[item.page]}
                  className={linkCls}
                  onClick={(e) => handleSpaNav(e, () => onPage(item.page))}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <nav aria-label="Governance in footer">
            <p className={colTitle}>Governance</p>
            <div className="mt-3">
              {(
                [
                  { page: "privacy", label: "Privacy Policy" },
                  { page: "terms", label: "Terms of Use" },
                  { page: "disclosure", label: "Responsible Disclosure" },
                  { page: "accessibility", label: "Accessibility" },
                  { page: "contribution", label: "Contribution Policy" },
                ] as const
              ).map((item) => (
                <a
                  key={item.page}
                  href={PAGE_HREF[item.page]}
                  className={linkCls}
                  onClick={(e) => handleSpaNav(e, () => onPage(item.page))}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[rgba(255,255,255,0.08)] pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13.5px] leading-relaxed text-[#a6b4c6]">
              Honest status: every UniEraX product is in development or research — nothing is launched or on sale. Progress figures reflect local founder builds and are not independently audited.
            </p>
            <p className="mt-2 text-[13px] text-[#a6b4c6]">
              {`© 2026 UniEraX · Founded and built by ${FOUNDER.name}`}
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
