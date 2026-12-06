import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ApiResponse } from "./api";
import { api } from "./api";
import heroImg from "./assets/hero.webp";
import heroSmImg from "./assets/hero-sm.webp";
import founderImg from "./assets/founder.jpg";
import industryPharmacyImg from "./assets/industry-pharmacy.webp";
import industryPharmacySmImg from "./assets/industry-pharmacy-sm.webp";
import industryRetailImg from "./assets/industry-retail.webp";
import industryRetailSmImg from "./assets/industry-retail-sm.webp";
import industryRestaurantImg from "./assets/industry-restaurant.webp";
import industryRestaurantSmImg from "./assets/industry-restaurant-sm.webp";
import industryWholesaleImg from "./assets/industry-wholesale.webp";
import industryWholesaleSmImg from "./assets/industry-wholesale-sm.webp";
import industryAgencyImg from "./assets/industry-agency.webp";
import industryAgencySmImg from "./assets/industry-agency-sm.webp";
import industryEcommerceImg from "./assets/industry-ecommerce.webp";
import industryEcommerceSmImg from "./assets/industry-ecommerce-sm.webp";
import industryManufacturingImg from "./assets/industry-manufacturing.webp";
import industryManufacturingSmImg from "./assets/industry-manufacturing-sm.webp";
import industryEducationImg from "./assets/industry-education.webp";
import industryEducationSmImg from "./assets/industry-education-sm.webp";
import industryRealestateImg from "./assets/industry-realestate.webp";
import industryRealestateSmImg from "./assets/industry-realestate-sm.webp";
import industryHealthcareImg from "./assets/industry-healthcare.webp";
import industryHealthcareSmImg from "./assets/industry-healthcare-sm.webp";
import businessOsImg from "./assets/business-os.webp";
import businessOsSmImg from "./assets/business-os-sm.webp";
import creatorEngineImg from "./assets/creator-engine.webp";
import creatorEngineSmImg from "./assets/creator-engine-sm.webp";
import onecityImg from "./assets/onecity.webp";
import onecitySmImg from "./assets/onecity-sm.webp";
import auraSafeImg from "./assets/aura-safe.webp";
import auraSafeSmImg from "./assets/aura-safe-sm.webp";
import tradeOsImg from "./assets/trade-os.webp";
import tradeOsSmImg from "./assets/trade-os-sm.webp";
import trustShieldImg from "./assets/trust-shield.webp";
import trustShieldSmImg from "./assets/trust-shield-sm.webp";
import qSafeImg from "./assets/q-safe.webp";
import qSafeSmImg from "./assets/q-safe-sm.webp";
import qSafeMattersImg from "./assets/qsafe-matters.webp";
import qSafeMattersSmImg from "./assets/qsafe-matters-sm.webp";
import qSafeQuantumLabImg from "./assets/qsafe-quantum-lab.webp";
import qSafeQuantumLabSmImg from "./assets/qsafe-quantum-lab-sm.webp";
import qSafePqcLabImg from "./assets/qsafe-pqc-lab.webp";
import qSafePqcLabSmImg from "./assets/qsafe-pqc-lab-sm.webp";
import qSafeAiLabImg from "./assets/qsafe-ai-lab.webp";
import qSafeAiLabSmImg from "./assets/qsafe-ai-lab-sm.webp";
import pricingPlanImg from "./assets/pricing-plan.webp";
import pricingPlanSmImg from "./assets/pricing-plan-sm.webp";
import contactDeskImg from "./assets/contact-desk.webp";
import contactDeskSmImg from "./assets/contact-desk-sm.webp";
import careersWorkspaceImg from "./assets/careers-workspace.webp";
import careersWorkspaceSmImg from "./assets/careers-workspace-sm.webp";
import hubBoardImg from "./assets/hub-board.webp";
import hubBoardSmImg from "./assets/hub-board-sm.webp";
import resourcesLibraryImg from "./assets/resources-library.webp";
import resourcesLibrarySmImg from "./assets/resources-library-sm.webp";
import downloadsSpecsImg from "./assets/downloads-specs.webp";
import downloadsSpecsSmImg from "./assets/downloads-specs-sm.webp";
import strategyBlueprintImg from "./assets/strategy-blueprint.webp";
import strategyBlueprintSmImg from "./assets/strategy-blueprint-sm.webp";
import serviceAiAutomationImg from "./assets/service-ai-automation.webp";
import serviceAiAutomationSmImg from "./assets/service-ai-automation-sm.webp";
import serviceAiChatbotsImg from "./assets/service-ai-chatbots.webp";
import serviceAiChatbotsSmImg from "./assets/service-ai-chatbots-sm.webp";
import serviceWebDevelopmentImg from "./assets/service-web-development.webp";
import serviceWebDevelopmentSmImg from "./assets/service-web-development-sm.webp";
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
import serviceBusinessSystemsImg from "./assets/service-business-systems.webp";
import serviceBusinessSystemsSmImg from "./assets/service-business-systems-sm.webp";
import serviceSeoImg from "./assets/service-seo.webp";
import serviceSeoSmImg from "./assets/service-seo-sm.webp";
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

export function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}

export const QSAFE_IMAGES = {
  matters: qSafeMattersImg,
  quantumLab: qSafeQuantumLabImg,
  pqcLab: qSafePqcLabImg,
  aiLab: qSafeAiLabImg,
};

export const MOBILE_IMAGE_MAP: Record<string, string> = {
  [heroImg]: heroSmImg,
  [businessOsImg]: businessOsSmImg,
  [creatorEngineImg]: creatorEngineSmImg,
  [onecityImg]: onecitySmImg,
  [auraSafeImg]: auraSafeSmImg,
  [tradeOsImg]: tradeOsSmImg,
  [trustShieldImg]: trustShieldSmImg,
  [qSafeImg]: qSafeSmImg,
  [qSafeMattersImg]: qSafeMattersSmImg,
  [qSafeQuantumLabImg]: qSafeQuantumLabSmImg,
  [qSafePqcLabImg]: qSafePqcLabSmImg,
  [qSafeAiLabImg]: qSafeAiLabSmImg,
  [pricingPlanImg]: pricingPlanSmImg,
  [contactDeskImg]: contactDeskSmImg,
  [careersWorkspaceImg]: careersWorkspaceSmImg,
  [hubBoardImg]: hubBoardSmImg,
  [resourcesLibraryImg]: resourcesLibrarySmImg,
  [downloadsSpecsImg]: downloadsSpecsSmImg,
  [strategyBlueprintImg]: strategyBlueprintSmImg,
  [serviceAiAutomationImg]: serviceAiAutomationSmImg,
  [serviceAiChatbotsImg]: serviceAiChatbotsSmImg,
  [serviceWebDevelopmentImg]: serviceWebDevelopmentSmImg,
  [serviceCustomSoftwareImg]: serviceCustomSoftwareSmImg,
  [serviceMobileAppsImg]: serviceMobileAppsSmImg,
  [serviceEcommerceImg]: serviceEcommerceSmImg,
  [serviceWordpressImg]: serviceWordpressSmImg,
  [serviceApiCloudImg]: serviceApiCloudSmImg,
  [serviceBusinessSystemsImg]: serviceBusinessSystemsSmImg,
  [serviceSeoImg]: serviceSeoSmImg,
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
  [industryPharmacyImg]: industryPharmacySmImg,
  [industryRetailImg]: industryRetailSmImg,
  [industryRestaurantImg]: industryRestaurantSmImg,
  [industryWholesaleImg]: industryWholesaleSmImg,
  [industryAgencyImg]: industryAgencySmImg,
  [industryEcommerceImg]: industryEcommerceSmImg,
  [industryManufacturingImg]: industryManufacturingSmImg,
  [industryEducationImg]: industryEducationSmImg,
  [industryRealestateImg]: industryRealestateSmImg,
  [industryHealthcareImg]: industryHealthcareSmImg,
};

export const INDUSTRY_IMAGES: Record<string, string> = {
  Pharmacy: industryPharmacyImg,
  Retail: industryRetailImg,
  Restaurant: industryRestaurantImg,
  Wholesale: industryWholesaleImg,
  "Agency / services": industryAgencyImg,
  "E-commerce": industryEcommerceImg,
  Manufacturing: industryManufacturingImg,
  Education: industryEducationImg,
  "Real estate": industryRealestateImg,
  "Healthcare clinics": industryHealthcareImg,
};

export function ResponsiveImg({
  src,
  alt,
  className = "",
  width = 1120,
  height = 630,
  sizes = "(max-width: 768px) 680px, 1120px",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  sizes?: string;
  eager?: boolean;
}) {
  const sm = MOBILE_IMAGE_MAP[src];
  return (
    <img
      src={src}
      srcSet={sm ? `${sm} 680w, ${src} 1120w` : undefined}
      sizes={sm ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}

/* Purpose-matched bespoke page visuals (zero generic stock photos) */
export const SECTION_IMAGES = {
  pricingPlan: pricingPlanImg,
  contactDesk: contactDeskImg,
  careersWorkspace: careersWorkspaceImg,
  hubBoard: hubBoardImg,
  resourcesLibrary: resourcesLibraryImg,
  downloadsSpecs: downloadsSpecsImg,
  strategyBlueprint: strategyBlueprintImg,
};

export { founderImg };

export { heroImg };

export type Product = ApiResponse<typeof api, "listProducts">["products"][number];
export type ProductStatus = Product["status"];
export type TeamMember = ApiResponse<typeof api, "listTeam">["members"][number];
export type ResearchField = ApiResponse<typeof api, "listResearchFields">["fields"][number];

export const PRODUCT_IMAGES: Record<string, string> = {
  "business-os": businessOsImg,
  "creator-engine": creatorEngineImg,
  onecity: onecityImg,
  "aura-safe": auraSafeImg,
  "trade-os": tradeOsImg,
  "trust-shield": trustShieldImg,
  "q-safe": qSafeImg,
};

/* Every one of the 20 services maps to its own unique purpose-matched visual
   by slug, with image_key fallbacks for custom admin services. */
export const SERVICE_IMAGES: Record<string, string> = {
  "ai-automation": serviceAiAutomationImg,
  "ai-chatbots": serviceAiChatbotsImg,
  "web-development": serviceWebDevelopmentImg,
  "custom-software": serviceCustomSoftwareImg,
  "mobile-apps": serviceMobileAppsImg,
  ecommerce: serviceEcommerceImg,
  wordpress: serviceWordpressImg,
  "api-cloud": serviceApiCloudImg,
  "business-systems": serviceBusinessSystemsImg,
  seo: serviceSeoImg,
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
  "service-ai": serviceAiAutomationImg,
  "service-seo": serviceSeoImg,
  "service-design": serviceUiUxDesignImg,
  "service-web": serviceWebDevelopmentImg,
  "business-os": serviceBusinessSystemsImg,
  "creator-engine": serviceVideoContentImg,
  "q-safe": serviceCybersecurityImg,
  marketplace: serviceEcommerceImg,
  hero: serviceApiCloudImg,
};

export const STATUS_META: Record<
  ProductStatus,
  { label: string; classes: string }
> = {
  coming_soon: {
    label: "Coming Soon",
    classes: "border-[rgba(255,195,0,0.45)] text-[#ffc300] bg-[rgba(255,195,0,0.08)]",
  },
  in_development: {
    label: "In Development",
    classes: "border-[rgba(16,185,129,0.5)] text-[#34d399] bg-[rgba(16,185,129,0.08)]",
  },
  research: {
    label: "Research",
    classes: "border-[rgba(255,255,255,0.3)] text-[#f5f0e6] bg-[rgba(255,255,255,0.06)]",
  },
  live: {
    label: "Live",
    classes: "border-[#ffc300] text-[#171106] bg-[#ffc300]",
  },
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`status-${status} inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide uppercase ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/* Refined brand product accents — crisp, high-contrast tones anchored in
   Obsidian, Sapphire, Cyan, Titanium, and Imperial Gold (zero muddy purple or green). */
export const PRODUCT_ACCENTS: Record<
  string,
  { color: string; label: string }
> = {
  "business-os": { color: "#2563EB", label: "Sapphire Blue" },
  "creator-engine": { color: "#D4AF37", label: "Imperial Gold" },
  onecity: { color: "#00B4D8", label: "Harbor Cyan" },
  "aura-safe": { color: "#94A3B8", label: "Titanium Silver" },
  "trade-os": { color: "#E5C453", label: "Trade Gold" },
  "trust-shield": { color: "#3B82F6", label: "Cobalt Blue" },
  "q-safe-research": { color: "#00D9FF", label: "Electric Cyan" },
};

/**
 * ONE unified card system used site-wide across Home, Products, Services,
 * Solutions, Pricing, Hub, Resources, and Downloads. Visuals sit cleanly
 * unobstructed at the top; category, badge, title, gold purpose, and full
 * description follow one consistent editorial rhythm below.
 */
export function UniCard({
  surface = "dark",
  horizontal = false,
  image,
  imageAlt = "",
  eager = false,
  accentColor,
  badge,
  eyebrow,
  title,
  titleAs = "h3",
  tagline,
  description,
  pills,
  extra,
  footerLeft,
  actions,
  featuredGold = false,
  className = "",
  revealDelay = 0,
}: {
  surface?: "dark" | "warm" | "arctic";
  horizontal?: boolean;
  image?: string;
  imageAlt?: string;
  eager?: boolean;
  accentColor?: string;
  badge?: ReactNode;
  eyebrow?: ReactNode;
  title: string;
  titleAs?: "h2" | "h3";
  tagline?: string;
  description: string;
  pills?: string[];
  extra?: ReactNode;
  footerLeft?: ReactNode;
  actions?: ReactNode;
  featuredGold?: boolean;
  className?: string;
  revealDelay?: number;
}) {
  const isLight = surface !== "dark";
  const surfaceCls =
    surface === "warm"
      ? "warm-panel"
      : surface === "arctic"
        ? "arctic-panel"
        : featuredGold
          ? "glass-gold"
          : "glass";
  const TitleTag = titleAs;

  return (
    <article
      data-card-surface={surface}
      style={{ ["--reveal-delay" as string]: `${revealDelay}ms` }}
      className={`uni-card reveal-item card-lift group flex h-full overflow-hidden rounded-[24px] ${
        horizontal ? "flex-col lg:grid lg:grid-cols-[1.08fr_1.15fr]" : "flex-col"
      } ${surfaceCls} ${
        featuredGold && isLight ? "border-2 border-[#D4AF37]" : ""
      } ${className}`}
    >
      {accentColor && !horizontal ? (
        <div
          aria-hidden
          className="h-[3px] w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${accentColor}, transparent 78%)`,
          }}
        />
      ) : null}

      {image ? (
        <div
          className={`relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0b0f16] border-b ${
            horizontal ? "lg:aspect-auto lg:h-full lg:border-r lg:border-b-0" : ""
          } ${
            isLight ? "border-[rgba(16,21,29,0.12)]" : "border-white/12"
          }`}
        >
          <ResponsiveImg
            src={image}
            alt={imageAlt}
            width={horizontal ? 1120 : 680}
            height={horizontal ? 630 : 425}
            eager={eager}
            sizes={horizontal ? "(max-width: 1024px) 100vw, 560px" : "(max-width: 768px) 680px, 460px"}
            className="product-visual-img h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : null}

      <div className={`flex flex-1 flex-col ${horizontal ? "p-6 sm:p-8" : "p-6"}`}>
        {eyebrow || badge ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {eyebrow ? (
              <div
                className={`u-kicker flex items-center gap-2 ${
                  isLight ? "text-[#475569]" : "text-[#a6b4c6]"
                }`}
              >
                {eyebrow}
              </div>
            ) : (
              <span />
            )}
            {badge ? <div className="flex flex-wrap gap-1.5">{badge}</div> : null}
          </div>
        ) : null}

        <TitleTag
          className={`u-card-title mt-3 ${isLight ? "text-[#10151D]" : "text-white"}`}
        >
          {title}
        </TitleTag>

        {tagline ? (
          <p
            className={`mt-2 text-[15px] leading-[1.45] font-semibold ${
              isLight ? "text-[#8A6500]" : "text-[#e5c453]"
            }`}
          >
            {tagline}
          </p>
        ) : null}

        <p
          className={`body-copy mt-3 ${
            isLight ? "text-[#2A3340]" : "text-[#C9D2DD]"
          }`}
        >
          {description}
        </p>

        {pills && pills.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {pills.map((p) => (
              <span
                key={p}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  isLight
                    ? "border-[rgba(16,21,29,0.14)] bg-white/80 text-[#10151D]"
                    : "border-white/15 bg-[#0d121a] text-[#c9d2dd]"
                }`}
              >
                {p}
              </span>
            ))}
          </div>
        ) : null}

        {extra ? <div className="mt-4">{extra}</div> : null}

        {footerLeft || actions ? (
          <div
            className={`mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
              isLight ? "border-[rgba(16,21,29,0.12)]" : "border-white/10"
            }`}
          >
            {footerLeft ? (
              <div
                className={`text-[13px] font-semibold ${
                  isLight ? "text-[#475569]" : "text-[#a6b4c6]"
                }`}
              >
                {footerLeft}
              </div>
            ) : <span />}
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

/* The UniEraX logo — the "Nexus X" mark, an original design drawn in
   code (redesigned 1 Dec 2026): two interlocking angular blades form an
   X whose crossing point is a single Electric Cyan nexus — many paths,
   one centre — held inside an obsidian shield-tile ringed in Imperial
   Gold, with a cyan orbit arc sweeping the corner: the ecosystem in one
   mark. Gold = excellence, cyan = intelligence, obsidian = power.
   Used in the header, footer and admin panel — one mark everywhere. */
export function UniEraXLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="UniEraX logo — the Nexus X"
      className="shrink-0 drop-shadow-[0_6px_20px_rgba(0,217,255,0.28)]"
    >
      <defs>
        <linearGradient id="uxa-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe27a" />
          <stop offset="55%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#ffb800" />
        </linearGradient>
        <linearGradient id="uxa-blade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#fff3c4" />
        </linearGradient>
      </defs>
      {/* obsidian shield-tile */}
      <path
        d="M24 2.5 L41 8.5 V24 C41 34.5 33.8 41.8 24 45.5 C14.2 41.8 7 34.5 7 24 V8.5 Z"
        fill="#0b0e14"
        stroke="url(#uxa-gold)"
        strokeWidth="1.6"
      />
      {/* cyan orbit arc — the ecosystem sweep */}
      <path
        d="M10.5 33.5 A15.5 15.5 0 0 1 37.5 14.5"
        fill="none"
        stroke="#00d9ff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* the Nexus X — two interlocking blades */}
      <path d="M15 13 L33 35 L27.8 35 L15 19.4 Z" fill="url(#uxa-blade)" />
      <path d="M33 13 L15 35 L20.2 35 L33 19.4 Z" fill="url(#uxa-gold)" opacity="0.92" />
      {/* the nexus point */}
      <circle cx="24" cy="24" r="3.4" fill="#00d9ff" stroke="#080a0f" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="1.2" fill="#eafcff" />
    </svg>
  );
}

export const FOUNDER = {
  name: "Zeshan Zahid",
  role: "Founder & Full-Stack Developer",
  location: "Bahawalpur, Punjab, Pakistan",
  email: "zeshanzahid202@gmail.com",
  linkedin: "https://www.linkedin.com/in/zeshan-zahid-944693414/",
  portfolio: "https://zeshan-portfolio-wine.vercel.app/",
};

/* Evidence labels — from the founder's master report. Every status shown
   on this site carries one, so a reported local result is never read as a
   verified production claim:
   - reported:    agent-reported build/test pass, not independently verified
   - implemented: exists, but still needs QA / deployment
   - target:      a plan or proposal — not built
   - blocked:     not proven yet */
export type EvidenceKind = "reported" | "implemented" | "target" | "blocked";

export const EVIDENCE_META: Record<EvidenceKind, { label: string; title: string }> = {
  reported: {
    label: "Reported Pass",
    title: "Agent-reported build/test pass from the founder's local reports — not independently verified, not a production guarantee.",
  },
  implemented: {
    label: "Implemented",
    title: "Exists in the codebase, but still needs QA and deployment before it is a live product.",
  },
  target: {
    label: "Target / Proposed",
    title: "A plan or proposal from the master documents — not built yet.",
  },
  blocked: {
    label: "Blocked",
    title: "Not proven yet — a real blocker stands in the way.",
  },
};

export function Evidence({ kind }: { kind: EvidenceKind }) {
  const meta = EVIDENCE_META[kind];
  return (
    <span className={`evidence evidence-${kind}`} title={meta.title}>
      {meta.label}
    </span>
  );
}
