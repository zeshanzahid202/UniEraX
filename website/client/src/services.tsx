// The complete UniEraX services catalog — ALL services, with a picture,
// a plain-language explanation and an "includes" list for every one, so
// a visitor understands exactly what each service is before asking.
//
// The live catalog is database-backed (Admin → Services owns it; the
// founder can add, edit, reorder or hide any service). The built-in list
// below mirrors the server seed exactly and is used only until the first
// database response arrives — the section never renders empty or partial.

import { useState, type MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { SERVICE_IMAGES, UniCard, registerMobileImages } from "./shared";
import { ConceptDiagram } from "./diagrams";
import serviceAiChatbotsImg from "./assets/service-ai-chatbots.webp";
import serviceAiChatbotsSmImg from "./assets/service-ai-chatbots-sm.webp";
import serviceCustomSoftwareImg from "./assets/service-custom-software.webp";
import serviceCustomSoftwareSmImg from "./assets/service-custom-software-sm.webp";
import serviceMobileAppsImg from "./assets/service-mobile-apps.webp";
import serviceMobileAppsSmImg from "./assets/service-mobile-apps-sm.webp";
import serviceEcommerceImg from "./assets/service-ecommerce.webp";
import serviceEcommerceSmImg from "./assets/service-ecommerce-sm.webp";
import serviceWordpressImg from "./assets/service-wordpress.webp";
import serviceWordpressSmImg from "./assets/service-wordpress-sm.webp";
import serviceApiCloudImg from "./assets/service-api-cloud.webp";
import serviceApiCloudSmImg from "./assets/service-api-cloud-sm.webp";
import serviceDigitalMarketingImg from "./assets/service-digital-marketing.webp";
import serviceDigitalMarketingSmImg from "./assets/service-digital-marketing-sm.webp";
import serviceContentWritingImg from "./assets/service-content-writing.webp";
import serviceContentWritingSmImg from "./assets/service-content-writing-sm.webp";
import serviceGraphicDesignImg from "./assets/service-graphic-design.webp";
import serviceGraphicDesignSmImg from "./assets/service-graphic-design-sm.webp";
import serviceUiUxDesignImg from "./assets/service-ui-ux-design.webp";
import serviceUiUxDesignSmImg from "./assets/service-ui-ux-design-sm.webp";
import serviceBrandIdentityImg from "./assets/service-brand-identity.webp";
import serviceBrandIdentitySmImg from "./assets/service-brand-identity-sm.webp";
import serviceVideoContentImg from "./assets/service-video-content.webp";
import serviceVideoContentSmImg from "./assets/service-video-content-sm.webp";
import serviceCybersecurityImg from "./assets/service-cybersecurity.webp";
import serviceCybersecuritySmImg from "./assets/service-cybersecurity-sm.webp";
import serviceDataAnalyticsImg from "./assets/service-data-analytics.webp";
import serviceDataAnalyticsSmImg from "./assets/service-data-analytics-sm.webp";
import serviceMaintenanceImg from "./assets/service-maintenance.webp";
import serviceMaintenanceSmImg from "./assets/service-maintenance-sm.webp";
import serviceConsultingImg from "./assets/service-consulting.webp";
import serviceConsultingSmImg from "./assets/service-consulting-sm.webp";

registerMobileImages({
  [serviceAiChatbotsImg]: serviceAiChatbotsSmImg,
  [serviceCustomSoftwareImg]: serviceCustomSoftwareSmImg,
  [serviceMobileAppsImg]: serviceMobileAppsSmImg,
  [serviceEcommerceImg]: serviceEcommerceSmImg,
  [serviceWordpressImg]: serviceWordpressSmImg,
  [serviceApiCloudImg]: serviceApiCloudSmImg,
  [serviceDigitalMarketingImg]: serviceDigitalMarketingSmImg,
  [serviceContentWritingImg]: serviceContentWritingSmImg,
  [serviceGraphicDesignImg]: serviceGraphicDesignSmImg,
  [serviceUiUxDesignImg]: serviceUiUxDesignSmImg,
  [serviceBrandIdentityImg]: serviceBrandIdentitySmImg,
  [serviceVideoContentImg]: serviceVideoContentSmImg,
  [serviceCybersecurityImg]: serviceCybersecuritySmImg,
  [serviceDataAnalyticsImg]: serviceDataAnalyticsSmImg,
  [serviceMaintenanceImg]: serviceMaintenanceSmImg,
  [serviceConsultingImg]: serviceConsultingSmImg,
});

const CATALOG_SERVICE_IMAGES: Record<string, string> = {
  ...SERVICE_IMAGES,
  "ai-chatbots": serviceAiChatbotsImg,
  "custom-software": serviceCustomSoftwareImg,
  "mobile-apps": serviceMobileAppsImg,
  ecommerce: serviceEcommerceImg,
  wordpress: serviceWordpressImg,
  "api-cloud": serviceApiCloudImg,
  "digital-marketing": serviceDigitalMarketingImg,
  "content-writing": serviceContentWritingImg,
  "graphic-design": serviceGraphicDesignImg,
  "ui-ux-design": serviceUiUxDesignImg,
  "brand-identity": serviceBrandIdentityImg,
  "video-content": serviceVideoContentImg,
  cybersecurity: serviceCybersecurityImg,
  "data-analytics": serviceDataAnalyticsImg,
  maintenance: serviceMaintenanceImg,
  consulting: serviceConsultingImg,
  "service-ai": SERVICE_IMAGES["ai-automation"]!,
  "service-design": serviceUiUxDesignImg,
  "service-web": SERVICE_IMAGES["web-development"]!,
  "creator-engine": serviceVideoContentImg,
  "q-safe": serviceCybersecurityImg,
  marketplace: serviceEcommerceImg,
  hero: serviceApiCloudImg,
};

export type Service = ApiResponse<typeof api, "listServices">["services"][number];

type FallbackService = Omit<Service, "id" | "is_published">;

export const SERVICE_CATEGORIES = [
  "All services",
  "AI & Automation",
  "Web & Software",
  "Marketing & Growth",
  "Design & Media",
  "Business Systems",
] as const;

export const SERVICES_FALLBACK: FallbackService[] = [
  { slug: "ai-automation", title: "AI Automation & AI Agents", category: "AI & Automation", tagline: "Workflows that do the repetitive work for you", description: "We design automations that connect your tools and remove repetitive manual work: lead handling, inbox triage, follow-ups, data entry, report generation and scheduled jobs — built in UniEraX's own code, with a human approval step wherever money, messages or customers are involved.", includes: ["Workflow & process automation", "AI agent teams for research, leads & content", "Email & follow-up automation", "Scheduled reports & data cleanup"], image_key: "service-ai", sort_order: 1 },
  { slug: "ai-chatbots", title: "AI Chatbots & Support Assistants", category: "AI & Automation", tagline: "An assistant that answers from YOUR business knowledge", description: "Custom chatbots for your website and support channels, trained on your own documents, products and FAQs — so customers get instant, accurate answers in your voice, and your team only handles the conversations that truly need a human.", includes: ["Website & WhatsApp-style chat assistants", "Knowledge-base (RAG) answers from your docs", "Lead capture inside the chat", "Handover to a human with full context"], image_key: "service-ai", sort_order: 2 },
  { slug: "web-development", title: "Web Development", category: "Web & Software", tagline: "Fast, premium websites & web apps in React / Next.js", description: "Business websites, landing pages, portals and full web applications built with React, Next.js and modern tooling — responsive on every phone, fast to load, and designed to turn visitors into inquiries, not just look pretty.", includes: ["Business & company websites", "Landing pages that convert", "Web apps, portals & dashboards", "Speed, mobile & accessibility polish"], image_key: "service-web", sort_order: 3 },
  { slug: "custom-software", title: "Custom Software & Dashboards", category: "Web & Software", tagline: "Software shaped around how YOUR business actually runs", description: "When off-the-shelf tools don't fit, we build the exact system you need: admin dashboards, internal tools, booking and management systems, with secure logins, roles and reports — the same engineering that builds UniEraX's own products.", includes: ["Admin dashboards & internal tools", "Booking, billing & management systems", "Role-based access & secure logins", "Reports, charts & exports"], image_key: "service-web", sort_order: 4 },
  { slug: "mobile-apps", title: "Mobile App Development", category: "Web & Software", tagline: "Android & iOS apps from one codebase", description: "Cross-platform mobile apps that share one codebase for Android and iOS — business apps, customer apps and internal tools, designed mobile-first and connected to the same backend as your website.", includes: ["Android & iOS (cross-platform)", "Business & customer apps", "Push notifications & offline basics", "App + web on one backend"], image_key: "service-web", sort_order: 5 },
  { slug: "ecommerce", title: "E-commerce Websites & Online Stores", category: "Web & Software", tagline: "A store that is easy to run and easy to buy from", description: "Online stores with product catalogs, carts, checkout flow, order management and customer accounts — plus the marketplace know-how from building UniEraX's own Digital Marketplace: listings, licensing and digital delivery done properly.", includes: ["Product catalog & categories", "Cart, checkout & order management", "Digital product delivery & licensing", "Store SEO & product pages"], image_key: "marketplace", sort_order: 6 },
  { slug: "wordpress", title: "WordPress Development & Revamps", category: "Web & Software", tagline: "New WordPress sites — and old ones rebuilt properly", description: "Complete WordPress websites and careful revamps of existing ones: clean structure, fast loading, proper SEO foundations and an admin your team can actually use without breaking the design.", includes: ["New WordPress websites", "Redesigns & revamps", "Speed & security hardening", "Easy-to-manage page structure"], image_key: "service-web", sort_order: 7 },
  { slug: "api-cloud", title: "APIs, Cloud & Databases", category: "Web & Software", tagline: "The engine room: APIs, hosting, data — done right", description: "REST APIs, third-party integrations, database design (PostgreSQL, MongoDB, Supabase), cloud deployment and backups. This is the invisible layer that decides whether your product stays fast and safe as it grows.", includes: ["REST API design & development", "Integrations between your tools", "Database architecture & migrations", "Deployment, backups & monitoring basics"], image_key: "hero", sort_order: 8 },
  { slug: "business-systems", title: "ERP & Business Management Systems", category: "Business Systems", tagline: "CRM, inventory, accounting, POS & HR in one system", description: "Complete business systems in the Business OS tradition: CRM, inventory, sales and purchase, accounting, POS, HR and reporting in one place — including pharmacy ERP for local pharmacies, built from real on-the-ground requirements.", includes: ["CRM, inventory & stock control", "Sales, purchase, invoices & POS", "Accounting, expenses & reports", "Pharmacy ERP & industry setups"], image_key: "business-os", sort_order: 9 },
  { slug: "seo", title: "SEO — Search Engine Optimization", category: "Marketing & Growth", tagline: "Get found on Google for what your customers search", description: "A complete 20-point SEO practice: technical audits, keyword research, on-page optimization, content structure, internal linking, local SEO and Search Console / Analytics reporting that names the next action — growth without paid ads first.", includes: ["Technical SEO audit (20-point)", "Keyword research & on-page SEO", "Local SEO for your city & market", "Search Console & Analytics reporting"], image_key: "service-seo", sort_order: 10 },
  { slug: "digital-marketing", title: "Digital Marketing & Social Growth", category: "Marketing & Growth", tagline: "Organic growth systems for social & search", description: "Content-led digital marketing: social media growth, launch campaigns, lead-generation funnels and community building — planned around organic reach and real engagement, with paid campaigns added only when the product and funnel are ready.", includes: ["Social media growth strategy", "Launch & waitlist campaigns", "Lead-generation funnels", "Content calendars & campaign copy"], image_key: "service-seo", sort_order: 11 },
  { slug: "content-writing", title: "Content Writing & Copywriting", category: "Marketing & Growth", tagline: "Words that rank, explain and sell — in that order", description: "SEO articles, website copy, product descriptions, LinkedIn content and email copy written in a natural, human voice — researched from real sources, structured for search, and matched to your brand so readers trust what they read.", includes: ["SEO blog articles", "Website & landing-page copy", "LinkedIn & social content", "Email & outreach copy"], image_key: "service-seo", sort_order: 12 },
  { slug: "graphic-design", title: "Graphic Designing", category: "Design & Media", tagline: "Scroll-stopping designs in a consistent brand style", description: "Social media posts and carousels, marketing creatives, product visuals and presentation design — produced in one consistent premium style (like the founder's black-and-gold LinkedIn series) so your brand is recognized before your name is read.", includes: ["Social posts & carousels", "Marketing & ad creatives", "Product & listing visuals", "Presentations & pitch decks"], image_key: "service-design", sort_order: 13 },
  { slug: "ui-ux-design", title: "UI/UX Design", category: "Design & Media", tagline: "Interfaces people understand without instructions", description: "User research, wireframes and premium interface design for websites, apps and dashboards — modern typography, clear hierarchy, glass and 3D touches where they help, and prototypes you can click before a single line of code is written.", includes: ["Website & app UI design", "Dashboard & admin design", "Wireframes & clickable prototypes", "Design systems & style guides"], image_key: "service-design", sort_order: 14 },
  { slug: "brand-identity", title: "Brand Identity & Logo Design", category: "Design & Media", tagline: "An original logo & identity that is unmistakably yours", description: "Original logo design and complete brand identity: your mark, your colour system, your typography and the rules that keep them consistent everywhere — designed from your story, never from a template, exactly like the UniEraX identity on this site.", includes: ["Original logo design", "Colour & typography system", "Brand guidelines", "Social & stationery kit"], image_key: "service-design", sort_order: 15 },
  { slug: "video-content", title: "Video Editing & Short-Form Content", category: "Design & Media", tagline: "Long videos turned into content that travels", description: "The Creator Engine craft as a service: long videos clipped into shorts and reels, captions and subtitles, thumbnail concepts, and repurposing one recording into a week of content across YouTube and social platforms.", includes: ["Long-to-short clipping", "Captions & subtitles", "Thumbnail concepts & design", "Content repurposing packs"], image_key: "creator-engine", sort_order: 16 },
  { slug: "cybersecurity", title: "Cybersecurity & Website Security", category: "Business Systems", tagline: "Defensive security checks before something breaks", description: "Defensive security work in the Q-Safe spirit: website security audits, authentication and access review, dependency and secrets checks, backup verification and privacy-by-design guidance — honest about scope, never oversold.", includes: ["Website security audit", "Auth, roles & access review", "Dependency & secrets scanning", "Backup & recovery checks"], image_key: "q-safe", sort_order: 17 },
  { slug: "data-analytics", title: "Data, Analytics & Reporting", category: "Business Systems", tagline: "Your numbers, cleaned up and explained plainly", description: "Dashboards, spreadsheet automation, data cleaning and regular reporting that turns raw numbers — sales, traffic, waitlist, operations — into a short list of decisions. Estimates are always labelled as estimates.", includes: ["Business dashboards", "Spreadsheet cleanup & automation", "Sales & traffic reports", "Forecasts labelled as estimates"], image_key: "business-os", sort_order: 18 },
  { slug: "maintenance", title: "Website Care, Speed & Maintenance", category: "Web & Software", tagline: "Your site stays fast, safe and up to date", description: "Ongoing care for websites and systems: updates, backups, uptime and speed checks, small fixes and monthly health reports — so the site you launched keeps performing like the site you launched.", includes: ["Updates & backups", "Speed & Core Web Vitals checks", "Uptime monitoring", "Monthly health report"], image_key: "hero", sort_order: 19 },
  { slug: "consulting", title: "Tech Consulting & Product Strategy", category: "Business Systems", tagline: "A clear plan before you spend on building", description: "Before building anything: problem, market, audience, cost, skills, time, feasibility, competition and risks — assessed against your real resources, with a written roadmap. The same decision framework UniEraX uses for its own products.", includes: ["Idea & feasibility assessment", "Tech stack recommendation", "Roadmap & cost planning", "Open-source & tool evaluation"], image_key: "marketplace", sort_order: 20 },
];

const SERVICE_PHOTO_ALTS: Record<string, string> = {
  "ai-automation": "Articulated KUKA industrial robotics arms representing automated engineering workflows",
  "ai-chatbots": "Person typing across dual laptops at a clean workstation",
  "web-development": "Software engineer writing web application code on a laptop display",
  "custom-software": "Dark software workstation displaying application source code on a laptop",
  "mobile-apps": "Smartphone held in hand displaying a clean mobile app grid",
  ecommerce: "Person entering a payment card on a laptop for online store checkout",
  wordpress: "Desktop coding monitor workspace with warm desk lighting",
  "api-cloud": "Structured patch and fiber cabling inside a dark network server rack",
  "digital-marketing": "Marketing strategy plan notebook beside a laptop and desk accessories",
  "content-writing": "Close-up of mechanical keyboard switches and keycaps on a clean desk",
  "graphic-design": "Graphic designer illustrating on a digital tablet with a stylus",
  "ui-ux-design": "Hand-drawn interface wireframe sketches and notes beside a laptop",
  "brand-identity": "Physical metal and wood letterpress typography blocks in a print tray",
  "video-content": "Arriflex 16mm cinema camera rig mounted on a production tripod",
  cybersecurity: "Managed rackmount Ethernet switches and patch panels in a network cabinet",
  "data-analytics": "Laptop computer displaying analytics charts, cohort data, and reports",
  maintenance: "Black rackmount server enclosure hardware for infrastructure care and uptime",
  consulting: "Hands writing product strategy notes in a notebook beside a laptop",
};

const CATEGORY_ACCENTS: Record<string, string> = {
  "AI & Automation": "#00D9FF",
  "Web & Software": "#3B82F6",
  "Business Systems": "#D4AF37",
  "Marketing & Growth": "#38E3AA",
  "Design & Media": "#E5C453",
};

function ServiceCard({
  service,
  onContact,
  index = 0,
}: {
  service: FallbackService;
  onContact: () => void;
  index?: number;
}) {
  const [open, setOpen] = useState(false);
  const diagramKind =
    service.slug === "business-systems"
      ? "service-business-systems"
      : service.slug === "seo"
        ? "service-seo"
        : null;
  const img = diagramKind ? undefined : CATALOG_SERVICE_IMAGES[service.slug] ?? CATALOG_SERVICE_IMAGES[service.image_key];
  const accent = CATEGORY_ACCENTS[service.category] ?? "#D4AF37";

  return (
    <UniCard
      surface="dark"
      accentColor={accent}
      image={img}
      imageAlt={SERVICE_PHOTO_ALTS[service.slug] ?? `${service.title} — ${service.tagline}`}
      visual={diagramKind ? <ConceptDiagram kind={diagramKind} compact hideCaption /> : undefined}
      eager={index < 3}
      revealDelay={(index % 3) * 80}
      eyebrow={
        <>
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} />
          {service.category}
        </>
      }
      badge={
        <span className="font-mono text-[11px] font-bold tracking-wider text-[#94A3B8]">
          {String(index + 1).padStart(2, "0")}
        </span>
      }
      title={service.title}
      tagline={service.tagline}
      description={service.description}
      extra={
        open && service.includes.length > 0 ? (
          <ul className="space-y-2 border-t border-[rgba(212,175,55,0.2)] pt-3">
            {service.includes.map((inc) => (
              <li
                key={inc}
                className="flex items-start gap-2.5 text-[15px] font-medium text-[#E2E8F0]"
              >
                <span aria-hidden className="mt-1 text-xs text-[#00d9ff]">
                  ◆
                </span>
                {inc}
              </li>
            ))}
          </ul>
        ) : undefined
      }
      actions={
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="btn-ghost rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            {open ? "Hide deliverables" : "What's included →"}
          </button>
          <a
            href="/contact"
            onClick={(ev: MouseEvent<HTMLAnchorElement>) => {
              if (!ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey && ev.button === 0) {
                ev.preventDefault();
                onContact();
              }
            }}
            className="btn-sig inline-flex items-center rounded-xl px-4 py-2.5 text-sm"
            aria-label={`Start a conversation about ${service.title} — opens the one UniEraX contact form`}
          >
            Start →
          </a>
        </>
      }
    />
  );
}

export function ServicesSection({ onContact }: { onContact: () => void }) {
  const [cat, setCat] = useState<string>("All services");
  const query = useQuery({
    queryKey: ["services"],
    queryFn: () => api.listServices({}),
  });
  const live = query.data?.services;
  const services: FallbackService[] =
    live && live.length > 0 ? live : SERVICES_FALLBACK;
  const shown =
    cat === "All services"
      ? services
      : services.filter((s) => s.category === cat);

  return (
    <div className="space-y-8">
      <div className="warm-panel reveal-section rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="u-kicker text-[#8A6500]">
              Active Client Delivery · Quoted Per Project
            </p>
            <p className="body-copy mt-2 text-[#2A3340]">
              Every engagement starts with a clear written scope — filter by craft below or open any service to inspect deliverables.
            </p>
          </div>
          <span className="rounded-full border border-[rgba(16,21,29,0.2)] bg-white/80 px-4 py-1.5 text-xs font-bold text-[#10151D]">
            {services.length} Services Available
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter services by category">
        {SERVICE_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={`rounded-full px-4 py-2 text-xs font-bold ${
              cat === c ? "btn-sig" : "btn-ghost text-[#C9D2DD]"
            }`}
          >
            {c}
            {c === "All services" ? ` · ${services.length}` : ""}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((s, idx) => (
          <ServiceCard
            key={s.slug}
            service={s}
            onContact={onContact}
            index={idx}
          />
        ))}
      </div>
      <div className="warm-panel reveal-section rounded-2xl p-5 sm:p-6">
        <p className="body-copy text-[#2A3340]">
          Showing <strong className="text-[#10151D]">{shown.length}</strong> of{" "}
          <strong className="text-[#10151D]">{services.length}</strong> services. Every project
          starts with the one UniEraX contact form — tell us what you need and
          it lands directly with the founder. Pricing is quoted per project
          after a short assessment — never guessed, never hidden fees.
        </p>
      </div>
    </div>
  );
}
