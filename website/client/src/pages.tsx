// Standalone pages + deep product content, built from the founder's two
// master documents (UniEraX Complete Overall Master Report 2026 and the
// Q-SAFE Research A–Z Master Blueprint V3, both 30 Nov 2026).
//
// Honesty system: every status carries an evidence label (see shared.tsx).
// Reported numbers come from the founder's local Antigravity reports —
// they are labelled REPORTED, never presented as verified production
// results. Future concepts live only in the Future / On hold section.

import { Suspense, lazy, type ReactNode } from "react";
import { Evidence, FOUNDER, PRODUCT_IMAGES, ResponsiveImg, SERVICE_IMAGES, StatusBadge, founderImg, type Product } from "./shared";
import { PAGE_TITLES, type PageKey } from "./home-blocks";
export { PAGE_TITLES, type PageKey };
import { QSafePublicLaunch, QSafePublicSections } from "./qsafe-public";
import { ContactForm } from "./contact";
import { TeamSection } from "./team";
import { SectionReference } from "./reference";
import { SIX_PRODUCTS_SPEC, PRODUCT_SLUG_ORDER } from "./products-data";

const StrategyPage = lazy(async () => {
  const m = await import("./strategy");
  return { default: m.StrategyPage };
});

const BrainPage = lazy(async () => {
  const m = await import("./brain");
  return { default: m.BrainPage };
});

const ServicesSection = lazy(async () => {
  const m = await import("./services");
  return { default: m.ServicesSection };
});

const QSafeLabsHub = lazy(async () => {
  const m = await import("../../../q-safe/QSafeLabsHub");
  return { default: m.QSafeLabsHub };
});

/* Honest pending label — anything on this site that is not built yet
   carries this chip, so nothing is ever mistaken for launched or ready. */
export function PendingBadge({ label = "In Development · Pending" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.55)] bg-[rgba(0,217,255,0.08)] px-3 py-1 text-xs font-bold tracking-[0.1em] text-[#7ce9ff] uppercase">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
      {label}
    </span>
  );
}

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
  { name: "Pharmacy", focus: "Batch/expiry tracking, prescription privacy, supplier purchase ledger, returns, medicine-level stock.", detail: "The industry UniEraX knows from the ground: a pharmacy cannot afford an expired batch on the shelf or a lost khata entry. Batch and expiry tracking, supplier ledgers and privacy-first records turn the daily rush into a system that watches the details for you.", image_key: "business-os" },
  { name: "Retail", focus: "POS, SKUs, discounts, customers, cash shifts, campaigns and replenishment.", detail: "Fast billing at the counter, stock that refills itself on time, and campaigns you can actually measure. Retail mode keeps the till quick and the shelves honest — from a single shop to a growing chain.", image_key: "marketplace" },
  { name: "Restaurant", focus: "Menus, tables, kitchen tickets, ingredients, wastage, stock and order status.", detail: "From the first order to the last table of the night: kitchen tickets that never get lost, ingredient stock that warns before it runs out, and wastage tracked instead of guessed.", image_key: "hero" },
  { name: "Wholesale", focus: "Bulk pricing, purchase cycles, credit limits, distribution and receivables.", detail: "Wholesale runs on rates, credit and timing. Bulk price lists, customer credit limits and receivable tracking keep big orders moving without the ledger confusion that eats margins. (Receivables are watched, not chased by magic — you approve every follow-up.)", image_key: "service-web" },
  { name: "Agency / services", focus: "CRM, proposals, billable work, projects, time tracking, retainers and client reporting.", detail: "An agency sells hours and outcomes. Pipelines, proposals, billable projects and retainers in one view — so you always know which client is profitable and which project needs you today.", image_key: "service-seo" },
  { name: "E-commerce", focus: "Product catalog, sales channels, orders, refunds, stock sync and fulfilment.", detail: "Your store, your stock and your orders finally agreeing with each other: one catalog, synced inventory and a fulfilment flow that tells the customer the truth at every step.", image_key: "service-ai" },
  { name: "Manufacturing", focus: "Bill of materials, production orders, procurement, work centers and quality checks.", detail: "Raw material in, finished goods out — with every step costed. Bills of materials, production orders and quality checks make the factory floor as visible as the office desk.", image_key: "service-design" },
  { name: "Education", focus: "Student operations, offered as an approved industry preset.", detail: "Admissions, classes, fees and communication in one calm system — built for institutes that currently run on registers and spreadsheets.", image_key: "service-web" },
  { name: "Real estate", focus: "Listings, leads, site visits, property pipeline and brokerage invoicing.", detail: "Every listing, lead and site visit in one pipeline — follow-ups never slip, and brokerage invoicing matches the deal that actually closed.", image_key: "hero" },
  { name: "Healthcare clinics", focus: "Appointments, billing and operational reporting with additional privacy safeguards.", detail: "Appointments and billing with patient privacy treated as a design rule, not an afterthought — role-based access and careful records from day one.", image_key: "q-safe" },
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
              Frontend build reported passed · 51/51 backend tests reported
              passed (10 core + 12 commerce + 12 CRM + 17 finance)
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
            <span>not demonstrated live integrations yet.</span>
          </p>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((ind) => (
            <article key={ind.name} className="glass group overflow-hidden rounded-2xl">
              <div className="relative h-28 overflow-hidden">
                <ResponsiveImg src={SERVICE_IMAGES[ind.image_key] ?? SERVICE_IMAGES.hero!} alt={`${ind.name} industry — visual`} width={680} height={380} sizes="(max-width: 768px) 680px, 400px" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.82)] to-transparent" />
                <h3 className="font-display absolute bottom-2.5 left-4 text-sm font-bold">{ind.name}</h3>
              </div>
              <div className="p-4">
                <p className="text-sm leading-relaxed font-medium">{ind.focus}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--dim)]">{ind.detail}</p>
              </div>
            </article>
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
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(244,63,140,0.45)] bg-[rgba(244,63,140,0.09)] text-[#ff8fbe]">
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
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(244,63,140,0.45)] bg-[rgba(244,63,140,0.09)] text-[#ff8fbe]">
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
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.05)] text-[#ff8fbe]">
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

function PageShell({
  kicker,
  title,
  sub,
  refGuide,
  onHome,
  onPage,
  onSection,
  children,
}: {
  kicker: string;
  title: string;
  sub?: string;
  refGuide?: { what: string; who: string; example: string; nextLabel: string; nextPage?: PageKey; nextSection?: string };
  onHome: () => void;
  onPage?: (p: PageKey) => void;
  onSection?: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-6 pb-16">
      <button
        type="button"
        onClick={onHome}
        className="btn-ghost rounded-xl px-4 py-2 text-sm font-semibold"
      >
        ← UniEraX home
      </button>
      <div className="mt-6 max-w-2xl">
        <p className="mono-label text-xs font-bold text-[#e5c453] uppercase">{kicker}</p>
        <h1 className="t-page-title mt-2 text-white">{title}</h1>
        {sub ? (
          <p className="body-copy mt-3">{sub}</p>
        ) : null}
      </div>
      {refGuide ? (
        <SectionReference
          what={refGuide.what}
          who={refGuide.who}
          example={refGuide.example}
          nextLabel={refGuide.nextLabel}
          onAction={
            refGuide.nextPage && onPage
              ? () => onPage(refGuide.nextPage!)
              : refGuide.nextSection && onSection
                ? () => onSection(refGuide.nextSection!)
                : onHome
          }
        />
      ) : null}
      <div className="mt-9">{children}</div>

      {/* CTA band — every standalone page ends with the same next steps:
          the one contact form, the waitlist, and the way back to every
          other page (home directory + the shared footer below). */}
      {onPage && onSection ? (
        <div className="glass-gold mt-12 flex flex-col gap-4 rounded-3xl p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-lg font-bold sm:text-xl">
              Ready when you are
            </p>
            <p className="mt-1 body-copy">
              One contact form for everything — a project, a service, a
              partnership or a question. It reaches the founder directly.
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
            <button
              type="button"
              onClick={onHome}
              className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold"
            >
              All Pages ↑
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function SolutionsPage({ onOpenBusinessOs }: { onOpenBusinessOs: () => void }) {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <PendingBadge />
        <p className="text-sm text-[var(--dim)]">
          These industry presets are designed and specified — each one ships
          only when its own evidence exists. Nothing here is launched yet.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INDUSTRIES.map((ind) => (
          <article key={ind.name} className="glass group overflow-hidden rounded-3xl">
            <div className="relative h-36 overflow-hidden">
              <ResponsiveImg src={SERVICE_IMAGES[ind.image_key] ?? SERVICE_IMAGES.hero!} alt={`${ind.name} industry — visual`} width={680} height={380} sizes="(max-width: 768px) 680px, 400px" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,10,15,0.85)] to-transparent" />
              <h2 className="font-display absolute bottom-3 left-4 text-base font-bold">{ind.name}</h2>
            </div>
            <div className="p-5">
              <p className="text-sm leading-relaxed font-medium">{ind.focus}</p>
              <p className="mt-2 body-copy">{ind.detail}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="glass mt-8 rounded-2xl p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Evidence kind="target" />
          <p className="text-sm font-bold">Presets are product requirements</p>
        </div>
        <p className="mt-2 max-w-3xl body-copy">
          The master report is explicit: many industry presets and advanced
          AI modules are requirements, not demonstrated live integrations.
          The reported working areas are CRM, POS/commerce, finance, RBAC,
          onboarding and multi-branch — with payments simulated. Each preset
          ships only when its own evidence exists.
        </p>
        <button
          type="button"
          onClick={onOpenBusinessOs}
          className="btn-gold mt-4 rounded-xl px-5 py-2.5 text-sm"
        >
          See Business OS & its 14 modules →
        </button>
      </div>
    </>
  );
}

/* PRIVACY (2 Dec 2026): UniEraX research is fully private. The public
   Research page carries NO research content at all — no methodology, no
   publications list, no fields, no counts. It is a vault door: founder
   sign-in routes through the passcode gate (onOpenResearcher is gated in
   App), everyone else sees only this notice. */
function ResearchPage({ onOpenResearcher }: { onOpenResearcher: () => void }) {
  return (
    <div className="vault-panel p-7 sm:p-10">
      <div className="flex flex-col items-start gap-7 sm:flex-row sm:items-center">
        <div className="orbit-badge" aria-hidden>
          <span className="orbit-core">Q</span>
        </div>
        <div className="min-w-0">
          <p className="vault-chip">Founder Only · Private Research</p>
          <h2 className="font-display mt-4 text-2xl font-bold">
            This research is not public
          </h2>
          <p className="mt-3 max-w-2xl body-copy">
            Q-Safe's research — its fields, studies, researchers,
            submissions and findings — is the founder's private work. None
            of it is published on this website: no field lists, no
            rosters, no papers, no numbers. The complete Research Panel
            exists only behind the founder passcode, inside the admin
            area.
          </p>
          <p className="mt-3 max-w-2xl body-copy">
            What is public is simple: Q-Safe is UniEraX's quantum-safe
            security initiative, it is in development, and it launches in{" "}
            <strong className="text-[var(--text)]">January 2027</strong>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenResearcher}
              className="btn-sig rounded-xl px-6 py-3 text-sm"
            >
              Founder sign-in →
            </button>
          </div>
        </div>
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

function DevelopersPage() {
  return (
    <div>
      <div className="mb-5"><PendingBadge /></div>
      <div className="glass-gold flex flex-wrap items-center gap-2 rounded-2xl p-5">
        <Evidence kind="target" />
        <p className="text-sm text-[var(--dim)]">
          This is a <strong className="text-[var(--text)]">design proposal</strong> from
          the master report. No live endpoints, keys or SDKs exist yet —
          nothing on this page is a working API today.
        </p>
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {API_FAMILIES.map((f) => (
          <article key={f.name} className="glass rounded-2xl p-5">
            <h2 className="font-display text-sm font-bold">{f.name}</h2>
            <p className="mt-1.5 body-copy">{f.body}</p>
          </article>
        ))}
      </div>

      <h2 className="font-display mt-10 text-xl font-bold">How the platform is designed to work</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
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
            name: "Own stack, no rented core",
            body: "The platform runs on UniEraX's own APIs and local engines — the same independence rule as the agent system. Developer access will not depend on a third-party API gateway or a rented AI endpoint.",
          },
          {
            name: "Documentation with the product",
            body: "Docs, authentication guides and a changelog publish with each product — not before it, and never describing an endpoint that does not exist. This page updates the day the first family goes live.",
          },
        ].map((f) => (
          <article key={f.name} className="glass rounded-2xl p-5">
            <h3 className="font-display text-sm font-bold">{f.name}</h3>
            <p className="mt-1.5 body-copy">{f.body}</p>
          </article>
        ))}
      </div>
      <p className="mt-7 max-w-3xl body-copy">
        When the APIs are real, this page will carry versioned documentation,
        authentication guides and a changelog — published with the products,
        not before them. Developers can join the waitlist below to be
        notified.
      </p>
    </div>
  );
}

function PricingPage({
  products,
  onOpenProduct,
}: {
  products: Product[];
  onOpenProduct: (p: Product) => void;
}) {
  const flagships = products.filter((p) => p.slug !== "digital-marketplace");
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <PendingBadge label="Products in development · Pricing pending" />
        <p className="text-sm text-[var(--dim)]">No product below is launched or on sale — prices appear only at launch.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {flagships.map((p) => (
          <article key={p.id} className="glass flex h-full flex-col rounded-3xl p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-white">{p.name}</h2>
            <p className="mt-1.5 text-sm font-semibold text-[#cbd5e1]">{p.tagline}</p>
            <p className="mt-5 text-xs font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
              Pricing
            </p>
            <p className="font-display mt-1 text-lg font-bold text-[#e5c453]">
              {p.price_label || "Announced at launch"}
            </p>
            <p className="body-copy mt-3 flex-1">
              In development. No sales, no pre-orders, no deposits — pricing
              is validated at Gate F (commercial pilot) and published here
              when it is real.
            </p>
            <button
              type="button"
              onClick={() => onOpenProduct(p)}
              className="btn-ghost mt-5 rounded-xl px-4 py-2.5 text-sm font-bold"
            >
              View {p.name} →
            </button>
          </article>
        ))}
      </div>
      <p className="mt-7 flex flex-wrap items-center gap-2 text-sm text-[var(--dim)]">
        <Evidence kind="target" />
        <span>
          Every price on this page is a target until launch day. If a price
          ever appears here without a launched product behind it, that is a
          bug — tell us via the contact form.
        </span>
      </p>

      {/* Services are available today — priced per project, honestly */}
      <section aria-label="Services pricing" className="mt-12">
        <h2 className="font-display text-xl font-bold">Services — available now, quoted per project</h2>
        <p className="mt-2 max-w-3xl body-copy">
          Products are priced at launch; services are different — client work
          is open today, and it is quoted per project because no two projects
          are the same size. There is no rate card here on purpose: a price
          invented for a website would be a price invented for you.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            {
              step: "01",
              title: "Tell us the work",
              body: "Use the contact form with what you need — a website, an automation, an ERP, an audit. The clearer the brief, the sharper the quote.",
            },
            {
              step: "02",
              title: "Get one honest quote",
              body: "You receive a single scoped quote: what is included, what it costs, how long it takes. No hourly meter running in the background, no surprise add-ons.",
            },
            {
              step: "03",
              title: "Pay for delivery, not promises",
              body: "Work is delivered in visible stages, so you always know what exists before the next step. If the scope changes, the quote is re-agreed first — in writing.",
            },
          ].map((s) => (
            <article key={s.step} className="glass rounded-2xl p-5">
              <p className="font-display text-xs font-bold text-[#00d9ff]">{s.step}</p>
              <h3 className="font-display mt-1.5 text-sm font-bold">{s.title}</h3>
              <p className="mt-1.5 body-copy">{s.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function AboutPage({ onSection }: { onSection: (id: string) => void }) {
  return (
    <div className="space-y-10">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="arctic-panel rounded-3xl p-7">
          <h2 className="font-display text-lg font-bold">Mission</h2>
          <p className="mt-2.5">
            To solve real-world problems with artificial intelligence,
            software engineering, automation and emerging technologies — and
            to make intelligent digital systems accessible to the people
            actually building things.
          </p>
          <h2 className="font-display mt-6 text-lg font-bold">Vision</h2>
          <p className="mt-2.5">
            An internationally recognized technology ecosystem working across
            software products, enterprise systems, AI technologies and
            independent scientific research.
          </p>
        </div>
        <div className="glass rounded-3xl p-7">
          <h2 className="font-display text-lg font-bold text-white">Philosophy</h2>
          <p className="body-copy mt-2.5">
            Premium, but affordable. Founder-led, heavily automated, honest
            in status — always. UniEraX would rather show a labelled proposal
            than a decorated claim: what exists is labelled implemented, what
            is reported is labelled reported, and what is planned is labelled
            a target.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Innovation", "Security", "Privacy", "Quality", "Independence", "Continuous Learning", "Long-term Value"].map((v) => (
              <span key={v} className="rounded-full border border-[rgba(244,247,250,0.18)] bg-[rgba(244,247,250,0.05)] px-3.5 py-1.5 text-xs font-bold text-[#e2e8f0]">
                {v}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="arctic-panel rounded-3xl p-7 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={founderImg}
            alt={`${FOUNDER.name} — founder of UniEraX`}
            width={200}
            height={200}
            loading="lazy"
            decoding="async"
            className="h-24 w-24 shrink-0 rounded-full border-2 border-[#d4af37] object-cover shadow-[0_10px_28px_rgba(8,10,15,0.16)]"
          />
          <div>
            <p className="mono-label text-xs font-bold text-[#334155] uppercase">The Founder</p>
            <h2 className="font-display mt-1 text-xl font-bold">{FOUNDER.name}</h2>
            <p className="font-semibold text-[#9a7208]">{FOUNDER.role}</p>
            <p className="mt-2 max-w-2xl">
              A full-stack developer (React, Next.js, Node.js) with hands-on
              experience in SEO growth, AI automation and business software,
              building UniEraX from Bahawalpur, Pakistan — one honest gate at
              a time.
            </p>
          </div>
        </div>
        <div className="mt-6 border-t border-[rgba(19,24,32,0.12)] pt-5">
          <p>
            <strong>Two separate identities, stated plainly:</strong>{" "}
            UniEraX is {FOUNDER.name}'s own future company — his venture, his
            products, his research. Neffto IT Solutions is the company where
            he works as an employee. UniEraX is not a Neffto product, and
            Neffto work is not UniEraX work.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSection("journey")}
              className="btn-ghost rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              The recorded journey →
            </button>
            <a
              href={FOUNDER.linkedin}
              target="_blank"
              rel="noreferrer"
              className="btn-gold rounded-xl px-5 py-2.5 text-sm inline-flex items-center"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResourcesPage({
  onPage,
  onOpenResearcher,
}: {
  onPage: (p: PageKey) => void;
  onOpenResearcher: () => void;
}) {
  const items: Array<{
    title: string;
    body: string;
    action: () => void;
    cta: string;
  }> = [
    {
      title: "Strategy & Engineering Blueprint",
      body: "The complete ecosystem strategy: Intelligence Core, shared services, the agent architecture (now the AIX-650 650-bot registry), open-source stack, skills roadmap and the 7-phase delivery plan.",
      action: () => onPage("strategy"),
      cta: "Read the strategy →",
    },
    {
      title: "Q-Safe — Launching January 2027",
      body: "What Q-Safe is and when it launches: UniEraX's quantum-safe security initiative, in development today. Its research is private and is not published here.",
      action: () => onPage("qsafe"),
      cta: "See the launch page →",
    },
    {
      title: "Team Panel",
      body: "The founder and the solar-system team — one sun, every orbit earned, no placeholder people.",
      action: () => onPage("team"),
      cta: "Meet the team →",
    },
    {
      title: "Contact Form",
      body: "The one UniEraX contact form. Every message lands directly with the founder — there is no other form on this site.",
      action: () => onPage("contact"),
      cta: "Open the contact form →",
    },
    {
      title: "Research — Private",
      body: "The Research Panel is founder-only: it sits behind the founder passcode, inside the admin area. No research content appears on the public website.",
      action: onOpenResearcher,
      cta: "Founder sign-in →",
    },
    {
      title: "Developers",
      body: "The proposed API families — labelled as a design proposal, with no fake live endpoints.",
      action: () => onPage("developers"),
      cta: "See the proposal →",
    },
    {
      title: "Downloads",
      body: "Installers and files will live here when products launch. Today: honestly empty.",
      action: () => onPage("downloads"),
      cta: "Check downloads →",
    },
    {
      title: "Founder's Portfolio",
      body: "Zeshan's own portfolio site — his work, in his own words.",
      action: () => window.open(FOUNDER.portfolio, "_blank", "noreferrer"),
      cta: "Open portfolio →",
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <article key={it.title} className="glass flex h-full flex-col rounded-3xl p-6">
          <h2 className="font-display text-base font-bold">{it.title}</h2>
          <p className="mt-2 flex-1 body-copy">{it.body}</p>
          <button
            type="button"
            onClick={it.action}
            className="mt-4 self-start text-sm font-bold text-[#ffc300]"
          >
            {it.cta}
          </button>
        </article>
      ))}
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

function DownloadsPage() {
  /* PRIVACY: private Q-Safe research data is never downloadable or fetched publicly. */
  const docs: Array<{
    title: string;
    body: string;
    meta: string;
    build: () => string;
  }> = [
    {
      title: "UniEraX Six-Product Overview",
      body: "Complete overview of the six UniEraX commercial products, honest phase statuses, and Q-Safe independent research.",
      meta: "Markdown · generated from the current 6-product specification",
      build: () =>
        [
          "# UniEraX — Six-Product Ecosystem Overview",
          "",
          "A New Era. Unlimited Possibilities.",
          `Founded by ${FOUNDER.name} · ${FOUNDER.location}`,
          "",
          "## Six Commercial Products",
          ...PRODUCT_SLUG_ORDER.map((slug) => {
            const sp = SIX_PRODUCTS_SPEC[slug]!;
            return `- **${sp.name}** (${sp.phaseBadge}) — ${sp.tagline}`;
          }),
          "",
          "## Independent Security Research (Separate)",
          "- **Q-Safe Research** — Launching January 2027 · Proposed · In Development.",
          "",
          "## Honest status",
          "No UniEraX product is sold today. Join the waitlist to receive launch announcements first.",
        ].join("\n"),
    },
    ...PRODUCT_SLUG_ORDER.map((slug) => {
      const sp = SIX_PRODUCTS_SPEC[slug]!;
      return {
        title: `${sp.name} — Specification`,
        body: `${sp.tagline} Complete modules/engines list, 5 standout innovations, commercial facts and honest status.`,
        meta: `Markdown · ${sp.phaseBadge}`,
        build: () =>
          [
            `# ${sp.name}`,
            `> ${sp.tagline}`,
            "",
            `**Status:** ${sp.phaseBadge}`,
            `**Vision:** ${sp.vision}`,
            `**Signature USP:** ${sp.uspTitle} — ${sp.uspSummary}`,
            "",
            `## ${sp.modulesTitle}`,
            ...sp.modules.map((m) => `- **${m.name}** — ${m.scope}`),
            "",
            "## 5 Standout Innovations",
            ...sp.innovations.map((inv, idx) => `${idx + 1}. **${inv.name}** — ${inv.desc}`),
            "",
            "## Honesty Notice",
            sp.honestyNotice,
          ].join("\n"),
      };
    }),
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {docs.map((d) => (
          <article key={d.title} className="glass flex flex-col rounded-3xl p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(255,195,0,0.4)] bg-[rgba(255,195,0,0.08)] text-[#ffc300]">
                <FIcon name="filetext" />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,217,255,0.45)] bg-[rgba(0,217,255,0.08)] px-2.5 py-1 text-xs font-bold tracking-[0.1em] text-[#bdf4ff] uppercase">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#00d9ff]" />
                Ready · Download
              </span>
            </div>
            <h2 className="font-display mt-4 text-base font-bold">{d.title}</h2>
            <p className="mt-2 flex-1 body-copy">{d.body}</p>
            <p className="mt-3 font-mono text-xs text-[var(--dim)]">{d.meta}</p>
            <button
              type="button"
              onClick={() => downloadTextFile(`${d.title.replace(/[^a-z0-9]+/gi, "-")}.md`, d.build())}
              className="btn-gold mt-4 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm"
              aria-label={`Download ${d.title} as Markdown`}
            >
              <FIcon name="download" className="h-4 w-4" />
              Download .md
            </button>
          </article>
        ))}
      </div>

      <div className="glass rounded-3xl p-8 text-center">
        <div className="flex justify-center">
          <Evidence kind="target" />
        </div>
        <p className="font-display mt-4 text-xl font-bold">Product installers — not yet</p>
        <p className="mx-auto mt-3 max-w-lg body-copy">
          No UniEraX product has launched, so there are no installers or apps
          to download — and this page will not pretend otherwise. When the
          first product ships, its downloads appear here with version numbers
          and checksums. The documents above are real and available today;
          join the waitlist on the home page to hear about launches first.
        </p>
        <div className="mt-4 flex justify-center">
          <PendingBadge label="Installers · Pending launch" />
        </div>
      </div>
    </div>
  );
}

function HubPage({ products, onOpenProduct }: { products: Product[]; onOpenProduct: (p: Product) => void }) {
  const STATUS_LABEL: Record<Product["status"], string> = {
    coming_soon: "Coming Soon",
    in_development: "In Development",
    research: "Research",
    live: "Live",
  };
  return (
    <div className="space-y-8">
      <div className="glass-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Evidence kind="target" />
          <PendingBadge />
          <p className="font-display text-sm font-bold">Web prototype concept</p>
        </div>
        <p className="mt-3 max-w-3xl body-copy">
          The UniEraX Hub is the ecosystem's front door: one launcher where
          Business OS, Creator Engine and Q-Safe live side by side, with the
          ecosystem's status visible at a glance. Today it exists as a web
          prototype concept inside the founder's local workspace.
        </p>
        <p className="mt-3 max-w-3xl body-copy">
          A real installable Windows desktop app is a{" "}
          <strong className="text-[var(--text)]">separate future milestone</strong>{" "}
          (Gate G — native desktop), not something this website can give you
          today. When it ships, it will appear on the Downloads page with a
          version and a checksum.
        </p>
      </div>

      {/* The ecosystem today — live from the catalog, statuses and all */}
      <section aria-label="Ecosystem status today">
        <h2 className="font-display text-xl font-bold">The ecosystem today — live status</h2>
        <p className="mt-2 max-w-3xl body-copy">
          This is exactly what the Hub's status board will show: every
          product, its real status and its waitlist — read live from the
          same catalog the rest of this site uses.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {products.map((p) => (
            <article key={p.id} className="glass flex h-full flex-col rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold">{p.name}</h3>
                <StatusBadge status={p.status} />
              </div>
              <p className="mt-1.5 flex-1 body-copy">{p.tagline}</p>
              <p className="mt-3 text-xs font-semibold text-[var(--dim)]">
                {p.waitlist_count > 0 ? `${p.waitlist_count} on the waitlist` : "Waitlist open"}
                {" · "}{STATUS_LABEL[p.status]}
              </p>
              <button
                type="button"
                onClick={() => onOpenProduct(p)}
                className="btn-ghost mt-3 rounded-xl px-4 py-2 text-sm font-bold text-[#ffc300]"
                aria-label={`Open ${p.name}`}
              >
                Open {p.name} →
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* What the Hub will do — the complete design, labelled as design */}
      <section aria-label="What the Hub will do">
        <h2 className="font-display text-xl font-bold">What the Hub will do</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            {
              name: "One launcher",
              body: "Every UniEraX product in one place — open Business OS, Creator Engine or Q-Safe from a single home screen instead of hunting separate apps and logins.",
            },
            {
              name: "One account",
              body: "A single UniEraX identity across the ecosystem: one sign-in, one profile, and permissions that follow you from product to product.",
            },
            {
              name: "Status at a glance",
              body: "The board above, built in: what is live, what is in development, what is waiting — with the same honest labels this site uses, never a fake 'all systems go'.",
            },
            {
              name: "Updates & downloads",
              body: "New versions, changelogs and installers arrive through the Hub — the same downloads this site's Downloads page will carry, with versions and checksums.",
            },
            {
              name: "Notifications that matter",
              body: "Launch news for the products you actually joined — Business OS, Creator Engine, Q-Safe — and nothing else. No ads, no noise.",
            },
            {
              name: "Web first, desktop at Gate G",
              body: "The Hub starts as a web prototype — this page is its public face. The installable Windows app is Gate G, a separate milestone that ships only when it is genuinely ready.",
            },
          ].map((a) => (
            <article key={a.name} className="glass rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold">{a.name}</h3>
              <p className="mt-1.5 body-copy">{a.body}</p>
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
      { h: "What this website stores", body: "Only what you give it: waitlist signups (name, email, the product you picked, an optional note) and contact-form messages (name, email, subject, message). Contact-form messages are stored in this website's own database, visible in the founder's admin panel, and each one is also emailed directly to the founder's own inbox (zeshanzahid202@gmail.com) — they go nowhere else." },
      { h: "What it is used for", body: "One thing: replying to you and telling you when the product you joined for launches. No ads run on this site, no trackers are sold, and your details are never sold or shared with third parties." },
      { h: "Products are not launched", body: "Business OS, Creator Engine and Q-Safe are in development. Each product will publish its own privacy policy before it launches; nothing on this page is a product privacy policy." },
      { h: "Your control", body: "Ask for your waitlist entry or message to be deleted at any time — use the contact form on the home page or email the founder directly. It will be removed from the admin panel." },
    ],
  },
  terms: {
    kicker: "Governance · UniEraX",
    sections: [
      { h: "A pre-launch website", body: "This website presents UniEraX, its products in development and its research proposals. Statuses are labelled honestly (Reported / Implemented / Target / Blocked) and describe development state — they are not offers, guarantees or certifications." },
      { h: "No sales yet", body: "Nothing is sold here. There are no prices in force, no pre-orders and no contracts. Joining a waitlist creates no obligation on either side — it is a notification list, nothing more." },
      { h: "Content", body: "The content of this website belongs to UniEraX and its founder. The master documents it renders are the founder's own planning documents; proposed material in them is direction, not launched fact." },
      { h: "Changes", body: "These terms describe the website as it is today and will be updated as products launch. Product terms will ship with each product." },
    ],
  },
  disclosure: {
    kicker: "Governance · Responsible Disclosure",
    sections: [
      { h: "Defensive research only", body: "Q-SAFE is a defensive research initiative. Its work — and any security testing connected to UniEraX — is performed only on systems the researcher owns or is explicitly authorized to test." },
      { h: "Found something?", body: "If you believe you have found a security issue in this website or a UniEraX property, report it privately through the contact form on the home page or by emailing the founder. Please include what you found, where, and how it can be reproduced." },
      { h: "How reports are handled", body: "Reports are read by the founder personally. Please allow reasonable time for a fix before any public discussion, and do not access, modify or delete other people's data while investigating." },
      { h: "No bug bounty (yet)", body: "There is no paid bounty program — UniEraX is a pre-launch, founder-led venture. Good-faith reports are acknowledged with thanks and, with your permission, credit." },
    ],
  },
  accessibility: {
    kicker: "Governance · Accessibility",
    sections: [
      { h: "The commitment", body: "UniEraX aims for its website and products to be usable by everyone: semantic structure, keyboard-reachable controls, visible focus, readable contrast and layouts that work from a phone upward." },
      { h: "Motion", body: "The site's 3D scene, tilt and animation all honor the prefers-reduced-motion setting — with it on, the scene renders a single still frame and motion effects switch off." },
      { h: "Known limits", body: "This is a founder-built site and it is not perfect. Accessibility is Gate B acceptance criteria (no blank routes, broken buttons or overflow) and it improves gate by gate." },
      { h: "Feedback", body: "If any part of this site is hard for you to use, tell us through the contact form — accessibility reports are treated as bugs, not suggestions." },
    ],
  },
  contribution: {
    kicker: "Governance · Q-SAFE Contribution Policy",
    sections: [
      { h: "Proposals first", body: "Q-SAFE contributions begin as proposals — a research question, a protocol draft or a scoped engineering task. The founder reviews proposals before any work starts, so effort lands on questions that fit the blueprint." },
      { h: "Evidence rules", body: "Contributed work follows the methodology: versioned protocols, preserved raw data, like-with-like comparisons and limitations stated next to results. Fabricated or decorated results end a contribution, permanently." },
      { h: "Attribution", body: "Real contributors are credited by name on real outputs. No contributor, publication or affiliation is ever listed that did not actually happen." },
      { h: "Defensive scope", body: "Contributions stay defensive: post-quantum migration, benchmarking, education and secure engineering. Work aimed at breaking systems the contributor does not own is out of scope." },
    ],
  },
};

function PolicyPage({ page }: { page: PageKey }) {
  const policy = POLICIES[page];
  if (!policy) return null;
  return (
    <div className="arctic-panel max-w-3xl space-y-4 rounded-[28px] p-6 sm:p-9">
      {policy.sections.map((s) => (
        <article key={s.h} className="arctic-subcard rounded-2xl p-6">
          <h2 className="font-display text-base font-bold">{s.h}</h2>
          <p className="mt-2">{s.body}</p>
        </article>
      ))}
      <p className="pt-2">
        Questions about this policy: use the contact form on the home page,
        or email{" "}
        <a href={`mailto:${FOUNDER.email}`} className="font-bold text-[#0e7490] underline">
          {FOUNDER.email}
        </a>
        .
      </p>
    </div>
  );
}

/* ---------------- page switch ---------------- */

function CareersPage({
  onContact,
  onWaitlist,
}: {
  onContact: () => void;
  onWaitlist: () => void;
}) {
  return (
    <div className="space-y-8">
      <div className="glass-gold rounded-3xl p-7 sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <PendingBadge label="Hiring Opening Soon · Pre-Launch" />
          <Evidence kind="target" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-bold text-white sm:text-3xl">
          Careers &amp; future team expansion at UniEraX
        </h2>
        <p className="body-copy mt-3 max-w-3xl">
          Hiring at UniEraX is opening soon once our Phase 1 commercial pilots clear initial quality gates. In line with our honesty policy, zero fabricated job postings, headcounts or unconfirmed salaries appear here — real openings will publish only when approved and budgeted.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <article className="glass rounded-2xl p-5">
            <p className="font-mono text-xs font-bold text-[#00d9ff]">01 · HONEST LISTINGS ONLY</p>
            <h3 className="font-display mt-2 text-base font-bold text-white">No fake openings</h3>
            <p className="mt-1.5 text-sm leading-[1.65] text-[#cbd5e1]">
              Every real role is added only after Gate F validation by founder Zeshan Zahid.
            </p>
          </article>
          <article className="glass rounded-2xl p-5">
            <p className="font-mono text-xs font-bold text-[#00d9ff]">02 · DIRECT INTRO</p>
            <h3 className="font-display mt-2 text-base font-bold text-white">Share your craft</h3>
            <p className="mt-1.5 text-sm leading-[1.65] text-[#cbd5e1]">
              Developers, designers, AI builders and researchers can introduce themselves via our single Contact Form.
            </p>
          </article>
          <article className="glass rounded-2xl p-5">
            <p className="font-mono text-xs font-bold text-[#e5c453]">03 · FIRST TO KNOW</p>
            <h3 className="font-display mt-2 text-base font-bold text-white">Hiring waitlist</h3>
            <p className="mt-1.5 text-sm leading-[1.65] text-[#cbd5e1]">
              Select "Careers &amp; Future Hiring Updates" in the waitlist to get notified the day roles open.
            </p>
          </article>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={onContact} className="btn-gold rounded-xl px-6 py-3 text-sm">
            Introduce Yourself (Contact Form) →
          </button>
          <button type="button" onClick={onWaitlist} className="btn-ghost rounded-xl px-5 py-3 text-sm font-bold">
            Join Hiring Update List
          </button>
        </div>
      </div>
    </div>
  );
}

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
  const businessOs = products.find((p) => p.slug === "business-os");
  const policy = POLICIES[page];

  const refByPage: Record<
    PageKey,
    { what: string; who: string; example: string; nextLabel: string; nextPage?: PageKey; nextSection?: string }
  > = {
    strategy: {
      what: "Complete UniEraX ecosystem strategy, local-first AI core and 7-gate roadmap.",
      who: "Architects, technical partners and engineers evaluating platform planning.",
      example: "10 shared modules (Identity, Sync, Observability) powering all six products.",
      nextLabel: "View Brain Blueprint →",
      nextPage: "brain",
    },
    brain: {
      what: "Proposed AIX-650 local-first AI orchestrator built on open models.",
      who: "Systems builders reviewing zero-external-API architecture principles.",
      example: "Ollama local execution backed by deterministic Postgres task queues.",
      nextLabel: "Check Developer APIs →",
      nextPage: "developers",
    },
    qsafe: {
      what: "UniEraX's independent defensive quantum-safe security research (Jan 2027).",
      who: "Teams learning post-quantum migration and defensive AI security basics.",
      example: "Try the 3-step Quantum Bloch Sphere or NIST ML-KEM tamper sandbox below.",
      nextLabel: "Join Q-Safe Waitlist on Home →",
      nextSection: "waitlist",
    },
    services: {
      what: "Complete 20-service engineering, AI automation, ERP, SEO and design catalog.",
      who: "Businesses needing verified development or technical SEO delivery today.",
      example: "Scoped pharmacy ERP setup or 20-point SEO audit priced per project.",
      nextLabel: "Request a quote via Contact Form →",
      nextPage: "contact",
    },
    careers: {
      what: "Honest pre-launch Careers & Hiring opening soon direction (zero invented roles).",
      who: "Builders, designers and researchers planning to join UniEraX as it grows.",
      example: "Send your GitHub or portfolio directly via the single UniEraX Contact Form.",
      nextLabel: "Open Contact Form →",
      nextPage: "contact",
    },
    solutions: {
      what: "Industry presets adapting Business OS workflows across ten real sectors.",
      who: "Operations heads in retail, pharmacies, agencies, logistics and factories.",
      example: "Pharmacy ERP preset with batch expiry alerts and supplier ledger controls.",
      nextLabel: "Explore Business OS Product →",
      nextSection: "products",
    },
    research: {
      what: "Vault notice protecting founder-only Q-Safe research fields and collaborators.",
      who: "Visitors checking why internal research data is never published without passcode.",
      example: "Signed-out visitors see zero internal study rows or rosters by design.",
      nextLabel: "Explore Public Q-Safe Labs →",
      nextPage: "qsafe",
    },
    developers: {
      what: "Proposed internal API families governing Identity, Tenants, Finance and Audit.",
      who: "Developers preparing for future Business OS, OneCity and Trust Shield SDKs.",
      example: "Scoped per-tenant API keys enforcing strict audit logging across writes.",
      nextLabel: "See Downloads & Specs →",
      nextPage: "downloads",
    },
    pricing: {
      what: "Honest pre-launch pricing page: product licenses at launch vs scoped services now.",
      who: "Decision-makers comparing software timelines alongside active service quotes.",
      example: "Target illustrative range for Business OS after validation: $5,000–$25,000.",
      nextLabel: "Request service quote →",
      nextPage: "contact",
    },
    about: {
      what: "Founder identity, mission, philosophy and strict Neffto employment separation.",
      who: "Clients, candidates and partners verifying UniEraX's authentic leadership.",
      example: "Founded by Zeshan Zahid in Bahawalpur with verified LinkedIn & portfolio links.",
      nextLabel: "View Careers Direction →",
      nextPage: "careers",
    },
    resources: {
      what: "Central directory of public UniEraX blueprints, portals and downloads.",
      who: "Visitors jumping straight to specifications, Q-Safe labs or founder contact.",
      example: "Launch interactive PQC cryptography sandboxes or download Markdown specs.",
      nextLabel: "Open Downloads →",
      nextPage: "downloads",
    },
    downloads: {
      what: "Instant Markdown specifications for the 6-product portfolio (no installers yet).",
      who: "Teams reviewing product scopes offline while Gate F–G builds mature.",
      example: "Download Business OS, OneCity, Trade OS or Trust Shield specs as .md files.",
      nextLabel: "Explore Six Products →",
      nextSection: "products",
    },
    hub: {
      what: "Unified status concept tracking waitlists across all six UniEraX platforms.",
      who: "Users wanting a clean snapshot of all 6 platforms and waitlist totals.",
      example: "Open any of Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS or Trust Shield.",
      nextLabel: "Join Ecosystem Waitlist →",
      nextSection: "waitlist",
    },
    contact: {
      what: "The single UniEraX Contact Form reaching Zeshan Zahid directly.",
      who: "Anyone with a project brief, hiring inquiry, partnership or product question.",
      example: "Every message stores in Admin -> Messages and sends directly to zeshanzahid202@gmail.com.",
      nextLabel: "Return to Home Overview →",
    },
    team: {
      what: "Verified UniEraX founder & orbit team structure (no invented team members).",
      who: "Visitors inspecting real leadership and upcoming divisions.",
      example: "Zeshan Zahid leads Engineering while additional orbits populate upon real hiring.",
      nextLabel: "View Careers Direction →",
      nextPage: "careers",
    },
    privacy: { what: "How UniEraX stores waitlists and inquiries safely without ad trackers.", who: "All site visitors.", example: "Zero third-party cookies or analytics trackers.", nextLabel: "Back to Home →" },
    terms: { what: "Pre-launch terms clarifying honest development statuses and waitlists.", who: "All site visitors.", example: "No pre-orders or binding contracts exist before launch.", nextLabel: "Back to Home →" },
    disclosure: { what: "Defensive-only vulnerability reporting policy for UniEraX & Q-Safe.", who: "Security researchers.", example: "Report findings privately via zeshanzahid202@gmail.com.", nextLabel: "Open Contact Form →", nextPage: "contact" },
    accessibility: { what: "WCAG contrast, keyboard focus, reduced motion and mobile responsiveness rules.", who: "All site visitors.", example: "Every interactive control meets >= 44px touch targets.", nextLabel: "Back to Home →" },
    contribution: { what: "Defensive scientific review standards for Q-Safe proposals and code.", who: "Prospective research contributors.", example: "Empirical code results include reproducible seeds and scope.", nextLabel: "Open Contact Form →", nextPage: "contact" },
  };

  const shell = (kicker: string, sub: string | undefined, children: ReactNode) => (
    <PageShell
      kicker={kicker}
      title={PAGE_TITLES[page]}
      sub={sub}
      refGuide={refByPage[page]}
      onHome={onHome}
      onPage={onPage}
      onSection={onSection}
    >
      {children}
    </PageShell>
  );

  switch (page) {
    case "strategy":
      return shell(
        "Strategy & Engineering Blueprint",
        "High-level blueprint overview and downloads — planning scope, honestly labelled.",
        <Suspense fallback={<div className="glass rounded-2xl p-8 text-center body-copy">Loading Strategy Blueprint…</div>}>
          <StrategyPage onPage={onPage} />
        </Suspense>,
      );
    case "brain":
      return shell(
        "Brain Blueprint",
        "AIX-650 local AI brain research specifications — proposed architecture, honestly labelled.",
        <Suspense fallback={<div className="glass rounded-2xl p-8 text-center body-copy">Loading Brain Blueprint…</div>}>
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
    case "research":
      return shell(
        "Research — Private",
        "UniEraX research is the founder's private work. Nothing about it is published on the public website.",
        <ResearchPage onOpenResearcher={onOpenResearcher} />,
      );
    case "developers":
      return shell(
        "Developers",
        "The API families the ecosystem is being designed around.",
        <DevelopersPage />,
      );
    case "pricing":
      return shell(
        "Pricing",
        "Every UniEraX product is in development. Pricing is announced at launch — this page will carry real prices only when real products stand behind them.",
        <PricingPage products={products} onOpenProduct={onOpenProduct} />,
      );
    case "about":
      return shell(
        "About",
        "UniEraX is one founder's future company: a premium, affordable technology ecosystem — presented with its statuses labelled and its plans named as plans.",
        <AboutPage onSection={onSection} />,
      );
    case "resources":
      return shell(
        "Resources",
        "Everything public that UniEraX has published — blueprints, panels and proposals, each labelled for what it is.",
        <ResourcesPage onPage={onPage} onOpenResearcher={onOpenResearcher} />,
      );
    case "qsafe":
      return shell(
        "Q-Safe · In Development",
        "UniEraX's quantum-safe security initiative — launching January 2027. Public educational overview and interactive sandboxes are below; private research fields, collaborators, and blueprints remain behind the founder passcode.",
        <div className="space-y-10">
          {PRODUCT_IMAGES["q-safe"] ? (
            <div className="glass overflow-hidden rounded-3xl">
              <ResponsiveImg
                src={PRODUCT_IMAGES["q-safe"]}
                alt="Q-Safe — quantum shield visual: a glass shield of lattice light over a dark core"
                className="h-56 w-full object-cover sm:h-72"
              />
            </div>
          ) : null}
          <QSafePublicLaunch onContact={() => onPage("contact")} />
          <QSafePublicSections onContact={() => onPage("contact")} />
          <Suspense
            fallback={
              <div className="glass mt-8 rounded-2xl p-8 text-center body-copy">
                Loading Q-Safe educational laboratories…
              </div>
            }
          >
            <QSafeLabsHub />
          </Suspense>
        </div>,
      );
    case "services":
      return shell(
        "All 20 Services",
        "AI automation, custom software, business ERPs, SEO, marketing, and graphic design — filter by category or open any card to see what's included.",
        <Suspense fallback={<div className="glass rounded-2xl p-8 text-center body-copy">Loading full services catalog…</div>}>
          <ServicesSection onContact={() => onPage("contact")} />
        </Suspense>,
      );
    case "careers":
      return shell(
        "Careers · UniEraX",
        "Hiring at UniEraX is opening soon — honest status only, with zero invented roles or fake listings.",
        <CareersPage
          onContact={() => onPage("contact")}
          onWaitlist={() => onSection("waitlist")}
        />,
      );
    case "contact":
      return shell(
        "Contact",
        "One form for everything — a project, a service, a partnership, a research question or a hiring inquiry. This is the only contact form on the UniEraX website; every other Contact link on the site brings you here, and every message is emailed directly to the founder at zeshanzahid202@gmail.com and saved in his admin panel.",
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-3 body-copy">
            <p>
              Email:{" "}
              <a href={`mailto:${FOUNDER.email}`} className="font-bold text-[#ffc300] underline decoration-[rgba(255,195,0,0.4)] underline-offset-4">
                {FOUNDER.email}
              </a>
            </p>
            <p>
              LinkedIn:{" "}
              <a href={FOUNDER.linkedin} target="_blank" rel="noreferrer" className="font-bold text-[#ffc300] underline decoration-[rgba(255,195,0,0.4)] underline-offset-4">
                {FOUNDER.name} on LinkedIn
              </a>{" "}
              — the founder's verified profile.
            </p>
            <p>
              Portfolio:{" "}
              <a href={FOUNDER.portfolio} target="_blank" rel="noreferrer" className="font-bold text-[#ffc300] underline decoration-[rgba(255,195,0,0.4)] underline-offset-4">
                Zeshan's portfolio
              </a>
            </p>
            <p>{FOUNDER.location}</p>
            <p className="text-sm">
              Only verified links are shown here — the founder's own
              LinkedIn, portfolio and email. No other social account is
              linked until the founder verifies it himself.
            </p>
          </div>
          <ContactForm />
        </div>,
      );
    case "team":
      return shell(
        "Team Panel",
        "UniEraX is founder-led today: one sun at the centre, divisions on their orbits, and real members added from the admin panel as they join — never invented.",
        <TeamSection />,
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
        <PolicyPage page={page} />,
      );
  }
}
