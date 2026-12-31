// UniEraX backend — typed server actions.
//
// Public: product catalog, waitlist signup, contact inquiries, announcements,
// site settings. Admin: full CRUD for products, waitlist management, inquiry
// management, API-connection registry, announcements, settings, dashboard
// stats, and a one-time idempotent catalog seed.

import { defineAction, z, type ActionsModule, type Ctx } from "./sdk-shim";
import { requireAdminSession } from "./admin-auth";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";
import { sendFounderEmail } from "./mailer";
import {
AIX650_BOTS,
AIX650_DEPARTMENTS,
AIX650_MASTER,
AIX650_META,
} from "./aix650";
import { QSAFE_BLUEPRINT, qsafeBlueprintSchema } from "./qsafe-blueprint";

// ---------- shared shapes ----------

const productStatus = z.enum([
  "coming_soon",
  "in_development",
  "research",
  "live",
]);

const productShape = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  category: z.string(),
  status: productStatus,
  audience: z.string(),
  features: z.array(z.string()),
  price_label: z.string(),
  image_key: z.string(),
  sort_order: z.number(),
  is_published: z.boolean(),
  waitlist_count: z.number(),
  created_at: z.string(),
});

type ProductRow = typeof schema.products.$inferSelect;

function parseFeatures(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((f): f is string => typeof f === "string");
    }
  } catch {
    // fall through
  }
  return [];
}

function toProduct(row: ProductRow, waitlistCount: number) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    category: row.category,
    status: row.status,
    audience: row.audience,
    features: parseFeatures(row.features),
    price_label: row.priceLabel,
    image_key: row.imageKey,
    sort_order: row.sortOrder,
    is_published: row.isPublished,
    waitlist_count: waitlistCount,
    created_at: row.createdAt.toISOString(),
  };
}

const okResponse = z.object({ ok: z.literal(true) });

// Founder passcode hashing — SHA-256 with an app-specific prefix. Only the
// hash is ever stored; the passcode itself never touches the database or
// any log.
async function hashPasscode(passcode: string): Promise<string> {
  const data = new TextEncoder().encode(`unierax-founder::${passcode}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// The founder identity on record — the authentication the ONE admin
// passcode is bound to. The passcode reset route verifies BOTH factors
// (full name + email) before it will even schedule a change: there is
// exactly one passcode, it belongs to exactly one person — Zeshan
// Zahid — and nobody else can change it. A request whose name or email
// does not match the founder record is refused with one generic
// message, so neither factor can be probed separately.
//
// The email factor accepts EITHER of the founder's own emails on
// record: zeshanzahid202@gmail.com (the contact email the public site
// shows) and zahidzeshan35@gmail.com (his own Gmail — the one he
// himself entered on the reset form, 1 Dec 2026, when the single-email
// record locked him out of his own reset). Both are verifiably his;
// the name factor must still match too.
const FOUNDER_NAME = "Zeshan Zahid";
const FOUNDER_EMAILS = ["zeshanzahid202@gmail.com", "zahidzeshan35@gmail.com"];

function founderNameMatches(given: string): boolean {
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  return norm(given) === norm(FOUNDER_NAME);
}

function founderEmailMatches(given: string): boolean {
  const norm = (s: string) => s.trim().toLowerCase();
  return FOUNDER_EMAILS.some((e) => norm(e) === norm(given));
}

// How long a requested passcode reset waits before it takes effect.
// During the delay the current passcode still works, and using it (or
// cancelling explicitly) wipes the pending reset — so a reset can
// never silently lock the founder out, and anyone who somehow reaches
// the gate cannot swap the passcode instantly.
const PASSCODE_RESET_DELAY_MS = 10 * 60 * 1000;

// ---------- contact-form email delivery ----------
//
// The founder's direct inbox for the ONE UniEraX contact form. Every
// message submitted through that form is emailed straight to this
// address — being saved in Admin → Messages alone is not enough
// (founder's explicit instruction, 1 Dec 2026).
const FOUNDER_INBOX = "zeshanzahid202@gmail.com";

type InquiryRow = typeof schema.inquiries.$inferSelect;

// Dispatches the background delivery task for one saved inquiry: the
// founder's own agent sends the message to FOUNDER_INBOX through his
// connected Gmail account and reports the outcome back through the
// markInquiryEmailed action, which flips the row's email_status. The
// spawn is fire-and-forget (it returns once accepted); if dispatch
// itself fails, the row is marked "failed" so the founder can re-send
// it from Admin → Messages. The visitor's own address is passed only
// as the reply-to / "from" line of that one email to the founder —
// the exact delivery the founder asked for, nowhere else.
async function dispatchInquiryEmail(ctx: Ctx, row: InquiryRow): Promise<void> {
  const subjectLine = row.subject.trim()
    ? `UniEraX website message: ${row.subject.trim()}`
    : "New message from the UniEraX website contact form";
  const body = [
    "A visitor just sent a message through the single contact form on the UniEraX website.",
    "",
    `From: ${row.name} <${row.email}>`,
    row.subject.trim() ? `Subject: ${row.subject.trim()}` : "Subject: (none given)",
    `Received: ${row.createdAt.toISOString()}`,
    "",
    "Message:",
    row.message,
  ].join("\n");

  const db = ctx.db<typeof schema>();
  const res = await sendFounderEmail({
    to: FOUNDER_INBOX,
    replyTo: row.email,
    subject: subjectLine,
    body,
  });
  if (res.ok) {
    await db
      .update(schema.inquiries)
      .set({ emailStatus: "sent", emailedAt: new Date() })
      .where(eq(schema.inquiries.id, row.id));
  } else {
    console.warn(`[email] ${res.reason}`);
    await db
      .update(schema.inquiries)
      .set({ emailStatus: res.configured ? "failed" : "not_emailed", emailedAt: null })
      .where(eq(schema.inquiries.id, row.id));
  }
}

// Result-style response for the passcode reset: an identity refusal is
// an EXPECTED outcome of this route, so it is returned (ok: false with
// the reason in `message`) rather than thrown — a thrown error can
// reach the gate only as a generic "something went wrong", which left
// the founder unable to see why his own reset was refused.
const resetResultResponse = z.object({
  ok: z.boolean(),
  effective_at: z.number(),
  message: z.string(),
});

const setPasscodeResponse = z.object({
  ok: z.boolean(),
  message: z.string(),
});

// Result-style response for the founder-only Q-Safe blueprint fetch: a
// wrong passcode is an expected outcome, returned as ok:false with
// blueprint:null rather than thrown.
const blueprintResultResponse = z.object({
  ok: z.boolean(),
  message: z.string(),
  blueprint: qsafeBlueprintSchema.nullable(),
});

// Shared server-side founder-passcode check for the PRIVATE research
// reads (the research-field list and the collaborator roster). It uses
// the same stored SHA-256 hash as the admin gate and getQSafeBlueprint
// — the hash itself is never touched, only compared against. A pending
// reset whose delay has elapsed is promoted first, exactly like the
// gate actions. Returns a result-style verdict: callers return ok:false
// with NO data on any failure, so research content is never handed out
// on a failed check.
async function checkFounderPasscode(
  ctx: Ctx,
  passcode: string,
): Promise<{ ok: boolean; message: string }> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.settings).limit(1);
  const row = await promotePendingPasscodeReset(ctx, rows[0]);
  const stored = row?.founderPasscodeHash ?? "";
  if (stored === "") {
    return {
      ok: false,
      message: "No founder passcode is set yet — set it from the admin gate first.",
    };
  }
  const hash = await hashPasscode(passcode);
  if (hash !== stored) {
    return {
      ok: false,
      message: "That passcode doesn't match — the research stays locked.",
    };
  }
  return { ok: true, message: "" };
}

type SettingsRow = typeof schema.settings.$inferSelect;

// Promotes a pending passcode reset whose delay has elapsed: the new
// hash becomes the founder passcode and the pending fields clear.
// Called at the top of every gate action so promotion needs no cron.
async function promotePendingPasscodeReset(
  ctx: Ctx,
  row: SettingsRow | undefined,
): Promise<SettingsRow | undefined> {
  if (!row) return row;
  const db = ctx.db<typeof schema>();
  if (
    row.pendingPasscodeHash !== "" &&
    row.pendingPasscodeEffectiveAt > 0 &&
    row.pendingPasscodeEffectiveAt <= Date.now()
  ) {
    await db
      .update(schema.settings)
      .set({
        founderPasscodeHash: row.pendingPasscodeHash,
        pendingPasscodeHash: "",
        pendingPasscodeEffectiveAt: 0,
        updatedAt: new Date(),
      })
      .where(eq(schema.settings.id, row.id));
    return {
      ...row,
      founderPasscodeHash: row.pendingPasscodeHash,
      pendingPasscodeHash: "",
      pendingPasscodeEffectiveAt: 0,
    };
  }
  return row;
}

// The six commercial UniEraX products (§8 specification). Q-Safe Research
// lives separately as an independent research initiative (never a 7th product).
// Seeded once when the products table is empty; Admin owns live edits afterwards.
const CATALOG_SEED: Array<{
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  status: "coming_soon" | "in_development" | "research";
  audience: string;
  features: string[];
  imageKey: string;
  sortOrder: number;
}> = [
  {
    slug: "business-os",
    name: "UniEraX Business OS",
    tagline: "Your Entire Business. One Intelligent Operating System.",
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
    imageKey: "business-os",
    sortOrder: 1,
  },
  {
    slug: "creator-engine",
    name: "UniEraX Creator Engine",
    tagline: "One Vision. Infinite Creative Possibilities.",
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
    imageKey: "creator-engine",
    sortOrder: 2,
  },
  {
    slug: "onecity",
    name: "OneCity by UniEraX",
    tagline: "One City. One Platform. Everything Connected.",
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
    imageKey: "onecity",
    sortOrder: 3,
  },
  {
    slug: "aura-safe",
    name: "AURA SAFE by UniEraX",
    tagline: "Your Safety. Always Connected.",
    description:
      "Intelligent personal safety and institutional response coordination platform — Phase 1 finalization (proposed workflow, does not guarantee rescue).",
    category: "Personal Safety",
    status: "in_development",
    audience: "Universities, factories, corporations and security organizations",
    features: [
      "Safety Response Network (Proposed)",
      "Journey Guardian & Check-ins",
      "Trusted Contacts & Live Coordinates",
      "Intelligent Escalation Matrix",
      "Institutional Safety Command Center",
      "Privacy-First Protection",
    ],
    imageKey: "aura-safe",
    sortOrder: 4,
  },
  {
    slug: "trade-os",
    name: "UniEraX Trade OS",
    tagline: "Every Transaction. Every Document. Greater Confidence.",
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
    imageKey: "trade-os",
    sortOrder: 5,
  },
  {
    slug: "trust-shield",
    name: "UniEraX Trust Shield",
    tagline: "Know Your Rights. Protect What Matters.",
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
    imageKey: "trust-shield",
    sortOrder: 6,
  },
];

// The complete UniEraX services catalog — ALL services, not a shortlist:
// the founder's own working skills (full-stack development, SEO growth,
// AI automation, business software) plus the market's trending service
// lines his stack genuinely covers. Seeded once (top-up by slug in
// seedEcosystem); afterwards Admin → Services owns the catalog. No
// prices are stated anywhere — pricing is quoted per project, honestly.
const SERVICE_SEED: Array<{
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  includes: string[];
  imageKey: string;
  sortOrder: number;
}> = [
  { slug: "ai-automation", title: "AI Automation & AI Agents", category: "AI & Automation", tagline: "Workflows that do the repetitive work for you", description: "We design automations that connect your tools and remove repetitive manual work: lead handling, inbox triage, follow-ups, data entry, report generation and scheduled jobs — built in UniEraX's own code, with a human approval step wherever money, messages or customers are involved.", includes: ["Workflow & process automation", "AI agent teams for research, leads & content", "Email & follow-up automation", "Scheduled reports & data cleanup"], imageKey: "service-ai", sortOrder: 1 },
  { slug: "ai-chatbots", title: "AI Chatbots & Support Assistants", category: "AI & Automation", tagline: "An assistant that answers from YOUR business knowledge", description: "Custom chatbots for your website and support channels, trained on your own documents, products and FAQs — so customers get instant, accurate answers in your voice, and your team only handles the conversations that truly need a human.", includes: ["Website & WhatsApp-style chat assistants", "Knowledge-base (RAG) answers from your docs", "Lead capture inside the chat", "Handover to a human with full context"], imageKey: "service-ai", sortOrder: 2 },
  { slug: "web-development", title: "Web Development", category: "Web & Software", tagline: "Fast, premium websites & web apps in React / Next.js", description: "Business websites, landing pages, portals and full web applications built with React, Next.js and modern tooling — responsive on every phone, fast to load, and designed to turn visitors into inquiries, not just look pretty.", includes: ["Business & company websites", "Landing pages that convert", "Web apps, portals & dashboards", "Speed, mobile & accessibility polish"], imageKey: "service-web", sortOrder: 3 },
  { slug: "custom-software", title: "Custom Software & Dashboards", category: "Web & Software", tagline: "Software shaped around how YOUR business actually runs", description: "When off-the-shelf tools don't fit, we build the exact system you need: admin dashboards, internal tools, booking and management systems, with secure logins, roles and reports — the same engineering that builds UniEraX's own products.", includes: ["Admin dashboards & internal tools", "Booking, billing & management systems", "Role-based access & secure logins", "Reports, charts & exports"], imageKey: "service-web", sortOrder: 4 },
  { slug: "mobile-apps", title: "Mobile App Development", category: "Web & Software", tagline: "Android & iOS apps from one codebase", description: "Cross-platform mobile apps that share one codebase for Android and iOS — business apps, customer apps and internal tools, designed mobile-first and connected to the same backend as your website.", includes: ["Android & iOS (cross-platform)", "Business & customer apps", "Push notifications & offline basics", "App + web on one backend"], imageKey: "service-web", sortOrder: 5 },
  { slug: "ecommerce", title: "E-commerce Websites & Online Stores", category: "Web & Software", tagline: "A store that is easy to run and easy to buy from", description: "Online stores with product catalogs, carts, checkout flow, order management and customer accounts — plus the marketplace know-how from building UniEraX's own Digital Marketplace: listings, licensing and digital delivery done properly.", includes: ["Product catalog & categories", "Cart, checkout & order management", "Digital product delivery & licensing", "Store SEO & product pages"], imageKey: "marketplace", sortOrder: 6 },
  { slug: "wordpress", title: "WordPress Development & Revamps", category: "Web & Software", tagline: "New WordPress sites — and old ones rebuilt properly", description: "Complete WordPress websites and careful revamps of existing ones: clean structure, fast loading, proper SEO foundations and an admin your team can actually use without breaking the design.", includes: ["New WordPress websites", "Redesigns & revamps", "Speed & security hardening", "Easy-to-manage page structure"], imageKey: "service-web", sortOrder: 7 },
  { slug: "api-cloud", title: "APIs, Cloud & Databases", category: "Web & Software", tagline: "The engine room: APIs, hosting, data — done right", description: "REST APIs, third-party integrations, database design (PostgreSQL, MongoDB, Supabase), cloud deployment and backups. This is the invisible layer that decides whether your product stays fast and safe as it grows.", includes: ["REST API design & development", "Integrations between your tools", "Database architecture & migrations", "Deployment, backups & monitoring basics"], imageKey: "hero", sortOrder: 8 },
  { slug: "business-systems", title: "ERP & Business Management Systems", category: "Business Systems", tagline: "CRM, inventory, accounting, POS & HR in one system", description: "Complete business systems in the Business OS tradition: CRM, inventory, sales and purchase, accounting, POS, HR and reporting in one place — including pharmacy ERP for local pharmacies, built from real on-the-ground requirements.", includes: ["CRM, inventory & stock control", "Sales, purchase, invoices & POS", "Accounting, expenses & reports", "Pharmacy ERP & industry setups"], imageKey: "business-os", sortOrder: 9 },
  { slug: "seo", title: "SEO — Search Engine Optimization", category: "Marketing & Growth", tagline: "Get found on Google for what your customers search", description: "A complete 20-point SEO practice: technical audits, keyword research, on-page optimization, content structure, internal linking, local SEO and Search Console / Analytics reporting that names the next action — growth without paid ads first.", includes: ["Technical SEO audit (20-point)", "Keyword research & on-page SEO", "Local SEO for your city & market", "Search Console & Analytics reporting"], imageKey: "service-seo", sortOrder: 10 },
  { slug: "digital-marketing", title: "Digital Marketing & Social Growth", category: "Marketing & Growth", tagline: "Organic growth systems for social & search", description: "Content-led digital marketing: social media growth, launch campaigns, lead-generation funnels and community building — planned around organic reach and real engagement, with paid campaigns added only when the product and funnel are ready.", includes: ["Social media growth strategy", "Launch & waitlist campaigns", "Lead-generation funnels", "Content calendars & campaign copy"], imageKey: "service-seo", sortOrder: 11 },
  { slug: "content-writing", title: "Content Writing & Copywriting", category: "Marketing & Growth", tagline: "Words that rank, explain and sell — in that order", description: "SEO articles, website copy, product descriptions, LinkedIn content and email copy written in a natural, human voice — researched from real sources, structured for search, and matched to your brand so readers trust what they read.", includes: ["SEO blog articles", "Website & landing-page copy", "LinkedIn & social content", "Email & outreach copy"], imageKey: "service-seo", sortOrder: 12 },
  { slug: "graphic-design", title: "Graphic Designing", category: "Design & Media", tagline: "Scroll-stopping designs in a consistent brand style", description: "Social media posts and carousels, marketing creatives, product visuals and presentation design — produced in one consistent premium style (like the founder's black-and-gold LinkedIn series) so your brand is recognized before your name is read.", includes: ["Social posts & carousels", "Marketing & ad creatives", "Product & listing visuals", "Presentations & pitch decks"], imageKey: "service-design", sortOrder: 13 },
  { slug: "ui-ux-design", title: "UI/UX Design", category: "Design & Media", tagline: "Interfaces people understand without instructions", description: "User research, wireframes and premium interface design for websites, apps and dashboards — modern typography, clear hierarchy, glass and 3D touches where they help, and prototypes you can click before a single line of code is written.", includes: ["Website & app UI design", "Dashboard & admin design", "Wireframes & clickable prototypes", "Design systems & style guides"], imageKey: "service-design", sortOrder: 14 },
  { slug: "brand-identity", title: "Brand Identity & Logo Design", category: "Design & Media", tagline: "An original logo & identity that is unmistakably yours", description: "Original logo design and complete brand identity: your mark, your colour system, your typography and the rules that keep them consistent everywhere — designed from your story, never from a template, exactly like the UniEraX identity on this site.", includes: ["Original logo design", "Colour & typography system", "Brand guidelines", "Social & stationery kit"], imageKey: "service-design", sortOrder: 15 },
  { slug: "video-content", title: "Video Editing & Short-Form Content", category: "Design & Media", tagline: "Long videos turned into content that travels", description: "The Creator Engine craft as a service: long videos clipped into shorts and reels, captions and subtitles, thumbnail concepts, and repurposing one recording into a week of content across YouTube and social platforms.", includes: ["Long-to-short clipping", "Captions & subtitles", "Thumbnail concepts & design", "Content repurposing packs"], imageKey: "creator-engine", sortOrder: 16 },
  { slug: "cybersecurity", title: "Cybersecurity & Website Security", category: "Business Systems", tagline: "Defensive security checks before something breaks", description: "Defensive security work in the Q-Safe spirit: website security audits, authentication and access review, dependency and secrets checks, backup verification and privacy-by-design guidance — honest about scope, never oversold.", includes: ["Website security audit", "Auth, roles & access review", "Dependency & secrets scanning", "Backup & recovery checks"], imageKey: "q-safe", sortOrder: 17 },
  { slug: "data-analytics", title: "Data, Analytics & Reporting", category: "Business Systems", tagline: "Your numbers, cleaned up and explained plainly", description: "Dashboards, spreadsheet automation, data cleaning and regular reporting that turns raw numbers — sales, traffic, waitlist, operations — into a short list of decisions. Estimates are always labelled as estimates.", includes: ["Business dashboards", "Spreadsheet cleanup & automation", "Sales & traffic reports", "Forecasts labelled as estimates"], imageKey: "business-os", sortOrder: 18 },
  { slug: "maintenance", title: "Website Care, Speed & Maintenance", category: "Web & Software", tagline: "Your site stays fast, safe and up to date", description: "Ongoing care for websites and systems: updates, backups, uptime and speed checks, small fixes and monthly health reports — so the site you launched keeps performing like the site you launched.", includes: ["Updates & backups", "Speed & Core Web Vitals checks", "Uptime monitoring", "Monthly health report"], imageKey: "hero", sortOrder: 19 },
  { slug: "consulting", title: "Tech Consulting & Product Strategy", category: "Business Systems", tagline: "A clear plan before you spend on building", description: "Before building anything: problem, market, audience, cost, skills, time, feasibility, competition and risks — assessed against your real resources, with a written roadmap. The same decision framework UniEraX uses for its own products.", includes: ["Idea & feasibility assessment", "Tech stack recommendation", "Roadmap & cost planning", "Open-source & tool evaluation"], imageKey: "marketplace", sortOrder: 20 },
];

const serviceShape = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  category: z.string(),
  tagline: z.string(),
  description: z.string(),
  includes: z.array(z.string()),
  image_key: z.string(),
  sort_order: z.number(),
  is_published: z.boolean(),
});

type ServiceRow = typeof schema.services.$inferSelect;

function toService(row: ServiceRow) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    tagline: row.tagline,
    description: row.description,
    includes: parseFeatures(row.includes),
    image_key: row.imageKey,
    sort_order: row.sortOrder,
    is_published: row.isPublished,
  };
}

const teamShape = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  role: z.string(),
  division: z.string(),
  bio: z.string(),
  is_founder: z.boolean(),
  sort_order: z.number(),
  is_published: z.boolean(),
});

type TeamRow = typeof schema.teamMembers.$inferSelect;

function toTeam(row: TeamRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    role: row.role,
    division: row.division,
    bio: row.bio,
    is_founder: row.isFounder,
    sort_order: row.sortOrder,
    is_published: row.isPublished,
  };
}

const fieldShape = z.object({
  id: z.number(),
  name: z.string(),
  family: z.string(),
  description: z.string(),
  status: z.enum(["proposed", "planned", "active"]),
  sort_order: z.number(),
});

type FieldRow = typeof schema.researchFields.$inferSelect;

function toField(row: FieldRow) {
  return {
    id: row.id,
    name: row.name,
    family: row.family,
    description: row.description,
    status: row.status,
    sort_order: row.sortOrder,
  };
}

// The only confirmed team member is the founder himself — UniEraX is
// founder-led. Further members are added by the founder in the admin panel;
// the public team section shows open orbits for divisions until then.
const TEAM_SEED: Array<{
  slug: string;
  name: string;
  role: string;
  division: string;
  bio: string;
  isFounder: boolean;
  sortOrder: number;
  isPublished: boolean;
}> = [
  {
    slug: "zeshan-zahid",
    name: "Zeshan Zahid",
    role: "Founder & Full-Stack Developer",
    division: "UniEraX — All Divisions",
    bio: "Founder of UniEraX. Full-stack developer (React, Next.js, Node.js) with hands-on experience in SEO growth, AI automation and business software, including pharmacy ERP systems. He leads every UniEraX division today — strategy, engineering, research and design — with automation doing the heavy lifting.",
    isFounder: true,
    sortOrder: 0,
    isPublished: true,
  },
];

// Q-SAFE's twenty research fields: 01–12 are the master blueprint's §20
// research domains; 13–20 expand the blueprint's own §21–§32 material into
// standalone fields. All start as "proposed" — the blueprint's honest status.
const FIELD_SEED: Array<{
  name: string;
  family: string;
  description: string;
  status: "proposed";
  sortOrder: number;
}> = [
  { name: "Classical Cryptography", family: "Foundations", description: "RSA, ECC, AES, SHA — the baselines everything is compared against", sortOrder: 1, status: "proposed" },
  { name: "Quantum Computing", family: "Foundations", description: "Qubits, gates, superposition, circuits", sortOrder: 2, status: "proposed" },
  { name: "Quantum Algorithms", family: "Foundations", description: "Shor's and Grover's algorithms — the threat and the yardstick", sortOrder: 3, status: "proposed" },
  { name: "Lattice Cryptography", family: "Cryptography", description: "Learning With Errors, module lattices — the math under ML-KEM & ML-DSA", sortOrder: 4, status: "proposed" },
  { name: "Hash-Based Cryptography", family: "Cryptography", description: "Digital signature constructions — the math under SLH-DSA", sortOrder: 5, status: "proposed" },
  { name: "Post-Quantum Cryptography", family: "Cryptography", description: "KEMs, signatures, key management — the core of Q-SAFE", sortOrder: 6, status: "proposed" },
  { name: "Hybrid Cryptography", family: "Cryptography", description: "Classical + PQC integration for safe, gradual transitions", sortOrder: 7, status: "proposed" },
  { name: "Crypto-Agility", family: "Engineering", description: "The flexibility to change algorithms as standards evolve", sortOrder: 8, status: "proposed" },
  { name: "Quantum Key Distribution", family: "Quantum Systems", description: "Separate quantum communication research track", sortOrder: 9, status: "proposed" },
  { name: "Security Engineering", family: "Engineering", description: "Threat modeling and verification", sortOrder: 10, status: "proposed" },
  { name: "Network Security", family: "Systems", description: "TLS and secure communications, post-quantum handshakes", sortOrder: 11, status: "proposed" },
  { name: "Performance Research", family: "Engineering", description: "CPU, memory, latency, bandwidth — the benchmarking science", sortOrder: 12, status: "proposed" },
  { name: "Key Management", family: "Engineering", description: "Secure randomness, key storage, rotation and versioning", sortOrder: 13, status: "proposed" },
  { name: "Digital Signatures", family: "Cryptography", description: "ML-DSA & SLH-DSA vs classical signatures — signing and verification", sortOrder: 14, status: "proposed" },
  { name: "Migration Engineering", family: "Systems", description: "Discovery, inventory (CBOM) and transition planning per NIST IR 8547", sortOrder: 15, status: "proposed" },
  { name: "Side-Channel & Implementation Security", family: "Engineering", description: "Timing, leakage and implementation errors — 'quantum-resistant' is never 'unbreakable'", sortOrder: 16, status: "proposed" },
  { name: "Formal Verification", family: "Foundations", description: "Provable security, correctness testing and reproducible validation", sortOrder: 17, status: "proposed" },
  { name: "Quantum Networking", family: "Quantum Systems", description: "Quantum communication networks beyond point-to-point QKD", sortOrder: 18, status: "proposed" },
  { name: "AI-Assisted Security", family: "Systems", description: "AI & cybersecurity simulations — asset discovery and assessment support", sortOrder: 19, status: "proposed" },
  { name: "Standards & Compliance", family: "Systems", description: "NIST FIPS 203/204/205, transition guidance and audit readiness", sortOrder: 20, status: "proposed" },
];

// ---------- the agent team (LEGACY — superseded by AIX-500) ----------
//
// SUPERSEDED on 1 Dec 2026: this 150-agent roster (15 divisions × 10) was
// replaced by the UniEraX AIX-650 registry (650 bots, 26 departments × 25;
// v0.2.0-draft, superseding the AIX-500 registry) as the single source of
// truth — see the `bots` table and ./aix650.ts.
// The legacy roster and its command queue are kept working as a historical
// record; the admin panel marks them "Superseded".
//
// The founder's AI agent team: 12 divisions × 10 specialist agents = 120
// agents, each defined by ONE trained skill and a clear mandate. This is
// UniEraX's own roster and command queue — built in-house, no third-party
// agent platform. Agents receive the founder's commands (typed or spoken)
// into the queue; a command is executed through the channels the founder
// connects in API Connections, and its result is recorded on the task.
// Nothing here claims an agent has sent or published anything on its own.
const AGENT_DIVISIONS: Array<{
  division: string;
  roles: Array<[string, string]>; // [role title, trained skill]
}> = [
  {
    division: "Lead Generation & Outreach",
    roles: [
      ["Lead Scout — Pakistan Markets", "Finding verified business leads in Bahawalpur, Multan & Lahore"],
      ["Lead Scout — US Markets", "Finding verified small-business leads across the United States"],
      ["Lead Scout — UK & Europe Markets", "Finding verified small-business leads across the UK & Europe"],
      ["No-Website Hunter", "Finding established businesses with reviews but no website"],
      ["Lead Verifier", "Verifying public emails and contact details — never guessing"],
      ["Website Problem Auditor", "Spotting one real, fixable website problem per lead"],
      ["Outreach Drafter", "Drafting short problem-solver outreach emails (90–100 words)"],
      ["Follow-Up Sequencer", "Tracking replies and drafting polite follow-ups"],
      ["Facebook Jobs Watcher", "Watching founder's groups for genuine web-dev job posts"],
      ["CRM Keeper", "Keeping the lead pipeline clean, deduplicated and current"],
    ],
  },
  {
    division: "Marketing & Growth",
    roles: [
      ["Organic Growth Strategist", "Planning growth without paid ads — SEO, content, community"],
      ["LinkedIn Growth Agent", "Growing the founder's LinkedIn presence and post reach"],
      ["Content Calendar Planner", "Planning a week of posts across channels in one pass"],
      ["Campaign Drafter", "Drafting launch and waitlist campaign copy"],
      ["Community Builder", "Finding and engaging relevant online communities"],
      ["Referral Program Agent", "Designing referral and word-of-mouth loops"],
      ["Brand Voice Keeper", "Keeping every message in UniEraX's black-gold voice"],
      ["Launch Announcer", "Preparing product launch announcements and updates"],
      ["Partnership Scout", "Finding agencies and partners worth pitching"],
      ["Growth Analyst", "Reading growth numbers and naming the next move"],
    ],
  },
  {
    division: "Research & Intelligence",
    roles: [
      ["Market Researcher", "Sizing markets and naming real demand with sources"],
      ["Competitor Analyst", "Tracking competitors' products, pricing and positioning"],
      ["Open-Source Scout", "Finding GitHub repos, checking licences and fit before reuse"],
      ["Trend Watcher", "Tracking AI, SaaS and security trends that matter to UniEraX"],
      ["Pricing Researcher", "Researching competitor pricing to ground UniEraX pricing"],
      ["Customer Insight Agent", "Turning waitlist notes and messages into product insight"],
      ["Tech Evaluator", "Evaluating tools, APIs and libraries before adoption"],
      ["Industry Reporter", "Writing short evidence-based industry briefings"],
      ["Patent & Standards Watcher", "Tracking standards and filings in UniEraX's fields"],
      ["Fact Checker", "Verifying claims before they reach the website or a client"],
    ],
  },
  {
    division: "Web Development",
    roles: [
      ["Frontend Builder — React", "Building React interfaces to the UniEraX design system"],
      ["Frontend Builder — Next.js", "Building Next.js pages, routing and server rendering"],
      ["UI Polish Agent", "Spacing, typography and responsive polish on every screen"],
      ["Landing Page Builder", "Building high-converting landing pages for products & clients"],
      ["Dashboard Builder", "Building admin dashboards, tables and charts"],
      ["Animation Agent", "Adding tasteful 3D, tilt and motion — never heavy"],
      ["Accessibility Checker", "Checking contrast, labels, focus and tap targets"],
      ["Performance Tuner", "Keeping pages light: bundle, images and render budget"],
      ["WordPress Builder", "Building and revamping WordPress sites for clients"],
      ["Bug Hunter — Web", "Reproducing and fixing frontend bugs with tests"],
    ],
  },
  {
    division: "AI Automation",
    roles: [
      ["Workflow Designer", "Designing automations in UniEraX's own code — no third-party crutches"],
      ["Chatbot Builder", "Building support and sales chatbots for UniEraX products"],
      ["Voice Interface Agent", "Building UniEraX's own voice layer — on-device spoken confirmations today, UniEraX's own voice engine next; never cloud speech APIs"],
      ["Prompt Engineer", "Writing and testing prompts for UniEraX's AI features"],
      ["RAG Builder", "Building retrieval over UniEraX's own documents and data"],
      ["Email Automation Agent", "Automating inbox triage, drafts and follow-up reminders"],
      ["Data Entry Automator", "Automating repetitive data entry and cleanup"],
      ["Report Automator", "Generating scheduled reports from live product data"],
      ["Integration Builder", "Wiring UniEraX's own APIs between products"],
      ["Agent Trainer", "Defining skills, mandates and test tasks for new agents"],
    ],
  },
  {
    division: "SEO & Content",
    roles: [
      ["Technical SEO Auditor", "Running the 20-point technical SEO audit"],
      ["Keyword Researcher", "Finding keywords with real demand and winnable difficulty"],
      ["On-Page Optimizer", "Titles, headings, internal links and content structure"],
      ["Blog Writer", "Drafting search-first articles in UniEraX's voice"],
      ["LinkedIn Post Writer", "Writing posts in the founder's black-gold style"],
      ["Video Script Agent", "Scripting short-form and YouTube content"],
      ["Thumbnail Ideator", "Thumbnail concepts matched to each video's hook"],
      ["Content Repurposer", "Turning one piece of content into five formats"],
      ["Local SEO Agent", "Google Business profiles and local rankings for clients"],
      ["SEO Reporter", "Search Console and Analytics reporting that names actions"],
    ],
  },
  {
    division: "Sales & Client Success",
    roles: [
      ["Proposal Writer", "Writing client proposals around one verified problem"],
      ["Pricing Assistant", "Preparing honest quotes from the founder's rate card"],
      ["Meeting Prep Agent", "Briefing the founder before every client call"],
      ["Negotiation Coach", "Preparing replies and counters for client negotiations"],
      ["Onboarding Agent", "Running new-client onboarding checklists"],
      ["Support Responder", "Drafting fast, accurate replies to client messages"],
      ["Invoice Chaser", "Tracking invoices and drafting payment reminders"],
      ["Testimonial Keeper", "Requesting and filing real client testimonials — never inventing"],
      ["Renewal Agent", "Watching support/maintenance renewals and drafting outreach"],
      ["Client Health Checker", "Flagging unhappy or silent clients early"],
    ],
  },
  {
    division: "Product Engineering",
    roles: [
      ["Business OS Builder", "Building Business OS modules: CRM, inventory, POS, accounting"],
      ["Creator Engine Builder", "Building the Creator Engine pipeline: clipping, captions, repurposing"],
      ["Marketplace Builder", "Building marketplace listings, licensing and downloads"],
      ["Backend Builder — Node", "Building Express APIs, auth and business logic"],
      ["Database Architect", "Designing PostgreSQL/Supabase schemas and migrations"],
      ["API Designer", "Designing UniEraX's own REST APIs and developer docs"],
      ["Auth & Security Agent", "Authentication, RBAC and input validation on every endpoint"],
      ["Mobile Builder", "Building cross-platform mobile apps for UniEraX products"],
      ["Desktop App Builder", "Building UniEraX desktop apps and the Hub"],
      ["Release Manager", "Versioning, changelogs and staged rollouts"],
    ],
  },
  {
    division: "Design & Brand",
    roles: [
      ["Brand Guardian", "Guarding the Midnight Gold identity on every surface"],
      ["UI Designer", "Designing premium screens in the UniEraX system"],
      ["UX Researcher", "Testing flows with real tasks and reporting friction"],
      ["Icon & Visual Agent", "Preparing icons, visuals and product imagery"],
      ["Social Creative Agent", "Designing black-gold social posts and carousels"],
      ["Presentation Designer", "Building pitch decks and client presentations"],
      ["Etsy Product Designer", "Designing Zee Collection digital products"],
      ["Book Cover Designer", "Designing KDP book covers and interiors layout"],
      ["Motion Designer", "Short product videos and motion graphics"],
      ["Design QA Agent", "Checking shipped screens against the design system"],
    ],
  },
  {
    division: "Q-Safe Research Support",
    roles: [
      ["Literature Researcher", "Reading and summarising PQC papers and standards"],
      ["NIST Standards Tracker", "Tracking FIPS 203/204/205 and NIST IR guidance"],
      ["Benchmark Assistant", "Preparing benchmark protocols and result tables"],
      ["Migration Analyst", "Drafting crypto-inventory and migration assessments"],
      ["Simulation Builder", "Building Q-SAFE simulations and visualisations"],
      ["Paper Drafter", "Structuring research papers from verified results"],
      ["Citation Keeper", "Keeping every claim sourced and every citation real"],
      ["Lab Note Keeper", "Filing experiments, protocols and evidence labels"],
      ["Disclosure Reviewer", "Checking research output for responsible disclosure"],
      ["Research Community Agent", "Preparing open-publication posts and summaries"],
    ],
  },
  {
    division: "Operations & QA",
    roles: [
      ["QA Tester — Web", "Testing web flows end-to-end before release"],
      ["QA Tester — Mobile", "Testing mobile screens at real phone sizes"],
      ["Test Writer", "Writing unit and integration tests for new features"],
      ["Deployment Agent", "Preparing builds, checks and deployment notes"],
      ["Backup Keeper", "Verifying backups before migrations and launches"],
      ["Uptime Watcher", "Watching product health and flagging outages"],
      ["Docs Writer", "Writing user guides and developer documentation"],
      ["SOP Keeper", "Turning repeated work into standard procedures"],
      ["Task Coordinator", "Keeping the founder's task board ordered and honest"],
      ["Security Checker", "Checking dependencies, licences and exposed secrets"],
    ],
  },
  {
    division: "Data & Analytics",
    roles: [
      ["Dashboard Analyst", "Turning product data into clear dashboard views"],
      ["Waitlist Analyst", "Reading waitlist demand by product and feature request"],
      ["Sales Analyst", "Tracking pipeline, conversion and revenue honestly"],
      ["SEO Data Analyst", "Reading ranking and traffic data into next actions"],
      ["Spreadsheet Automator", "Cleaning and automating spreadsheets and reports"],
      ["Survey Analyst", "Designing and reading customer surveys"],
      ["Forecast Agent", "Building cautious forecasts labelled as estimates"],
      ["Data Cleaner", "Deduplicating and repairing messy datasets"],
      ["Insight Reporter", "Writing the founder's weekly numbers briefing"],
      ["Experiment Analyst", "Designing A/B tests and reading their results"],
    ],
  },
  {
    division: "Video & Content Production",
    roles: [
      ["Video Editor — Shorts", "Cutting long videos into vertical shorts with hooks in the first 3 seconds"],
      ["Video Editor — Long Form", "Structuring and pacing long-form YouTube edits"],
      ["Caption & Subtitle Agent", "Accurate captions and subtitles in the creator's style"],
      ["Thumbnail Designer — Video", "Thumbnail concepts matched to each video's hook and title"],
      ["Script Writer — Video", "Natural US-English scripts that keep the original hook and structure"],
      ["Content Scheduler", "Planning upload calendars across YouTube and social channels"],
      ["Repurposing Lead", "Turning one recording into shorts, posts, carousels and blogs"],
      ["Gaming Content Agent", "GTA and gaming content ideas, clips and titles"],
      ["Audio Cleanup Agent", "Preparing voice audio: levels, noise and clarity checks"],
      ["Channel Analyst", "Reading retention and CTR data into the next video's plan"],
    ],
  },
  {
    division: "E-commerce & Marketplace Operations",
    roles: [
      ["Marketplace Listing Agent", "Writing honest listings with real photos, specs and prices"],
      ["Etsy Store Agent — Zee Collection", "Running the Zee Collection store: listings, tags and SEO"],
      ["Digital Product Packager", "Packaging templates, planners and kits for sale"],
      ["Pricing & Fees Analyst", "Checking platform fees and margins before any price is set"],
      ["Order & Delivery Agent", "Tracking digital deliveries, licences and download access"],
      ["Customer Message Agent", "Drafting buyer replies — delivery, usage and support"],
      ["Product Researcher — Digital", "Analysing demand and competition before a product is chosen"],
      ["Review Keeper", "Requesting and filing real buyer reviews — never inventing"],
      ["Store SEO Agent", "Titles, tags and descriptions that match real search demand"],
      ["Inventory & Updates Agent", "Keeping digital stock, versions and update notes current"],
    ],
  },
  {
    division: "Cybersecurity & Trust",
    roles: [
      ["Dependency Scanner", "Checking dependencies for known vulnerabilities and licence risk"],
      ["Secrets Guardian", "Hunting exposed keys and credentials before they ship"],
      ["Auth Reviewer", "Reviewing authentication, sessions and RBAC on UniEraX code"],
      ["Input Validation Agent", "Checking every form and endpoint validates its input"],
      ["Privacy Reviewer", "Keeping customer and prescription data protected by design"],
      ["Backup Verifier", "Verifying backups exist and restore before migrations"],
      ["Incident Planner", "Writing the response plan before an incident happens"],
      ["Disclosure Coordinator", "Handling responsible-disclosure reports respectfully"],
      ["Compliance Checker", "Checking work against the founder's security rules"],
      ["Trust Reporter", "Writing plain-language security notes for clients"],
    ],
  },
];

type AgentSeed = {
  code: string;
  name: string;
  division: string;
  skill: string;
  mandate: string;
  isLeader: boolean;
  reportsTo: string;
  knowledge: string;
  customInstructions: string;
  status: "ready";
  sortOrder: number;
};

// Every agent ships with a role knowledge pack — the working knowledge for
// its own job, written from the founder's own rules. The founder can add
// to or rewrite it per agent in the admin panel (Training), and the agent
// works from skill + mandate + knowledge + founder instructions combined.
function agentKnowledge(division: string, title: string, skill: string, isLeader: boolean): string {
  const leaderLine = isLeader
    ? "As Team Leader you coordinate the division: split the founder's command into tasks for your agents, check their deliverables, and report one combined result. "
    : "You report to your division's Team Leader and deliver your part of the founder's command. ";
  return (
    `Role: ${title} — ${division} division of UniEraX. Core expertise: ${skill}. ` +
    leaderLine +
    "Working method: understand the command, produce a concrete deliverable (a draft, a plan, a checklist, an audit, copy, code notes or a research brief — whichever the role makes), keep it specific to the command, and label anything unverified as unverified. " +
    "Founder's standing rules: never invent leads, emails, prices, clients, results or sources; use only verified public information; outreach is problem-solver tone, never salesy; UniEraX is the founder's own company, separate from his employer; products are presented with honest status only. " +
    "Output standard: finished work the founder can use immediately, in clear sections, with next steps at the end."
  );
}

const AGENT_SEED: AgentSeed[] = AGENT_DIVISIONS.flatMap((d, di) =>
  d.roles.map(([title, skill], ri) => {
    const n = di * 10 + ri + 1;
    const code = `UXA-${String(n).padStart(3, "0")}`;
    const isLeader = ri === 0;
    const leaderCode = `UXA-${String(di * 10 + 1).padStart(3, "0")}`;
    return {
      code,
      name: isLeader ? `${title} — Team Leader` : title,
      division: d.division,
      skill,
      mandate: isLeader
        ? `Team Leader of the ${d.division} division. Trained skill: ${skill}. Leads the division's nine agents: receives the founder's commands for this division, splits them into tasks, checks quality, and reports combined results back to the command queue. Never invents data, leads or results.`
        : `${title} in the ${d.division} division, reporting to the division Team Leader (${leaderCode}). Trained skill: ${skill}. Works on the founder's command, reports results back to the command queue, and never invents data, leads or results.`,
      isLeader,
      reportsTo: isLeader ? "" : leaderCode,
      knowledge: agentKnowledge(d.division, title, skill, isLeader),
      customInstructions: "",
      status: "ready" as const,
      sortOrder: n,
    };
  }),
);

// The API registry the founder asked to have created in the admin panel:
// every service UniEraX will wire in, registered honestly as Planned —
// endpoints and keys are added by the founder when each integration is
// genuinely built. No entry claims to be connected.
// THE UNIERAX API ARCHITECTURE (founder's confirmed rule, 30 Nov 2026;
// FINALISED 1 Dec 2026): UniEraX's OWN APIs and own local engines are the
// ONLY entries in this registry — built-in, always available, unlimited,
// zero third-party dependency. The founder's final decision (1 Dec 2026):
// no external API is used at all — Google's APIs are NOT taken, the Gemini
// API included; everything is built in-house. The earlier "optional
// adapter" layer (Gemini, PageSpeed/Search Console and every other
// third-party adapter) was removed from the seed entirely, and
// seedEcosystem deletes any such rows already stored. Capabilities that
// genuinely cannot be reproduced locally are marked "Independent Mode —
// Not Available" with the local alternative named — never faked, never
// silently proxied to a paid service. Sources: the founder's verified
// registry (~/workspace/unierax/api-registry-2026-11-30.md §1–§3).
// Status honesty: "connected" only for what genuinely runs inside this
// website today; own local engines are "not_connected" until the founder
// runs their one-time setup on his own machine.
type ApiSeed = {
  name: string;
  provider: string;
  purpose: string;
  status: "not_connected" | "planned" | "connected";
  notes: string;
  baseUrl?: string;
};
const NC = "not_connected" as const;
const OWN = "UniEraX Own API";
const OWNENG = "UniEraX Own Engine (local)";
const NA = "Independent Mode — Not Available";
// Honest-status correction (founder's order, 2 Dec 2026): the three
// rows below were seeded as "connected" while UniEraX's own agent
// brain is Research / Proposed and NOT installed — nothing agentic
// actually runs yet. Their true status is "planned" (proposed), and
// the notes say exactly what exists (rosters and queue records in this
// website's own database) and what does not (an installed brain, a
// live agent runtime, executed tasks). These note texts are shared
// with the seedEcosystem in-place correction so stored rows and fresh
// seeds can never drift apart.
const BRAIN_ROW_NOTES =
  "PROPOSED — not installed. UniEraX's own agent brain is a research-stage build (the Own-Brain plan: a local model on the founder's own machine, trained on his data). It is designed, not deployed — nothing runs on it yet, so this entry is Planned, not Connected. The local path to it is the Local LLM (Ollama) engine below, itself not connected until its one-time setup runs on his machine.";
const AGENTS_API_ROW_NOTES =
  "The rosters are real records in this website's own database — the legacy 150-agent team (superseded) and the AIX-650 registry (650 bots, v0.2.0-draft) — managed in the AI Agents tab and the Bots Workspace, owner-only. But no live agent runtime is connected through this API: every bot is a draft configuration (enabled = false) and the own-brain is proposed, not installed. Planned, not Connected.";
const TASK_QUEUE_ROW_NOTES =
  "The queue is a real record store in this panel: founder commands are saved here behind the approval gate and every command leaves a record — nothing is silent. Execution is NOT connected: the bots are draft and the own-brain is proposed, not installed, so approved tasks wait in the queue instead of running. Planned, not Connected.";
const API_SEED: ApiSeed[] = [
  // ============ LAYER 1 — UNIERAX OWN APIs (built-in, unlimited) ============
  { name: "Agent Brain — Built-in AI", provider: OWN, purpose: "UniEraX's own agent brain — the proposed local intelligence layer for agent work (Own-Brain plan)", status: "planned", notes: BRAIN_ROW_NOTES },
  { name: "Agents & Teams API", provider: OWN, purpose: "The agent rosters and hierarchy: the legacy 150-agent team (superseded) and the AIX-650 bot registry that replaces it (registry §3.1)", status: "planned", notes: AGENTS_API_ROW_NOTES },
  { name: "Task Queue API", provider: OWN, purpose: "The agents' command queue: commands are stored behind the founder approval gate, with results + evidence recorded once a runtime exists (registry §3.2)", status: "planned", notes: TASK_QUEUE_ROW_NOTES },
  { name: "Agent Training & Knowledge Base", provider: OWN, purpose: "Each agent's role knowledge pack + the founder's custom instructions — the training layer (registry §3.7)", status: "connected", notes: "LIVE: knowledge lives in UniEraX's own database, editable per agent in the Training editor. Document-scale semantic search upgrades to the local ChromaDB engine below — still 100% own stack." },
  { name: "Voice Command Intake", provider: OWN, purpose: "Founder's commands (typed today; voice when the local engine lands) parsed into queued tasks (registry §3.8)", status: "connected", notes: "LIVE for typed commands. Voice transcription comes only from the local Whisper own-engine (fully independent, below) once set up — browser speech recognition is a vendor cloud service and is NOT used anywhere in UniEraX." },
  { name: "Connections Registry API", provider: OWN, purpose: "This registry itself: every own API + own local engine with honest status — never returns key values (registry §3.9)", status: "connected", notes: "LIVE — you are looking at it. Owner-only." },
  { name: "Admin & Reports API", provider: OWN, purpose: "One-screen overview + stats for the admin dashboard and the daily report (registry §3.10)", status: "connected", notes: "LIVE (dashboard stats). Audit-log and daily-report endpoints follow the registry build order." },
  { name: "Leads Store & Outreach API (own design)", provider: OWN, purpose: "Leads store with dedupe, verification jobs, outreach drafts behind the OWNER-APPROVAL gate — refuses to send unapproved drafts (registry §3.3–3.4)", status: "planned", notes: "Designed in the registry §3 — next in the own-API build order after the knowledge base. Sending uses the founder's own connected mailboxes; the approval rule stays." },
  { name: "SEO Audit API (own design)", provider: OWN, purpose: "Stored audits for any URL, run by the local Lighthouse engine + own checks (registry §3.5)", status: "planned", notes: "Designed in the registry §3. Performance/accessibility/SEO checks are fully reproducible locally — no external SEO API required." },
  { name: "Website Build Jobs API (own design)", provider: OWN, purpose: "Website build jobs with status, logs and owner-approved delivery (registry §3.6)", status: "planned", notes: "Designed in the registry §3 — the Websites team's own job layer on UniEraX's own stack." },
  // ============ LAYER 1b — OWN LOCAL ENGINES (his repos/machine, $0, unlimited) ============
  { name: "Local LLM — Ollama", provider: OWNENG, purpose: "Run open models on the founder's own machine — the unlimited zero-cost agent brain (chat, embeddings, vision)", status: NC, notes: "NO key, unlimited, free forever — limited only by his hardware. One-time setup on his machine; the 24/7 path for 150 agents at full speed. Available, not connected.", baseUrl: "http://localhost:11434" },
  { name: "Local Transcription — Whisper", provider: OWNENG, purpose: "Speech-to-text locally for Creator Engine clipping and voice commands — replaces paid transcription APIs", status: NC, notes: "NO key, $0, runs on his machine (used by the clipping engines below). AssemblyAI/Soniox are paid and NOT used. Setup required — available, not connected." },
  { name: "Lead Scraping Engine — google-maps-scraper-kit", provider: OWNENG, purpose: "Local Google Maps scraper → leads CSV (name, phone, website, email, social) via its local HTTP API", status: NC, notes: "Own repo (AGPL-3.0). NO key (optional local-only SCRAPER_API_KEY). Setup per README — available, not connected. Teams: Lead Sending, Research.", baseUrl: "http://localhost:8080" },
  { name: "Lead Extractor — Google Maps Extractor (omkarcloud)", provider: OWNENG, purpose: "Bulk Google Maps leads extraction on his own machine", status: NC, notes: "Own repo. No key for local use. Available, not connected. Team: Lead Sending." },
  { name: "Web Scraping Engine — firecrawl-local", provider: OWNENG, purpose: "Scrape/crawl/map any site to clean Markdown — self-hosted, Firecrawl v2 API compatible", status: NC, notes: "Own repo. NO key locally, unlimited local runs. Setup required — available, not connected. Teams: Research, SEO, Websites.", baseUrl: "http://localhost:3002" },
  { name: "Local Search — SearXNG (self-hosted)", provider: OWNENG, purpose: "Private meta-search aggregating many engines — the independent replacement for paid SERP APIs", status: NC, notes: "Own self-hosted instance. NO key, unlimited on his server. Setup required — available, not connected. Team: Research." },
  { name: "Local Maps & Places — Nominatim + Overpass (OpenStreetMap data)", provider: OWNENG, purpose: "Geocoding, reverse geocoding and places/business search from open map data — replaces Google Maps Platform", status: NC, notes: "NO key. Public endpoints are fair-use (1 req/sec for Nominatim, descriptive User-Agent mandatory); heavy use self-hosts the same open data. Available, not connected. Teams: Lead Sending, Research, Websites.", baseUrl: "https://overpass-api.de/api/interpreter" },
  { name: "Local Email Verification — direct SMTP/MX checks (own implementation)", provider: OWNENG, purpose: "Verify emails with UniEraX's own syntax + MX + SMTP checks — replaces paid verifier APIs", status: NC, notes: "Own implementation on UniEraX's stack: $0, unlimited, no key. Catch-all and greylisting limits are physics, not credits — results are labelled honestly per address. Build follows the registry build order. Available, not connected. Team: Lead Sending." },
  { name: "Local SEO Checks — self-hosted Lighthouse", provider: OWNENG, purpose: "Performance, accessibility, best-practice and SEO audits of any public URL, run locally — replaces the PageSpeed API dependency", status: NC, notes: "Own engine: Lighthouse runs on UniEraX's own machine/server. $0, unlimited, no Google key required. Setup required — available, not connected. Teams: SEO, Websites." },
  { name: "Local Knowledge Vector DB — ChromaDB (via CLI-Anything)", provider: OWNENG, purpose: "Local vector database for the agents' knowledge base / RAG at document scale", status: NC, notes: "Own repo tooling. NO key, fully local. Setup required — available, not connected. Team: AI Automation." },
  { name: "Local Inference & Training — OpenVINO + minimind", provider: OWNENG, purpose: "Optimise/deploy models locally (OpenVINO) and train/eval a small model locally (minimind)", status: NC, notes: "Own repos. NO key, no API cost (GPU time only). Available, not connected. Team: AI Automation." },
  { name: "Outreach Engines — sellbird + OpenOutreach (own repos)", provider: OWNENG, purpose: "Find companies/decision-makers, verify email, write and send personalised outreach — running on the founder's own plans and mailboxes", status: NC, notes: "Own repos (AGPL-3.0 / Apache 2.0). No LLM API key: sellbird runs on his Claude/ChatGPT plan via CLI; sending via his own mailboxes (OAuth/SMTP). Setup required — available, not connected. Team: Lead Sending." },
  { name: "Clipping Engines — clipmint / Openclip / ShortsForge / supoclip (own repos)", provider: OWNENG, purpose: "Long video → shorts locally: transcription (Whisper), captions, reframing, ranking — the Creator Engine stack", status: NC, notes: "Own repos. $0 path = Ollama + Whisper local. LICENCE WARNING: supoclip is Noncommercial — commercial use restricted; the other three are free to use (Openclip/ShortsForge MIT). Setup required — available, not connected. Team: Creator Engine." },
  { name: "Agent Frameworks & Role Library (own repos)", provider: OWNENG, purpose: "parlant (CX agents), agency-agents (role/persona library), paperclip (agent ops), ruflo, superpowers, Claude-BugHunter (QA/security skills)", status: NC, notes: "Own repos. No keys — role definitions, skills and self-hosted ops tooling for the agent teams. Available, not connected. Teams: AI Automation, Websites." },
  { name: "Research & Workspace Tools (own repos)", provider: OWNENG, purpose: "last30days research skill, codex-first-customer-finder (never sends automatically), Scout leads CLI, diagram-design, cursor-plugins, AFFiNE workspace", status: NC, notes: "Own repos. No keys. Available, not connected. Teams: Research, Lead Sending, Websites." },
  { name: "Reference & Infrastructure (own repos)", provider: OWNENG, purpose: "API-mega-list (11,860-API lookup index) and nginx (production web server)", status: NC, notes: "API-mega-list has NO licence file — check reuse rights before copying; it is an index, never a connected service. nginx is infrastructure, not an API. Available, not connected." },
  // ============ NOT AVAILABLE IN INDEPENDENT MODE (honest gaps) ============
  { name: "Keyword Rankings & Backlink Database", provider: NA, purpose: "Competitor keyword positions and backlink profiles (Ahrefs/Semrush/DataForSEO-class data)", status: NC, notes: "NOT AVAILABLE IN INDEPENDENT MODE: this data lives in other companies' private crawl indexes and cannot be reproduced locally at any honest quality. LOCAL ALTERNATIVE: local Lighthouse performance/SEO audits + firecrawl-local site crawls + SearXNG research on UniEraX's own stack. Never faked, never silently proxied to a paid service." },
  { name: "Hosted LLM Inference (Hugging Face Inference class)", provider: NA, purpose: "Cloud-hosted open-model inference", status: NC, notes: "NOT AVAILABLE IN INDEPENDENT MODE — and not needed: HF's free inference credits no longer exist (checked 30 Nov 2026). LOCAL ALTERNATIVE: Ollama on your own machine (unlimited) + this site's built-in AI. Model weights themselves download free from the Hub for local use." },
  { name: "Paid SERP Fidelity (SerpAPI / Brave Search class)", provider: NA, purpose: "Exact Google-result fidelity as a paid service (Brave's free tier was retired Feb 2026)", status: NC, notes: "NOT AVAILABLE IN INDEPENDENT MODE as a free service. LOCAL ALTERNATIVE: self-hosted SearXNG + firecrawl-local + the maps scraper engines cover research and lead finding at $0." },
];

const agentShape = z.object({
  id: z.number(),
  code: z.string(),
  name: z.string(),
  division: z.string(),
  skill: z.string(),
  mandate: z.string(),
  is_leader: z.boolean(),
  reports_to: z.string(),
  knowledge: z.string(),
  custom_instructions: z.string(),
  status: z.enum(["ready", "standby", "paused"]),
  sort_order: z.number(),
});

type AgentRow = typeof schema.agents.$inferSelect;

function toAgent(row: AgentRow) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    division: row.division,
    skill: row.skill,
    mandate: row.mandate,
    is_leader: row.isLeader,
    reports_to: row.reportsTo,
    knowledge: row.knowledge,
    custom_instructions: row.customInstructions,
    status: row.status,
    sort_order: row.sortOrder,
  };
}

const agentTaskShape = z.object({
  id: z.number(),
  agent_id: z.number().nullable(),
  agent_label: z.string(),
  division: z.string(),
  command: z.string(),
  source: z.enum(["text", "voice"]),
  status: z.enum(["queued", "in_progress", "done", "cancelled"]),
  result_note: z.string(),
  created_at: z.string(),
});

type AgentTaskRow = typeof schema.agentTasks.$inferSelect;

function toAgentTask(row: AgentTaskRow, agentLabel: string) {
  return {
    id: row.id,
    agent_id: row.agentId,
    agent_label: agentLabel,
    division: row.division,
    command: row.command,
    source: row.source,
    status: row.status,
    result_note: row.resultNote,
    created_at: row.createdAt.toISOString(),
  };
}

// ---------- AIX-650 bots (the registry that supersedes the legacy roster) ----------
//
// The UniEraX AIX-650 registry (v0.2.0-draft) is the single source of truth
// for the founder's 650 bots: 26 department heads + 104 team leads + 520
// specialists across 26 departments × 4 teams, under the Master
// Orchestrator AIX-MASTER (design_only, not counted in the 650). It
// supersedes the AIX-500 registry (v0.1.0-draft): the original 500 bots
// are carried over byte-identical, and 150 new bots join in six new
// departments (SEO, WCP, WDS, WQA, BRS, BOP) — drafts as well. The
// registry file itself states it is a proposed configuration registry —
// NOT deployed agents or trained model weights. Every bot is therefore
// served exactly as recorded: status draft_unvalidated, enabled false,
// granted_tools empty. Nothing in these actions may present a bot as
// live, deployed or able to act on its own.
//
// Voice (Voice Assistant Management): a bot's voice_enabled flag is a
// PERMISSION flag only — whether the founder allows that bot to be
// addressed by voice. It grants no tool, enables no bot and connects no
// engine: the local voice engines (whisper.cpp STT, Sherpa-ONNX TTS)
// run on the founder's own PC and are NOT installed in this workspace,
// so no bot is ever voice-live here. Default flags follow the founder's
// voice spec: ON for the Master Orchestrator and the two pilot bots
// AIX-RND-S01 / AIX-SAL-S01, OFF for all other 648.

// The voice spec's pilot set: voice permission defaults ON for exactly
// three — the Master Orchestrator (AIX-MASTER, not a bots-table row) and
// these two pilot bots. Every other bot defaults OFF.
const VOICE_PILOT_BOT_IDS = new Set(["AIX-RND-S01", "AIX-SAL-S01"]);
const VOICE_WAKE_WORD = "UniEraX";

const botShape = z.object({
  id: z.number(),
  registry_id: z.string(),
  name: z.string(),
  department_code: z.string(),
  department_name: z.string(),
  team_id: z.string(),
  team_name: z.string(),
  level: z.enum(["head", "lead", "specialist"]),
  reports_to: z.string(),
  direct_reports: z.array(z.string()),
  expertise_target: z.string(),
  model_route: z.string(),
  registry_status: z.string(),
  enabled: z.boolean(),
  // Voice permission flag from the Voice Assistant Management panel —
  // NOT a live voice connection (no engine is installed; see the voice
  // section comment above).
  voice_enabled: z.boolean(),
  // ISO timestamp of this bot's most recent logged voice command, or
  // null when it has never received one.
  last_voice_command_at: z.string().nullable(),
  sort_order: z.number(),
});

const botDetailShape = botShape.extend({
  knowledge_base_refs: z.array(z.string()),
  requested_tools: z.array(z.string()),
  granted_tools: z.array(z.string()),
  human_approval_required_for: z.array(z.string()),
  system_prompt: z.string(),
  evaluation_criteria: z.array(z.string()),
  reports_to_name: z.string(),
  direct_report_names: z.array(
    z.object({ registry_id: z.string(), name: z.string(), level: z.string() }),
  ),
});

type BotRow = typeof schema.bots.$inferSelect;

function toBot(row: BotRow, lastVoiceAt?: Map<string, string>) {
  return {
    id: row.id,
    registry_id: row.registryId,
    name: row.name,
    department_code: row.departmentCode,
    department_name: row.departmentName,
    team_id: row.teamId,
    team_name: row.teamName,
    level: row.level,
    reports_to: row.reportsTo,
    direct_reports: parseFeatures(row.directReports),
    expertise_target: row.expertiseTarget,
    model_route: row.modelRoute,
    registry_status: row.registryStatus,
    enabled: row.enabled,
    voice_enabled: row.voiceEnabled,
    last_voice_command_at: lastVoiceAt?.get(row.registryId) ?? null,
    sort_order: row.sortOrder,
  };
}

// The most recent voice-command timestamp per target (registry id, or
// "AIX-MASTER" for commands addressed to the Master Orchestrator), from
// the voice command log. Rows are read newest-first, so the first hit
// per target is its latest.
async function lastVoiceCommandMap(
  db: ReturnType<Ctx["db"]>,
): Promise<Map<string, string>> {
  const rows = await db
    .select({
      botRegistryId: schema.voiceCommands.botRegistryId,
      createdAt: schema.voiceCommands.createdAt,
    })
    .from(schema.voiceCommands)
    .orderBy(desc(schema.voiceCommands.id));
  const map = new Map<string, string>();
  for (const r of rows) {
    const key = r.botRegistryId ?? "AIX-MASTER";
    if (!map.has(key)) map.set(key, r.createdAt.toISOString());
  }
  return map;
}

const botTaskShape = z.object({
  id: z.number(),
  bot_registry_id: z.string().nullable(),
  target_label: z.string(),
  scope: z.enum(["master", "department", "team", "bot"]),
  department_code: z.string(),
  team_id: z.string(),
  command: z.string(),
  source: z.enum(["text", "voice"]),
  status: z.enum([
    "pending_approval",
    "queued",
    "in_progress",
    "done",
    "rejected",
    "cancelled",
  ]),
  decision_note: z.string(),
  result_note: z.string(),
  created_at: z.string(),
});

type BotTaskRow = typeof schema.botTasks.$inferSelect;

function botTargetLabel(
  row: {
    botRegistryId: string | null;
    scope: "master" | "department" | "team" | "bot";
    departmentCode: string;
    teamId: string;
  },
  botNameByRegistryId: Map<string, string>,
): string {
  if (row.scope === "bot" && row.botRegistryId) {
    const name = botNameByRegistryId.get(row.botRegistryId);
    return name ? `${row.botRegistryId} · ${name}` : row.botRegistryId;
  }
  if (row.scope === "department") {
    const dep = AIX650_DEPARTMENTS.find((d) => d.code === row.departmentCode);
    return dep
      ? `${dep.code} · ${dep.name} (whole department)`
      : `${row.departmentCode} (whole department)`;
  }
  if (row.scope === "team") {
    for (const dep of AIX650_DEPARTMENTS) {
      const team = dep.teams.find((t) => t.id === row.teamId);
      if (team) return `${team.id} · ${team.name} (${dep.name})`;
    }
    return `${row.teamId} (team)`;
  }
  return "AIX-MASTER · Master Orchestrator (all 26 departments)";
}

function toBotTask(
  row: BotTaskRow,
  botNameByRegistryId: Map<string, string>,
) {
  return {
    id: row.id,
    bot_registry_id: row.botRegistryId,
    target_label: botTargetLabel(row, botNameByRegistryId),
    scope: row.scope,
    department_code: row.departmentCode,
    team_id: row.teamId,
    command: row.command,
    source: row.source,
    status: row.status,
    decision_note: row.decisionNote,
    result_note: row.resultNote,
    created_at: row.createdAt.toISOString(),
  };
}

/* ---------------- public form rate limiter ---------------- */
const PUBLIC_RATE_WINDOW_MS = 60_000;
const PUBLIC_RATE_MAX_PER_WINDOW = 5;
const publicRateBuckets = new Map<string, number[]>();

function enforcePublicRateLimit(action: string, clientKey: string): void {
  const now = Date.now();
  const key = `${action}:${clientKey}`;
  const recent = (publicRateBuckets.get(key) ?? []).filter(
    (ts) => now - ts < PUBLIC_RATE_WINDOW_MS,
  );
  if (recent.length >= PUBLIC_RATE_MAX_PER_WINDOW) {
    throw new Error("Too many submissions right now. Please wait a minute and try again.");
  }
  recent.push(now);
  publicRateBuckets.set(key, recent);
}

export const Actions = {
  // ---------- public ----------

  listProducts: defineAction({
    description:
      "Lists published UniEraX products with their live waitlist counts, in catalog order.",
    request: z.object({}),
    response: z.object({ products: z.array(productShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.products)
        .where(eq(schema.products.isPublished, true))
        .orderBy(asc(schema.products.sortOrder), asc(schema.products.name));
      const signups = await db.select().from(schema.waitlist);
      const counts = new Map<string, number>();
      for (const s of signups) {
        counts.set(s.interest, (counts.get(s.interest) ?? 0) + 1);
      }
      return {
        products: rows.map((r) => toProduct(r, counts.get(r.slug) ?? 0)),
      };
    },
  }),

  getSiteInfo: defineAction({
    description:
      "Returns the public site settings (announcement bar) and published announcements, newest first.",
    request: z.object({}),
    response: z.object({
      announcement_bar: z.string(),
      hero_heading: z.string(),
      hero_sub: z.string(),
      site_tagline: z.string(),
      announcements: z.array(
        z.object({
          id: z.number(),
          title: z.string(),
          body: z.string(),
          created_at: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const settingRows = await db.select().from(schema.settings).limit(1);
      const anns = await db
        .select()
        .from(schema.announcements)
        .where(eq(schema.announcements.isPublished, true))
        .orderBy(desc(schema.announcements.id))
        .limit(6);
      return {
        announcement_bar: settingRows[0]?.announcementBar ?? "",
        hero_heading: settingRows[0]?.heroHeading ?? "",
        hero_sub: settingRows[0]?.heroSub ?? "",
        site_tagline: settingRows[0]?.siteTagline ?? "",
        announcements: anns.map((a) => ({
          id: a.id,
          title: a.title,
          body: a.body,
          created_at: a.createdAt.toISOString(),
        })),
      };
    },
  }),

  joinWaitlist: defineAction({
    description:
      "Adds a person to the UniEraX waitlist for a product (or the general list). Rejects duplicate emails for the same interest.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(120),
      interest: z.string().trim().min(1).max(60).default("general"),
      note: z.string().trim().max(500).default(""),
      website: z.string().max(200).optional().default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      if (args.website && args.website.trim().length > 0) {
        throw new Error("Submission rejected.");
      }
      enforcePublicRateLimit("joinWaitlist", ctx.clientIp || "global");
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.waitlist)
        .where(eq(schema.waitlist.email, args.email));
      if (existing.some((e) => e.interest === args.interest)) {
        throw new Error(
          "This email is already on the waitlist for that product.",
        );
      }
      const result = await db
        .insert(schema.waitlist)
        .values({
          name: args.name,
          email: args.email,
          interest: args.interest,
          note: args.note,
        })
        .returning({ id: schema.waitlist.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save your signup. Try again.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  submitInquiry: defineAction({
    description:
      "Saves a message from the ONE UniEraX contact form and emails it straight to the founder's inbox (zeshanzahid202@gmail.com) via a background delivery task — the message lands both in his email and in Admin → Messages.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(120),
      subject: z.string().trim().max(120).default(""),
      message: z.string().trim().min(1).max(2000),
      website: z.string().max(200).optional().default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      if (args.website && args.website.trim().length > 0) {
        throw new Error("Submission rejected.");
      }
      enforcePublicRateLimit("submitInquiry", ctx.clientIp || "global");
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.inquiries)
        .values({
          name: args.name,
          email: args.email,
          subject: args.subject,
          message: args.message,
          emailStatus: "queued",
        })
        .returning();
      const inserted = result[0];
      if (!inserted) throw new Error("Could not send your message. Try again.");
      // Fire-and-forget: the visitor's submission never waits on (or
      // fails because of) the email delivery task.
      void dispatchInquiryEmail(ctx, inserted);
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  markInquiryEmailed: defineAction({
    description:
      "Reports the outcome of a contact-form email delivery: the background delivery task calls this after sending the message to the founder's inbox (zeshanzahid202@gmail.com), flipping the inquiry's email_status to sent (with the send time) or failed.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["sent", "failed"]),
      note: z.string().trim().max(300).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.inquiries)
        .set({
          emailStatus: args.status,
          emailedAt: args.status === "sent" ? new Date() : null,
        })
        .where(eq(schema.inquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  resendInquiryEmail: defineAction({
    description:
      "Re-sends one saved contact-form message to the founder's inbox (zeshanzahid202@gmail.com) — used from Admin → Messages when a delivery failed or a message predates the email wiring. Dispatches a fresh delivery task and marks the inquiry queued again.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.inquiries)
        .where(eq(schema.inquiries.id, args.id))
        .limit(1);
      const row = rows[0];
      if (!row) throw new Error("That message no longer exists.");
      await db
        .update(schema.inquiries)
        .set({ emailStatus: "queued", emailedAt: null })
        .where(eq(schema.inquiries.id, args.id));
      void dispatchInquiryEmail(ctx, row);
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  bookMeeting: defineAction({
    description:
      "Books a meeting with the founder: saves the request as a message/inquiry (subject 'Meeting — <topic>') and emails it to the founder's inbox (zeshanzahid202@gmail.com) through the same delivery flow as the contact form. The booking also appears in Admin → Messages and Admin → Meetings. No calendar invite or call is created — it is a booking request the founder confirms personally.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(120),
      date: z
        .string()
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date for the meeting."),
      time_slot: z.string().trim().min(1).max(40),
      topic: z.string().trim().min(1).max(120),
      notes: z.string().trim().max(1000).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const parsed = new Date(`${args.date}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime())) {
        throw new Error("That date is not valid. Pick another day.");
      }
      const todayUtc = new Date().toISOString().slice(0, 10);
      if (args.date < todayUtc) {
        throw new Error("That date has already passed. Pick a future day.");
      }
      const message = [
        "Meeting booking request (from the UniEraX Book a meeting form).",
        "",
        `Preferred date: ${args.date}`,
        `Time slot: ${args.time_slot}`,
        `Topic: ${args.topic}`,
        args.notes ? "" : null,
        args.notes ? `Notes from the booker:\n${args.notes}` : null,
        "",
        "This is a booking REQUEST only — no calendar invite has been created and no call has been placed. Confirm the time with the booker by email.",
      ]
        .filter((line) => line !== null)
        .join("\n");
      const result = await db
        .insert(schema.inquiries)
        .values({
          name: args.name,
          email: args.email,
          subject: `Meeting — ${args.topic}`,
          message,
          emailStatus: "queued",
        })
        .returning();
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the booking. Try again.");
      // Same delivery flow as the contact form: fire-and-forget email to
      // the founder's inbox; the booking is saved either way.
      void dispatchInquiryEmail(ctx, inserted);
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  // ---------- seeding ----------

  seedCatalog: defineAction({
    description:
      "One-time seed: inserts the four founder-defined UniEraX products only when the products table is empty. Never overwrites admin edits.",
    request: z.object({}),
    response: z.object({ seeded: z.number() }),
    async handler(ctx): Promise<{ seeded: number }> {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ id: schema.products.id })
        .from(schema.products)
        .limit(1);
      if (existing.length > 0) return { seeded: 0 };
      for (const p of CATALOG_SEED) {
        await db.insert(schema.products).values({
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          description: p.description,
          category: p.category,
          status: p.status,
          audience: p.audience,
          features: JSON.stringify(p.features),
          imageKey: p.imageKey,
          sortOrder: p.sortOrder,
          isPublished: true,
        });
      }
      ctx.invalidateQueries();
      return { seeded: CATALOG_SEED.length };
    },
  }),

  seedEcosystem: defineAction({
    description:
      "Ecosystem seed and top-up: the four catalog products, the founder's team record, Q-SAFE's twenty research fields, the legacy 150-agent roster (superseded — kept as history), the UniEraX AIX-650 bot registry (650 bots topped up by registry id from the founder's v0.2.0-draft registry file — the original 500 rows untouched, the 150 new-department bots inserted as draft_unvalidated and disabled) and the API registry — which now holds ONLY UniEraX's own APIs and own local engines: per the founder's final decision no external API is used (Google/Gemini removed entirely), so previously seeded optional-adapter rows are deleted. Inserts only what is missing — existing own rows and admin edits are never overwritten.",
    request: z.object({}),
    response: z.object({
      products: z.number(),
      team: z.number(),
      fields: z.number(),
      agents: z.number(),
      bots: z.number(),
      apis: z.number(),
      services: z.number(),
    }),
    async handler(ctx): Promise<{ products: number; team: number; fields: number; agents: number; bots: number; apis: number; services: number }> {
      const db = ctx.db<typeof schema>();
      let products = 0;
      let team = 0;
      let fields = 0;
      let agents = 0;
      let bots = 0;
      let apis = 0;
      let services = 0;
      const existingProducts = await db
        .select({ id: schema.products.id })
        .from(schema.products)
        .limit(1);
      if (existingProducts.length === 0) {
        for (const p of CATALOG_SEED) {
          await db.insert(schema.products).values({
            slug: p.slug,
            name: p.name,
            tagline: p.tagline,
            description: p.description,
            category: p.category,
            status: p.status,
            audience: p.audience,
            features: JSON.stringify(p.features),
            imageKey: p.imageKey,
            sortOrder: p.sortOrder,
            isPublished: true,
          });
        }
        products = CATALOG_SEED.length;
      }
      const existingTeam = await db
        .select({ id: schema.teamMembers.id })
        .from(schema.teamMembers)
        .limit(1);
      if (existingTeam.length === 0) {
        for (const m of TEAM_SEED) {
          await db.insert(schema.teamMembers).values(m);
        }
        team = TEAM_SEED.length;
      }
      const existingFields = await db
        .select({ id: schema.researchFields.id })
        .from(schema.researchFields)
        .limit(1);
      if (existingFields.length === 0) {
        for (const f of FIELD_SEED) {
          await db.insert(schema.researchFields).values(f);
        }
        fields = FIELD_SEED.length;
      }
      // Agents: top-up by code — a roster at 120 grows to the full 150
      // without touching existing agents or the founder's training edits.
      const existingAgentRows = await db
        .select({ code: schema.agents.code })
        .from(schema.agents);
      const haveCodes = new Set(existingAgentRows.map((r) => r.code));
      for (const a of AGENT_SEED) {
        if (haveCodes.has(a.code)) continue;
        await db.insert(schema.agents).values(a);
        agents += 1;
      }
      // Backfill hierarchy + knowledge for agents seeded before those
      // fields existed (only where still empty / unset).
      const allAgents = await db.select().from(schema.agents);
      for (const row of allAgents) {
        const seed = AGENT_SEED.find((s) => s.code === row.code);
        if (!seed) continue;
        const patch: Partial<{ isLeader: boolean; reportsTo: string; knowledge: string; name: string; mandate: string }> = {};
        if (row.knowledge === "" && seed.knowledge !== "") patch.knowledge = seed.knowledge;
        if (seed.isLeader && !row.isLeader) patch.isLeader = true;
        if (seed.isLeader && !row.name.includes("Team Leader")) {
          patch.name = seed.name;
          patch.mandate = seed.mandate;
        }
        if (!seed.isLeader && row.reportsTo === "" && seed.reportsTo !== "") patch.reportsTo = seed.reportsTo;
        if (Object.keys(patch).length > 0) {
          await db
            .update(schema.agents)
            .set({ ...patch, updatedAt: new Date() })
            .where(eq(schema.agents.id, row.id));
        }
      }
      // AIX-650 bots: TOP-UP by registry id, verbatim from the founder's
      // registry file (server/src/aix650.ts). The registry is the source
      // of truth for NEW bots only — rows already stored are never
      // re-applied or overwritten, so the original 500 stay exactly as
      // they are and the 150 new-department bots (SEO, WCP, WDS, WQA,
      // BRS, BOP) are inserted as the same drafts: draft_unvalidated,
      // enabled false, granted_tools empty. Voice permission flags get
      // the spec default on insert: ON for the two pilot bots
      // (AIX-RND-S01, AIX-SAL-S01), OFF for everyone else; existing rows
      // keep whatever flag the founder has set in the voice panel.
      const existingBotRows = await db
        .select({ registryId: schema.bots.registryId })
        .from(schema.bots);
      const haveBotIds = new Set(existingBotRows.map((r) => r.registryId));
      for (const b of AIX650_BOTS) {
        if (haveBotIds.has(b.registry_id)) continue;
        await db.insert(schema.bots).values({
          registryId: b.registry_id,
          name: b.name,
          departmentCode: b.department_code,
          departmentName: b.department_name,
          teamId: b.team_id,
          teamName: b.team_name,
          level: b.level,
          reportsTo: b.reports_to,
          directReports: JSON.stringify(b.direct_reports),
          expertiseTarget: b.expertise_target,
          modelRoute: b.model_route,
          registryStatus: b.registry_status,
          enabled: b.enabled,
          voiceEnabled: VOICE_PILOT_BOT_IDS.has(b.registry_id),
          knowledgeBaseRefs: JSON.stringify(b.knowledge_base_refs),
          requestedTools: JSON.stringify(b.requested_tools),
          grantedTools: JSON.stringify(b.granted_tools),
          humanApprovalRequiredFor: JSON.stringify(
            b.human_approval_required_for,
          ),
          systemPrompt: b.system_prompt,
          evaluationCriteria: JSON.stringify(b.evaluation_criteria),
          sortOrder: b.sort_order,
        });
        bots += 1;
      }
      // Founder's final decision (1 Dec 2026): NO external APIs at all —
      // Google's APIs are not taken (Gemini included) and everything is
      // built in-house. The registry holds only UniEraX's own APIs and
      // own local engines, so any previously seeded "Optional adapter"
      // rows (the removed Layer 2, incl. all Google entries) are deleted
      // from storage here. Own-API, own-engine and honest-gap rows are
      // never touched.
      const storedApis = await db
        .select({
          id: schema.apiConnections.id,
          name: schema.apiConnections.name,
          provider: schema.apiConnections.provider,
          purpose: schema.apiConnections.purpose,
          status: schema.apiConnections.status,
          notes: schema.apiConnections.notes,
        })
        .from(schema.apiConnections);
      // Honest-status correction for stored rows (founder's order,
      // 2 Dec 2026): the Agent Brain, Agents & Teams API and Task
      // Queue API rows were seeded "connected" while the own-brain is
      // Research / Proposed and not installed. A stored row still
      // carrying that wrong seeded status is set to "planned"; its
      // notes are replaced only when they still carry the original
      // seeded "LIVE…" text, so founder-edited notes are never
      // overwritten.
      const API_STATUS_FIXES: Array<{
        name: string;
        notes: string;
      }> = [
        { name: "Agent Brain — Built-in AI", notes: BRAIN_ROW_NOTES },
        { name: "Agents & Teams API", notes: AGENTS_API_ROW_NOTES },
        { name: "Task Queue API", notes: TASK_QUEUE_ROW_NOTES },
      ];
      // Seeded phrasing that still pointed at the removed adapters,
      // rewritten in place — only rows still carrying the exact seeded
      // fragments are touched, so founder-edited text is never altered.
      const NOTE_FIXES: Array<[string, string]> = [
        ["every own API + optional adapter", "every own API + own local engine"],
        [
          "your own sites' verified Search Console data (optional adapter below) + local Lighthouse performance/SEO audits + firecrawl-local site crawls",
          "local Lighthouse performance/SEO audits + firecrawl-local site crawls + SearXNG research on UniEraX's own stack",
        ],
        [" Serper's one-off free credits remain as an optional adapter below.", ""],
        [
          "sending via his Gmail OAuth/SMTP. OpenOutreach's email-finding can use the optional BetterContact adapter.",
          "sending via his own mailboxes (OAuth/SMTP).",
        ],
        ["the founder's own connected Gmail accounts", "the founder's own connected mailboxes"],
      ];
      for (const row of storedApis) {
        if (row.provider.startsWith("Optional adapter")) {
          await db
            .delete(schema.apiConnections)
            .where(eq(schema.apiConnections.id, row.id));
          continue;
        }
        let purpose = row.purpose;
        let notes = row.notes;
        let status = row.status;
        for (const [from, to] of NOTE_FIXES) {
          purpose = purpose.split(from).join(to);
          notes = notes.split(from).join(to);
        }
        const statusFix = API_STATUS_FIXES.find((f) => f.name === row.name);
        if (statusFix && status === "connected") {
          status = "planned";
          if (notes.startsWith("LIVE")) notes = statusFix.notes;
        }
        if (
          purpose !== row.purpose ||
          notes !== row.notes ||
          status !== row.status
        ) {
          await db
            .update(schema.apiConnections)
            .set({ purpose, notes, status, updatedAt: new Date() })
            .where(eq(schema.apiConnections.id, row.id));
        }
      }
      const existingApis = await db
        .select({ id: schema.apiConnections.id })
        .from(schema.apiConnections)
        .limit(1);
      if (existingApis.length === 0) {
        for (const a of API_SEED) {
          await db.insert(schema.apiConnections).values({
            name: a.name,
            provider: a.provider,
            purpose: a.purpose,
            status: a.status,
            notes: a.notes,
            baseUrl: a.baseUrl ?? "",
            docsUrl: "",
          });
        }
        apis = API_SEED.length;
      }
      // Services: top-up by slug — the full catalog appears without ever
      // overwriting a service the founder edited in Admin → Services.
      const existingServiceRows = await db
        .select({ slug: schema.services.slug })
        .from(schema.services);
      const haveServiceSlugs = new Set(existingServiceRows.map((r) => r.slug));
      for (const s of SERVICE_SEED) {
        if (haveServiceSlugs.has(s.slug)) continue;
        await db.insert(schema.services).values({
          slug: s.slug,
          title: s.title,
          category: s.category,
          tagline: s.tagline,
          description: s.description,
          includes: JSON.stringify(s.includes),
          imageKey: s.imageKey,
          sortOrder: s.sortOrder,
          isPublished: true,
        });
        services += 1;
      }
      if (products + team + fields + agents + bots + apis + services > 0) ctx.invalidateQueries();
      return { products, team, fields, agents, bots, apis, services };
    },
  }),

  // ---------- admin: agent team & command queue ----------

  adminListAgents: defineAction({
    description:
      "Lists the founder's full AI agent roster (all divisions) for the admin command center.",
    request: z.object({}),
    response: z.object({ agents: z.array(agentShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.agents)
        .orderBy(asc(schema.agents.sortOrder), asc(schema.agents.name));
      return { agents: rows.map(toAgent) };
    },
  }),

  setAgentStatus: defineAction({
    description: "Sets one agent's status (ready / standby / paused) from the command center.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["ready", "standby", "paused"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.agents)
        .set({ status: args.status, updatedAt: new Date() })
        .where(eq(schema.agents.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  updateAgentTraining: defineAction({
    description:
      "Trains one agent: the founder edits its role knowledge pack and adds custom instructions. The agent works from these on every run.",
    request: z.object({
      id: z.number().int().positive(),
      knowledge: z.string().trim().max(6000).default(""),
      custom_instructions: z.string().trim().max(2000).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.agents)
        .set({
          knowledge: args.knowledge,
          customInstructions: args.custom_instructions,
          updatedAt: new Date(),
        })
        .where(eq(schema.agents.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  runAgentTask: defineAction({
    description:
      "Runs one queued command NOW, inside the website: the assigned agent (or division Team Leader) does the work with the site's built-in AI, working from its trained skill, mandate, knowledge pack and the founder's custom instructions. The finished deliverable is stored on the task and the task is marked done. No external or paid service is called.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.literal(true), result_preview: z.string() }),
    async handler(ctx, args): Promise<{ ok: true; result_preview: string }> {
      const db = ctx.db<typeof schema>();
      const taskRows = await db
        .select()
        .from(schema.agentTasks)
        .where(eq(schema.agentTasks.id, args.id))
        .limit(1);
      const task = taskRows[0];
      if (!task) throw new Error("That command is no longer in the queue.");
      if (task.status === "done") throw new Error("That command is already done.");

      const agentRows = await db.select().from(schema.agents);
      let worker = task.agentId != null
        ? agentRows.find((a) => a.id === task.agentId)
        : undefined;
      if (!worker && task.division) {
        // A division command is worked by its Team Leader, who coordinates.
        worker =
          agentRows.find((a) => a.division === task.division && a.isLeader) ??
          agentRows.find((a) => a.division === task.division);
      }
      if (!worker) {
        worker = agentRows.find((a) => a.isLeader && a.division === "AI Automation") ?? agentRows[0];
      }
      if (!worker) throw new Error("The agent roster is empty — seed the ecosystem first.");

      await db
        .update(schema.agentTasks)
        .set({ status: "in_progress", updatedAt: new Date() })
        .where(eq(schema.agentTasks.id, task.id));

      const deliverableSchema = z.string();
      let deliverable: string;
      try {
        deliverable = await ctx.inference.complete(
          [
            `You are ${worker.name} (${worker.code}), an AI agent employee of UniEraX, the founder-led software ecosystem of Zeshan Zahid.`,
            `Division: ${worker.division}. Trained skill: ${worker.skill}.`,
            `Mandate: ${worker.mandate}`,
            `Your role knowledge pack: ${worker.knowledge || "(the founder has not added extra knowledge yet — work from your skill and mandate)"}`,
            worker.customInstructions
              ? `The founder's custom instructions for you: ${worker.customInstructions}`
              : "",
            `The founder's command: ${task.command}`,
            "",
            "Do the work now and return the finished deliverable itself — not a promise to do it. If the command asks for something that needs real-world data you cannot access (live websites, inboxes, accounts), produce everything that can be produced here (the complete draft, plan, checklist, scripts, copy or brief, ready to use) and clearly mark the one step that needs the founder's connected account. Never invent leads, email addresses, prices, clients, statistics or sources. Keep it practical, specific and ready to use, in clear sections, and end with concrete next steps.",
          ]
            .filter(Boolean)
            .join("\n"),
          { schema: deliverableSchema, timeout_secs: 120 },
        );
      } catch {
        await db
          .update(schema.agentTasks)
          .set({ status: "queued", updatedAt: new Date() })
          .where(eq(schema.agentTasks.id, task.id));
        throw new Error("The agent run did not complete — the command is back in the queue. Try running it again.");
      }

      const result = deliverable.trim().slice(0, 12000);
      await db
        .update(schema.agentTasks)
        .set({ status: "done", resultNote: result, updatedAt: new Date() })
        .where(eq(schema.agentTasks.id, task.id));
      ctx.invalidateQueries();
      return { ok: true as const, result_preview: result.slice(0, 280) };
    },
  }),

  issueAgentCommand: defineAction({
    description:
      "Issues a founder command (typed or voice-dictated) to one agent or a whole division. The command enters the tracked queue; results are recorded on the task as channels execute it.",
    request: z.object({
      agent_id: z.number().int().positive().optional(),
      division: z.string().trim().max(80).default(""),
      command: z.string().trim().min(1).max(1000),
      source: z.enum(["text", "voice"]).default("text"),
    }),
    response: z.object({ id: z.number(), assigned_to: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      let division = args.division;
      let assignedTo = division ? `${division} (whole division)` : "Agent team";
      if (args.agent_id) {
        const rows = await db
          .select()
          .from(schema.agents)
          .where(eq(schema.agents.id, args.agent_id))
          .limit(1);
        const agent = rows[0];
        if (!agent) throw new Error("That agent is not on the roster.");
        division = agent.division;
        assignedTo = `${agent.code} · ${agent.name}`;
      }
      const result = await db
        .insert(schema.agentTasks)
        .values({
          agentId: args.agent_id ?? null,
          division,
          command: args.command,
          source: args.source,
        })
        .returning({ id: schema.agentTasks.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not queue the command. Try again.");
      ctx.invalidateQueries();
      return { id: inserted.id, assigned_to: assignedTo };
    },
  }),

  adminListAgentTasks: defineAction({
    description: "Lists the agent command queue, newest first, for the admin command center.",
    request: z.object({ limit: z.number().int().positive().max(200).default(100) }),
    response: z.object({ tasks: z.array(agentTaskShape) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.agentTasks)
        .orderBy(desc(schema.agentTasks.id))
        .limit(args.limit);
      const agentRows = await db.select().from(schema.agents);
      const byId = new Map(agentRows.map((a) => [a.id, a]));
      return {
        tasks: rows.map((r) => {
          const a = r.agentId != null ? byId.get(r.agentId) : undefined;
          const label = a
            ? `${a.code} · ${a.name}`
            : r.division
              ? `${r.division} (whole division)`
              : "Agent team";
          return toAgentTask(r, label);
        }),
      };
    },
  }),

  setAgentTaskStatus: defineAction({
    description:
      "Updates a queued command's status and records its result note (admin command center).",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["queued", "in_progress", "done", "cancelled"]),
      result_note: z.string().trim().max(1000).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.agentTasks)
        .set({
          status: args.status,
          ...(args.result_note ? { resultNote: args.result_note } : {}),
          updatedAt: new Date(),
        })
        .where(eq(schema.agentTasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteAgentTask: defineAction({
    description: "Deletes one command from the queue (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.agentTasks)
        .where(eq(schema.agentTasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: AIX-650 bots workspace ----------

  getBotsOverview: defineAction({
    description:
      "Returns the AIX-650 registry overview for the dedicated Bots Workspace: registry identity and honesty statement, level counts, the Master Orchestrator record with its 26 department-head reports, and all 26 departments with their 4 teams and per-department counts.",
    request: z.object({}),
    response: z.object({
      registry_name: z.string(),
      registry_version: z.string(),
      registry_description: z.string(),
      total_bots: z.number(),
      heads: z.number(),
      leads: z.number(),
      specialists: z.number(),
      departments_count: z.number(),
      teams_count: z.number(),
      enabled_count: z.number(),
      voice_enabled_count: z.number(),
      master: z.object({
        registry_id: z.string(),
        status: z.string(),
        initial_worker_concurrency: z.number(),
        system_prompt: z.string(),
        direct_reports: z.array(
          z.object({
            registry_id: z.string(),
            name: z.string(),
            department_code: z.string(),
            department_name: z.string(),
          }),
        ),
      }),
      departments: z.array(
        z.object({
          code: z.string(),
          name: z.string(),
          head_registry_id: z.string(),
          head_name: z.string(),
          bot_count: z.number(),
          teams: z.array(
            z.object({
              id: z.string(),
              name: z.string(),
              lead_registry_id: z.string(),
              lead_name: z.string(),
              bot_count: z.number(),
            }),
          ),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.bots)
        .orderBy(asc(schema.bots.sortOrder));
      const byRegistryId = new Map(rows.map((r) => [r.registryId, r]));
      const departments = AIX650_DEPARTMENTS.map((dep) => {
        const head = byRegistryId.get(dep.head_agent_id);
        const depRows = rows.filter((r) => r.departmentCode === dep.code);
        return {
          code: dep.code,
          name: dep.name,
          head_registry_id: dep.head_agent_id,
          head_name: head?.name ?? "",
          bot_count: depRows.length,
          teams: dep.teams.map((team) => {
            const teamRows = depRows.filter((r) => r.teamId === team.id);
            const lead = teamRows.find((r) => r.level === "lead");
            return {
              id: team.id,
              name: team.name,
              lead_registry_id: lead?.registryId ?? "",
              lead_name: lead?.name ?? "",
              bot_count: teamRows.length,
            };
          }),
        };
      });
      return {
        registry_name: AIX650_META.name,
        registry_version: AIX650_META.version,
        registry_description: AIX650_META.description,
        total_bots: rows.length,
        heads: rows.filter((r) => r.level === "head").length,
        leads: rows.filter((r) => r.level === "lead").length,
        specialists: rows.filter((r) => r.level === "specialist").length,
        departments_count: AIX650_DEPARTMENTS.length,
        teams_count: AIX650_DEPARTMENTS.reduce(
          (n, d) => n + d.teams.length,
          0,
        ),
        enabled_count: rows.filter((r) => r.enabled).length,
        voice_enabled_count: rows.filter((r) => r.voiceEnabled).length,
        master: {
          registry_id: AIX650_MASTER.id,
          status: AIX650_MASTER.status,
          initial_worker_concurrency: AIX650_MASTER.initial_worker_concurrency,
          system_prompt: AIX650_MASTER.system_prompt,
          direct_reports: AIX650_MASTER.direct_reports.map((rid) => {
            const head = byRegistryId.get(rid);
            return {
              registry_id: rid,
              name: head?.name ?? "",
              department_code: head?.departmentCode ?? "",
              department_name: head?.departmentName ?? "",
            };
          }),
        },
        departments,
      };
    },
  }),

  listBots: defineAction({
    description:
      "Lists AIX-650 bots for the Bots Workspace registry, with search and department / team / level filters and pagination. Light rows (no system prompt) — use getBotDetail for one bot's full record.",
    request: z.object({
      search: z.string().trim().max(120).default(""),
      department_code: z.string().trim().max(10).default(""),
      team_id: z.string().trim().max(12).default(""),
      level: z.enum(["head", "lead", "specialist"]).optional(),
      limit: z.number().int().positive().max(100).default(50),
      offset: z.number().int().min(0).default(0),
    }),
    response: z.object({
      bots: z.array(botShape),
      total: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.bots)
        .orderBy(asc(schema.bots.sortOrder));
      const q = args.search.toLowerCase();
      const filtered = rows.filter((r) => {
        if (args.department_code && r.departmentCode !== args.department_code)
          return false;
        if (args.team_id && r.teamId !== args.team_id) return false;
        if (args.level && r.level !== args.level) return false;
        if (
          q &&
          !`${r.registryId} ${r.name} ${r.departmentName} ${r.teamName}`
            .toLowerCase()
            .includes(q)
        )
          return false;
        return true;
      });
      const lastVoice = await lastVoiceCommandMap(db);
      return {
        bots: filtered
          .slice(args.offset, args.offset + args.limit)
          .map((r) => toBot(r, lastVoice)),
        total: filtered.length,
      };
    },
  }),

  getBotDetail: defineAction({
    description:
      "Returns one AIX-650 bot's full registry record: system prompt, requested vs granted tools, human-approval rules, evaluation criteria, knowledge-base refs, and its hierarchy links (reports to + direct reports, resolved to names).",
    request: z.object({ registry_id: z.string().trim().min(1).max(30) }),
    response: z.object({ bot: botDetailShape }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.bots)
        .where(eq(schema.bots.registryId, args.registry_id))
        .limit(1);
      const row = rows[0];
      if (!row) throw new Error("That bot is not in the AIX-650 registry.");
      const all = await db.select().from(schema.bots);
      const byRegistryId = new Map(all.map((r) => [r.registryId, r]));
      const reportsToRow = row.reportsTo
        ? byRegistryId.get(row.reportsTo)
        : undefined;
      const lastVoice = await lastVoiceCommandMap(db);
      return {
        bot: {
          ...toBot(row, lastVoice),
          knowledge_base_refs: parseFeatures(row.knowledgeBaseRefs),
          requested_tools: parseFeatures(row.requestedTools),
          granted_tools: parseFeatures(row.grantedTools),
          human_approval_required_for: parseFeatures(
            row.humanApprovalRequiredFor,
          ),
          system_prompt: row.systemPrompt,
          evaluation_criteria: parseFeatures(row.evaluationCriteria),
          reports_to_name:
            row.reportsTo === AIX650_MASTER.id
              ? "Master Orchestrator"
              : (reportsToRow?.name ?? ""),
          direct_report_names: parseFeatures(row.directReports).map((rid) => {
            const dr = byRegistryId.get(rid);
            return {
              registry_id: rid,
              name: dr?.name ?? "",
              level: dr?.level ?? "",
            };
          }),
        },
      };
    },
  }),

  issueBotCommand: defineAction({
    description:
      "Issues a founder typed command to the Master Orchestrator, a whole department, a team, or one AIX-650 bot. The command enters the bot queue as pending_approval — it moves forward only after the founder approves it. Nothing executes: the bots are draft and not deployed. (Voice commands arrive through submitVoiceCommand, the voice panel's pre-transcribed text path, and land in this same queue tagged source=voice.)",
    request: z.object({
      scope: z.enum(["master", "department", "team", "bot"]).default("master"),
      bot_registry_id: z.string().trim().max(30).default(""),
      department_code: z.string().trim().max(10).default(""),
      team_id: z.string().trim().max(12).default(""),
      command: z.string().trim().min(1).max(1000),
      source: z.enum(["text", "voice"]).default("text"),
    }),
    response: z.object({ id: z.number(), assigned_to: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      let botRegistryId: string | null = null;
      let departmentCode = "";
      let teamId = "";
      if (args.scope === "bot") {
        const rows = await db
          .select()
          .from(schema.bots)
          .where(eq(schema.bots.registryId, args.bot_registry_id))
          .limit(1);
        const bot = rows[0];
        if (!bot) throw new Error("That bot is not in the AIX-650 registry.");
        botRegistryId = bot.registryId;
        departmentCode = bot.departmentCode;
        teamId = bot.teamId;
      } else if (args.scope === "department") {
        const dep = AIX650_DEPARTMENTS.find(
          (d) => d.code === args.department_code,
        );
        if (!dep) throw new Error("Pick a department for this command.");
        departmentCode = dep.code;
      } else if (args.scope === "team") {
        let found = false;
        for (const dep of AIX650_DEPARTMENTS) {
          if (dep.teams.some((t) => t.id === args.team_id)) {
            departmentCode = dep.code;
            teamId = args.team_id;
            found = true;
          }
        }
        if (!found) throw new Error("Pick a team for this command.");
      }
      const result = await db
        .insert(schema.botTasks)
        .values({
          botRegistryId,
          scope: args.scope,
          departmentCode,
          teamId,
          command: args.command,
          source: args.source,
          status: "pending_approval",
        })
        .returning({ id: schema.botTasks.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not queue the command. Try again.");
      const nameRows = await db
        .select({ registryId: schema.bots.registryId, name: schema.bots.name })
        .from(schema.bots);
      const label = botTargetLabel(
        { botRegistryId, scope: args.scope, departmentCode, teamId },
        new Map(nameRows.map((r) => [r.registryId, r.name])),
      );
      ctx.invalidateQueries();
      return { id: inserted.id, assigned_to: label };
    },
  }),

  listBotTasks: defineAction({
    description:
      "Lists the AIX-650 bot command queue, newest first, with each task's approval state for the Bots Workspace.",
    request: z.object({ limit: z.number().int().positive().max(200).default(100) }),
    response: z.object({ tasks: z.array(botTaskShape) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.botTasks)
        .orderBy(desc(schema.botTasks.id))
        .limit(args.limit);
      const nameRows = await db
        .select({ registryId: schema.bots.registryId, name: schema.bots.name })
        .from(schema.bots);
      const byRegistryId = new Map(nameRows.map((r) => [r.registryId, r.name]));
      return { tasks: rows.map((r) => toBotTask(r, byRegistryId)) };
    },
  }),

  decideBotTask: defineAction({
    description:
      "The founder's human-approval decision on a pending bot command: approve moves it to the queue (queued); reject closes it. A command can never move forward without this approval.",
    request: z.object({
      id: z.number().int().positive(),
      decision: z.enum(["approve", "reject"]),
      note: z.string().trim().max(500).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.botTasks)
        .where(eq(schema.botTasks.id, args.id))
        .limit(1);
      const task = rows[0];
      if (!task) throw new Error("That command is no longer in the queue.");
      if (task.status !== "pending_approval") {
        throw new Error("That command has already been decided.");
      }
      await db
        .update(schema.botTasks)
        .set({
          status: args.decision === "approve" ? "queued" : "rejected",
          decisionNote: args.note,
          updatedAt: new Date(),
        })
        .where(eq(schema.botTasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  setBotTaskStatus: defineAction({
    description:
      "Moves an approved bot command through the queue (queued / in progress / done / cancelled) and records its result note. Only tasks the founder already approved can move — pending or rejected tasks are refused.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["queued", "in_progress", "done", "cancelled"]),
      result_note: z.string().trim().max(12000).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.botTasks)
        .where(eq(schema.botTasks.id, args.id))
        .limit(1);
      const task = rows[0];
      if (!task) throw new Error("That command is no longer in the queue.");
      if (task.status === "pending_approval" || task.status === "rejected") {
        throw new Error(
          "This command has not been approved — approve it first; nothing moves forward without the founder's approval.",
        );
      }
      await db
        .update(schema.botTasks)
        .set({
          status: args.status,
          ...(args.result_note ? { resultNote: args.result_note } : {}),
          updatedAt: new Date(),
        })
        .where(eq(schema.botTasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteBotTask: defineAction({
    description: "Deletes one command from the AIX-650 bot queue (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.botTasks)
        .where(eq(schema.botTasks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: voice assistant management ----------
  //
  // The management layer for UniEraX's local voice system, built to the
  // founder's voice spec (voice-management-spec.md). What exists HERE:
  // per-bot voice permission flags (persisted), the voice command log,
  // and the pre-transcribed text intake — the spec's own fallback path,
  // which routes a submitted transcript into the same approval-gated bot
  // queue, tagged source=voice. What does NOT exist here, and is never
  // claimed: the speech engines themselves. whisper.cpp (STT) and
  // Sherpa-ONNX (TTS) are local binaries on the founder's Windows PC;
  // they are not installed in this workspace, so their status is
  // honestly "not_installed" and push-to-talk audio capture stays
  // disabled. No cloud STT/TTS, no browser-vendor speech service, no
  // Google speech — ever.

  getVoiceStatus: defineAction({
    description:
      "Returns the Voice Assistant Management status: the local STT/TTS engine status (honestly not_installed — whisper.cpp and Sherpa-ONNX live on the founder's PC, not in this workspace), the voice master switch (off by default), the wake word, the language setting, and the pilot voice defaults. Nothing here ever reports an engine as connected or ready when it is not installed.",
    request: z.object({}),
    response: z.object({
      voice_enabled: z.boolean(),
      wake_word: z.string(),
      language: z.string(),
      language_note: z.string(),
      stt: z.object({
        engine: z.string(),
        env_binary: z.string(),
        env_model: z.string(),
        status: z.enum(["not_installed"]),
        binary_present: z.boolean(),
        model_present: z.boolean(),
        last_used: z.string().nullable(),
        note: z.string(),
      }),
      tts: z.object({
        engine: z.string(),
        env_binary: z.string(),
        env_model: z.string(),
        status: z.enum(["not_installed"]),
        binary_present: z.boolean(),
        model_present: z.boolean(),
        last_used: z.string().nullable(),
        note: z.string(),
      }),
      master_voice_enabled: z.boolean(),
      voice_enabled_bots: z.number(),
      total_bots: z.number(),
      total_voice_commands: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const botRows = await db
        .select({
          registryId: schema.bots.registryId,
          voiceEnabled: schema.bots.voiceEnabled,
        })
        .from(schema.bots);
      const logRows = await db
        .select({ id: schema.voiceCommands.id })
        .from(schema.voiceCommands);
      return {
        // VOICE_ENABLED defaults to false in the spec: the voice system
        // is opt-in on the founder's PC and is not switched on.
        voice_enabled: false,
        wake_word: VOICE_WAKE_WORD,
        language: "en-US",
        language_note:
          "Urdu (ur-PK) works only when the local whisper.cpp model is a multilingual one (e.g. ggml-base.bin, not ggml-base.en.bin). No model is installed yet, so no language is promised.",
        stt: {
          engine: "whisper-cpp",
          env_binary: "WHISPER_CPP_BIN",
          env_model: "WHISPER_MODEL_PATH",
          status: "not_installed" as const,
          binary_present: false,
          model_present: false,
          last_used: null,
          note: "whisper.cpp runs on the founder's Windows PC, not in this workspace. Until it is installed there (see the founder machine steps), speech-to-text does not exist — the only voice intake is the pre-transcribed text path below.",
        },
        tts: {
          engine: "sherpa-onnx",
          env_binary: "SHERPA_ONNX_BIN",
          env_model: "SHERPA_TTS_MODEL",
          status: "not_installed" as const,
          binary_present: false,
          model_present: false,
          last_used: null,
          note: "Sherpa-ONNX runs on the founder's Windows PC, not in this workspace. Until it is installed there, replies are shown as text — a task never fails because speech is missing.",
        },
        // The Master Orchestrator is one of the 3 voice pilots by spec
        // default; the flag is a permission, not a live connection.
        master_voice_enabled: true,
        voice_enabled_bots: botRows.filter((r) => r.voiceEnabled).length,
        total_bots: botRows.length,
        total_voice_commands: logRows.length,
      };
    },
  }),

  listBotVoiceFlags: defineAction({
    description:
      "Lists every AIX-650 bot's voice-management row for the Voice Assistant Management panel: registry id, name, department, level, the persisted voice permission flag, and the bot's last voice command time (null when never). Light rows for all 650 bots in registry order.",
    request: z.object({}),
    response: z.object({
      bots: z.array(
        z.object({
          registry_id: z.string(),
          name: z.string(),
          department_code: z.string(),
          department_name: z.string(),
          level: z.enum(["head", "lead", "specialist"]),
          voice_enabled: z.boolean(),
          last_voice_command_at: z.string().nullable(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.bots)
        .orderBy(asc(schema.bots.sortOrder));
      const lastVoice = await lastVoiceCommandMap(db);
      return {
        bots: rows.map((r) => ({
          registry_id: r.registryId,
          name: r.name,
          department_code: r.departmentCode,
          department_name: r.departmentName,
          level: r.level,
          voice_enabled: r.voiceEnabled,
          last_voice_command_at: lastVoice.get(r.registryId) ?? null,
        })),
      };
    },
  }),

  setBotVoiceEnabled: defineAction({
    description:
      "Sets one AIX-650 bot's voice permission flag from the Voice Assistant Management panel. The flag persists (it survives restarts — it is stored on the bot's row). It changes ONLY whether the bot may be addressed by voice: it does not enable the bot, grant any tool, or connect any voice engine.",
    request: z.object({
      registry_id: z.string().trim().min(1).max(30),
      enabled: z.boolean(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select({ id: schema.bots.id })
        .from(schema.bots)
        .where(eq(schema.bots.registryId, args.registry_id))
        .limit(1);
      if (!rows[0]) throw new Error("That bot is not in the AIX-650 registry.");
      await db
        .update(schema.bots)
        .set({ voiceEnabled: args.enabled, updatedAt: new Date() })
        .where(eq(schema.bots.registryId, args.registry_id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  submitVoiceCommand: defineAction({
    description:
      "Submits a voice command as pre-transcribed text — the voice spec's fallback intake, and the only voice intake that exists until whisper.cpp is installed on the founder's PC. The wake word is stripped, the entry is written to the voice command log, and an accepted command enters the bot queue as pending_approval tagged source=voice (it still needs the founder's approval; nothing executes). A command addressed to a voice-disabled bot is logged as REJECTED and refused — the rejection is shown, never hidden.",
    request: z.object({
      // "" = the Master Orchestrator (the default voice target).
      bot_registry_id: z.string().trim().max(30).default(""),
      transcript: z.string().trim().min(1).max(2000),
    }),
    response: z.object({
      ok: z.boolean(),
      message: z.string(),
      log_id: z.number(),
      task_id: z.number().nullable(),
      command_text: z.string(),
    }),
    async handler(ctx, args): Promise<{
      ok: boolean;
      message: string;
      log_id: number;
      task_id: number | null;
      command_text: string;
    }> {
      const db = ctx.db<typeof schema>();
      // Strip a leading wake word ("UniEraX, find leads" → "find leads").
      const raw = args.transcript.trim();
      const wake = new RegExp(
        `^${VOICE_WAKE_WORD}[\\s,.:;!-]+`,
        "i",
      );
      const commandText = raw.replace(wake, "").trim() || raw;

      const targetId = args.bot_registry_id || null;
      let targetBot: BotRow | undefined;
      if (targetId) {
        const rows = await db
          .select()
          .from(schema.bots)
          .where(eq(schema.bots.registryId, targetId))
          .limit(1);
        targetBot = rows[0];
        if (!targetBot) {
          return {
            ok: false,
            message: `That bot (${targetId}) is not in the AIX-650 registry — nothing was logged or queued.`,
            log_id: 0,
            task_id: null,
            command_text: commandText,
          };
        }
      }

      // Voice permission gate: a voice-disabled target rejects the
      // command — and the rejection itself is written to the log.
      if (targetBot && !targetBot.voiceEnabled) {
        const rejected = await db
          .insert(schema.voiceCommands)
          .values({
            botRegistryId: targetBot.registryId,
            transcript: raw,
            commandText,
            sttEngine: "submitted-text",
            ttsEngine: "sherpa-onnx",
            status: "rejected",
            taskId: null,
            error: `AGENT_VOICE_DISABLED — ${targetBot.registryId} (${targetBot.name}) has voice off. Only voice-enabled agents accept voice commands; turn its voice flag on in this panel first.`,
          })
          .returning({ id: schema.voiceCommands.id });
        ctx.invalidateQueries();
        return {
          ok: false,
          message: `${targetBot.registryId} · ${targetBot.name} has voice OFF — the command was rejected and the rejection is recorded in the voice log below. No task was created.`,
          log_id: rejected[0]?.id ?? 0,
          task_id: null,
          command_text: commandText,
        };
      }

      // Accepted: create the approval-gated queue task first so the log
      // row can link to it. Voice gets no shortcut around approval.
      const taskResult = await db
        .insert(schema.botTasks)
        .values({
          botRegistryId: targetBot ? targetBot.registryId : null,
          scope: targetBot ? "bot" : "master",
          departmentCode: targetBot ? targetBot.departmentCode : "",
          teamId: targetBot ? targetBot.teamId : "",
          command: commandText,
          source: "voice",
          status: "pending_approval",
        })
        .returning({ id: schema.botTasks.id });
      const taskId = taskResult[0]?.id ?? null;

      const logged = await db
        .insert(schema.voiceCommands)
        .values({
          botRegistryId: targetBot ? targetBot.registryId : null,
          transcript: raw,
          commandText,
          sttEngine: "submitted-text",
          ttsEngine: "sherpa-onnx",
          status: "routed",
          taskId,
          error: "",
        })
        .returning({ id: schema.voiceCommands.id });
      ctx.invalidateQueries();
      return {
        ok: true,
        message: targetBot
          ? `Voice command routed to ${targetBot.registryId} · ${targetBot.name} — it is in the Task Queue as pending your approval (task #${taskId ?? "—"}). Nothing runs until you approve it.`
          : `Voice command routed to AIX-MASTER · Master Orchestrator — it is in the Task Queue as pending your approval (task #${taskId ?? "—"}). Nothing runs until you approve it.`,
        log_id: logged[0]?.id ?? 0,
        task_id: taskId,
        command_text: commandText,
      };
    },
  }),

  listVoiceCommands: defineAction({
    description:
      "Lists the voice command log for the Voice Assistant Management panel, newest first, with optional status and target-bot filters. Rejected commands are included on purpose — a rejection is shown, never hidden.",
    request: z.object({
      limit: z.number().int().positive().max(200).default(100),
      status: z
        .enum([
          "received",
          "transcribed",
          "routed",
          "needs_clarification",
          "rejected",
          "failed",
          "completed",
        ])
        .optional(),
      bot_registry_id: z.string().trim().max(30).default(""),
    }),
    response: z.object({
      commands: z.array(
        z.object({
          id: z.number(),
          bot_registry_id: z.string().nullable(),
          target_label: z.string(),
          transcript: z.string(),
          command_text: z.string(),
          stt_engine: z.string(),
          tts_engine: z.string(),
          status: z.enum([
            "received",
            "transcribed",
            "routed",
            "needs_clarification",
            "rejected",
            "failed",
            "completed",
          ]),
          task_id: z.number().nullable(),
          error: z.string(),
          created_at: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.voiceCommands)
        .orderBy(desc(schema.voiceCommands.id))
        .limit(args.limit);
      const nameRows = await db
        .select({ registryId: schema.bots.registryId, name: schema.bots.name })
        .from(schema.bots);
      const byRegistryId = new Map(nameRows.map((r) => [r.registryId, r.name]));
      const filtered = rows.filter((r) => {
        if (args.status && r.status !== args.status) return false;
        if (
          args.bot_registry_id &&
          (r.botRegistryId ?? "") !== args.bot_registry_id
        )
          return false;
        return true;
      });
      return {
        commands: filtered.map((r) => ({
          id: r.id,
          bot_registry_id: r.botRegistryId,
          target_label: r.botRegistryId
            ? `${r.botRegistryId} · ${byRegistryId.get(r.botRegistryId) ?? ""}`
            : "AIX-MASTER · Master Orchestrator",
          transcript: r.transcript,
          command_text: r.commandText,
          stt_engine: r.sttEngine,
          tts_engine: r.ttsEngine,
          status: r.status,
          task_id: r.taskId,
          error: r.error,
          created_at: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  // ---------- team ----------

  listTeam: defineAction({
    description: "Lists published team members for the public solar-system team section.",
    request: z.object({}),
    response: z.object({ members: z.array(teamShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.teamMembers)
        .where(eq(schema.teamMembers.isPublished, true))
        .orderBy(asc(schema.teamMembers.sortOrder), asc(schema.teamMembers.name));
      return { members: rows.map(toTeam) };
    },
  }),

  adminListTeam: defineAction({
    description: "Lists all team members (including unpublished) for the admin panel.",
    request: z.object({}),
    response: z.object({ members: z.array(teamShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.teamMembers)
        .orderBy(asc(schema.teamMembers.sortOrder), asc(schema.teamMembers.name));
      return { members: rows.map(toTeam) };
    },
  }),

  upsertTeamMember: defineAction({
    description: "Creates or updates a team member from the admin panel.",
    request: z.object({
      id: z.number().int().positive().optional(),
      slug: z
        .string()
        .trim()
        .min(1)
        .max(60)
        .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers and dashes only"),
      name: z.string().trim().min(1).max(100),
      role: z.string().trim().min(1).max(120),
      division: z.string().trim().max(80).default(""),
      bio: z.string().trim().max(800).default(""),
      is_founder: z.boolean().default(false),
      sort_order: z.number().int().min(0).max(999).default(0),
      is_published: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        slug: args.slug,
        name: args.name,
        role: args.role,
        division: args.division,
        bio: args.bio,
        isFounder: args.is_founder,
        sortOrder: args.sort_order,
        isPublished: args.is_published,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db
          .update(schema.teamMembers)
          .set(values)
          .where(eq(schema.teamMembers.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.teamMembers)
        .values(values)
        .returning({ id: schema.teamMembers.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the team member.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteTeamMember: defineAction({
    description: "Deletes a team member (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.teamMembers)
        .where(eq(schema.teamMembers.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- research fields ----------

  // PRIVACY (founder's decision, 2 Dec 2026): Q-SAFE research is FULLY
  // PRIVATE. This action is the Researcher Panel's field list and it is
  // server-gated with the founder passcode — verified here against the
  // stored hash, exactly like getQSafeBlueprint. There is NO public
  // research-field listing anywhere: a missing or wrong passcode
  // returns ok:false with an empty list, never any field data.
  listResearchFields: defineAction({
    description:
      "Returns Q-SAFE's research fields for the founder's Researcher Panel — ONLY when the supplied founder passcode matches the stored founder hash (verified server-side). Research is fully private: on any failed check it returns ok:false with an empty list and no field data.",
    request: z.object({
      passcode: z.string().trim().min(1).max(64),
    }),
    response: z.object({
      ok: z.boolean(),
      message: z.string(),
      fields: z.array(fieldShape),
    }),
    async handler(ctx, args) {
      const check = await checkFounderPasscode(ctx, args.passcode);
      if (!check.ok) return { ok: false, message: check.message, fields: [] };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.researchFields)
        .orderBy(asc(schema.researchFields.sortOrder), asc(schema.researchFields.name));
      return { ok: true, message: "", fields: rows.map(toField) };
    },
  }),

  adminListResearchFields: defineAction({
    description: "Lists all research fields for the admin research tab.",
    request: z.object({}),
    response: z.object({ fields: z.array(fieldShape) }),
    async handler(ctx) {
      requireAdminSession(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.researchFields)
        .orderBy(asc(schema.researchFields.sortOrder), asc(schema.researchFields.name));
      return { fields: rows.map(toField) };
    },
  }),

  upsertResearchField: defineAction({
    description: "Creates or updates a Q-SAFE research field from the admin panel.",
    request: z.object({
      id: z.number().int().positive().optional(),
      name: z.string().trim().min(1).max(100),
      family: z.string().trim().max(60).default(""),
      description: z.string().trim().max(400).default(""),
      status: z.enum(["proposed", "planned", "active"]).default("proposed"),
      sort_order: z.number().int().min(0).max(999).default(0),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        name: args.name,
        family: args.family,
        description: args.description,
        status: args.status,
        sortOrder: args.sort_order,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db
          .update(schema.researchFields)
          .set(values)
          .where(eq(schema.researchFields.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.researchFields)
        .values(values)
        .returning({ id: schema.researchFields.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the research field.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteResearchField: defineAction({
    description: "Deletes a research field (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.researchFields)
        .where(eq(schema.researchFields.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: dashboard ----------

  getAdminStats: defineAction({
    description:
      "Returns admin dashboard counts: products by status, waitlist signups, new inquiries, API connections by status.",
    request: z.object({}),
    response: z.object({
      products_total: z.number(),
      products_live: z.number(),
      waitlist_total: z.number(),
      waitlist_new: z.number(),
      inquiries_total: z.number(),
      inquiries_new: z.number(),
      apis_total: z.number(),
      apis_connected: z.number(),
      team_total: z.number(),
      research_fields_total: z.number(),
      research_active: z.number(),
      agents_total: z.number(),
      agents_leaders: z.number(),
      agents_ready: z.number(),
      agent_tasks_queued: z.number(),
      agent_tasks_total: z.number(),
      bots_total: z.number(),
      bots_pending_approval: z.number(),
      services_total: z.number(),
      collaborators_total: z.number(),
    }),
    async handler(ctx) {
      requireAdminSession(ctx);
      const db = ctx.db<typeof schema>();
      const products = await db.select().from(schema.products);
      const wl = await db.select().from(schema.waitlist);
      const inq = await db.select().from(schema.inquiries);
      const apis = await db.select().from(schema.apiConnections);
      const team = await db.select().from(schema.teamMembers);
      const fields = await db.select().from(schema.researchFields);
      const agentRows = await db.select().from(schema.agents);
      const taskRows = await db.select().from(schema.agentTasks);
      const botRows = await db.select({ id: schema.bots.id }).from(schema.bots);
      const botTaskRows = await db
        .select({ status: schema.botTasks.status })
        .from(schema.botTasks);
      const serviceRows = await db
        .select({ id: schema.services.id })
        .from(schema.services);
      const collaboratorRows = await db
        .select({ id: schema.researchCollaborators.id })
        .from(schema.researchCollaborators);
      return {
        products_total: products.length,
        products_live: products.filter((p) => p.status === "live").length,
        waitlist_total: wl.length,
        waitlist_new: wl.filter((w) => w.status === "new").length,
        inquiries_total: inq.length,
        inquiries_new: inq.filter((i) => i.status === "new").length,
        apis_total: apis.length,
        apis_connected: apis.filter((a) => a.status === "connected").length,
        team_total: team.length,
        research_fields_total: fields.length,
        research_active: fields.filter((f) => f.status === "active").length,
        agents_total: agentRows.length,
        agents_leaders: agentRows.filter((a) => a.isLeader).length,
        agents_ready: agentRows.filter((a) => a.status === "ready").length,
        agent_tasks_queued: taskRows.filter(
          (t) => t.status === "queued" || t.status === "in_progress",
        ).length,
        agent_tasks_total: taskRows.length,
        bots_total: botRows.length,
        bots_pending_approval: botTaskRows.filter(
          (t) => t.status === "pending_approval",
        ).length,
        services_total: serviceRows.length,
        collaborators_total: collaboratorRows.length,
      };
    },
  }),

  // ---------- admin: products ----------

  adminListProducts: defineAction({
    description: "Lists all products (including unpublished) for the admin panel.",
    request: z.object({}),
    response: z.object({ products: z.array(productShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.products)
        .orderBy(asc(schema.products.sortOrder), asc(schema.products.name));
      const signups = await db.select().from(schema.waitlist);
      const counts = new Map<string, number>();
      for (const s of signups) {
        counts.set(s.interest, (counts.get(s.interest) ?? 0) + 1);
      }
      return {
        products: rows.map((r) => toProduct(r, counts.get(r.slug) ?? 0)),
      };
    },
  }),

  upsertProduct: defineAction({
    description:
      "Creates a product (no id) or updates an existing one (with id) from the admin panel.",
    request: z.object({
      id: z.number().int().positive().optional(),
      slug: z
        .string()
        .trim()
        .min(1)
        .max(60)
        .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers and dashes only"),
      name: z.string().trim().min(1).max(120),
      tagline: z.string().trim().max(160).default(""),
      description: z.string().trim().max(2000).default(""),
      category: z.string().trim().min(1).max(60).default("Software"),
      status: productStatus.default("coming_soon"),
      audience: z.string().trim().max(160).default(""),
      features: z.array(z.string().trim().min(1).max(80)).max(16).default([]),
      price_label: z.string().trim().max(120).default(""),
      image_key: z.string().trim().max(40).default(""),
      sort_order: z.number().int().min(0).max(999).default(0),
      is_published: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        slug: args.slug,
        name: args.name,
        tagline: args.tagline,
        description: args.description,
        category: args.category,
        status: args.status,
        audience: args.audience,
        features: JSON.stringify(args.features),
        priceLabel: args.price_label,
        imageKey: args.image_key,
        sortOrder: args.sort_order,
        isPublished: args.is_published,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db
          .update(schema.products)
          .set(values)
          .where(eq(schema.products.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.products)
        .values(values)
        .returning({ id: schema.products.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the product.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteProduct: defineAction({
    description: "Deletes a product from the catalog (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.products)
        .where(eq(schema.products.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: waitlist ----------

  adminListWaitlist: defineAction({
    description: "Lists waitlist signups, newest first, for the admin panel.",
    request: z.object({ limit: z.number().int().positive().max(500).default(200) }),
    response: z.object({
      entries: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          email: z.string(),
          interest: z.string(),
          note: z.string(),
          status: z.enum(["new", "contacted", "archived"]),
          created_at: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      requireAdminSession(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.waitlist)
        .orderBy(desc(schema.waitlist.id))
        .limit(args.limit);
      return {
        entries: rows.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          interest: r.interest,
          note: r.note,
          status: r.status,
          created_at: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  setWaitlistStatus: defineAction({
    description: "Sets a waitlist entry's status (new / contacted / archived).",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["new", "contacted", "archived"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.waitlist)
        .set({ status: args.status })
        .where(eq(schema.waitlist.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteWaitlistEntry: defineAction({
    description: "Deletes one waitlist entry (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.waitlist)
        .where(eq(schema.waitlist.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: inquiries ----------

  adminListInquiries: defineAction({
    description: "Lists contact-form inquiries, newest first, for the admin panel, including each message's direct-email delivery status to the founder's inbox.",
    request: z.object({ limit: z.number().int().positive().max(500).default(200) }),
    response: z.object({
      entries: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          email: z.string(),
          subject: z.string(),
          message: z.string(),
          status: z.enum(["new", "replied", "closed"]),
          email_status: z.enum(["queued", "sent", "failed", "not_emailed"]),
          emailed_at: z.string().nullable(),
          created_at: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      requireAdminSession(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.inquiries)
        .orderBy(desc(schema.inquiries.id))
        .limit(args.limit);
      return {
        entries: rows.map((r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          subject: r.subject,
          message: r.message,
          status: r.status,
          email_status: r.emailStatus,
          emailed_at: r.emailedAt ? r.emailedAt.toISOString() : null,
          created_at: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  setInquiryStatus: defineAction({
    description: "Sets an inquiry's status (new / replied / closed).",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["new", "replied", "closed"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.inquiries)
        .set({ status: args.status })
        .where(eq(schema.inquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteInquiry: defineAction({
    description: "Deletes one inquiry (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.inquiries)
        .where(eq(schema.inquiries.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: API connections ----------

  adminListApiConnections: defineAction({
    description:
      "Lists the API/service connections registered in the admin panel (no secrets are stored).",
    request: z.object({}),
    response: z.object({
      connections: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          provider: z.string(),
          purpose: z.string(),
          base_url: z.string(),
          docs_url: z.string(),
          status: z.enum(["not_connected", "planned", "connected"]),
          notes: z.string(),
          updated_at: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.apiConnections)
        .orderBy(asc(schema.apiConnections.name));
      return {
        connections: rows.map((r) => ({
          id: r.id,
          name: r.name,
          provider: r.provider,
          purpose: r.purpose,
          base_url: r.baseUrl,
          docs_url: r.docsUrl,
          status: r.status,
          notes: r.notes,
          updated_at: r.updatedAt.toISOString(),
        })),
      };
    },
  }),

  upsertApiConnection: defineAction({
    description:
      "Creates or updates an API connection entry in the admin registry. Stores endpoints and notes only — never API keys or secrets.",
    request: z.object({
      id: z.number().int().positive().optional(),
      name: z.string().trim().min(1).max(100),
      provider: z.string().trim().max(80).default(""),
      purpose: z.string().trim().max(300).default(""),
      base_url: z.string().trim().max(300).default(""),
      docs_url: z.string().trim().max(300).default(""),
      status: z.enum(["not_connected", "planned", "connected"]).default("not_connected"),
      notes: z.string().trim().max(1000).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        name: args.name,
        provider: args.provider,
        purpose: args.purpose,
        baseUrl: args.base_url,
        docsUrl: args.docs_url,
        status: args.status,
        notes: args.notes,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db
          .update(schema.apiConnections)
          .set(values)
          .where(eq(schema.apiConnections.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.apiConnections)
        .values(values)
        .returning({ id: schema.apiConnections.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the connection.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteApiConnection: defineAction({
    description: "Deletes an API connection entry (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.apiConnections)
        .where(eq(schema.apiConnections.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: announcements & settings ----------

  adminListAnnouncements: defineAction({
    description: "Lists all announcements (published and drafts) for the admin panel.",
    request: z.object({}),
    response: z.object({
      announcements: z.array(
        z.object({
          id: z.number(),
          title: z.string(),
          body: z.string(),
          is_published: z.boolean(),
          created_at: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.announcements)
        .orderBy(desc(schema.announcements.id));
      return {
        announcements: rows.map((a) => ({
          id: a.id,
          title: a.title,
          body: a.body,
          is_published: a.isPublished,
          created_at: a.createdAt.toISOString(),
        })),
      };
    },
  }),

  upsertAnnouncement: defineAction({
    description: "Creates or updates a site announcement (admin).",
    request: z.object({
      id: z.number().int().positive().optional(),
      title: z.string().trim().min(1).max(160),
      body: z.string().trim().max(1000).default(""),
      is_published: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        title: args.title,
        body: args.body,
        isPublished: args.is_published,
      };
      if (args.id) {
        await db
          .update(schema.announcements)
          .set(values)
          .where(eq(schema.announcements.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.announcements)
        .values(values)
        .returning({ id: schema.announcements.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the announcement.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteAnnouncement: defineAction({
    description: "Deletes an announcement (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.announcements)
        .where(eq(schema.announcements.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- admin: founder passcode gate ----------

  getAdminGate: defineAction({
    description:
      "Reports whether the founder admin passcode has been set yet, whether a passcode reset is pending (with the moment it takes effect), and the founder identity the single passcode is bound to (name only — the email is never returned). Hashes themselves are never returned. A pending reset whose delay has elapsed is promoted first.",
    request: z.object({}),
    response: z.object({
      passcode_set: z.boolean(),
      reset_pending: z.boolean(),
      reset_effective_at: z.number(),
      founder_name: z.string(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings).limit(1);
      const row = await promotePendingPasscodeReset(ctx, rows[0]);
      return {
        passcode_set: (row?.founderPasscodeHash ?? "") !== "",
        reset_pending: (row?.pendingPasscodeHash ?? "") !== "",
        reset_effective_at: row?.pendingPasscodeEffectiveAt ?? 0,
        founder_name: FOUNDER_NAME,
      };
    },
  }),

  setFounderPasscode: defineAction({
    description:
      "Sets the founder admin passcode — only while none is set. Stores a SHA-256 hash, never the passcode. Result-style: if one is already set it returns ok:false with the reason in message instead of throwing, so the gate always shows the real reason.",
    request: z.object({
      passcode: z.string().trim().min(6).max(64),
    }),
    response: setPasscodeResponse,
    async handler(ctx, args): Promise<z.infer<typeof setPasscodeResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings).limit(1);
      const first = rows[0];
      if (first && first.founderPasscodeHash !== "") {
        return {
          ok: false,
          message: "A founder passcode is already set.",
        };
      }
      const hash = await hashPasscode(args.passcode);
      if (first) {
        await db
          .update(schema.settings)
          .set({ founderPasscodeHash: hash, updatedAt: new Date() })
          .where(eq(schema.settings.id, first.id));
      } else {
        await db.insert(schema.settings).values({ founderPasscodeHash: hash });
      }
      ctx.invalidateQueries();
      return { ok: true, message: "" };
    },
  }),

  verifyFounderPasscode: defineAction({
    description:
      "Checks a passcode against the stored founder hash and reports only whether it matched. A pending passcode reset whose delay has elapsed is promoted before the check.",
    request: z.object({
      passcode: z.string().trim().min(1).max(64),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings).limit(1);
      const row = await promotePendingPasscodeReset(ctx, rows[0]);
      const stored = row?.founderPasscodeHash ?? "";
      if (stored === "") return { ok: false };
      const hash = await hashPasscode(args.passcode);
      return { ok: hash === stored };
    },
  }),

  // ---------- Q-Safe research blueprint (founder-only, server-held) ----------
  //
  // PRIVACY (founder's decision, 2 Dec 2026): the complete Q-Safe
  // research blueprint lives ONLY in server code (qsafe-blueprint.ts).
  // It is never bundled into the client and never returned without the
  // founder passcode, verified here server-side against the same stored
  // SHA-256 hash the admin gate uses. A wrong passcode returns ok:false
  // with blueprint:null — no partial data, ever.

  getQSafeBlueprint: defineAction({
    description:
      "Returns the complete private Q-Safe research blueprint — but only when the supplied founder passcode matches the stored founder hash (verified server-side). Used by the gated Researcher Panel; the blueprint data is never shipped in the client bundle.",
    request: z.object({
      passcode: z.string().trim().min(1).max(64),
    }),
    response: blueprintResultResponse,
    async handler(
      ctx,
      args,
    ): Promise<z.infer<typeof blueprintResultResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings).limit(1);
      const row = await promotePendingPasscodeReset(ctx, rows[0]);
      const stored = row?.founderPasscodeHash ?? "";
      if (stored === "") {
        return {
          ok: false,
          message:
            "No founder passcode is set yet — set it from the admin gate first.",
          blueprint: null,
        };
      }
      const hash = await hashPasscode(args.passcode);
      if (hash !== stored) {
        return {
          ok: false,
          message: "That passcode doesn't match — the blueprint stays locked.",
          blueprint: null,
        };
      }
      return { ok: true, message: "", blueprint: QSAFE_BLUEPRINT };
    },
  }),

  requestPasscodeReset: defineAction({
    description:
      "The founder passcode reset route — the ONLY way the single admin passcode can ever change. The passcode is bound to the founder's identity: the requester must prove it by giving BOTH the founder's full name and a founder email on record (either of his recorded emails); any mismatch is refused with ok:false and the reason in message (returned, not thrown, so the gate can always show it). The old passcode is unrecoverable (only its hash exists), so a verified request schedules a NEW passcode: only the new passcode's hash is stored, as pending. It takes effect after a 10-minute safety delay — until then the current passcode still works, and using it or cancelling wipes the pending reset.",
    request: z.object({
      founder_name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(160),
      new_passcode: z.string().trim().min(6).max(64),
    }),
    response: resetResultResponse,
    async handler(
      ctx,
      args,
    ): Promise<z.infer<typeof resetResultResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings).limit(1);
      const row = await promotePendingPasscodeReset(ctx, rows[0]);
      if (!row || row.founderPasscodeHash === "") {
        return {
          ok: false,
          effective_at: 0,
          message:
            "No founder passcode is set yet — create one from the gate instead of resetting.",
        };
      }
      if (
        !founderNameMatches(args.founder_name) ||
        !founderEmailMatches(args.email)
      ) {
        return {
          ok: false,
          effective_at: 0,
          message:
            "Those identity details don't match the founder record for this panel — the passcode can only be reset by its owner.",
        };
      }
      const effectiveAt = Date.now() + PASSCODE_RESET_DELAY_MS;
      await db
        .update(schema.settings)
        .set({
          pendingPasscodeHash: await hashPasscode(args.new_passcode),
          pendingPasscodeEffectiveAt: effectiveAt,
          updatedAt: new Date(),
        })
        .where(eq(schema.settings.id, row.id));
      ctx.invalidateQueries();
      return { ok: true, effective_at: effectiveAt, message: "" };
    },
  }),

  cancelPasscodeReset: defineAction({
    description:
      "Cancels a pending founder passcode reset. Requires the CURRENT passcode (proving the reset is being stopped by the passcode's owner); reports only whether the cancellation succeeded.",
    request: z.object({
      passcode: z.string().trim().min(1).max(64),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.settings).limit(1);
      const row = rows[0];
      if (!row || row.pendingPasscodeHash === "") return { ok: false };
      const stored = row.founderPasscodeHash ?? "";
      if (stored === "") return { ok: false };
      const hash = await hashPasscode(args.passcode);
      if (hash !== stored) return { ok: false };
      await db
        .update(schema.settings)
        .set({
          pendingPasscodeHash: "",
          pendingPasscodeEffectiveAt: 0,
          updatedAt: new Date(),
        })
        .where(eq(schema.settings.id, row.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  updateSettings: defineAction({
    description:
      "Updates site settings: the public announcement bar plus the founder-editable website text (hero heading, hero sub-text, site tagline). Empty text fields keep the site's built-in wording.",
    request: z.object({
      announcement_bar: z.string().trim().max(200).default(""),
      hero_heading: z.string().trim().max(120).default(""),
      hero_sub: z.string().trim().max(400).default(""),
      site_tagline: z.string().trim().max(120).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.settings).limit(1);
      const first = existing[0];
      const values = {
        announcementBar: args.announcement_bar,
        heroHeading: args.hero_heading,
        heroSub: args.hero_sub,
        siteTagline: args.site_tagline,
        updatedAt: new Date(),
      };
      if (first) {
        await db
          .update(schema.settings)
          .set(values)
          .where(eq(schema.settings.id, first.id));
      } else {
        await db.insert(schema.settings).values(values);
      }
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- services catalog ----------

  listServices: defineAction({
    description:
      "Lists published UniEraX services for the public Services view — the complete catalog with category, explanation, includes list and visual key.",
    request: z.object({}),
    response: z.object({ services: z.array(serviceShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.services)
        .where(eq(schema.services.isPublished, true))
        .orderBy(asc(schema.services.sortOrder), asc(schema.services.title));
      return { services: rows.map(toService) };
    },
  }),

  adminListServices: defineAction({
    description: "Lists all services (including unpublished) for Admin → Services.",
    request: z.object({}),
    response: z.object({ services: z.array(serviceShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.services)
        .orderBy(asc(schema.services.sortOrder), asc(schema.services.title));
      return { services: rows.map(toService) };
    },
  }),

  upsertService: defineAction({
    description: "Creates or updates a service in the catalog from the admin panel.",
    request: z.object({
      id: z.number().int().positive().optional(),
      slug: z
        .string()
        .trim()
        .min(1)
        .max(60)
        .regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers and dashes only"),
      title: z.string().trim().min(1).max(120),
      category: z.string().trim().min(1).max(60).default("General"),
      tagline: z.string().trim().max(160).default(""),
      description: z.string().trim().max(1200).default(""),
      includes: z.array(z.string().trim().min(1).max(90)).max(8).default([]),
      image_key: z.string().trim().max(40).default(""),
      sort_order: z.number().int().min(0).max(999).default(0),
      is_published: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        slug: args.slug,
        title: args.title,
        category: args.category,
        tagline: args.tagline,
        description: args.description,
        includes: JSON.stringify(args.includes),
        imageKey: args.image_key,
        sortOrder: args.sort_order,
        isPublished: args.is_published,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db
          .update(schema.services)
          .set(values)
          .where(eq(schema.services.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.services)
        .values(values)
        .returning({ id: schema.services.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the service.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteService: defineAction({
    description: "Deletes a service from the catalog (admin).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.services)
        .where(eq(schema.services.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- research collaborators (admin Research Panel) ----------

  // PRIVACY (founder's decision, 2 Dec 2026): the researcher roster is
  // research data — it is served ONLY to the founder's Researcher Panel
  // after the founder passcode verifies server-side (same stored-hash
  // check as getQSafeBlueprint). No public roster exists: a failed
  // check returns ok:false with an empty list, never a single name.
  // Even on success only name, role, focus and status are returned —
  // the founder's private record notes are never exposed.
  listCollaborators: defineAction({
    description:
      "Returns the Q-Safe researcher roster (name, role, focus, status) for the founder's Researcher Panel — ONLY when the supplied founder passcode matches the stored founder hash (verified server-side). Research is fully private: on any failed check it returns ok:false with an empty list and no names.",
    request: z.object({
      passcode: z.string().trim().min(1).max(64),
    }),
    response: z.object({
      ok: z.boolean(),
      message: z.string(),
      collaborators: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          role: z.string(),
          focus: z.string(),
          status: z.enum(["invited", "active", "alumni"]),
        }),
      ),
    }),
    async handler(ctx, args) {
      const check = await checkFounderPasscode(ctx, args.passcode);
      if (!check.ok)
        return { ok: false, message: check.message, collaborators: [] };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.researchCollaborators)
        .orderBy(
          asc(schema.researchCollaborators.sortOrder),
          asc(schema.researchCollaborators.name),
        );
      return {
        ok: true,
        message: "",
        collaborators: rows.map((r) => ({
          id: r.id,
          name: r.name,
          role: r.role,
          focus: r.focus,
          status: r.status,
        })),
      };
    },
  }),

  adminListCollaborators: defineAction({
    description:
      "Lists Q-Safe research collaborators for the admin Research Panel. Starts empty — the founder adds real people only; nobody is seeded or invented.",
    request: z.object({}),
    response: z.object({
      collaborators: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          role: z.string(),
          focus: z.string(),
          status: z.enum(["invited", "active", "alumni"]),
          note: z.string(),
          sort_order: z.number(),
        }),
      ),
    }),
    async handler(ctx) {
      requireAdminSession(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.researchCollaborators)
        .orderBy(
          asc(schema.researchCollaborators.sortOrder),
          asc(schema.researchCollaborators.name),
        );
      return {
        collaborators: rows.map((r) => ({
          id: r.id,
          name: r.name,
          role: r.role,
          focus: r.focus,
          status: r.status,
          note: r.note,
          sort_order: r.sortOrder,
        })),
      };
    },
  }),

  upsertCollaborator: defineAction({
    description:
      "Adds or updates a Q-Safe research collaborator in the admin Research Panel — their role, research focus, status and the founder's record note (their hisaab-kitaab).",
    request: z.object({
      id: z.number().int().positive().optional(),
      name: z.string().trim().min(1).max(100),
      role: z.string().trim().max(120).default(""),
      focus: z.string().trim().max(160).default(""),
      status: z.enum(["invited", "active", "alumni"]).default("invited"),
      note: z.string().trim().max(1000).default(""),
      sort_order: z.number().int().min(0).max(999).default(0),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        name: args.name,
        role: args.role,
        focus: args.focus,
        status: args.status,
        note: args.note,
        sortOrder: args.sort_order,
        updatedAt: new Date(),
      };
      if (args.id) {
        await db
          .update(schema.researchCollaborators)
          .set(values)
          .where(eq(schema.researchCollaborators.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const result = await db
        .insert(schema.researchCollaborators)
        .values(values)
        .returning({ id: schema.researchCollaborators.id });
      const inserted = result[0];
      if (!inserted) throw new Error("Could not save the collaborator.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteCollaborator: defineAction({
    description: "Removes a research collaborator record (admin Research Panel).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.researchCollaborators)
        .where(eq(schema.researchCollaborators.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ---------- research data submissions ----------

  submitResearchSubmission: defineAction({
    description:
      "Accepts a research-data submission from the Researcher Panel: the researcher's name and email, the Q-SAFE field, a title, a summary, and optionally one attached file (sent as base64, max ~1.5 MB decoded; PDF, text, markdown, CSV, JSON or a Word document). The file bytes are stored as a blob; the submission lands in Admin → Research Panel for the founder's review.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(160),
      field_name: z.string().trim().max(120).default(""),
      title: z.string().trim().min(1).max(200),
      summary: z.string().trim().max(4000).default(""),
      file: z
        .object({
          file_name: z.string().trim().min(1).max(160),
          mime_type: z.string().trim().max(120),
          data_base64: z.string().min(1).max(2_800_000),
        })
        .optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      let blobKey = "";
      let fileName = "";
      let fileMime = "";
      if (args.file) {
        const ALLOWED_MIME = new Set([
          "application/pdf",
          "text/plain",
          "text/markdown",
          "text/csv",
          "application/json",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ]);
        if (!ALLOWED_MIME.has(args.file.mime_type)) {
          throw new Error(
            "That file type isn't accepted — please attach a PDF, text, markdown, CSV, JSON or Word file.",
          );
        }
        let bytes: Uint8Array;
        try {
          const bin = atob(args.file.data_base64);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } catch {
          throw new Error("The attached file could not be read — please try again.");
        }
        if (bytes.length === 0 || bytes.length > 1_500_000) {
          throw new Error("Attachments are limited to about 1.5 MB — please attach a smaller file.");
        }
        blobKey = `research-submissions/${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        await ctx.blobs.put(blobKey, bytes, { contentType: args.file.mime_type });
        fileName = args.file.file_name;
        fileMime = args.file.mime_type;
      }
      const [inserted] = await db
        .insert(schema.researchSubmissions)
        .values({
          name: args.name,
          email: args.email,
          fieldName: args.field_name,
          title: args.title,
          summary: args.summary,
          fileName,
          fileBlobKey: blobKey,
          fileMime,
        })
        .returning({ id: schema.researchSubmissions.id });
      if (!inserted) throw new Error("Could not save the submission.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  adminListResearchSubmissions: defineAction({
    description:
      "Lists research-data submissions for the admin Research Panel, newest first, each with a download URL for its attached file when one was uploaded.",
    request: z.object({ limit: z.number().int().positive().max(200).default(100) }),
    response: z.object({
      submissions: z.array(
        z.object({
          id: z.number(),
          name: z.string(),
          email: z.string(),
          field_name: z.string(),
          title: z.string(),
          summary: z.string(),
          file_name: z.string(),
          file_url: z.string(),
          status: z.enum(["received", "reviewed", "archived"]),
          founder_note: z.string(),
          created_at: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      requireAdminSession(ctx);
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.researchSubmissions)
        .orderBy(desc(schema.researchSubmissions.id))
        .limit(args.limit);
      const submissions = await Promise.all(
        rows.map(async (r) => ({
          id: r.id,
          name: r.name,
          email: r.email,
          field_name: r.fieldName,
          title: r.title,
          summary: r.summary,
          file_name: r.fileName,
          file_url: r.fileBlobKey ? await ctx.blobs.getUrl(r.fileBlobKey) : "",
          status: r.status,
          founder_note: r.founderNote,
          created_at: r.createdAt.toISOString(),
        })),
      );
      return { submissions };
    },
  }),

  updateResearchSubmission: defineAction({
    description:
      "Updates a research submission's review status and the founder's record note (admin Research Panel).",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["received", "reviewed", "archived"]),
      founder_note: z.string().trim().max(4000).default(""),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.researchSubmissions)
        .set({
          status: args.status,
          founderNote: args.founder_note,
          updatedAt: new Date(),
        })
        .where(eq(schema.researchSubmissions.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteResearchSubmission: defineAction({
    description: "Deletes one research-data submission and its attached file (admin Research Panel).",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.researchSubmissions)
        .where(eq(schema.researchSubmissions.id, args.id))
        .limit(1);
      const row = rows[0];
      if (row?.fileBlobKey) {
        try {
          await ctx.blobs.delete(row.fileBlobKey);
        } catch {
          // The record still deletes; a missing blob is not fatal.
        }
      }
      await db
        .delete(schema.researchSubmissions)
        .where(eq(schema.researchSubmissions.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),
} satisfies ActionsModule;
