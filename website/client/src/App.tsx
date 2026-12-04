import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { SiteFooter, SiteHeader, SiteView } from "./site";
import type { PageKey } from "./pages";
import type { Product } from "./shared";

/* Non-blocking seed data for instant (<1s) first render while live API
   counts & admin announcements hydrate silently in the background. */
const BOOTSTRAP_PRODUCTS: Product[] = [
  {
    id: 1,
    slug: "business-os",
    name: "UniEraX Business OS",
    tagline: "One system to run the whole business",
    description:
      "An all-in-one business management platform: dashboard, CRM, inventory, sales and purchase, accounting, expenses, HR, projects and tasks, documents, reporting, suppliers, invoices and POS — with an AI assistant, automation, notifications, multi-branch support and role-based access, in a premium modular interface.",
    category: "Business Software",
    status: "in_development",
    audience: "Businesses, retailers and growing teams",
    features: [
      "Dashboard & business intelligence",
      "CRM, customers & suppliers",
      "Inventory, sales & purchase",
      "Accounting, expenses & invoices",
      "POS & multi-branch support",
      "HR, projects & tasks",
      "AI assistant & automation",
      "Role-based access control",
    ],
    price_label: "",
    image_key: "business-os",
    sort_order: 1,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-11-30T00:00:00.000Z",
  },
  {
    id: 2,
    slug: "creator-engine",
    name: "Creator Engine",
    tagline: "Turn long videos into content that travels",
    description:
      "An AI video and content platform for YouTubers, creators and agencies: smart clipping, highlight detection, long-to-short conversion, captions and subtitles, editing and repurposing, aspect-ratio conversion, silence and scene detection, thumbnail ideas, content suggestions and analytics. Local-first, built MVP-first.",
    category: "Creator Tools",
    status: "in_development",
    audience: "YouTubers, creators & content agencies",
    features: [
      "AI clipping & highlights",
      "Long-to-short conversion",
      "Captions & subtitles",
      "Silence & scene detection",
      "Aspect-ratio conversion",
      "Thumbnail suggestions",
      "Content ideas & analytics",
      "Local-first processing",
    ],
    price_label: "",
    image_key: "creator-engine",
    sort_order: 2,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-11-30T00:00:00.000Z",
  },
  {
    id: 3,
    slug: "q-safe-research",
    name: "Q-Safe Research",
    tagline: "Quantum-safe security, researched today",
    description:
      "A defensive research initiative on quantum computing, post-quantum cryptography and quantum-safe security, combined with AI and cybersecurity simulations and research documentation. Research and prototypes — presented honestly as research, not as validated products.",
    category: "Research",
    status: "research",
    audience: "Security researchers & technology teams",
    features: [
      "Post-quantum cryptography",
      "Quantum-safe security research",
      "AI & cybersecurity simulations",
      "Research documentation",
      "Interactive visualizations",
      "Defensive security focus",
    ],
    price_label: "",
    image_key: "q-safe",
    sort_order: 3,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-11-30T00:00:00.000Z",
  },
  {
    id: 4,
    slug: "digital-marketplace",
    name: "Digital Marketplace",
    tagline: "Premium templates, kits & software — one store",
    description:
      "The UniEraX store for digital products: website and dashboard templates, UI kits, landing pages, business software, desktop apps and productivity and AI templates — with previews, secure downloads, licensing, accounts, updates, documentation and support.",
    category: "Marketplace",
    status: "coming_soon",
    audience: "Developers, businesses & creators",
    features: [
      "Website & dashboard templates",
      "UI kits & landing pages",
      "Business software & desktop apps",
      "Productivity & AI templates",
      "Secure downloads & licensing",
      "Updates, docs & support",
    ],
    price_label: "",
    image_key: "marketplace",
    sort_order: 4,
    is_published: true,
    waitlist_count: 0,
    created_at: "2026-11-30T00:00:00.000Z",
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
const PageView = lazy(async () => {
  const m = await import("./pages");
  return { default: m.PageView };
});
const AdminView = lazy(async () => {
  const m = await import("./admin");
  return { default: m.AdminView };
});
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
  const [view, setView] = useState<"site" | "admin" | "researcher" | "bots">("site");
  const [page, setPage] = useState<PageKey | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [sectionRequest, setSectionRequest] = useState<{ id: string; n: number } | null>(null);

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
    window.scrollTo({ top: 0 });
  }

  function openBots() {
    setView("bots");
    setPage(null);
    setSelectedSlug(null);
    window.scrollTo({ top: 0 });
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
    window.scrollTo({ top: 0 });
  }

  function openProduct(p: Product) {
    setView("site");
    setPage(null);
    setSelectedSlug(p.slug);
    window.scrollTo({ top: 0 });
  }

  function openPage(p: PageKey) {
    setView("site");
    setPage(p);
    setSelectedSlug(null);
    window.scrollTo({ top: 0 });
  }

  function openHome() {
    setView("site");
    setPage(null);
    setSelectedSlug(null);
    setSectionRequest({ id: "top", n: Date.now() });
    window.scrollTo({ top: 0 });
  }

  /* Section navigation works from anywhere: if a standalone page or a
     product is open, go home first, then scroll once the home sections
     have mounted — one calm jump, no staggered cascade. */
  const openSection = useCallback(
    (id: string) => {
      const needsHome = page !== null || selectedSlug !== null || view !== "site";
      setView("site");
      setPage(null);
      setSelectedSlug(null);
      // The home page is paged into views: SiteView switches to the view
      // that owns this section, then scrolls to it.
      setSectionRequest({ id, n: Date.now() });
      const scroll = () => {
        document
          .getElementById(id)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      if (needsHome) {
        window.setTimeout(scroll, 90);
      } else {
        scroll();
      }
    },
    [page, selectedSlug, view],
  );

  /* Plain hash anchors inside page content (hero CTAs, service cards,
     team panel) route through the same paged-section navigation. */
  useEffect(() => {
    const handler = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href")?.slice(1) ?? "";
      if (!id) return;
      ev.preventDefault();
      openSection(id);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [openSection ]);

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
      publicTheme={view === "site"}
    />
  );

  if (view === "admin") {
    return (
      <div className="relative z-10 min-h-screen text-[var(--text)]">
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
        <Suspense
          fallback={
            <main className="mx-auto max-w-6xl px-4 py-20 text-center">
              <p className="text-sm text-[var(--dim)]">Opening Admin Panel…</p>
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
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
        <Suspense
          fallback={
            <main className="mx-auto max-w-6xl px-4 py-20 text-center">
              <p className="text-sm text-[var(--dim)]">Opening Bots Workspace…</p>
            </main>
          }
        >
          <BotsWorkspace onExit={() => setView("site")} onAdmin={openAdmin} />
        </Suspense>
        {sharedFooter}
      </div>
    );
  }

  if (view === "researcher") {
    return (
      <div className="relative z-10 min-h-screen text-[var(--text)]">
        <Suspense fallback={null}>
          <ThreeBackground />
        </Suspense>
        <Suspense
          fallback={
            <main className="mx-auto max-w-6xl px-4 py-20 text-center">
              <p className="text-sm text-[var(--dim)]">Opening the private panel…</p>
            </main>
          }
        >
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
      {!page && !selected ? (
        <Suspense fallback={null}>
          <ThreeBackground variant="calm" />
        </Suspense>
      ) : null}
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
      {products.length === 0 && productsQuery.isPending ? (
        <main className="mx-auto max-w-6xl px-4 py-16 text-center">
          <p className="font-display text-lg font-bold">
            Uni<span className="text-[#ffc300]">EraX</span>
          </p>
          <p className="mt-3 text-sm text-[var(--dim)]">Loading the ecosystem…</p>
        </main>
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
      ) : page ? (
        <Suspense
          fallback={
            <main className="mx-auto max-w-6xl px-4 py-20 text-center">
              <p className="text-sm text-[var(--dim)]">Loading page…</p>
            </main>
          }
        >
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
          onCloseProduct={() => setSelectedSlug(null)}
          onPage={openPage}
        />
      )}
      {sharedFooter}
    </div>
  );
}
