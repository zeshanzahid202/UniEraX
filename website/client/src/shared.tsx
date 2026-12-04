import type { ApiResponse } from "./api";
import { api } from "./api";
import heroImg from "./assets/hero.webp";
import heroSmImg from "./assets/hero-sm.webp";
import founderImg from "./assets/founder.jpg";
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
import marketplaceImg from "./assets/marketplace.webp";
import marketplaceSmImg from "./assets/marketplace-sm.webp";
import serviceAiImg from "./assets/service-ai.webp";
import serviceAiSmImg from "./assets/service-ai-sm.webp";
import serviceSeoImg from "./assets/service-seo.webp";
import serviceSeoSmImg from "./assets/service-seo-sm.webp";
import serviceDesignImg from "./assets/service-design.webp";
import serviceDesignSmImg from "./assets/service-design-sm.webp";
import serviceWebImg from "./assets/service-web.webp";
import serviceWebSmImg from "./assets/service-web-sm.webp";
import pillarBusinessImg from "./assets/pillar-business.webp";
import pillarBusinessSmImg from "./assets/pillar-business-sm.webp";
import pillarCreatorImg from "./assets/pillar-creator.webp";
import pillarCreatorSmImg from "./assets/pillar-creator-sm.webp";
import pillarSecurityImg from "./assets/pillar-security.webp";
import pillarSecuritySmImg from "./assets/pillar-security-sm.webp";
import pillarServicesImg from "./assets/pillar-services.webp";
import pillarServicesSmImg from "./assets/pillar-services-sm.webp";
import whyEcosystemImg from "./assets/why-ecosystem.webp";
import whyEcosystemSmImg from "./assets/why-ecosystem-sm.webp";
import whyPremiumImg from "./assets/why-premium.webp";
import whyPremiumSmImg from "./assets/why-premium-sm.webp";
import whyHonestImg from "./assets/why-honest.webp";
import whyHonestSmImg from "./assets/why-honest-sm.webp";
import whyAutomatedImg from "./assets/why-automated.webp";
import whyAutomatedSmImg from "./assets/why-automated-sm.webp";
import journeyRoadImg from "./assets/journey-road.webp";
import journeyRoadSmImg from "./assets/journey-road-sm.webp";
import strategyBlueprintImg from "./assets/strategy-blueprint.webp";
import strategyBlueprintSmImg from "./assets/strategy-blueprint-sm.webp";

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
  [marketplaceImg]: marketplaceSmImg,
  [serviceAiImg]: serviceAiSmImg,
  [serviceSeoImg]: serviceSeoSmImg,
  [serviceDesignImg]: serviceDesignSmImg,
  [serviceWebImg]: serviceWebSmImg,
  [pillarBusinessImg]: pillarBusinessSmImg,
  [pillarCreatorImg]: pillarCreatorSmImg,
  [pillarSecurityImg]: pillarSecuritySmImg,
  [pillarServicesImg]: pillarServicesSmImg,
  [whyEcosystemImg]: whyEcosystemSmImg,
  [whyPremiumImg]: whyPremiumSmImg,
  [whyHonestImg]: whyHonestSmImg,
  [whyAutomatedImg]: whyAutomatedSmImg,
  [journeyRoadImg]: journeyRoadSmImg,
  [strategyBlueprintImg]: strategyBlueprintSmImg,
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

/* Section photography — real photos sourced from the web for each home
   section (provenance recorded in DATA-PLAN.md), copied into the
   artifact's own assets so they never depend on a remote host. */
export const SECTION_IMAGES = {
  pillarBusiness: pillarBusinessImg,
  pillarCreator: pillarCreatorImg,
  pillarSecurity: pillarSecurityImg,
  pillarServices: pillarServicesImg,
  whyEcosystem: whyEcosystemImg,
  whyPremium: whyPremiumImg,
  whyHonest: whyHonestImg,
  whyAutomated: whyAutomatedImg,
  journeyRoad: journeyRoadImg,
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
  marketplace: marketplaceImg,
};

/* Service visuals — every service card carries a picture. Four dedicated
   service illustrations (AI automation, SEO/marketing, design, web/dev)
   plus the product visuals, mapped by the image_key the admin panel sets
   on each service. */
export const SERVICE_IMAGES: Record<string, string> = {
  "service-ai": serviceAiImg,
  "service-seo": serviceSeoImg,
  "service-design": serviceDesignImg,
  "service-web": serviceWebImg,
  "business-os": businessOsImg,
  "creator-engine": creatorEngineImg,
  "q-safe": qSafeImg,
  marketplace: marketplaceImg,
  hero: heroImg,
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
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide uppercase ${meta.classes}`}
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

/* Sub-brand accents — the founder's final colour system (1 Dec 2026).
   The parent identity is always Obsidian Black + Imperial Gold; each
   project carries ONE accent of its own, shown as its accent line and
   label on its cards and pages: Business OS Royal Sapphire, Creator
   Engine pink, Q-SAFE Quantum Violet, Marketplace Emerald Teal
   (Marketplace only). AIX-650's accent is the signature Electric Cyan
   itself; Genesis and Labs accents live in theme.css tokens. */
export const PRODUCT_ACCENTS: Record<
  string,
  { color: string; label: string }
> = {
  "business-os": { color: "#1261D6", label: "Royal Blue" },
  "creator-engine": { color: "#7545C5", label: "Royal Violet" },
  onecity: { color: "#087F72", label: "Emerald Teal" },
  "aura-safe": { color: "#8957B5", label: "Orchid Mist" },
  "trade-os": { color: "#0F766E", label: "Trade Mint" },
  "trust-shield": { color: "#3267E3", label: "Royal Blue" },
  "q-safe-research": { color: "#7c3aed", label: "Quantum Violet" },
};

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
