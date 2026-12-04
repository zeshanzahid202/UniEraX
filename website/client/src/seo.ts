// Per-page dynamic SEO, canonical URLs, Open Graph, Twitter cards, robots directives,
// and valid JSON-LD schemas for UniEraX.
// DOMAIN PLACEHOLDER: replace SITE_BASE_URL below once the founder confirms a custom domain.

import { SIX_PRODUCTS_SPEC } from "./products-data";
import type { PageKey } from "./home-blocks";

export const SITE_BASE_URL = "https://unierax.vercel.app";

export type SeoConfig = {
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  isFaq?: boolean;
  productSlug?: string;
};

const PAGE_SEO: Record<PageKey, Omit<SeoConfig, "path"> & { path: string }> = {
  qsafe: {
    path: "/qsafe",
    title: "Q-Safe Research — Post-Quantum Initiative (Jan 2027)",
    description:
      "Explore Q-Safe Research, UniEraX's independent defensive post-quantum cryptography initiative targeting January 2027, with interactive educational labs.",
    isFaq: true,
  },
  services: {
    path: "/services",
    title: "UniEraX Services — AI Automation, Web, ERP, SEO & Design",
    description:
      "Browse all 20 UniEraX digital engineering services: AI automation, custom React/Next.js software, pharmacy ERP, technical 20-point SEO and brand identity.",
  },
  careers: {
    path: "/careers",
    title: "Careers at UniEraX — Hiring Opening Soon | Join Waitlist",
    description:
      "Hiring at UniEraX is opening soon. No invented roles or listings — register interest or reach founder Zeshan Zahid directly through our single contact form.",
  },
  pricing: {
    path: "/pricing",
    title: "UniEraX Pricing — Honest Pre-Launch & Service Scope Model",
    description:
      "All six UniEraX software products are pre-launch with pricing announced on release. Client engineering services are scoped and quoted per project honestly.",
  },
  about: {
    path: "/about",
    title: "About UniEraX — Founder Vision, Mission & Honest Status",
    description:
      "Learn about UniEraX, founded by full-stack developer Zeshan Zahid in Bahawalpur: six technology products and defensive research built cleanly step by step.",
  },
  solutions: {
    path: "/solutions",
    title: "UniEraX Industry Solutions — Tailored Business OS Workflows",
    description:
      "See how UniEraX Business OS adapts workflows, inventory, billing and role dashboards across retail, pharmacies, agencies, logistics and manufacturing.",
  },
  developers: {
    path: "/developers",
    title: "UniEraX Developers — Proposed API Architecture & Standards",
    description:
      "Review UniEraX's proposed API families: identity, multi-tenant branches, business core, workflows, AI gateway and audit events — honestly marked proposed.",
  },
  strategy: {
    path: "/strategy",
    title: "UniEraX Strategy Blueprint — Core Architecture & 7 Gates",
    description:
      "Read UniEraX's engineering strategy summary: local-first AI core, shared services, draft AIX-650 agent architecture and seven launch gates.",
  },
  brain: {
    path: "/brain",
    title: "AIX-650 Brain Blueprint — Local-First AI Research Design",
    description:
      "Explore the proposed AIX-650 local-first AI architecture built on open models, deterministic tool gates and audit trails without external paid APIs.",
  },
  team: {
    path: "/team",
    title: "UniEraX Team Panel — Founder-Led Ecosystem & Orbits",
    description:
      "Meet UniEraX founder Zeshan Zahid and explore our transparent orbit structure showing only verified people — never invented team placeholders.",
  },
  resources: {
    path: "/resources",
    title: "UniEraX Resources — Public Blueprints, Panels & Guides",
    description:
      "Access UniEraX's public architecture summaries, Q-Safe guided educational labs, developer proposals and downloadable specification files in one directory.",
  },
  downloads: {
    path: "/downloads",
    title: "UniEraX Downloads — Specifications & Pre-Launch Status",
    description:
      "Download honest Markdown specifications for Business OS, Creator Engine and the six-product ecosystem while desktop installers wait for product launch.",
  },
  hub: {
    path: "/hub",
    title: "UniEraX Hub — Unified Pre-Launch Product Status Board",
    description:
      "Preview the UniEraX Hub prototype displaying live waitlist status across Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS and Trust Shield.",
  },
  contact: {
    path: "/contact",
    title: "Contact UniEraX — Direct Founder & Project Inquiry Form",
    description:
      "Reach UniEraX founder Zeshan Zahid through the site's single verified contact form for custom development, partnerships, product waitlists or hiring.",
  },
  research: {
    path: "/research-private",
    title: "UniEraX Private Research — Founder Passcode Protected Portal",
    description:
      "UniEraX Q-Safe internal studies, collaborator rosters and findings stay strictly private behind the founder passcode and never appear publicly.",
    noindex: true,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy — UniEraX Ecosystem & Q-Safe Research",
    description:
      "Read how UniEraX handles waitlist signups and contact inquiries cleanly in SQLite without ad trackers, cookies or third-party data harvesting.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Use — UniEraX Pre-Launch Website Standards",
    description:
      "Review UniEraX's honest pre-launch terms of use covering product development statuses, non-binding waitlists and engineering specification disclosures.",
  },
  disclosure: {
    path: "/disclosure",
    title: "Responsible Security Disclosure — UniEraX & Q-Safe Policy",
    description:
      "Learn how to privately report website security issues to founder Zeshan Zahid under Q-Safe's strictly defensive disclosure and testing guidelines.",
  },
  accessibility: {
    path: "/accessibility",
    title: "Accessibility Commitment — UniEraX Inclusive Web Standards",
    description:
      "Review UniEraX's accessibility standards: semantic landmarks, keyboard navigation, reduced-motion controls, mobile layouts and clear high-contrast type.",
  },
  contribution: {
    path: "/contribution",
    title: "Contribution Policy — Q-Safe & UniEraX Research Standards",
    description:
      "Understand UniEraX's scientific contribution rules: proposals first, reproducible empirical benchmarks, honest attribution and defensive-only security.",
  },
};

const HOME_SEO: SeoConfig = {
  path: "/",
  title: "UniEraX — Six Software Products & Q-Safe Security Research",
  description:
    "UniEraX builds Business OS, Creator Engine, OneCity, AURA SAFE, Trade OS and Trust Shield plus Q-Safe research & client engineering by Zeshan Zahid.",
};

export function resolveSeoConfig(opts: {
  view: "site" | "admin" | "researcher" | "bots";
  page: PageKey | null;
  productSlug: string | null;
  notFound?: boolean;
  pathname?: string;
}): SeoConfig {
  if (opts.view !== "site") {
    return {
      path: `/${opts.view}`,
      title: `UniEraX ${opts.view.charAt(0).toUpperCase() + opts.view.slice(1)} Workspace — Founder Only`,
      description: "Private passcode-protected UniEraX founder management console.",
      noindex: true,
    };
  }
  if (opts.notFound) {
    return {
      path: opts.pathname || "/404",
      title: "Page Not Found — UniEraX Technology Ecosystem",
      description:
        "The requested page could not be found on UniEraX. Explore the six software platforms, Q-Safe research, services or contact the founder.",
      noindex: true,
    };
  }
  if (opts.productSlug && SIX_PRODUCTS_SPEC[opts.productSlug]) {
    const p = SIX_PRODUCTS_SPEC[opts.productSlug]!;
    return {
      path: `/products/${p.slug}`,
      title: p.seo.title,
      description: p.seo.description,
      productSlug: p.slug,
    };
  }
  if (opts.page && PAGE_SEO[opts.page]) {
    return PAGE_SEO[opts.page];
  }
  return HOME_SEO;
}

export function parseRoutePath(pathname: string): {
  page: PageKey | null;
  productSlug: string | null;
  notFound: boolean;
} {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") {
    return { page: null, productSlug: null, notFound: false };
  }
  if (clean === "/research" || clean === "/research-private") {
    return { page: "research", productSlug: null, notFound: false };
  }
  if (clean === "/responsible-disclosure") {
    return { page: "disclosure", productSlug: null, notFound: false };
  }
  if (clean.startsWith("/products/")) {
    const slug = clean.slice("/products/".length);
    if (SIX_PRODUCTS_SPEC[slug]) {
      return { page: null, productSlug: slug, notFound: false };
    }
    return { page: null, productSlug: null, notFound: true };
  }
  const entries = Object.entries(PAGE_SEO) as Array<[PageKey, { path: string }]>;
  for (const [k, v] of entries) {
    if (v.path === clean) {
      return { page: k, productSlug: null, notFound: false };
    }
  }
  return { page: null, productSlug: null, notFound: true };
}

function upsertMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

const QSAFE_FAQ_LD = [
  {
    q: "Is Q-Safe a finished or live product today?",
    a: "No. Q-Safe is in Development and Research Planning targeting January 2027. No paid plans or production guarantees exist today.",
  },
  {
    q: "What are the interactive laboratories on this page?",
    a: "They are free, browser-based guided sandboxes (Quantum, PQC, AI Security) designed so anyone can learn step by step.",
  },
  {
    q: "Why are research fields and collaborators hidden?",
    a: "Per founder policy, internal study fields, collaborator rosters, and planning records stay locked behind the founder passcode.",
  },
  {
    q: "How do I follow updates or ask a question?",
    a: "Join the Q-Safe waitlist on this page for January 2027 launch news, or send a note via our single UniEraX contact form.",
  },
];

export function applyDocumentSeo(cfg: SeoConfig, ogImageAbsPath?: string) {
  document.title = cfg.title;
  const fullUrl = `${SITE_BASE_URL}${cfg.path === "/" ? "" : cfg.path}`;
  const ogImg = ogImageAbsPath
    ? ogImageAbsPath.startsWith("http")
      ? ogImageAbsPath
      : `${SITE_BASE_URL}${ogImageAbsPath}`
    : `${SITE_BASE_URL}/assets/og-unierax.webp`;

  upsertMeta("name", "description", cfg.description);
  upsertMeta("name", "robots", cfg.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");
  upsertLink("canonical", fullUrl);

  upsertMeta("property", "og:title", cfg.title);
  upsertMeta("property", "og:description", cfg.description);
  upsertMeta("property", "og:type", cfg.productSlug ? "product" : "website");
  upsertMeta("property", "og:url", fullUrl);
  upsertMeta("property", "og:image", ogImg);

  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", cfg.title);
  upsertMeta("name", "twitter:description", cfg.description);
  upsertMeta("name", "twitter:image", ogImg);

  // Sync browser URL without reload for clean crawlable paths (including /research-private)
  try {
    const isPrivateResearch = cfg.path === "/research-private";
    if (window.location.pathname !== cfg.path && (!cfg.noindex || isPrivateResearch)) {
      window.history.replaceState(null, "", cfg.path);
    }
  } catch {
    // Ignore restricted history contexts
  }

  // Update structured JSON-LD
  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "Organization",
      "@id": `${SITE_BASE_URL}#org`,
      name: "UniEraX",
      url: SITE_BASE_URL,
      email: "zeshanzahid202@gmail.com",
      founder: { "@id": `${SITE_BASE_URL}#founder` },
      sameAs: ["https://www.linkedin.com/in/zeshan-zahid-944693414/"],
    },
    {
      "@type": "Person",
      "@id": `${SITE_BASE_URL}#founder`,
      name: "Zeshan Zahid",
      jobTitle: "Founder & Full-Stack Developer",
      sameAs: [
        "https://www.linkedin.com/in/zeshan-zahid-944693414/",
        "https://zeshan-portfolio-wine.vercel.app/",
      ],
    },
    {
      "@type": "WebSite",
      name: "UniEraX",
      url: SITE_BASE_URL,
      publisher: { "@id": `${SITE_BASE_URL}#org` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement:
        cfg.path === "/"
          ? [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_BASE_URL }]
          : [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_BASE_URL },
              { "@type": "ListItem", position: 2, name: cfg.title.split(" — ")[0], item: fullUrl },
            ],
    },
  ];

  if (cfg.productSlug && SIX_PRODUCTS_SPEC[cfg.productSlug]) {
    const spec = SIX_PRODUCTS_SPEC[cfg.productSlug]!;
    graph.push({
      "@type": "SoftwareApplication",
      name: spec.name,
      applicationCategory: spec.commercial.category,
      operatingSystem: "Web / Cross-Platform",
      description: spec.seo.description,
      featureList: spec.modules.slice(0, 6).map((m) => m.name),
      creator: { "@id": `${SITE_BASE_URL}#org` },
    });
  }

  if (cfg.isFaq) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: QSAFE_FAQ_LD.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }

  let ldEl = document.getElementById("unierax-jsonld") as HTMLScriptElement | null;
  if (!ldEl) {
    ldEl = document.createElement("script");
    ldEl.id = "unierax-jsonld";
    ldEl.type = "application/ld+json";
    document.head.appendChild(ldEl);
  }
  ldEl.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}
