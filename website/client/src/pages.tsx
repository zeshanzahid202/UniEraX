// Standalone pages + deep product content, built from the founder's two
// master documents (UniEraX Complete Overall Master Report 2026 and the
// Q-SAFE Research A–Z Master Blueprint V3, both 30 Nov 2026).
//
// Honesty system: every status carries an evidence label (see shared.tsx).
// Reported numbers come from the founder's local Antigravity reports —
// they are labelled REPORTED, never presented as verified production
// results. Future concepts live only in the Future / On hold section.

import { Suspense, type MouseEvent, type ReactNode } from "react";
import {
  Evidence,
  FOUNDER,
  PRODUCT_IMAGES,
  PRODUCT_VISUAL_LABELS,
  UniCard,
  UniEraXLogo,
  type Product,
} from "./shared";
import { ConceptDiagram } from "./diagrams";
import { PAGE_TITLES, eagerLazy, type PageKey } from "./home-blocks";
export { PAGE_TITLES, type PageKey };
import { SIX_PRODUCTS_SPEC, PRODUCT_SLUG_ORDER } from "./products-data";
import { DirectPageView, DIRECT_PAGE_KEYS, PageShell, PendingBadge } from "./direct-pages";
import { SectionReference } from "./reference";

function spaHrefClick(e: MouseEvent<HTMLAnchorElement>, fn: () => void) {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
    e.preventDefault();
    fn();
  }
}

const PATH_BY_PAGE: Record<PageKey, string> = {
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

const strategyLazy = eagerLazy(async () => {
  const m = await import("./strategy");
  return { default: m.StrategyPage };
});
const StrategyPage = strategyLazy.Component;
export const preloadStrategyPage = strategyLazy.preload;

const brainLazy = eagerLazy(async () => {
  const m = await import("./brain");
  return { default: m.BrainPage };
});
const BrainPage = brainLazy.Component;
export const preloadBrainPage = brainLazy.preload;

const servicesLazy = eagerLazy(async () => {
  const m = await import("./services");
  return { default: m.ServicesSection };
});
const ServicesSection = servicesLazy.Component;
export const preloadServicesSection = servicesLazy.preload;

/* ---------------- feature icons ----------------
   One consistent line-icon set for product features: every feature on
   the Business OS and Creator Engine pages carries the icon that
   matches what it does, drawn in the same 24px stroke style. */
export const ICONS: Record<string, ReactNode> = {
  gauge: (<><path d="M4 15a8 8 0 1 1 16 0" /><path d="M12 15l4.2-4.2" /><circle cx="12" cy="15" r="1.2" /></>),
  receipt: (<><path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21z" /><path d="M9.5 8h5M9.5 12h5" /></>),
  boxes: (<><path d="M3 8l9-5 9 5v8l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></>),
  users: (<><circle cx="9" cy="8" r="3.4" /><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><path d="M15.5 4.9a3.4 3.4 0 0 1 0 6.6M17.8 15.3c1.6.7 2.6 2.2 3 4.7" /></>),
  wallet: (<><path d="M4 7V6a2 2 0 0 1 2-2h12v3" /><rect x="3" y="7" width="18" height="12" rx="2" /><circle cx="16.5" cy="13" r="1.2" /></>),
  idcard: (<><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="11" r="1.9" /><path d="M5.8 16.6c.5-1.5 1.5-2.3 2.7-2.3s2.2.8 2.7 2.3M14.5 9.5H18M14.5 13H18" /></>),
  kanban: (<><rect x="3.5" y="4" width="4.6" height="16" rx="1" /><rect x="9.7" y="4" width="4.6" height="10" rx="1" /><rect x="15.9" y="4" width="4.6" height="13" rx="1" /></>),
  truck: (<><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></>),
  chart: (<><path d="M4 4v15.5h16" /><path d="M8 16v-4.5M12 16V8M16 16v-6.5" /></>),
  sparkles: (<><path d="M11 4l1.7 4.8L17.5 10.5l-4.8 1.7L11 17l-1.7-4.8L4.5 10.5l4.8-1.7z" /><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></>),
  zap: (<><path d="M13 2.5L4.5 14H11l-1 7.5L18.5 10H12z" /></>),
  network: (<><circle cx="12" cy="5" r="2.1" /><circle cx="5.5" cy="18.5" r="2.1" /><circle cx="18.5" cy="18.5" r="2.1" /><path d="M12 7.2V11m0 0l-5 5.2M12 11l5 5.2" /></>),
  folder: (<><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>),
  bell: (<><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.4 3H4.6z" /><path d="M10.2 21a2 2 0 0 0 3.6 0" /></>),
  qr: (<><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2.5v2.5H14zM20 14v.5M14 20h.5M17.5 17.5H20V20h-2.5z" /></>),
  percent: (<><path d="M18.5 5.5L5.5 18.5" /><circle cx="7" cy="7" r="2.4" /><circle cx="17" cy="17" r="2.4" /></>),
  mail: (<><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></>),
  tag: (<><path d="M12.5 3H4v8.5L15.5 21 21 15.5z" /><circle cx="8.5" cy="8.5" r="1.5" /></>),
  gift: (<><rect x="4" y="11" width="16" height="9" /><path d="M3 7.5h18V11H3zM12 7.5V20M12 7.5s-4.5.2-4.5-2.3A2.2 2.2 0 0 1 12 4c.8 1.2 0 3.5 0 3.5zm0 0s4.5.2 4.5-2.3A2.2 2.2 0 0 0 12 4c-.8 1.2 0 3.5 0 3.5z" /></>),
  printer: (<><path d="M7 8V3.5h10V8" /><rect x="4" y="8" width="16" height="7.5" rx="1.8" /><path d="M7 12.5h10V20H7z" /></>),
  calculator: (<><rect x="5.5" y="3" width="13" height="18" rx="2" /><path d="M9 7h6M9 11.5h.01M12 11.5h.01M15 11.5h.01M9 15h.01M12 15h.01M15 15h.01M9 18h.01M12 18h.01M15 18h.01" /></>),
  alert: (<><path d="M12 4L2.8 20h18.4z" /><path d="M12 10v4.2M12 17.3h.01" /></>),
  clock: (<><circle cx="12" cy="12" r="8.4" /><path d="M12 7.2V12l3.4 2" /></>),
  transfer: (<><path d="M4 7.5h12.5L13.5 4.5M20 16.5H7.5l3 3" /></>),
  refresh: (<><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.7 3.5v4h-4" /></>),
  pie: (<><path d="M12 3.2A8.8 8.8 0 1 0 20.8 12H12z" /><path d="M14.8 3.6A8.8 8.8 0 0 1 20.4 9.2h-5.6z" /></>),
  archive: (<><rect x="3" y="4.5" width="18" height="4.6" rx="1" /><path d="M5 9.1V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9.1M10 14h4" /></>),
  scan: (<><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16" /></>),
  calendar: (<><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M4 10.2h16M8.2 4v3.5M15.8 4v3.5" /></>),
  globe: (<><circle cx="12" cy="12" r="8.4" /><path d="M3.6 12h16.8M12 3.6c2.4 2.3 3.7 5.1 3.7 8.4s-1.3 6.1-3.7 8.4c-2.4-2.3-3.7-5.1-3.7-8.4s1.3-6.1 3.7-8.4z" /></>),
  filetext: (<><path d="M7 3h7l4 4v13.5H7z" /><path d="M14 3v4h4M9.8 12.5H15M9.8 16H15" /></>),
  trend: (<><path d="M4 4v15.5h16" /><path d="M7 15l4-4.8 3 2.8 4.5-6" /><path d="M14.8 6.8h3.9v3.9" /></>),
  chat: (<><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5L4 19.8z" /></>),
  eye: (<><path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z" /><circle cx="12" cy="12" r="2.9" /></>),
  sun: (<><circle cx="12" cy="12" r="3.8" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M18.6 5.4l-1.4 1.4M6.8 17.2l-1.4 1.4" /></>),
  smartphone: (<><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18.4h2" /></>),
  shield: (<><path d="M12 3l7 2.5V11c0 4.6-2.9 8.1-7 9.7C7.9 19.1 5 15.6 5 11V5.5z" /><path d="M9.2 11.6l2 2 3.6-3.8" /></>),
  database: (<><ellipse cx="12" cy="5.6" rx="6.8" ry="2.7" /><path d="M5.2 5.6v12.8c0 1.5 3 2.7 6.8 2.7s6.8-1.2 6.8-2.7V5.6M5.2 12c0 1.5 3 2.7 6.8 2.7s6.8-1.2 6.8-2.7" /></>),
  languages: (<><path d="M4 6.2h9M8.5 4v2.2c0 3.4-1.9 6.3-3.9 7.8M6.2 9.6c1 2.4 2.9 4.8 5.3 6.2" /><path d="M12.8 20L17.3 11l4.5 9M14.6 17h5.4" /></>),
  palette: (<><circle cx="12" cy="12" r="8.4" /><circle cx="9" cy="10" r="1" /><circle cx="14.4" cy="8.6" r="1" /><circle cx="15.4" cy="13.8" r="1" /><path d="M12 20.4a2.4 2.4 0 0 1 0-4.8h2.6a4.9 4.9 0 0 0 4.9-4.9" /></>),
  plug: (<><path d="M9 3v4.5M15 3v4.5M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0zM12 16.5V21" /></>),
  pin: (<><path d="M12 21s-6.3-5.5-6.3-10.3a6.3 6.3 0 0 1 12.6 0C18.3 15.5 12 21 12 21z" /><circle cx="12" cy="10.4" r="2.2" /></>),
  film: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7.2 5v14M16.8 5v14M3 9.8h4.2M3 14.2h4.2M16.8 9.8H21M16.8 14.2H21" /></>),
  scissors: (<><circle cx="6.5" cy="7" r="2.4" /><circle cx="6.5" cy="17" r="2.4" /><path d="M8.6 8.7L20 19M8.6 15.3L20 5" /></>),
  audio: (<><path d="M4 10v4M8 7v10M12 4.5v15M16 8v8M20 10.5v3" /></>),
  pen: (<><path d="M5 19l1-4L16.5 4.5a2.12 2.12 0 0 1 3 3L9 18z" /><path d="M14.5 6.5l3 3" /></>),
  hash: (<><path d="M9.5 4L7.5 20M16.5 4l-2 16M4.8 9.2h15.4M4 14.8h15.4" /></>),
  video: (<><rect x="3" y="7" width="12" height="10" rx="2" /><path d="M15 10.8l6-3.3v9l-6-3.3" /></>),
  captions: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M6.5 12h4M6.5 15.4h7M14.2 12h3.3" /></>),
  layers: (<><path d="M12 3l9 4.8-9 4.8-9-4.8z" /><path d="M3.6 12.7L12 17l8.4-4.3M3.6 16.7L12 21l8.4-4.3" /></>),
  image: (<><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="M4 18l5-5 3 3 3-3 5 5" /></>),
  wand: (<><path d="M5 19L14.5 9.5" /><path d="M16.5 3.5l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7zM20 11l.5 1.3 1.3.5-1.3.5L20 14.6l-.5-1.3-1.3-.5 1.3-.5z" /></>),
  share: (<><circle cx="6" cy="12" r="2.4" /><circle cx="17.5" cy="5.5" r="2.4" /><circle cx="17.5" cy="18.5" r="2.4" /><path d="M8.2 10.8l7-4M8.2 13.2l7 4" /></>),
  smile: (<><circle cx="12" cy="12" r="8.4" /><path d="M9 10.2h.01M15 10.2h.01M8.6 14.8a4.8 4.8 0 0 0 6.8 0" /></>),
  search: (<><circle cx="11" cy="11" r="6.4" /><path d="M15.8 15.8L20.5 20.5" /></>),
  cloud: (<><path d="M7 18.2a4.4 4.4 0 0 1-.4-8.8 6 6 0 0 1 11.6.7 3.7 3.7 0 0 1-.7 8.1z" /></>),
  music: (<><path d="M9.5 18.2V6.5L19 4.5v11.3" /><circle cx="7" cy="18.2" r="2.5" /><circle cx="16.5" cy="15.8" r="2.5" /></>),
  mic: (<><rect x="9" y="3" width="6" height="10.5" rx="3" /><path d="M5.8 11a6.2 6.2 0 0 0 12.4 0M12 17.2V21M9.2 21h5.6" /></>),
  download: (<><path d="M12 4v10.5M7.6 10.8L12 15.2l4.4-4.4M4 19.5h16" /></>),
  upload: (<><path d="M12 14.5V4M7.6 8.2L12 3.8l4.4 4.4M4 19.5h16" /></>),
  target: (<><circle cx="12" cy="12" r="8.4" /><circle cx="12" cy="12" r="4.6" /><circle cx="12" cy="12" r="1" /></>),
  key: (<><circle cx="8" cy="14.5" r="4.5" /><path d="M11.5 11L20 2.5M16.5 6l3 3M14 8.5l2.5 2.5" /></>),
  lock: (<><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.8v2" /></>),
  sliders: (<><path d="M5 7h6M15 7h4M5 12h2M11 12h8M5 17h10M19 17h0" /><circle cx="13" cy="7" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="17" r="2" /></>),
  book: (<><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" /><path d="M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5A1.5 1.5 0 0 1 5 19.5z" /></>),
  heart: (<><path d="M12 20.3S3.8 15.4 3.8 9.7A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.2 2.7c0 5.7-8.2 10.6-8.2 10.6z" /></>),
  check: (<><path d="M4.5 12.5l5 5L19.5 7" /></>),
};

export function FIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {ICONS[name] ?? ICONS.sparkles}
    </svg>
  );
}

/* Status chip for a single feature — the honesty rule at feature level:
   Planned means not built yet, and it says so on the tile itself. */
export function FeatureStatus({ status }: { status: "planned" | "in_scope" }) {
  return status === "planned" ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(0,217,255,0.5)] bg-[rgba(0,217,255,0.07)] px-2 py-0.5 text-[9.5px] font-bold tracking-[0.1em] text-[#7ce9ff] uppercase">
      <span aria-hidden className="h-1 w-1 rounded-full bg-[#00d9ff]" />
      Planned
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(255,195,0,0.45)] bg-[rgba(255,195,0,0.07)] px-2 py-0.5 text-[9.5px] font-bold tracking-[0.1em] text-[#ffc300] uppercase">
      <span aria-hidden className="h-1 w-1 rounded-full bg-[#ffc300]" />
      In scope · reported
    </span>
  );
}

/* PageKey & PAGE_TITLES live in ./home-blocks so Home stays lightweight */

/* ---------------- Business OS deep content ---------------- */

export const BUSINESS_MODULES: Array<{ name: string; purpose: string; icon: string }> = [
  { name: "Command Center", icon: "gauge", purpose: "Unified KPIs, alerts, activity feed and the daily agenda — the owner's whole business on one screen." },
  { name: "POS & Sales", icon: "receipt", purpose: "Sales terminal with barcode lookup, price/tax/discount rules, multi-payment tender, returns and receipts." },
  { name: "Inventory", icon: "boxes", purpose: "SKUs and variants, batch/lot and expiry tracking, reorder points and an immutable stock movement ledger." },
  { name: "CRM", icon: "users", purpose: "Contact 360, lead pipeline, deals, quotations, segments, follow-ups and full customer history." },
  { name: "Finance", icon: "wallet", purpose: "Double-entry ledger, invoices, cash/bank, receivables and payables, expenses, tax summaries and statements." },
  { name: "HR & Workforce", icon: "idcard", purpose: "Employee records, roles, attendance, shifts, leave and payroll inputs — protected and role-segregated." },
  { name: "Projects & Tasks", icon: "kanban", purpose: "Projects, stages, tasks, owners and deadlines, from estimate to delivery to invoice." },
  { name: "Purchases & Suppliers", icon: "truck", purpose: "Supplier directory, requisitions, purchase orders, goods receipts, bills and payments." },
  { name: "Analytics & Reports", icon: "chart", purpose: "Sales, margin, inventory age, receivables and branch comparisons — with drill-down to the records underneath." },
  { name: "AI Business Manager", icon: "sparkles", purpose: "Ask business questions in English or Urdu and get grounded answers with data provenance. Read-only by default." },
  { name: "Automation & Autopilot", icon: "zap", purpose: "Rules, triggers, scheduled jobs and approval queues — a human approves before an action runs." },
  { name: "Branches & Tenants", icon: "network", purpose: "Multi-branch, multi-tenant workspaces with strict cross-tenant isolation and per-branch permissions." },
  { name: "Documents & Knowledge", icon: "folder", purpose: "Invoices, quotations, contracts and internal files — versioned, searchable and permission-controlled." },
  { name: "Spatial / Digital Twin", icon: "boxes", purpose: "Optional 2D/3D view of branches, inventory zones and process flows, linked to verified business data." },
];

/* The expanded Business OS feature set — every feature below is PLANNED:
   it is the product vision the founder is building toward, shown with
   its status on the tile so nobody reads it as shipped software. */
export const BOS_FEATURE_GROUPS: Array<{
  group: string;
  icon: string;
  features: Array<{ icon: string; name: string; desc: string }>;
}> = [
  {
    group: "Sales & POS",
    icon: "receipt",
    features: [
      { icon: "cloud", name: "Offline POS mode", desc: "Billing keeps working without internet and syncs when the connection returns." },
      { icon: "qr", name: "QR-code payments", desc: "Customers pay by scanning a code at the counter — recorded against the sale automatically." },
      { icon: "percent", name: "Split & partial payments", desc: "One bill, many tenders: cash, card and credit (khata) on the same sale." },
      { icon: "mail", name: "Digital receipts", desc: "Receipts sent by email or message instead of paper — with a reprint history." },
      { icon: "tag", name: "Customer price lists", desc: "Retail, wholesale and per-customer rates applied automatically at billing." },
      { icon: "gift", name: "Loyalty points & gift cards", desc: "Points on every purchase and gift cards a shop can sell and redeem." },
      { icon: "printer", name: "Barcode label printing", desc: "Shelf and product labels printed straight from the inventory list." },
      { icon: "calculator", name: "Day-end closing (Z report)", desc: "Cash counted, differences flagged, the day locked with one report." },
    ],
  },
  {
    group: "Inventory intelligence",
    icon: "boxes",
    features: [
      { icon: "bell", name: "Low-stock smart alerts", desc: "Alerts before an item runs out, timed by how fast it actually sells." },
      { icon: "clock", name: "Expiry radar", desc: "Batches expiring soon rise to the top — pharmacy-critical, useful everywhere." },
      { icon: "transfer", name: "Branch stock transfers", desc: "Move stock between branches with a tracked transfer note, not a phone call." },
      { icon: "refresh", name: "Auto-reorder drafts", desc: "Purchase drafts prepared at reorder point — a human approves before ordering." },
      { icon: "pie", name: "Inventory valuation", desc: "What the stock on the shelf is worth, by cost method, at any date." },
      { icon: "archive", name: "Dead-stock detector", desc: "Items that stopped moving are surfaced so cash stops sleeping on shelves." },
    ],
  },
  {
    group: "Finance & khata",
    icon: "wallet",
    features: [
      { icon: "scan", name: "Receipt scanning (OCR)", desc: "Photograph an expense receipt; the entry drafts itself for approval." },
      { icon: "refresh", name: "Recurring invoices", desc: "Rent, retainers and subscriptions billed on schedule, every cycle." },
      { icon: "chat", name: "Khata payment reminders", desc: "Polite, scheduled reminders for outstanding customer balances — drafted, never auto-sent." },
      { icon: "globe", name: "Multi-currency", desc: "Buy in one currency, sell in another, with exchange differences tracked." },
      { icon: "filetext", name: "Tax summaries", desc: "Sales-tax and withholding summaries prepared for the accountant, not by hand." },
      { icon: "trend", name: "Profit by branch & product", desc: "Margin truth per branch, category and item — not just total sales." },
    ],
  },
  {
    group: "People & HR",
    icon: "users",
    features: [
      { icon: "pin", name: "Attendance with location check-in", desc: "Staff mark attendance from the shop, with the location recorded." },
      { icon: "calendar", name: "Shift rosters", desc: "Weekly rosters with swaps and overtime visible before payday." },
      { icon: "check", name: "Leave approvals", desc: "Leave requested and approved in-app, balances always current." },
      { icon: "filetext", name: "Payroll slips", desc: "Salary slips generated as PDFs from attendance and payroll inputs." },
      { icon: "gauge", name: "Staff performance view", desc: "Sales and task performance per team member, from real records." },
    ],
  },
  {
    group: "AI & automation",
    icon: "sparkles",
    features: [
      { icon: "trend", name: "AI sales forecast", desc: "Next-period sales estimated from your own history — labelled as an estimate, always." },
      { icon: "languages", name: "Ask in Urdu or English", desc: "Business questions answered from your data in the language you asked in." },
      { icon: "pen", name: "Follow-up drafts", desc: "The assistant drafts customer follow-ups; you read, edit and send." },
      { icon: "eye", name: "Anomaly alerts", desc: "Unusual discounts, voids or price overrides flagged the same day." },
      { icon: "sun", name: "Morning briefing", desc: "A short daily summary: yesterday's sales, today's risks, what needs you." },
    ],
  },
  {
    group: "Platform & access",
    icon: "network",
    features: [
      { icon: "smartphone", name: "Mobile companion app", desc: "Owner dashboard, alerts and approvals from the phone." },
      { icon: "sliders", name: "Role-based dashboards", desc: "Cashier, manager and owner each see exactly their own work." },
      { icon: "shield", name: "Full audit trail", desc: "Who changed what, when — every sensitive action traceable." },
      { icon: "database", name: "Backup & data export", desc: "Scheduled backups and full exports — your data is never held hostage." },
      { icon: "languages", name: "Urdu interface", desc: "The whole system usable in Urdu, not just English." },
      { icon: "plug", name: "Integration API", desc: "A documented API so other tools can connect with permission." },
    ],
  },
];

export const INDUSTRIES: Array<{ name: string; focus: string; detail: string; image_key: string }> = [
  { name: "Pharmacy", focus: "Batch/expiry tracking, prescription privacy, supplier purchase ledger, returns, medicine-level stock.", detail: "The industry UniEraX knows from the ground: a pharmacy cannot afford an expired batch on the shelf or a lost khata entry. Batch and expiry tracking, supplier ledgers and privacy-first records turn the daily rush into a system that watches the details for you.", image_key: "business-systems" },
  { name: "Retail", focus: "POS, SKUs, discounts, customers, cash shifts, campaigns and replenishment.", detail: "Fast billing at the counter, stock that refills itself on time, and campaigns you can actually measure. Retail mode keeps the till quick and the shelves honest — from a single shop to a growing chain.", image_key: "ecommerce" },
  { name: "Restaurant", focus: "Menus, tables, kitchen tickets, ingredients, wastage, stock and order status.", detail: "From the first order to the last table of the night: kitchen tickets that never get lost, ingredient stock that warns before it runs out, and wastage tracked instead of guessed.", image_key: "custom-software" },
  { name: "Wholesale", focus: "Bulk pricing, purchase cycles, credit limits, distribution and receivables.", detail: "Wholesale runs on rates, credit and timing. Bulk price lists, customer credit limits and receivable tracking keep big orders moving without the ledger confusion that eats margins. (Receivables are watched, not chased by magic — you approve every follow-up.)", image_key: "api-cloud" },
  { name: "Agency / services", focus: "CRM, proposals, billable work, projects, time tracking, retainers and client reporting.", detail: "An agency sells hours and outcomes. Pipelines, proposals, billable projects and retainers in one view — so you always know which client is profitable and which project needs you today.", image_key: "seo" },
  { name: "E-commerce", focus: "Product catalog, sales channels, orders, refunds, stock sync and fulfilment.", detail: "Your store, your stock and your orders finally agreeing with each other: one catalog, synced inventory and a fulfilment flow that tells the customer the truth at every step.", image_key: "ai-automation" },
  { name: "Manufacturing", focus: "Bill of materials, production orders, procurement, work centers and quality checks.", detail: "Raw material in, finished goods out — with every step costed. Bills of materials, production orders and quality checks make the factory floor as visible as the office desk.", image_key: "data-analytics" },
  { name: "Education", focus: "Student operations, offered as an approved industry preset.", detail: "Admissions, classes, fees and communication in one calm system — built for institutes that currently run on registers and spreadsheets.", image_key: "web-development" },
  { name: "Real estate", focus: "Listings, leads, site visits, property pipeline and brokerage invoicing.", detail: "Every listing, lead and site visit in one pipeline — follow-ups never slip, and brokerage invoicing matches the deal that actually closed.", image_key: "consulting" },
  { name: "Healthcare clinics", focus: "Appointments, billing and operational reporting with additional privacy safeguards.", detail: "Appointments and billing with patient privacy treated as a design rule, not an afterthought — role-based access and careful records from day one.", image_key: "cybersecurity" },
];

export function BusinessOsDetail() {
  return (
    <div className="mt-12 space-y-14">
      <section aria-label="Business OS status">
        <div className="glass-gold rounded-2xl p-5">
          <p className="font-display text-sm font-bold text-[#ffc300]">
            Status — honestly labelled
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Evidence kind="reported" />
            <span className="text-sm text-[var(--dim)]">
              Business OS — in local development, unaudited (CRM, POS, commerce &amp; finance modules active in dev builds)
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Evidence kind="blocked" />
            <span className="text-sm text-[var(--dim)]">
              Real payments are <strong className="text-[var(--text)]">not verified</strong> —
              payments and some integrations were simulated in the local audit.
              Business OS is in development, not on sale.
            </span>
          </div>
        </div>
      </section>

      <section aria-label="Business OS modules">
        <div className="max-w-2xl">
          <p className="mono-label text-xs font-bold text-[#ffc300] uppercase">
            The Platform
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold">
            Fourteen modules, one engine
          </h2>
          <p className="mt-3 body-copy">
            A modular, multi-tenant system: the common engine owns identity,
            roles, tenants, financial controls, workflows and audit logs —
            and the modules a business sees adapt to its industry. A pharmacy
            never has to look at an agency dashboard.
          </p>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {BUSINESS_MODULES.map((m, i) => (
            <article key={m.name} className="glass flex gap-4 rounded-2xl p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[rgba(36,87,255,0.45)] bg-[rgba(36,87,255,0.1)] text-[#8fb0ff]">
                <FIcon name={m.icon} />
              </span>
              <div>
                <h3 className="font-display flex flex-wrap items-center gap-2 text-sm font-bold">
                  {m.name}
                  <span className="font-mono text-xs font-bold text-[var(--dim)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </h3>
                <p className="mt-1 body-copy">{m.purpose}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* The expanded feature set — planned, and labelled planned on
          every single tile. */}
      <section aria-label="Business OS planned features">
        <div className="max-w-2xl">
          <p className="mono-label text-xs font-bold text-[#ffc300] uppercase">
            The Full Feature Set
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold">
            Packed with features — every one labelled
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-2 body-copy">
            <span>
              Business OS is being built to sell, so its feature set goes far
              beyond the fourteen modules. Everything in this section is
            </span>
            <PendingBadge label="Planned · Not built yet" />
            <span>
              — the roadmap the product will be sold on, never presented as
              finished software.
            </span>
          </p>
        </div>
        <div className="mt-8 space-y-8">
          {BOS_FEATURE_GROUPS.map((g) => (
            <div key={g.group}>
              <h3 className="font-display flex items-center gap-2.5 text-base font-bold">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(255,195,0,0.4)] bg-[rgba(255,195,0,0.08)] text-[#ffc300]">
                  <FIcon name={g.icon} className="h-[18px] w-[18px]" />
                </span>
                {g.group}
                <span className="text-xs font-semibold text-[var(--dim)]">
                  · {g.features.length} planned features
                </span>
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.features.map((f) => (
                  <article key={f.name} className="glass rounded-2xl p-4.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.05)] text-[#ffc300]">
                        <FIcon name={f.icon} />
                      </span>
                      <FeatureStatus status="planned" />
                    </div>
                    <h4 className="font-display mt-3 text-[13.5px] leading-snug font-bold">{f.name}</h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--dim)]">{f.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Business OS industry presets">
        <div className="max-w-2xl">
          <p className="mono-label text-xs font-bold text-[#ffc300] uppercase">
            Industry Presets
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold">
            Ten industries, pre-configured
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-2 body-copy">
            <span>
              Onboarding activates the right modules, labels, permissions and
              dashboards for the trade. These presets are product
              requirements from the master report —
            </span>
            <Evidence kind="target" />
            <span>not active integrations yet.</span>
          </p>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((ind, idx) => (
            <UniCard
              key={ind.name}
              surface="dark"
              revealDelay={(idx % 3) * 80}
              eyebrow="Industry Preset · Planned"
              title={ind.name}
              tagline={ind.focus}
              description={ind.detail}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Creator Engine deep content ---------------- */

const CREATOR_PIPELINE = [
  { step: "Import", icon: "download", body: "Local files or permitted URLs into a secure media library" },
  { step: "Validate", icon: "shield", body: "Format, integrity and rights checks before anything runs" },
  { step: "Media Probe", icon: "search", body: "Streams, codecs, duration and quality mapped automatically" },
  { step: "Transcribe", icon: "mic", body: "Local speech-to-text with word timestamps — searchable transcripts" },
  { step: "Scene / Audio Analyze", icon: "film", body: "Cuts, shots, silence and audio peaks detected" },
  { step: "Clip Scoring", icon: "target", body: "Moments ranked from speech, scenes and sound — you stay in control" },
  { step: "Captions", icon: "captions", body: "Editable styled captions and subtitles, reframed per aspect" },
  { step: "FFmpeg Export", icon: "upload", body: "Rendered locally via FFmpeg with quality checks before export" },
];

/* The expanded Creator Engine feature set — PLANNED, labelled on every
   tile, exactly like Business OS. */
export const CREATOR_FEATURE_GROUPS: Array<{
  group: string;
  icon: string;
  features: Array<{ icon: string; name: string; desc: string }>;
}> = [
  {
    group: "AI creation",
    icon: "sparkles",
    features: [
      { icon: "zap", name: "Hook detector", desc: "The first three seconds of every clip are scored — weak openings get flagged before you post." },
      { icon: "gauge", name: "Virality score", desc: "Each clip gets a reach estimate from hook, pace and captions — an estimate, labelled as one." },
      { icon: "film", name: "Auto B-roll suggestions", desc: "Moments that need covering visuals are found and matched with suggestions." },
      { icon: "scissors", name: "Silence & filler remover", desc: "Dead air and “um / uh” moments cut automatically, with every cut reviewable." },
      { icon: "audio", name: "Audio cleanup", desc: "Noise reduction and loudness balanced to each platform's target." },
      { icon: "pen", name: "AI titles & descriptions", desc: "Titles, descriptions and pinned-comment drafts written from the transcript." },
      { icon: "hash", name: "Hashtag & SEO pack", desc: "Tags and keywords generated per platform from what the video actually says." },
    ],
  },
  {
    group: "Editing studio",
    icon: "film",
    features: [
      { icon: "video", name: "Multi-cam sync", desc: "Several camera angles aligned by their audio into one timeline." },
      { icon: "captions", name: "Urdu + English captions", desc: "Captions generated in both languages, styled to your brand kit." },
      { icon: "languages", name: "Caption translation", desc: "One video, subtitle tracks in multiple languages from a single pass." },
      { icon: "layers", name: "Brand kit templates", desc: "Your fonts, colours, intro and lower-thirds applied to every export." },
      { icon: "image", name: "Logo & watermark overlay", desc: "Your mark placed consistently — corner, intro card or full-frame." },
      { icon: "wand", name: "Background keying", desc: "Green-screen and background replacement without leaving the app." },
      { icon: "gauge", name: "Speed ramping", desc: "Slow-motion and speed-up moments shaped on the timeline." },
    ],
  },
  {
    group: "Publishing prep",
    icon: "share",
    features: [
      { icon: "smartphone", name: "Platform presets", desc: "TikTok, Reels, Shorts and feed ratios exported with the right specs each time." },
      { icon: "layers", name: "Batch export — every ratio", desc: "One clip rendered as 9:16, 1:1, 4:5 and 16:9 in a single queue." },
      { icon: "image", name: "Thumbnail A/B variants", desc: "Several thumbnail options generated per video so the best face wins." },
      { icon: "calendar", name: "Content calendar", desc: "Finished clips laid out on a posting calendar — exports only; posting stays yours until platform approvals complete." },
      { icon: "clock", name: "Export queue scheduling", desc: "Heavy renders queued to run overnight instead of blocking your day." },
    ],
  },
  {
    group: "Library & workflow",
    icon: "folder",
    features: [
      { icon: "smile", name: "Speaker & face detection", desc: "Who is on screen and when — clips searchable by person and moment." },
      { icon: "search", name: "Search inside transcripts", desc: "Find the exact sentence across every video you have ever imported." },
      { icon: "share", name: "Review links", desc: "Clients and collaborators comment on a cut without an account." },
      { icon: "refresh", name: "Version history", desc: "Every edit saved as a version — yesterday's cut is never lost." },
      { icon: "cloud", name: "Cloud backup", desc: "Projects backed up off-machine, encrypted, restorable anywhere." },
      { icon: "music", name: "Music rights check", desc: "Tracks flagged when a clip's audio may violate a platform's rules." },
    ],
  },
];

const CREATOR_STUDIOS = [
  "Media Import & Library",
  "Transcription Studio",
  "AI Clipping Studio",
  "Smart Reframe — 9:16, 1:1, 4:5, 16:9",
  "Timeline Editor",
  "Subtitle & Caption Studio",
  "Audio Studio",
  "Scene Detection",
  "Thumbnail Studio",
  "Batch Processing",
  "Templates & Brand Kits",
  "Review & Quality Gate",
];

export function CreatorDetail() {
  return (
    <div className="mt-12 space-y-14">
      <section aria-label="Creator Engine status">
        <div className="glass-gold rounded-2xl p-5">
          <p className="font-display text-sm font-bold text-[#ffc300]">
            Status — honestly labelled
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Evidence kind="reported" />
            <span className="text-sm text-[var(--dim)]">
              Website + dashboard builds reported · 93/93 verification checks
              reported · FastAPI health endpoint returned HTTP 200 in staging
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Evidence kind="blocked" />
            <span className="text-sm text-[var(--dim)]">
              Publishing and social OAuth are <strong className="text-[var(--text)]">not verified</strong> —
              platform approvals are not complete. Until they are, Creator
              Engine exports files and hands them off; it does not post for you.
            </span>
          </div>
        </div>
      </section>

      <section aria-label="Creator Engine pipeline">
        <div className="max-w-2xl">
          <p className="mono-label text-xs font-bold text-[#ffc300] uppercase">
            The Pipeline
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold">
            Local-first, end to end
          </h2>
          <p className="mt-3 body-copy">
            One long video goes in; searchable transcripts, scored moments,
            captioned clips and finished exports come out — processed on the
            creator's own machine, so heavy video work doesn't become a cloud
            bill.
          </p>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CREATOR_PIPELINE.map((s, i) => (
            <article key={s.step} className="glass relative rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(212,175,55,0.45)] bg-[rgba(212,175,55,0.09)] text-[#e5c453]">
                  <FIcon name={s.icon} />
                </span>
                <p className="mono-label text-xs font-bold text-[#ffc300]">
                  STEP {String(i + 1).padStart(2, "0")}
                </p>
              </div>
              <h3 className="font-display mt-2.5 text-sm font-bold">{s.step}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--dim)]">{s.body}</p>
              {i < CREATOR_PIPELINE.length - 1 ? (
                <span aria-hidden className="absolute top-5 -right-2 hidden text-[#ffc300] lg:block">→</span>
              ) : null}
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {CREATOR_STUDIOS.map((s) => (
            <span
              key={s}
              className="rounded-full border border-[rgba(255,195,0,0.3)] bg-[rgba(255,195,0,0.06)] px-3.5 py-1.5 text-xs font-bold"
            >
              {s}
            </span>
          ))}
        </div>
      </section>

      {/* The expanded feature set — planned, labelled on every tile. */}
      <section aria-label="Creator Engine planned features">
        <div className="max-w-2xl">
          <p className="mono-label text-xs font-bold text-[#ffc300] uppercase">
            The Full Feature Set
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold">
            Packed with features — every one labelled
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-2 body-copy">
            <span>
              Creator Engine is being built to sell to creators and agencies,
              so the set goes far beyond the pipeline. Everything in this
              section is
            </span>
            <PendingBadge label="Planned · Not built yet" />
            <span>— the roadmap, never a claim of finished software.</span>
          </p>
        </div>
        <div className="mt-8 space-y-8">
          {CREATOR_FEATURE_GROUPS.map((g) => (
            <div key={g.group}>
              <h3 className="font-display flex items-center gap-2.5 text-base font-bold">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(212,175,55,0.45)] bg-[rgba(212,175,55,0.09)] text-[#e5c453]">
                  <FIcon name={g.icon} className="h-[18px] w-[18px]" />
                </span>
                {g.group}
                <span className="text-xs font-semibold text-[var(--dim)]">
                  · {g.features.length} planned features
                </span>
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.features.map((f) => (
                  <article key={f.name} className="glass rounded-2xl p-4.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[rgba(0,217,255,0.28)] bg-[rgba(0,217,255,0.06)] text-[#00d9ff]">
                        <FIcon name={f.icon} />
                      </span>
                      <FeatureStatus status="planned" />
                    </div>
                    <h4 className="font-display mt-3 text-[13.5px] leading-snug font-bold">{f.name}</h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--dim)]">{f.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* Home StatusStrip, GatesRoadmap, and FutureSection live in ./home-blocks
   so Home stays lightweight and code-split from standalone pages. */

/* ---------------- standalone pages ---------------- */

function SolutionsPage({ onOpenBusinessOs }: { onOpenBusinessOs: () => void }) {
  return (
    <div className="space-y-8">
      <div className="warm-panel reveal-section rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="u-kicker text-[#8A6500]">
              Industry Presets · Planned Scope
            </p>
            <p className="body-copy mt-2 text-[#2A3340]">
              These ten industry presets are planned specifications inside Business OS — each ships only after real validation. Nothing here is launched yet.
            </p>
          </div>
          <span className="rounded-full border border-[rgba(16,21,29,0.2)] bg-white/80 px-4 py-1.5 text-xs font-bold text-[#10151D]">
            {INDUSTRIES.length} Industry Presets
          </span>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {INDUSTRIES.map((ind, idx) => (
          <UniCard
            key={ind.name}
            surface="dark"
            revealDelay={(idx % 3) * 80}
            eyebrow="Industry Preset · Planned"
            title={ind.name}
            titleAs="h2"
            tagline={ind.focus}
            description={ind.detail}
            footerLeft="Business OS Preset"
            actions={
              <a
                href="/products/business-os"
                onClick={(e) => spaHrefClick(e, onOpenBusinessOs)}
                className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
              >
                Inspect OS →
              </a>
            }
          />
        ))}
      </div>
      <div className="warm-panel reveal-section rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <Evidence kind="target" />
          <p className="u-card-title text-[#10151D]">Presets are product requirements</p>
        </div>
        <p className="body-copy mt-3 max-w-3xl text-[#2A3340]">
          Industry presets are specification goals inside Business OS — core local development currently covers CRM, POS, finance, RBAC, onboarding, and multi-branch schemas with simulated payments. Each preset ships only once verified in pilot testing.
        </p>
        <a
          href="/products/business-os"
          onClick={(e) => spaHrefClick(e, onOpenBusinessOs)}
          className="btn-gold mt-5 inline-flex items-center rounded-xl px-5 py-2.5 text-sm"
        >
          See Business OS &amp; its 18 modules →
        </a>
      </div>
    </div>
  );
}

const API_FAMILIES = [
  { name: "Identity & Auth", body: "Accounts, sessions, roles and permissions — the boundary every other family sits behind." },
  { name: "Tenants & Branches", body: "Workspace and branch provisioning, membership and per-branch authorization." },
  { name: "Business Core", body: "POS & sales, stock movements, CRM records and finance postings — the Business OS data contracts." },
  { name: "Workflows & Automation", body: "Rules, triggers, scheduled jobs and approval queues with full audit trails." },
  { name: "AI Gateway", body: "One governed path to AI features: consent, budgets, provenance and read-only defaults." },
  { name: "Audit & Events", body: "Immutable event and audit records — who did what, in which tenant, and when." },
];

const FAMILY_ACCENTS = ["#00D9FF", "#3B82F6", "#D4AF37", "#38E3AA", "#E5C453", "#94A3B8"];

function DevelopersPage() {
  return (
    <div className="space-y-10">
      <div className="glass-gold overflow-hidden rounded-3xl lg:grid lg:grid-cols-[1.08fr_0.92fr]">
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <PendingBadge label="Proposal · Not Deployed" />
            <Evidence kind="target" />
          </div>
          <h2 className="font-display mt-4 text-xl font-bold text-white sm:text-2xl">
            Proposed internal API architecture
          </h2>
          <p className="body-copy mt-3">
            This is a <strong className="text-white">design proposal</strong> only. No public endpoints, API keys, or external SDKs are published today — only the internal website actions running in this repository exist now.
          </p>
        </div>
        <div className="border-t border-white/10 bg-[#0b0f16] lg:border-t-0 lg:border-l">
          <ConceptDiagram kind="developers-api" caption="Proposed family layout — design draft" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {API_FAMILIES.map((f, idx) => {
          const accent = FAMILY_ACCENTS[idx % FAMILY_ACCENTS.length]!;
          return (
            <UniCard
              key={f.name}
              surface="dark"
              accentColor={accent}
              revealDelay={(idx % 3) * 80}
              eyebrow={
                <>
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} />
                  {`FAMILY 0${idx + 1}`}
                </>
              }
              badge={<Evidence kind="target" />}
              title={f.name}
              titleAs="h2"
              description={f.body}
              footerLeft="Internal Spec Draft"
            />
          );
        })}
      </div>

      {/* Proposed API shape + current honest registry surface */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0 rounded-3xl border border-[rgba(212,175,55,0.28)] bg-[#0B0F16] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-[0.18em] text-[#e5c453] uppercase">
              Proposed Contract Shape · Draft Schema Only
            </p>
            <Evidence kind="target" />
          </div>
          <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-[#080A0F] p-5 font-mono text-[13px] leading-relaxed text-[#7eeeff]">
{`// Proposed UniEraX API envelope (design specification only)
{
  "version": "2026-draft",
  "family": "business-core",
  "tenantId": "tenant_example",
  "requiresApproval": true,
  "auditEvent": "recorded"
}`}
          </pre>
        </div>

        <div className="glass min-w-0 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-white">
              Current Local Server Surface
            </h2>
            <Evidence kind="implemented" />
          </div>
          <p className="mt-2 font-mono text-xs font-bold tracking-[0.14em] text-[#00d9ff] uppercase">
            What actually runs in this repository today
          </p>
          <p className="body-copy mt-2.5">
            Only internal RPC website actions run here (<code className="font-mono text-[#7eeeff]">listProducts</code>, <code className="font-mono text-[#7eeeff]">listServices</code>, <code className="font-mono text-[#7eeeff]">joinWaitlist</code>, <code className="font-mono text-[#7eeeff]">submitInquiry</code>). External developer access and product APIs remain unreleased until pilot gates clear.
          </p>
        </div>
      </div>

      <section className="warm-panel rounded-[28px] p-7 sm:p-10">
        <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#9a7208] uppercase">
          Engineering Principles
        </p>
        <h2 className="font-display mt-2 text-2xl font-bold">
          How the platform is designed to work
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: "Authentication & keys",
              body: "Every call sits behind the Identity & Auth family: account sessions for people, scoped API keys for software. Keys are per-tenant, revocable, and never shared across products — a key for Business OS opens nothing in Q-Safe.",
            },
            {
              name: "Versioning without surprises",
              body: "APIs are versioned in the path from day one. A version is supported until a published sunset date, and breaking changes ship as a new version — never as a silent change under existing integrations.",
            },
            {
              name: "Errors you can act on",
              body: "One error shape everywhere: a machine-readable code, a human-readable message, and the field that failed. No stack traces, no mystery 500s — the same discipline this website's own backend follows.",
            },
            {
              name: "Audit by default",
              body: "Writes are recorded in the Audit & Events family — who did what, in which tenant, and when. Integrations can read their own audit trail; nobody can edit it.",
            },
            {
              name: "Own stack — no rented core",
              body: "The platform runs on UniEraX's own APIs and local engines — the same approach used across the agent architecture. Developer access will not depend on external third-party AI wrappers.",
            },
            {
              name: "Documentation with the product",
              body: "Docs, authentication guides and a changelog publish alongside each shipped product — never describing endpoints that do not exist yet.",
            },
          ].map((f, idx) => (
            <article
              key={f.name}
              className="gate-phase-card glow-card rounded-2xl p-5"
            >
              <p className="font-mono text-xs font-bold text-[#8A6500]">0{idx + 1}</p>
              <h3 className="font-display card-title-hover mt-1.5 text-base font-bold text-[#10151D]">{f.name}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] text-[#2A3340]">{f.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function ResourcesPage({
  onPage,
}: {
  onPage: (p: PageKey) => void;
  onOpenResearcher?: () => void;
}) {
  const items: Array<{
    title: string;
    eyebrow: string;
    body: string;
    href: string;
    external?: boolean;
    onClick?: () => void;
    cta: string;
  }> = [
    {
      title: "Strategy & Engineering Blueprint",
      eyebrow: "Architecture",
      body: "Complete ecosystem architecture: shared core services, AIX-650 bot specification, open-source tooling, and 7 release gates.",
      href: "/strategy",
      onClick: () => onPage("strategy"),
      cta: "Read the strategy →",
    },
    {
      title: "Q-Safe Research (2027 Target)",
      eyebrow: "Founder-Led Research",
      body: "Defensive post-quantum cryptography overview and 3 interactive client-side labs. Internal research notes remain behind the founder passcode.",
      href: "/qsafe",
      onClick: () => onPage("qsafe"),
      cta: "Open Q-Safe Labs →",
    },
    {
      title: "Founder & Focus Areas",
      eyebrow: "Solo Operation",
      body: "Built directly by Zeshan Zahid in Bahawalpur — transparent leadership overview with zero placeholder team profiles.",
      href: "/team",
      onClick: () => onPage("team"),
      cta: "View founder page →",
    },
    {
      title: "Contact Form",
      eyebrow: "Founder Channel",
      body: "The single UniEraX contact form. Every inquiry goes directly to the founder's inbox — nothing is shared or sold.",
      href: "/contact",
      onClick: () => onPage("contact"),
      cta: "Open contact form →",
    },
    {
      title: "Research — Private",
      eyebrow: "Passcode Gated",
      body: "Internal studies sit strictly behind the founder passcode; public pages never expose private notes.",
      href: "/research-private",
      onClick: () => onPage("research"),
      cta: "Open vault notice →",
    },
    {
      title: "Developers",
      eyebrow: "API Proposal",
      body: "Proposed API families — marked clearly as a design draft with zero active external endpoints yet.",
      href: "/developers",
      onClick: () => onPage("developers"),
      cta: "See API proposal →",
    },
    {
      title: "Downloads",
      eyebrow: "Spec Proposals",
      body: "Pre-launch Markdown conceptual specs for all six products (no product installers until release).",
      href: "/downloads",
      onClick: () => onPage("downloads"),
      cta: "View spec drafts →",
    },
    {
      title: "Founder's Portfolio",
      eyebrow: "External Link",
      body: "Zeshan Zahid's personal developer portfolio outside UniEraX.",
      href: FOUNDER.portfolio,
      external: true,
      cta: "Open portfolio →",
    },
  ];
  return (
    <div className="space-y-8">
      <div className="glass-gold rounded-3xl p-6 sm:p-8">
        <p className="u-kicker text-[#e5c453]">Public Directory</p>
        <h2 className="u-h2 mt-2 text-white">
          Blueprints, guides, and educational labs in one directory
        </h2>
        <p className="body-copy mt-2.5 max-w-3xl">
          Jump straight to UniEraX architecture notes, interactive Q-Safe sandboxes, API design proposals, or the founder contact route.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, idx) => (
          <UniCard
            key={it.title}
            surface="dark"
            revealDelay={(idx % 3) * 80}
            eyebrow={it.eyebrow}
            title={it.title}
            titleAs="h2"
            description={it.body}
            actions={
              it.external ? (
                <a
                  href={it.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
                >
                  {it.cta}
                </a>
              ) : (
                <a
                  href={it.href}
                  onClick={(e) => it.onClick && spaHrefClick(e, it.onClick)}
                  className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
                >
                  {it.cta}
                </a>
              )
            }
          />
        ))}
      </div>
    </div>
  );
}

function downloadTextFile(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function DownloadsOverviewVisual() {
  return (
    <div
      className="diag-backdrop flex h-full w-full flex-col justify-center bg-[#0a0f17] p-4 sm:p-5"
      role="img"
      aria-label="UniEraX Architecture Spec schematic showing Phase 1, Phase 2, and Q-Safe Research"
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#94A3B8] uppercase">
          <span>UniEraX Architecture Spec</span>
          <span className="text-[#e5c453]">6 Platforms + Q-Safe</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Phase 1", items: "Business OS · Creator · OneCity · AURA", top: "border-t-[#00d9ff] bg-[#0b1119]" },
            { label: "Phase 2", items: "Trade OS · Trust Shield", top: "border-t-[#d4af37] bg-[#14120d]" },
            { label: "Research", items: "Q-Safe PQC Track", top: "border-t-[#94A3B8] bg-[#0d121a]" },
          ].map((col) => (
            <div key={col.label} className={`rounded-xl border border-white/15 border-t-2 px-2.5 py-2.5 ${col.top}`}>
              <p className="font-mono text-[10px] font-bold text-white uppercase">{col.label}</p>
              <p className="mt-1 text-[10.5px] leading-snug text-[#cbd5e1]">{col.items}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatSpecBytes(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  return bytes >= 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;
}

function DownloadsPage() {
  /* PRIVACY: private Q-Safe research data is never downloadable or fetched publicly. */
  const rawDocs: Array<{
    title: string;
    tagline?: string;
    fileBase?: string;
    body: string;
    group: string;
    accent: string;
    slug?: string;
    content: string;
  }> = [
    {
      title: "UNIERAX ARCHITECTURE SPEC",
      tagline: "(Pre-Launch Proposal)",
      fileBase: "UniEraX-Ecosystem-Concept-Overview-Pre-Launch-Proposal-",
      body: "High-level pre-launch conceptual summary across all six platforms and founder-led Q-Safe research.",
      group: "Ecosystem Overview",
      accent: "#D4AF37",
      content: [
        "# UniEraX — Pre-Launch Ecosystem Overview (Proposal)",
        "",
        `Founded by ${FOUNDER.name} · ${FOUNDER.location}`,
        "",
        "## Six Software Platforms (Pre-Launch)",
        ...PRODUCT_SLUG_ORDER.map((slug) => {
          const sp = SIX_PRODUCTS_SPEC[slug]!;
          return `- **${sp.name}** (${sp.phaseBadge}) — ${sp.tagline}`;
        }),
        "",
        "## Founder-Led Security Research (Separate)",
        "- **Q-Safe Research** — In Research · Target: 2027 (date TBD).",
        "",
        "## Honest status",
        "Nothing is launched or on sale today. These files are planning and specification drafts, not shipped product releases.",
      ].join("\n"),
    },
    ...PRODUCT_SLUG_ORDER.map((slug) => {
      const sp = SIX_PRODUCTS_SPEC[slug]!;
      return {
        title: `${sp.name} — Spec Proposal`,
        body: `Pre-launch module outline and scope notes (${sp.phaseBadge}). Planning document — not downloadable software.`,
        group: sp.isPhase2Idea ? "Phase 2 · Selected Idea" : "Phase 1 · Active Development",
        accent: sp.primaryAccent,
        slug,
        content: [
          `# ${sp.name} (Pre-Launch Specification Proposal)`,
          `> ${sp.tagline}`,
          "",
          `**Status:** ${sp.phaseBadge}`,
          `**Scope:** ${sp.vision}`,
          `**Workflow:** ${sp.uspTitle} — ${sp.uspSummary}`,
          "",
          `## ${sp.modulesTitle}`,
          ...sp.modules.map((m) => `- **${m.name}** — ${m.scope}`),
          "",
          ...(sp.innovations.length > 0
            ? [
                "## Core Design Priorities",
                ...sp.innovations.map((inv, idx) => `${idx + 1}. **${inv.name}** — ${inv.desc}`),
                "",
              ]
            : []),
          "## Honesty Notice",
          sp.honestyNotice,
        ].join("\n"),
      };
    }),
  ];

  const docs = rawDocs.map((d) => ({
    ...d,
    format: "Markdown (.md)",
    sizeLabel: formatSpecBytes(d.content),
    draftDate: "30 Nov 2026",
  }));

  return (
    <div className="space-y-8">
      <div className="glass-gold rounded-3xl p-6 sm:p-8">
        <p className="u-kicker text-[#00d9ff]">Pre-Launch Spec Proposals · No Installers Yet</p>
        <h2 className="u-h2 mt-2 text-white">
          Download written specification proposals (planning drafts only)
        </h2>
        <p className="body-copy mt-2.5 max-w-3xl">
          None of the six UniEraX products are shipped software yet — there are no binaries or app installers here. Each Markdown card below shows its exact file size and planning scope from the 30 Nov 2026 repository spec drafts.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {docs.map((d, idx) => {
          const isIdea = d.slug === "trade-os" || d.slug === "trust-shield";
          const img = d.slug && !isIdea ? PRODUCT_IMAGES[d.slug] : undefined;
          const visualNode = !d.slug ? (
            <DownloadsOverviewVisual />
          ) : d.slug === "trade-os" ? (
            <ConceptDiagram kind="trade-os" compact />
          ) : d.slug === "trust-shield" ? (
            <ConceptDiagram kind="trust-shield" compact />
          ) : undefined;
          return (
            <UniCard
              key={d.title}
              surface="dark"
              accentColor={d.accent}
              image={img}
              imageAlt={img ? `${d.title} local build preview` : undefined}
              visual={visualNode}
              visualContain={d.slug === "aura-safe"}
              visualCaption={d.slug && !isIdea ? PRODUCT_VISUAL_LABELS[d.slug] : undefined}
              eager={idx < 3}
              revealDelay={(idx % 3) * 80}
              badge={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(212,175,55,0.45)] bg-[rgba(14,19,27,0.92)] px-2.5 py-1 text-xs font-bold tracking-[0.1em] text-[#e5c453] uppercase">
                  {d.format}
                </span>
              }
              eyebrow={
                <>
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.accent }} />
                  {d.group}
                </>
              }
              title={d.title}
              titleAs="h2"
              tagline={d.tagline}
              description={d.body}
              extra={
                <dl className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#0b0f16]/90 p-3 font-mono text-xs">
                  <div>
                    <dt className="text-[10px] text-[#94A3B8] uppercase">Format</dt>
                    <dd className="mt-0.5 font-bold text-white">.md</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#94A3B8] uppercase">Exact Size</dt>
                    <dd className="mt-0.5 font-bold text-[#00d9ff]">{d.sizeLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#94A3B8] uppercase">Spec Date</dt>
                    <dd className="mt-0.5 font-bold text-[#e5c453]">{d.draftDate}</dd>
                  </div>
                </dl>
              }
              actions={
                <button
                  type="button"
                  onClick={() => downloadTextFile(`${d.fileBase ?? d.title.replace(/[^a-z0-9]+/gi, "-")}.md`, d.content)}
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm"
                  aria-label={`Download ${d.title} as Markdown proposal (${d.sizeLabel})`}
                >
                  <FIcon name="download" className="h-4 w-4" />
                  Download ({d.sizeLabel})
                </button>
              }
            />
          );
        })}
      </div>

      <div className="warm-panel reveal-section rounded-3xl p-8 text-center">
        <p className="u-kicker text-[#8A6500]">Installers · None Released Yet</p>
        <p className="u-h2 mt-3 text-[#10151D]">Zero downloadable product binaries today</p>
        <p className="body-copy mx-auto mt-3 max-w-lg text-[#2A3340]">
          Desktop or mobile installers will only appear here after a platform completes Gate F pilot testing and ships with signed checksums.
        </p>
      </div>
    </div>
  );
}

function ProductsDirectoryPage({
  products,
  onOpenProduct,
}: {
  products: Product[];
  onOpenProduct: (p: Product) => void;
}) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const items = PRODUCT_SLUG_ORDER.map((slug) => ({
    slug,
    spec: SIX_PRODUCTS_SPEC[slug]!,
    product: bySlug.get(slug),
  }));

  return (
    <div className="space-y-10">
      <div className="glass-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <PendingBadge label="Pre-Launch · Nothing Sold Yet" />
          <Evidence kind="target" />
        </div>
        <h2 className="font-display mt-3 text-xl font-bold text-white sm:text-2xl">
          Six platforms built step by step
        </h2>
        <p className="body-copy mt-2.5 max-w-3xl">
          Every UniEraX product is in development or research — nothing is launched or on sale. Four Phase 1 codebases are in active local development; two Phase 2 selected ideas await Phase 1 flagship validation. Q-Safe is a separate post-quantum research initiative, not one of these six products.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ slug, spec, product }, idx) => {
          const isPhase2 = spec.isPhase2Idea;
          const shortTitle = spec.name.replace("UniEraX ", "").replace(" by UniEraX", "");
          const phaseLabel = isPhase2 ? "Phase 2 · Selected Idea" : "Phase 1 · In Development";
          const img = isPhase2 ? undefined : PRODUCT_IMAGES[slug];
          const visual =
            slug === "trade-os" ? (
              <ConceptDiagram kind="trade-os" compact />
            ) : slug === "trust-shield" ? (
              <ConceptDiagram kind="trust-shield" compact />
            ) : undefined;
          const fallbackProduct: Product = product ?? {
            id: idx + 1,
            slug,
            name: spec.name,
            tagline: spec.tagline,
            description: spec.vision,
            category: spec.commercial.category,
            status: isPhase2 ? "coming_soon" : "in_development",
            audience: spec.commercial.buyers,
            features: spec.modules.slice(0, 4).map((m) => m.name),
            price_label: "Pre-launch · Scoping pending",
            image_key: slug,
            sort_order: idx + 1,
            is_published: true,
            waitlist_count: 0,
            created_at: "",
          };

          return (
            <UniCard
              key={slug}
              surface="dark"
              accentColor={spec.primaryAccent}
              image={img}
              imageAlt={img ? `${spec.name} — real local build screenshot` : undefined}
              visual={visual}
              visualContain={slug === "aura-safe"}
              visualCaption={img ? PRODUCT_VISUAL_LABELS[slug] : undefined}
              eager
              revealDelay={(idx % 3) * 80}
              eyebrow={
                <>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: spec.primaryAccent }}
                  />
                  {phaseLabel}
                </>
              }
              badge={
                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                    isPhase2
                      ? "border-[#D4AF37] bg-[rgba(14,19,27,0.92)] text-[#e5c453]"
                      : "border-[#009ec2] bg-[rgba(14,19,27,0.92)] text-[#7eeeff]"
                  }`}
                >
                  {isPhase2 ? "Development Pending" : "In Development"}
                </span>
              }
              title={spec.name}
              tagline={spec.tagline}
              description={product?.description ?? spec.vision}
              footerLeft="Waitlist open · Pre-launch"
              actions={
                <a
                  href={`/products/${slug}`}
                  onClick={(e) => spaHrefClick(e, () => onOpenProduct(fallbackProduct))}
                  className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
                  aria-label={`Open ${spec.name}`}
                >
                  {`Open ${shortTitle} →`}
                </a>
              }
            />
          );
        })}
      </div>
    </div>
  );
}

function HubPage({ products, onOpenProduct }: { products: Product[]; onOpenProduct: (p: Product) => void }) {
  const STATUS_LABEL: Record<Product["status"], string> = {
    coming_soon: "Development Pending",
    in_development: "In Development",
    research: "Research",
    live: "In Development",
  };
  const visibleProducts = products.filter(
    (p) => p.slug !== "digital-marketplace" && p.slug !== "q-safe-research",
  );
  return (
    <div className="space-y-10">
      <div className="glass-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <Evidence kind="target" />
          <PendingBadge label="6/6 In Development" />
        </div>
        <h2 className="font-display mt-3 text-xl font-bold text-white sm:text-2xl">
          Unified pre-launch platform status directory
        </h2>
        <p className="mt-2.5 body-copy max-w-3xl">
          UniEraX Hub shows all six platforms side by side in their actual development state (4 Phase 1 builds active in local development; 2 Phase 2 ideas pending). Nothing has shipped to production yet.
        </p>
      </div>

      <section aria-label="Ecosystem pre-launch status" className="reveal-section">
        <h2 className="u-h2 text-white">6/6 Platforms — Pre-Launch Status</h2>
        <p className="body-copy mt-2 max-w-3xl">
          Four Phase 1 codebases are in unaudited local development and two Phase 2 concepts await Phase 1 validation.
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((p, idx) => {
            const spec = SIX_PRODUCTS_SPEC[p.slug];
            const isPhase1 = p.status === "in_development" && !spec?.isPhase2Idea;
            const label = spec?.isPhase2Idea ? "Selected Idea · Pending" : STATUS_LABEL[p.status];
            const shortName = p.name.replace("UniEraX ", "").replace(" by UniEraX", "");
            return (
              <UniCard
                key={p.id}
                surface="dark"
                image={spec?.isPhase2Idea ? undefined : PRODUCT_IMAGES[p.slug] ?? PRODUCT_IMAGES[p.image_key]}
                imageAlt={spec?.isPhase2Idea ? undefined : `${p.name} — real local build screenshot`}
                visual={
                  p.slug === "trade-os" ? (
                    <ConceptDiagram kind="trade-os" compact />
                  ) : p.slug === "trust-shield" ? (
                    <ConceptDiagram kind="trust-shield" compact />
                  ) : undefined
                }
                visualContain={p.slug === "aura-safe"}
                visualCaption={spec?.isPhase2Idea ? undefined : PRODUCT_VISUAL_LABELS[p.slug]}
                eager={idx < 3}
                revealDelay={(idx % 3) * 80}
                badge={
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                      isPhase1
                        ? "border-[#009ec2] bg-[rgba(14,19,27,0.92)] text-[#7eeeff]"
                        : "border-[#D4AF37] bg-[rgba(14,19,27,0.92)] text-[#e5c453]"
                    }`}
                  >
                    {label}
                  </span>
                }
                eyebrow={p.category}
                title={p.name}
                tagline={spec?.tagline ?? p.tagline}
                description={p.description}
                footerLeft={`Waitlist open · ${label}`}
                actions={
                  <a
                    href={`/products/${p.slug}`}
                    onClick={(e) => spaHrefClick(e, () => onOpenProduct(p))}
                    className="btn-ghost inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold"
                    aria-label={`Open ${p.name}`}
                  >
                    {`Open ${shortName} →`}
                  </a>
                }
              />
            );
          })}
        </div>
      </section>

      <section aria-label="What the Hub is planned to do" className="warm-panel reveal-section rounded-[28px] p-7 sm:p-10">
        <p className="u-kicker text-[#8A6500]">Hub Architecture (Planned)</p>
        <h2 className="u-h2 mt-2 text-[#10151D]">Planned unified workspace goals</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            {
              name: "One launcher",
              body: "Planned home screen linking Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS, and Trust Shield once released.",
            },
            {
              name: "One account",
              body: "Single sign-in and workspace permission layer shared across shipped products.",
            },
            {
              name: "Clear release status",
              body: "Transparent state tracking showing what is shipped, what is in development, and what remains an idea.",
            },
            {
              name: "Verified downloads",
              body: "Signed installers and checksums distributed only after Gate F validation.",
            },
          ].map((a) => (
            <article key={a.name} className="warm-subcard rounded-2xl p-5">
              <h3 className="font-display text-base font-bold">{a.name}</h3>
              <p className="mt-1.5 text-[15px] leading-[1.65]">{a.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- policies ---------------- */

const POLICIES: Partial<Record<PageKey, { kicker: string; sections: Array<{ h: string; body: string }> }>> = {
  privacy: {
    kicker: "Governance · Q-SAFE & UniEraX",
    sections: [
      { h: "What this website stores", body: "Only what you submit intentionally: waitlist signups (name, email, the product you selected, optional note) and contact-form messages (name, email, subject, message). Messages go directly to founder Zeshan Zahid at zeshanzahid202@gmail.com and are stored strictly on UniEraX's first-party database — nothing is shared or sold." },
      { h: "First-party only — zero third-party trackers", body: "We run zero third-party analytics scripts, zero ad trackers, zero external Google Fonts or CDN requests, and never share or sell your contact details." },
      { h: "Products are not launched", body: "Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS, Trust Shield, and Q-Safe are pre-launch. Each product will publish a specific privacy policy prior to release." },
      { h: "Your control", body: "Request removal of any waitlist signup or message anytime through the Contact Form or by emailing zeshanzahid202@gmail.com directly." },
    ],
  },
  terms: {
    kicker: "Governance · UniEraX",
    sections: [
      { h: "A pre-launch website", body: "This website presents UniEraX's six software products (4 in active local development, 2 Phase 2 ideas) and founder-led Q-Safe research. Development labels describe work in progress — never shipped guarantees or certifications." },
      { h: "No software products on sale yet", body: "None of the six software platforms or Q-Safe tools are on sale. Joining a waitlist creates zero commercial obligation on either side." },
      { h: "Per-project client services", body: "Custom engineering services (web apps, automation, ERP modules, design, and SEO) are open today and quoted per project in writing before work begins." },
      { h: "Updates", body: "These terms apply to the pre-launch site today and update individually as individual software platforms release." },
    ],
  },
  disclosure: {
    kicker: "Governance · Responsible Disclosure",
    sections: [
      { h: "Defensive research only", body: "Q-SAFE is a founder-led defensive research initiative. Testing connected to UniEraX covers only systems owned by the founder or explicitly authorized." },
      { h: "Found something?", body: "If you spot a security flaw in this site or any UniEraX code, report it privately via the single Contact Form or by emailing zeshanzahid202@gmail.com with clear reproduction steps." },
      { h: "How reports are handled", body: "Reports are reviewed personally by the founder. Please allow reasonable time for remediation before public disclosure and never access other users' records." },
      { h: "Good-faith credit", body: "There is no paid bounty program while UniEraX is pre-launch. Good-faith reports are acknowledged promptly and credited with your permission." },
    ],
  },
  accessibility: {
    kicker: "Governance · Accessibility",
    sections: [
      { h: "Core standards implemented", body: "This site uses semantic landmarks (<header>, <nav>, <main>, <footer>), single-level heading hierarchy, accessible text contrast across dark Obsidian and light Warm/Arctic panels, and responsive layouts down to 360px mobile screens." },
      { h: "Keyboard navigation & focus order", body: "Every top-bar link, product card link, and footer route is an anchor (<a href>) supporting standard Tab, Enter, right-click, and middle-click navigation. The side navigation drawer moves focus inside on open, closes cleanly on Escape, and restores focus to the Menu trigger. Interactive Q-Safe lab tabs support Left/Right/Home/End keyboard controls." },
      { h: "Motion preference", body: "The 3D hero scene, hover tilt, and reveal transitions respect prefers-reduced-motion — when enabled, motion effects disable cleanly and content displays statically." },
      { h: "Accessibility feedback", body: "If any screen-reader control, contrast pair, or keyboard shortcut behaves unexpectedly for you, report it directly through the single Contact Form so it can be fixed." },
    ],
  },
  contribution: {
    kicker: "Governance · Q-SAFE Contribution Policy",
    sections: [
      { h: "Proposals first", body: "Future Q-SAFE contributions begin as scoped written proposals reviewed by the founder before research or implementation starts." },
      { h: "Evidence rules", body: "All reported benchmarks or checks must preserve raw logs, state exact environment conditions, and never extrapolate unverified numbers." },
      { h: "Attribution", body: "Collaborators are credited only when real contributions occur — never placeholder names." },
      { h: "Defensive scope", body: "Contributions focus strictly on post-quantum transition planning, defensive AI verification, and secure software engineering." },
    ],
  },
};

function PolicyPage({ page, onPage }: { page: PageKey; onPage: (p: PageKey) => void }) {
  const policy = POLICIES[page];
  if (!policy) return null;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.45fr_0.75fr]">
      <div className="warm-panel space-y-4 rounded-[28px] p-6 sm:p-9">
        <div className="flex items-center gap-3 pb-2">
          <UniEraXLogo size={36} />
          <div>
            <p className="font-mono text-xs font-bold tracking-wider text-[#8A6500] uppercase">
              {policy.kicker}
            </p>
            <p className="text-sm font-semibold text-[#334155]">
              High-contrast governance record · Updated 2026
            </p>
          </div>
        </div>
        {policy.sections.map((s) => (
          <article key={s.h} className="warm-subcard rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-[#10151D]">{s.h}</h2>
            <p className="mt-2 text-base leading-[1.65] text-[#2A3340]">{s.body}</p>
          </article>
        ))}
        <p className="pt-2 text-base text-[#2A3340]">
          Questions about this policy: use the single Contact Form,
          or email{" "}
          <a href={`mailto:${FOUNDER.email}`} className="font-bold text-[#0e7490] underline">
            {FOUNDER.email}
          </a>
          .
        </p>
      </div>

      <aside aria-label="Governance quick guide" className="arctic-panel space-y-4 rounded-[28px] p-6 sm:p-7">
        <p className="text-xs font-bold tracking-[0.18em] text-[#0e7490] uppercase">
          Governance Quick Guide
        </p>
        <h2 className="font-display text-lg font-bold text-[#10151D]">
          All five UniEraX policies
        </h2>
        <p className="text-base leading-[1.6] text-[#2A3340]">
          Every policy applies consistently across our 6 pre-launch platforms and founder-led Q-Safe research.
        </p>
        <nav aria-label="Policy directory" className="space-y-2 pt-1">
          {(["privacy", "terms", "disclosure", "accessibility", "contribution"] as PageKey[]).map((pk) => (
            <a
              key={pk}
              href={PATH_BY_PAGE[pk]}
              onClick={(e) => spaHrefClick(e, () => onPage(pk))}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition ${
                pk === page
                  ? "border-[#009ec2] bg-[rgba(0,217,255,0.12)] text-[#0c4a6e]"
                  : "border-[rgba(16,21,29,0.12)] bg-white text-[#10151D] hover:border-[#D4AF37]"
              }`}
            >
              <span>{PAGE_TITLES[pk]}</span>
              <span aria-hidden="true">→</span>
            </a>
          ))}
        </nav>
        <a
          href="/contact"
          onClick={(e) => spaHrefClick(e, () => onPage("contact"))}
          className="btn-gold mt-2 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm"
        >
          Ask Founder via Contact Form
        </a>
      </aside>
    </div>
  );
}

/* ---------------- page switch ---------------- */

export function PageView({
  page,
  products,
  onHome,
  onPage,
  onSection,
  onOpenProduct,
  onOpenResearcher,
}: {
  page: PageKey;
  products: Product[];
  onHome: () => void;
  onPage: (p: PageKey) => void;
  onSection: (id: string) => void;
  onOpenProduct: (p: Product) => void;
  onOpenResearcher: () => void;
}) {
  if (DIRECT_PAGE_KEYS.has(page)) {
    return (
      <DirectPageView
        page={page}
        products={products}
        onHome={onHome}
        onPage={onPage}
        onSection={onSection}
        onOpenProduct={onOpenProduct}
        onOpenResearcher={onOpenResearcher}
      />
    );
  }

  const businessOs = products.find((p) => p.slug === "business-os");
  const policy = POLICIES[page];

  const audienceByPage: Partial<Record<PageKey, string>> = {
    products: "Organizations and builders exploring all six UniEraX platforms before launch.",
    strategy: "Architects, technical partners and engineers evaluating platform planning.",
    brain: "Systems builders reviewing zero-external-API local AI principles.",
    services: "Businesses needing verified full-stack, AI, ERP or technical SEO delivery today.",
    solutions: "Operations heads in retail, pharmacies, agencies, logistics and manufacturing.",
    developers: "Developers preparing for future Business OS, OneCity and Trust Shield SDKs.",
    resources: "Visitors jumping straight to specifications, Q-Safe labs or founder contact.",
    downloads: "Teams reviewing product scopes offline as clean Markdown specifications.",
    hub: "Users wanting one unified pre-launch status board across all six platforms.",
  };

  const shell = (
    kicker: string,
    sub: string | undefined,
    children: ReactNode,
    guide?: ReactNode,
  ) => (
    <PageShell
      kicker={kicker}
      title={PAGE_TITLES[page]}
      sub={sub}
      audienceHint={audienceByPage[page]}
      guide={guide}
      onHome={onHome}
      onPage={onPage}
      onSection={onSection}
    >
      {children}
    </PageShell>
  );

  switch (page) {
    case "products":
      return shell(
        "The Six Products",
        "Four Phase 1 builds in active development, plus two Phase 2 selected ideas — honestly labelled before launch.",
        <ProductsDirectoryPage products={products} onOpenProduct={onOpenProduct} />,
      );
    case "strategy":
      return shell(
        "Strategy & Engineering Blueprint",
        "High-level blueprint overview and downloads — planning scope, honestly labelled.",
        <Suspense fallback={<div className="min-h-[240px] rounded-3xl border border-white/10 bg-[#0d121a]/60 p-6 sm:p-8" aria-busy="true" />}>
          <StrategyPage onPage={onPage} />
        </Suspense>,
        <SectionReference
          label="Strategy Orientation"
          what="Complete ecosystem strategy, local-first AI core and 7-gate roadmap."
          who="Architects and partners reviewing platform planning."
          example="10 shared modules (Identity, Sync, Observability) powering all six products."
          nextLabel="View Brain Blueprint →"
          href="/brain"
          onAction={() => onPage("brain")}
        />,
      );
    case "brain":
      return shell(
        "Brain Blueprint",
        "AIX-650 local AI brain research specifications — proposed architecture, honestly labelled.",
        <Suspense fallback={<div className="min-h-[240px] rounded-3xl border border-white/10 bg-[#0d121a]/60 p-6 sm:p-8" aria-busy="true" />}>
          <BrainPage />
        </Suspense>,
      );
    case "solutions":
      return shell(
        "Solutions & Industries",
        "Business OS adapts to the trade: onboarding activates the modules, labels, permissions and dashboards each industry actually needs.",
        <SolutionsPage
          onOpenBusinessOs={() => {
            if (businessOs) onOpenProduct(businessOs);
          }}
        />,
      );
    case "developers":
      return shell(
        "Developers",
        "The API families the ecosystem is being designed around.",
        <DevelopersPage />,
      );
    case "resources":
      return shell(
        "Resources",
        "Everything public that UniEraX has published — blueprints, panels and proposals, each labelled for what it is.",
        <ResourcesPage onPage={onPage} onOpenResearcher={onOpenResearcher} />,
      );
    case "services":
      return shell(
        "All 20 Services",
        "AI automation, custom software, business ERPs, SEO, marketing, and graphic design — filter by category or open any card to see what's included.",
        <Suspense fallback={<div className="min-h-[240px] rounded-3xl border border-white/10 bg-[#0d121a]/60 p-6 sm:p-8" aria-busy="true" />}>
          <ServicesSection onContact={() => onPage("contact")} />
        </Suspense>,
        <SectionReference
          label="Services Guide"
          what="20 client delivery services active today with single-quote scoping."
          who="Businesses needing web, AI, ERP or 20-point SEO delivery."
          example="Scoped pharmacy ERP & POS setup or technical SEO audit directly with Zeshan Zahid."
          nextLabel="Request a quote via Contact Form →"
          href="/contact"
          onAction={() => onPage("contact")}
        />,
      );
    case "downloads":
      return shell("Downloads", undefined, <DownloadsPage />);
    case "hub":
      return shell(
        "UniEraX Hub",
        "One front door for the whole ecosystem.",
        <HubPage products={products} onOpenProduct={onOpenProduct} />,
      );
    default:
      return shell(
        policy?.kicker ?? "Governance",
        undefined,
        <PolicyPage page={page} onPage={onPage} />,
      );
  }
}
