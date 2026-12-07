import { Suspense, lazy, startTransition, useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { SiteFooter, SiteHeader, SiteView } from "./site";
import { PAGE_TITLES, PageSkeleton, eagerLazy, type PageKey } from "./home-blocks";
import { DIRECT_PAGE_KEYS, DirectPageView, NotFoundPage } from "./direct-pages";
import { PRODUCT_IMAGES, heroImg, type Product } from "./shared";
import { applyDocumentSeo, parseRoutePath, resolveSeoConfig } from "./seo";

/* Non-blocking seed data for instant (<1s) first render while live API
   counts & admin announcements hydrate silently in the background. */
const BOOTSTRAP_PRODUCTS: Product[] = [
  {
    id: 1,
    slug: "business-os",
    name: "UniEraX Business OS",
    tagline:
      "Replace disconnected finance, CRM, inventory, and HR tools with one approval-gated operating system.",
    description:
      "Unified enterprise operating system connecting finance, CRM, HR, commerce, inventory, projects, analytics and Business Autopilot into one modular platform — Phase 1 active development.",
    category: "Enterprise Operating System",
    status: "in_development",
    audience: "Enterprises, manufacturers, software houses, agencies and growing teams",
    features: [
      "Executive Command Center",
      "Business Autopilot USP",
      "CRM, Sales & Pipeline",
      "Commerce, POS & Inventory",
      "Double-Entry Accounting & Invoicing",
      "HR, Projects & Role Permissions",
    ],
    price_label: "Pre-launch — quoted per project after pilot validation",
    image_key: "business-os",
    sort_order: 1,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-12-04T00:00:00.000Z",
  },
  {
    id: 2,
    slug: "creator-engine",
    name: "UniEraX Creator Engine",
    tagline:
      "Turn one recording or brief into video cuts, 2D graphics, copy drafts, and campaign assets in a local studio.",
    description:
      "Intelligent creative production ecosystem turning one brief into videos, graphics, articles, voiceovers, social campaigns and presentations — Phase 1 active development.",
    category: "Creative Production",
    status: "in_development",
    audience: "Creative agencies, production houses, brands, YouTubers and media teams",
    features: [
      "One-Click Campaign Factory",
      "Brand DNA Engine",
      "Universal Creative Timeline",
      "FFmpeg Clipping & Subtitles",
      "15 Specialized Production Studios",
      "Client Collaboration & Review",
    ],
    price_label: "Pre-launch — quoted per project after pilot validation",
    image_key: "creator-engine",
    sort_order: 2,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-12-04T00:00:00.000Z",
  },
  {
    id: 3,
    slug: "onecity",
    name: "OneCity by UniEraX",
    tagline:
      "White-label local services and urban delivery infrastructure with four role apps and a settlement ledger.",
    description:
      "White-label urban commerce and local services marketplace infrastructure with Customer, Provider, Delivery Partner and Admin apps — Phase 1 active development.",
    category: "Urban Commerce",
    status: "in_development",
    audience: "Logistics companies, marketplace startups, retailers and city operators",
    features: [
      "City Marketplace in a Box",
      "4 Apps: Customer, Provider, Delivery, Admin",
      "Smart Service Matching",
      "10-State Booking Lifecycle",
      "Deterministic Commission Ledger",
      "White-Label City Infrastructure",
    ],
    price_label: "Pre-launch — quoted per project after pilot validation",
    image_key: "onecity",
    sort_order: 3,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-12-04T00:00:00.000Z",
  },
  {
    id: 4,
    slug: "aura-safe",
    name: "AURA SAFE by UniEraX",
    tagline:
      "Opt-in commute check-ins, trusted contact alerts, and institutional safety coordination in a Flutter build.",
    description:
      "Intelligent personal safety and institutional response coordination platform — Phase 1 finalization (proposed workflow, does not guarantee rescue).",
    category: "Personal Safety",
    status: "in_development",
    audience: "Universities, factories, corporations and security organizations",
    features: [
      "Safety Response Network (Proposed)",
      "Journey Guardian & Check-ins",
      "Trusted Contacts & Bounded Coordinates",
      "Intelligent Escalation Matrix",
      "Institutional Safety Command Center",
      "Privacy-First Protection",
    ],
    price_label: "Pre-launch — quoted per project after pilot validation",
    image_key: "aura-safe",
    sort_order: 4,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-12-04T00:00:00.000Z",
  },
  {
    id: 5,
    slug: "trade-os",
    name: "UniEraX Trade OS",
    tagline:
      "Selected Phase 2 concept for cross-checking export invoices, packing lists, customs files, and ESG records before executive sign-off.",
    description:
      "Selected idea (development pending): intelligent trade, supply chain and compliance assistance operating system built around Evidence-to-Approval Gate verification.",
    category: "Trade & Compliance",
    status: "coming_soon",
    audience: "Exporters, banks, textile mills and manufacturing companies",
    features: [
      "Evidence-to-Approval Gate",
      "6 Specialized Intelligence Engines",
      "Universal Document Scanner",
      "Cross-Document & Rule Verification",
      "Audit Dossier & Replay",
      "Selected idea · Development pending",
    ],
    price_label: "Pre-development idea — scope defined after Phase 1 gates",
    image_key: "trade-os",
    sort_order: 5,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-12-04T00:00:00.000Z",
  },
  {
    id: 6,
    slug: "trust-shield",
    name: "UniEraX Trust Shield",
    tagline:
      "Selected Phase 2 concept for bilingual Urdu and English contract reading, scam warning checks, and dispute tracking.",
    description:
      "Selected idea (development pending): intelligent digital, financial and consumer protection platform helping detect risks, explain agreements in Urdu & English and track verified disputes.",
    category: "Digital & Financial Protection",
    status: "coming_soon",
    audience: "Banks, fintechs, telecom companies, insurers and consumers",
    features: [
      "Detect, Explain, Act & Track",
      "8 Consumer Protection Engines",
      "Before You Pay & Before You Sign",
      "Bilingual Urdu & English Assistance",
      "Evidence Vault & Complaint Router",
      "Selected idea · Development pending",
    ],
    price_label: "Pre-development idea — scope defined after Phase 1 gates",
    image_key: "trust-shield",
    sort_order: 6,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-12-04T00:00:00.000Z",
  },
];

const BOOTSTRAP_SITE_INFO = {
  announcement_bar: "",
  hero_heading: "",
  hero_sub: "",
  site_tagline: "",
  announcements: [],
};

/* Code-split heavy views and standalone pages so public visitors only
   download the code they actively open — Admin, Bots, Strategy/Brain,
   and Three.js never bloat the initial public bundle. */
const pageViewLazy = eagerLazy(async () => {
  const m = await import("./pages");
  return { default: m.PageView };
});
const PageView = pageViewLazy.Component;
export const preloadPageView = pageViewLazy.preload;
export const preloadServicesView = () => import("./services");
export const preloadStrategyView = () => import("./strategy");
export const preloadBrainView = () => import("./brain");

function LazyPageFallback({ page }: { page: PageKey }) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <a
        href="/"
        className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← UniEraX home
      </a>
      <div className="mt-6 max-w-3xl">
        <p className="mono-label text-xs font-bold text-[#e5c453] uppercase">UniEraX</p>
        <h1 className="t-page-title mt-2 text-white">{PAGE_TITLES[page]}</h1>
      </div>
    </main>
  );
}
const adminViewLazy = eagerLazy(async () => {
  const m = await import("./admin");
  return { default: m.AdminView };
});
const AdminView = adminViewLazy.Component;
export const preloadAdminView = adminViewLazy.preload;
const BotsWorkspace = lazy(async () => {
  const m = await import("./bots");
  return { default: m.BotsWorkspace };
});
const ThreeBackground = lazy(async () => {
  const m = await import("./three-bg");
  return { default: m.ThreeBackground };
});
const ResearcherPanel = lazy(async () => {
  const m = await import("./researcher");
  return { default: m.ResearcherPanel };
});

export function App() {
  const initialRoute = parseRoutePath(
    typeof window !== "undefined" ? window.location.pathname : "/",
  );
  const [view, setView] = useState<"site" | "admin" | "researcher" | "bots">(
    typeof window !== "undefined" && window.location.pathname === "/admin"
      ? "admin"
      : typeof window !== "undefined" && window.location.pathname === "/bots"
        ? "bots"
        : typeof window !== "undefined" &&
            (window.location.pathname === "/researcher" ||
              window.location.pathname === "/research")
          ? "researcher"
          : "site",
  );
  const [page, setPage] = useState<PageKey | null>(initialRoute.page);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialRoute.productSlug);
  const [notFound, setNotFound] = useState<boolean>(initialRoute.notFound);
  const [currentPath, setCurrentPath] = useState<string>(
    typeof window !== "undefined" ? window.location.pathname : "/",
  );
  const [sectionRequest, setSectionRequest] = useState<{ id: string; n: number } | null>(null);
  const [adminBgReady, setAdminBgReady] = useState(false);

  useEffect(() => {
    if (view === "site") {
      setAdminBgReady(false);
      return;
    }
    const timer = window.setTimeout(() => setAdminBgReady(true), 250);
    return () => window.clearTimeout(timer);
  }, [view]);

  useEffect(() => {
    const cfg = resolveSeoConfig({
      view,
      page,
      productSlug: selectedSlug,
      notFound,
      pathname: currentPath,
    });
    const imgAsset =
      selectedSlug && PRODUCT_IMAGES[selectedSlug]
        ? PRODUCT_IMAGES[selectedSlug]
        : heroImg;
    applyDocumentSeo(cfg, imgAsset);
  }, [view, page, selectedSlug, notFound, currentPath]);

  useEffect(() => {
    const onPop = () => {
      const pathname = window.location.pathname;
      const parsed = parseRoutePath(pathname);
      startTransition(() => {
        setView("site");
        setPage(parsed.page);
        setSelectedSlug(parsed.productSlug);
        setNotFound(parsed.notFound);
        setCurrentPath(pathname);
      });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: () => api.listProducts({}),
    placeholderData: { products: BOOTSTRAP_PRODUCTS },
  });
  const siteInfoQuery = useQuery({
    queryKey: ["site-info"],
    queryFn: () => api.getSiteInfo({}),
    placeholderData: BOOTSTRAP_SITE_INFO,
  });

  const products = productsQuery.data?.products ?? BOOTSTRAP_PRODUCTS;
  const selected =
    selectedSlug != null
      ? (products.find((p) => p.slug === selectedSlug) ?? null)
      : null;
  const announcementBar = siteInfoQuery.data?.announcement_bar ?? "";

  function openAdmin() {
    setView("admin");
    setPage(null);
    setSelectedSlug(null);
    setNotFound(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openBots() {
    setView("bots");
    setPage(null);
    setSelectedSlug(null);
    setNotFound(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* The Researcher Panel is FULLY PRIVATE (founder's decision, 2 Dec
     2026): it opens only when the founder admin session is already
     unlocked. A signed-out visitor who taps any Researcher Panel link
     lands on the Admin Panel's passcode gate instead — no research
     content is ever rendered, or even fetched, for them. */
  function openResearcher() {
    let unlocked = false;
    try {
      unlocked = sessionStorage.getItem("unierax-admin-unlocked") === "1";
    } catch {
      unlocked = false;
    }
    if (!unlocked) {
      openAdmin();
      return;
    }
    setView("researcher");
    setPage(null);
    setSelectedSlug(null);
    setNotFound(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openProduct(p: Product) {
    startTransition(() => {
      setView("site");
      setPage(null);
      setSelectedSlug(p.slug);
      setNotFound(false);
      setCurrentPath(`/products/${p.slug}`);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openProductSlug(slug: string) {
    const match = products.find((p) => p.slug === slug);
    if (match) openProduct(match);
  }

  function openPage(p: PageKey) {
    startTransition(() => {
      setView("site");
      setPage(p);
      setSelectedSlug(null);
      setNotFound(false);
      setCurrentPath(p === "research" ? "/research-private" : `/${p}`);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openHome() {
    startTransition(() => {
      setView("site");
      setPage(null);
      setSelectedSlug(null);
      setNotFound(false);
      setCurrentPath("/");
      setSectionRequest({ id: "top", n: Date.now() });
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* Section navigation works from anywhere: if a standalone page or a
     product is open, go home first, then scroll once the home sections
     have mounted — subtracting the sticky header height so no heading is covered. */
  const openSection = useCallback(
    (id: string) => {
      const needsHome = page !== null || selectedSlug !== null || view !== "site" || notFound;
      startTransition(() => {
        setView("site");
        setPage(null);
        setSelectedSlug(null);
        setNotFound(false);
        setCurrentPath("/");
        setSectionRequest({ id, n: Date.now() });
      });
      const scroll = () => {
        const el = document.getElementById(id);
        if (!el) return;
        const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 72;
        const y = el.getBoundingClientRect().top + window.scrollY - headerH - 18;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      };
      if (needsHome) {
        window.setTimeout(scroll, 95);
      } else {
        scroll();
      }
    },
    [page, selectedSlug, view, notFound],
  );

  /* P4: Delegated cursor-follow spotlight for all .glow-card surfaces (mouse-only, reduced-motion safe) */
  useEffect(() => {
    if (view !== "site") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let lastCard: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const card = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(".glow-card") ?? null;
      if (lastCard && lastCard !== card) {
        lastCard.style.setProperty("--glow-op", "0");
      }
      lastCard = card;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      card.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
      card.style.setProperty("--glow-op", "1");
    };
    const onLeave = () => {
      if (lastCard) {
        lastCard.style.setProperty("--glow-op", "0");
        lastCard = null;
      }
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [view]);

  /* Scroll-triggered reveal observer across sections and card groups.
     Respects prefers-reduced-motion; animates transform/opacity only (0 CLS). */
  useEffect(() => {
    const selector = ".reveal-section, .reveal-item";
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => el.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: "220px 0px 220px 0px" },
    );

    const sweep = () => {
      const vh = window.innerHeight || 900;
      document
        .querySelectorAll<HTMLElement>(".reveal-section:not(.revealed), .reveal-item:not(.revealed)")
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 1.25) {
            el.classList.add("revealed");
            observer.unobserve(el);
          } else {
            observer.observe(el);
          }
        });
    };

    sweep();

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        sweep();
      });
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    // Watch dynamically hydrated Suspense chunks (Services, Strategy, Labs) & category filters
    const mut = new MutationObserver(() => sweep());
    mut.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      observer.disconnect();
      mut.disconnect();
    };
  }, [view, page, selectedSlug, notFound]);

  /* In-page hash links (such as #qsafe-labs on /qsafe) scroll directly on the
     active page if the target exists in the DOM; otherwise jump to home + scroll. */
  useEffect(() => {
    const handler = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href")?.slice(1) ?? "";
      if (!id) return;
      ev.preventDefault();
      const localTarget = document.getElementById(id);
      if (localTarget) {
        const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 72;
        const y = localTarget.getBoundingClientRect().top + window.scrollY - headerH - 18;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        return;
      }
      openSection(id);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [openSection]);

  /* One footer for the whole website: the same SiteFooter closes every
     view — home, standalone pages, product pages, the admin panel, the
     Bots Workspace and the Researcher Panel. No view ships its own
     footer, so navigation and the contact route are identical
     everywhere. */
  const sharedFooter = (
    <SiteFooter
      onAdmin={openAdmin}
      onPage={openPage}
      onSection={openSection}
      onHome={openHome}
      onOpenProductSlug={openProductSlug}
      publicTheme={view === "site"}
    />
  );

  if (view === "admin") {
    return (
      <div className="relative z-10 min-h-screen text-[var(--text)]">
        {adminBgReady ? (
          <Suspense fallback={null}>
            <ThreeBackground />
          </Suspense>
        ) : null}
        <Suspense
          fallback={
            <main className="deck mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-14">
              <div className="glass-gold rounded-[28px] p-7">
                <p className="sig-chip">Founder only</p>
                <h1 className="font-display text-3d mt-4 text-2xl font-bold">
                  Admin Panel <span className="sig-text">is locked</span>
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
                  This control room belongs to Zeshan Zahid — one founder, one passcode, bound to his name and email on record. Enter the founder passcode to continue.
                </p>
                <div className="mt-5 space-y-3">
                  <label htmlFor="gate-pass-pending" className="mb-1 block text-xs font-semibold text-[var(--dim)]">
                    Founder passcode
                  </label>
                  <input
                    id="gate-pass-pending"
                    type="password"
                    readOnly
                    className="field"
                    aria-label="Founder passcode"
                  />
                  <div className="btn-sig flex min-h-[44px] w-full items-center justify-center rounded-xl px-5 py-3 text-center text-sm font-bold">
                    Unlock the panel
                  </div>
                  <a
                    href="/"
                    className="btn-ghost flex min-h-[44px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-center text-sm font-semibold"
                  >
                    ← Back to the public website
                  </a>
                </div>
              </div>
            </main>
          }
        >
          <AdminView
            onExit={() => setView("site")}
            onOpenBots={openBots}
            onOpenResearcher={openResearcher}
            currentBar={announcementBar}
          />
        </Suspense>
        {sharedFooter}
      </div>
    );
  }

  if (view === "bots") {
    return (
      <div className="relative z-10 min-h-screen text-[var(--text)]">
        {adminBgReady ? (
          <Suspense fallback={null}>
            <ThreeBackground />
          </Suspense>
        ) : null}
        <Suspense fallback={<PageSkeleton label="Bots Workspace" />}>
          <BotsWorkspace onExit={() => setView("site")} onAdmin={openAdmin} />
        </Suspense>
        {sharedFooter}
      </div>
    );
  }

  if (view === "researcher") {
    return (
      <div className="relative z-10 min-h-screen text-[var(--text)]">
        {adminBgReady ? (
          <Suspense fallback={null}>
            <ThreeBackground />
          </Suspense>
        ) : null}
        <Suspense fallback={<PageSkeleton label="Researcher Panel" />}>
          <ResearcherPanel
            products={products}
            onExit={() => setView("site")}
            onAdmin={openAdmin}
          />
        </Suspense>
        {sharedFooter}
      </div>
    );
  }

  return (
    <div className="public-site relative z-10 min-h-screen text-[var(--text)]">
      {announcementBar ? (
        <div className="bg-[linear-gradient(90deg,#ffb800,#ffc300)] px-4 py-2 text-center text-[13px] font-bold text-[#171106]">
          {announcementBar}
        </div>
      ) : null}
      <SiteHeader
        onPage={openPage}
        onSection={openSection}
        onHome={openHome}
      />
      {notFound ? (
        <NotFoundPage
          pathname={currentPath}
          onHome={openHome}
          onPage={openPage}
        />
      ) : products.length === 0 && productsQuery.isPending ? (
        <PageSkeleton label="UniEraX" />
      ) : products.length === 0 && productsQuery.error ? (
        <main className="mx-auto max-w-6xl px-4 py-20 text-center">
          <p className="font-display text-lg font-bold">The ecosystem hit a snag</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-[var(--dim)]">
            The site data couldn't load just now. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => void productsQuery.refetch()}
            className="btn-gold mt-5 rounded-xl px-6 py-3 text-sm"
          >
            Try again
          </button>
        </main>
      ) : page && DIRECT_PAGE_KEYS.has(page) ? (
        <DirectPageView
          page={page}
          products={products}
          onHome={openHome}
          onPage={openPage}
          onSection={openSection}
          onOpenProduct={openProduct}
          onOpenResearcher={openResearcher}
        />
      ) : page ? (
        <Suspense fallback={<LazyPageFallback page={page} />}>
          <PageView
            page={page}
            products={products}
            onHome={openHome}
            onPage={openPage}
            onSection={openSection}
            onOpenProduct={openProduct}
            onOpenResearcher={openResearcher}
          />
        </Suspense>
      ) : (
        <SiteView
          products={products}
          siteInfo={siteInfoQuery.data}
          selected={selected}
          sectionRequest={sectionRequest}
          onOpenProduct={openProduct}
          onCloseProduct={() => openSection("products")}
          onPage={openPage}
        />
      )}
      {sharedFooter}
    </div>
  );
}
