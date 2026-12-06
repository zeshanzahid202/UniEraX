export type ProductSpec = {
  slug: string;
  name: string;
  tagline: string;
  vision: string;
  phaseBadge: string;
  isPhase2Idea: boolean;
  primaryAccent: string;
  secondaryAccent: string;
  surfaceBg: string;
  uspTitle: string;
  uspSummary: string;
  uspFlow: string[];
  modulesTitle: string;
  modules: Array<{ name: string; scope: string }>;
  extraModulesNote?: string;
  highlightsTitle?: string;
  innovations: Array<{ name: string; desc: string }>;
  commercial: {
    buyers: string;
    decisionMakers: string;
    revenueModel: string;
    techStack: string;
    category: string;
    targetLicense: string;
    marketNote?: string;
    proposedSubdomain: string;
    trademarkNote?: string;
  };
  honestyNotice: string;
  reference: {
    what: string;
    who: string;
    example: string;
  };
  seo: {
    title: string;
    description: string;
  };
};

export const SIX_PRODUCTS_SPEC: Record<string, ProductSpec> = {
  "business-os": {
    slug: "business-os",
    name: "UniEraX Business OS",
    tagline:
      "Replace disconnected finance, CRM, inventory, and HR tools with one approval-gated operating system.",
    vision:
      "Unify finance, commerce, HR, CRM, projects, and manager-approved automation inside one structured workspace with immutable audit logs.",
    phaseBadge: "Phase 1 · Existing Code · Active Development",
    isPhase2Idea: false,
    primaryAccent: "#1261D6",
    secondaryAccent: "#00D9FF",
    surfaceBg: "#080A0F",
    uspTitle: "Business Autopilot with Human Approval",
    uspSummary:
      "Connects operational data across departments, recommends actions, requires explicit human management approval, and tracks outcomes.",
    uspFlow: [
      "Connect departments",
      "Analyze performance",
      "Identify risks & opportunities",
      "Recommend solutions",
      "Management approval",
      "Execute authorized workflows",
      "Measure outcomes",
    ],
    modulesTitle: "18 Core System Modules",
    modules: [
      { name: "Executive Command Center", scope: "Cross-branch KPIs, approvals & operational visibility" },
      { name: "AI Copilot & Autopilot", scope: "Rule-backed recommendations with approval gates" },
      { name: "CRM & Customer Engagement", scope: "Accounts, contacts, pipelines, quotations & follow-ups" },
      { name: "Sales & Order Management", scope: "Quotes to orders, fulfillment tracking & billing" },
      { name: "Inventory & Warehouse", scope: "Multi-branch stock levels, alerts & adjustments" },
      { name: "Procurement & Vendors", scope: "Purchase orders, supplier records & payables" },
      { name: "POS & Billing Terminal", scope: "Fast checkout counters and pharmacy/retail billing" },
      { name: "Double-Entry Accounting", scope: "Ledgers, journals, receivables & reconciliation" },
      { name: "Expenses & Budgets", scope: "Department budgets, approvals & cost tracking" },
      { name: "HR, Attendance & Payroll", scope: "Staff directory, roles, leave & salary workflows" },
      { name: "Projects & Milestones", scope: "Convert deals into scheduled delivery tasks" },
      { name: "Document Vault", scope: "Contracts, invoices & compliance records" },
      { name: "Analytics & Forecasting", scope: "Executive revenue intelligence & margin checks" },
      { name: "Multi-Branch Administration", scope: "Branch isolation & consolidated company views" },
      { name: "Role-Based Access (RBAC)", scope: "7+ server-enforced operational roles" },
      { name: "Workflow Automation", scope: "Trigger-action operational rules & alerts" },
      { name: "Audit Trail & Governance", scope: "Immutable logs for approvals and postings" },
      { name: "Notifications & Digests", scope: "Low-stock, overdue invoice & milestone alerts" },
    ],
    highlightsTitle: "Key architectural mechanisms",
    innovations: [
      {
        name: "Adaptive Business Terminology",
        desc: "Configures menus, fields, and units for retail, pharmacy, wholesale, or agency operations.",
      },
      {
        name: "Unified Ledger & Stock Sync",
        desc: "Ties inventory counts, double-entry postings, and sales orders in one relational schema.",
      },
      {
        name: "Approval-Gated Recommendations",
        desc: "Drafts operational actions from stored company records and blocks execution until management signs off.",
      },
    ],
    commercial: {
      buyers: "Enterprises, manufacturers, agencies, software houses",
      decisionMakers: "CEO, COO, CFO, CTO",
      revenueModel: "SaaS subscriptions, enterprise license, private deployment (planned)",
      techStack: "React, TypeScript, Node.js, PostgreSQL, Python AI services",
      category: "Enterprise resource planning & operations workspace",
      targetLicense: "Pre-launch — quoted per project after pilot validation; nothing on sale yet",
      proposedSubdomain: "business.unierax.com (Proposed — not configured yet)",
    },
    honestyNotice:
      "Honest status: Phase 1 local build — Enterprise OS and Lead-to-Cash codebases exist in active development and remain unaudited. Nothing is launched or sold yet.",
    reference: {
      what: "All-in-one enterprise OS unifying CRM, POS, inventory, accounting, HR, and approved automation.",
      who: "Growing businesses, factories, pharmacies, and agencies replacing disconnected software.",
      example:
        "A converted CRM deal provisions project milestones and draft invoice line items after manager sign-off.",
    },
    seo: {
      title: "UniEraX Business OS — Enterprise Operations System",
      description:
        "UniEraX Business OS unifies CRM, POS, inventory, accounting, HR, projects, and approval-gated automation. Phase 1 local build.",
    },
  },

  "creator-engine": {
    slug: "creator-engine",
    name: "UniEraX Creator Engine",
    tagline:
      "Turn one recording or brief into video cuts, 2D graphics, copy drafts, and campaign assets in a local studio.",
    vision:
      "Bring video clipping, brand-locked 2D layout design, copywriting, and client review bundles into one local-first creative workspace.",
    phaseBadge: "Phase 1 · Existing Code · Active Development",
    isPhase2Idea: false,
    primaryAccent: "#D4AF37",
    secondaryAccent: "#E5C453",
    surfaceBg: "#101018",
    uspTitle: "Single-Brief Campaign Assembly",
    uspSummary:
      "Transforms one core brief into synchronized video clips, social graphics, written copy, and approval-tracked export packs.",
    uspFlow: [
      "One creative brief",
      "Video clips, graphics, captions & drafts",
      "Unified studio refinement",
      "Tokenized client review",
      "Approved deliverables",
      "Deterministic ZIP export",
    ],
    modulesTitle: "15 Creative Production Studios",
    modules: [
      { name: "AI Smart Clipping Studio", scope: "Turn long recordings into vertical/short highlights" },
      { name: "Highlight & Hook Finder", scope: "Score strongest talking points across timelines" },
      { name: "Multilingual Captions & Subtitles", scope: "Speech-to-text captions styled per brand kit" },
      { name: "Silence & Scene Detection", scope: "Automatic cut cleanup via FFmpeg & PySceneDetect" },
      { name: "2D Canvas Design Studio", scope: "Social banners, carousels & verifiable PNG exports" },
      { name: "Thumbnail Concept Lab", scope: "Title + visual framing combinations for CTR focus" },
      { name: "AI Writing & Copy Studio", scope: "Scripts, blog posts, emails & revision hashing" },
      { name: "Versioned Brand Kit Vault", scope: "Locked palettes, fonts & tone across campaigns" },
      { name: "Audio & Voiceover Suite", scope: "Clean audio prep, pacing & track normalization" },
      { name: "Presentation Deck Builder", scope: "Brief-to-deck storyboards for client pitches" },
      { name: "Campaign Planner & Calendar", scope: "Cross-platform scheduling timelines & deliverables" },
      { name: "Aspect-Ratio Reframer", scope: "16:9, 9:16 and 1:1 reframing in batch" },
      { name: "Client Review Links", scope: "Expiring tokenized review boards with comments" },
      { name: "Campaign ZIP Exporter", scope: "Single bundle with renders, CSVs & manifests" },
      { name: "Content Performance Tracker", scope: "Workspace tracking for shipped assets" },
    ],
    highlightsTitle: "Core engineering pillars",
    innovations: [
      {
        name: "Versioned Brand Kit Vault",
        desc: "Enforces approved colours, fonts, and tone rules across generated designs and copy.",
      },
      {
        name: "Local FFmpeg & Scene Pipeline",
        desc: "Handles scene detection, silence trimming, and aspect reframing locally with Python and FFmpeg.",
      },
      {
        name: "Immutable Review Revisions",
        desc: "Hashes copy revisions and exports structured campaign ZIP manifests for unambiguous client sign-off.",
      },
    ],
    commercial: {
      buyers: "Creative agencies, production houses, brands, media teams",
      decisionMakers: "CMO, Creative Director, Agency Founder",
      revenueModel: "Studio licensing, SaaS, self-hosted deployment (planned)",
      techStack: "React, TypeScript, FastAPI, FFmpeg, Python, local models",
      category: "Multi-format video, design, and campaign production studio",
      targetLicense: "Pre-launch — quoted per project after validation; nothing on sale yet",
      proposedSubdomain: "creator.unierax.com (Proposed — not configured yet)",
    },
    honestyNotice:
      "Honest status: Phase 1 local P0 MVP build — FastAPI/FFmpeg clipping engine and Brand Studio SQLite codebases exist in active development and remain unaudited. No public launch yet.",
    reference: {
      what: "Unified video clipping, 2D graphic design, copywriting, and campaign packaging studio.",
      who: "Creators, agencies, editors, and brand teams shipping multi-format deliverables.",
      example:
        "Upload a recorded briefing to cut vertical clips, export branded PNG cards, and bundle copy in one ZIP manifest.",
    },
    seo: {
      title: "UniEraX Creator Engine — Local-First Creative Studio",
      description:
        "UniEraX Creator Engine turns one brief into video clips, 2D graphics, captions, and ZIP manifests across 15 studios. Phase 1 local build.",
    },
  },

  onecity: {
    slug: "onecity",
    name: "OneCity by UniEraX",
    tagline:
      "White-label local services and urban delivery infrastructure with four role apps and a settlement ledger.",
    vision:
      "Enable regional operators to run verified service bookings, rider dispatch, and deterministic commission accounting under one city brand.",
    phaseBadge: "Phase 1 · Existing Code · Active Development",
    isPhase2Idea: false,
    primaryAccent: "#00B4D8",
    secondaryAccent: "#7EEEFF",
    surfaceBg: "#073B35",
    uspTitle: "City Marketplace Infrastructure",
    uspSummary:
      "Combines customer booking, provider quoting, rider handoff tracking, and admin commission reconciliation across one shared 10-state machine.",
    uspFlow: [
      "Customer App request",
      "Zone & Provider matching",
      "Fixed or quote confirmation",
      "Provider / Delivery execution",
      "Admin Console verification",
      "Commission ledger entry",
    ],
    modulesTitle: "4 Role Apps & 18 Platform Modules",
    modules: [
      { name: "App 1 · Customer App", scope: "Saved addresses, service discovery, booking & order timeline" },
      { name: "App 2 · Service Provider App", scope: "Availability toggle, assignment SLA, quotes & earnings ledger" },
      { name: "App 3 · Delivery Partner App", scope: "Dispatch routing, pickup/drop checkpoints & handoff proof" },
      { name: "App 4 · City Admin Console", scope: "Provider verification, matching, commissions & disputes" },
      { name: "City & Zone Geofencing", scope: "Neighborhood zones and per-zone service availability" },
      { name: "10-State Booking Machine", scope: "Server-enforced lifecycle from requested to completed" },
      { name: "Fixed & Quote Pricing Modes", scope: "Transparent fixed rates or inspected custom quotes" },
      { name: "Smart Assignment Matching", scope: "Rank approved providers by zone, rating & load" },
      { name: "Expiry & Auto-Reassign", scope: "Accept countdown timers preventing stalled bookings" },
      { name: "Commission & Reversal Ledger", scope: "Unique-indexed commission math and refund safety" },
      { name: "Provider Onboarding & KYC", scope: "Verification queues and document review status" },
      { name: "Dispute & Support Ticketing", scope: "Structured issue resolution linked to booking events" },
      { name: "Ratings & Verified Reviews", scope: "Post-completion customer reviews tied to real orders" },
      { name: "Notification Engine", scope: "Real-time booking state alerts across all 4 roles" },
      { name: "Parcel Delivery Track", scope: "Planned P1 intra-city logistics & parcel dispatch" },
      { name: "Local Business Directory", scope: "Planned P1 searchable neighborhood business pages" },
      { name: "White-Label Brand Controls", scope: "Custom themes, commission rules & city domains" },
      { name: "Audit & Settlement Reports", scope: "Exportable provider payouts & platform fee logs" },
    ],
    highlightsTitle: "Core marketplace mechanics",
    innovations: [
      {
        name: "10-State Booking Lifecycle",
        desc: "Server-validated transitions prevent skipped steps, duplicate commissions, or orphaned assignments.",
      },
      {
        name: "Zone & Capacity Matching",
        desc: "Routes new requests only to verified providers active inside the requested city zone.",
      },
      {
        name: "Deterministic Settlement Ledger",
        desc: "Computes operator fees, provider shares, and reversals in immutable ledger entries.",
      },
    ],
    commercial: {
      buyers: "Logistics operators, regional marketplace founders, retail networks",
      decisionMakers: "CEO, Founder, Head of Operations",
      revenueModel: "White-label licensing, platform commission workflows (planned)",
      techStack: "React, React Native, Node.js, PostgreSQL, mapping services",
      category: "Local service marketplace & urban dispatch infrastructure",
      targetLicense: "Pre-launch — quoted per project after validation; nothing on sale yet",
      proposedSubdomain: "onecity.unierax.com (Proposed — not configured yet)",
    },
    honestyNotice:
      "Honest status: Phase 1 local pilot build (MVP) — Customer/Provider/Admin SQLite codebase exists in active development with simulated/cash payment mode; Parcel Delivery & Directory are P1 roadmap.",
    reference: {
      what: "White-label local services marketplace connecting customers, providers, riders, and city operators.",
      who: "Regional founders, logistics companies, and multi-branch operators running urban bookings.",
      example:
        "Configure city zones, approve providers, and run a 10% commission ledger without double-entry errors.",
    },
    seo: {
      title: "OneCity by UniEraX — Local Services & Urban Commerce Platform",
      description:
        "OneCity by UniEraX pairs four marketplace role apps with a 10-state booking machine and commission ledger. Phase 1 local build.",
    },
  },

  "aura-safe": {
    slug: "aura-safe",
    name: "AURA SAFE by UniEraX",
    tagline:
      "Opt-in commute check-ins, trusted contact alerts, and institutional safety coordination in a Flutter build.",
    vision:
      "Help individuals and campus or factory teams coordinate check-ins, time-bounded location sharing, and acknowledged incident escalations.",
    phaseBadge: "Phase 1 · Existing Code · Finalization",
    isPhase2Idea: false,
    primaryAccent: "#94A3B8",
    secondaryAccent: "#E2E8F0",
    surfaceBg: "#30243D",
    uspTitle: "Structured Safety Escalation Flow (Proposed)",
    uspSummary:
      "Links deliberate user triggers, trusted personal contacts, and organizational safety coordinators — explicitly scoped as software assistance.",
    uspFlow: [
      "User-triggered alert or missed check-in",
      "Trusted contacts notified",
      "Bounded GPS beacon shared",
      "Safety coordinator alerted",
      "Acknowledgment logged",
      "Coordination & closure record",
    ],
    modulesTitle: "17 Safety & Coordination Modules",
    modules: [
      { name: "User SOS Trigger Flow", scope: "Clear deliberate activation reducing accidental alerts" },
      { name: "Trusted Contacts Circle", scope: "Approved family or peer emergency recipients" },
      { name: "Bounded GPS Beacon", scope: "Time-limited coordinate sharing during active incidents" },
      { name: "Journey Guardian", scope: "Scheduled route & ETA check-in timers for commutes" },
      { name: "Silent Check-In Prompt", scope: "Discrete confirmation when a check-in window lapses" },
      { name: "Escalation Ladder", scope: "Tiered alert routing if primary contact does not acknowledge" },
      { name: "Institutional Command Center", scope: "Campus, factory or corporate safety desk dashboard" },
      { name: "Coordinator Dispatch Log", scope: "Acknowledgment timestamps and responder notes" },
      { name: "Zone & Campus Boundaries", scope: "Institution-specific safe zones and gates" },
      { name: "Privacy-First Permissions", scope: "Location shares only during active trips or alerts" },
      { name: "Incident Timeline Archive", scope: "Chronological record from trigger to resolution" },
      { name: "Medical & ICE Card", scope: "Optional emergency profile visible only when triggered" },
      { name: "Offline Fallback SMS Queue", scope: "Planned resilient dispatch over weak cellular links" },
      { name: "Shift & Security Roster", scope: "Assign on-duty coordinators per organization" },
      { name: "Multi-Channel Notifications", scope: "Push, coordinator console and audible status cues" },
      { name: "Post-Incident Review", scope: "Structured closure notes and false-alarm tagging" },
      { name: "White-Label Campus Branding", scope: "Institutional theme & custom emergency directories" },
    ],
    highlightsTitle: "Safety design priorities",
    innovations: [
      {
        name: "Journey Guardian Check-Ins",
        desc: "Opt-in commute timers prompt confirmation before escalating an overdue arrival.",
      },
      {
        name: "Privacy-Scoped Location",
        desc: "No continuous background tracking outside explicitly active check-ins or triggered alerts.",
      },
    ],
    commercial: {
      buyers: "Universities, factories, employers, campus security offices",
      decisionMakers: "HR Director, Security Head, University Administration",
      revenueModel: "Institutional deployment & licensing (planned)",
      techStack: "Flutter, React, Firebase, GPS and notification services",
      category: "Personal & organizational safety coordination software",
      targetLicense: "Pre-launch — quoted per institution after validation; nothing on sale yet",
      proposedSubdomain: "aura.unierax.com (Proposed — not configured yet)",
    },
    honestyNotice:
      "Safety honesty notice: AURA SAFE's emergency workflow is proposed and in development — NOT an operational emergency dispatch service. Field reliability testing, privacy review, and real human responder staffing are required before any deployment. Software alone never guarantees physical rescue.",
    reference: {
      what: "Personal and institutional safety check-in app with Journey Guardian timers and incident logs.",
      who: "Universities, factories, corporate HR/security teams, and commuters.",
      example:
        "A commuter starts a Journey Guardian timer; coordinates are shared only if a check-in expires unconfirmed or an alert is triggered.",
    },
    seo: {
      title: "AURA SAFE by UniEraX — Personal & Institutional Safety App",
      description:
        "AURA SAFE by UniEraX provides Journey Guardian check-ins, trusted contact alerts, and institutional escalation workflows. Phase 1 Flutter build.",
    },
  },

  "trade-os": {
    slug: "trade-os",
    name: "UniEraX Trade OS",
    tagline:
      "Selected Phase 2 concept for cross-checking export invoices, packing lists, customs files, and ESG records before executive sign-off.",
    vision:
      "Help exporters and trade finance teams review complex document packets against structured rules and flag mismatches for human decision-making.",
    phaseBadge: "Phase 2 · Selected Idea · Development Pending",
    isPhase2Idea: true,
    primaryAccent: "#0F766E",
    secondaryAccent: "#5EEAD4",
    surfaceBg: "#0C1D29",
    uspTitle: "Planned Evidence-to-Approval Gate",
    uspSummary:
      "Planned workflow that links flagged discrepancies directly to source document lines and routes review packages for management sign-off.",
    uspFlow: [
      "Upload trade documents",
      "Extract structured fields",
      "Cross-check rules & figures",
      "Surface source-linked mismatches",
      "Authorized executive sign-off",
      "Export review dossier",
    ],
    modulesTitle: "6 Planned Engines & 14 Capabilities",
    modules: [
      { name: "Engine 1 · Trade Verification", scope: "Invoice, packing list, BL & LC field consistency checks" },
      { name: "Engine 2 · ESG Intelligence", scope: "Supplier sustainability & emission documentation alignment" },
      { name: "Engine 3 · Procurement Intelligence", scope: "Purchase order vs vendor quote & rate verification" },
      { name: "Engine 4 · Fiscal Intelligence", scope: "Tax, duty, rebate and cross-border charge reviews" },
      { name: "Engine 5 · Contract & Tender Intelligence", scope: "Clause comparison against approved templates" },
      { name: "Engine 6 · Credit Intelligence", scope: "Counterparty exposure & settlement term visibility" },
      { name: "Universal Document Scanner", scope: "OCR + structured field extraction across trade PDFs" },
      { name: "Cross-Document Verification", scope: "Spot weight, HS-code or price mismatches early" },
      { name: "Financial Exposure Engine", scope: "Highlight flagged discrepancy amounts before payment" },
      { name: "Duplicate Invoice Detection", scope: "Catch repeated invoice references across batches" },
      { name: "Supplier & Regulatory Knowledge Base", scope: "Rulebooks & supplier risk checklists" },
      { name: "Audit Dossier & Replay", scope: "Evidence-linked review bundles & change history" },
      { name: "ERP Integration & Approval Gateway", scope: "Connect approvals safely with accounting systems" },
      { name: "CFO Command Center & Private Deploy", scope: "Executive exposure summaries on dedicated infra" },
    ],
    innovations: [],
    commercial: {
      buyers: "Exporters, banks, textile mills, manufacturers (planned target market only)",
      decisionMakers: "CFO, Head of Trade, Compliance Head",
      revenueModel: "Enterprise licensing, ERP integration, private deployment (planned)",
      techStack: "Next.js, TypeScript, PostgreSQL, Python, OCR services (planned)",
      category: "Trade compliance assistance & document cross-verification (Phase 2 idea)",
      targetLicense: "Pre-development idea — pricing & scope to be defined after Phase 1 gates",
      marketNote: "Initial market focus: Pakistan exporters; international later",
      proposedSubdomain: "trade.unierax.com (Proposed — not built)",
      trademarkNote: "Trademark clearance for the name UniEraX Trade OS is currently pending.",
    },
    honestyNotice:
      "Selected idea · Development pending (Phase 2 — not yet coded). Compliance honesty: Trade OS is planned as compliance assistance only — never legal certification or a zero-discrepancy guarantee.",
    reference: {
      what: "Planned trade document review system centered on an Evidence-to-Approval Gate.",
      who: "Export houses, textile mills, manufacturers, and trade finance teams.",
      example:
        "Planned concept: compare a commercial invoice against a bill of lading and letter of credit to highlight quantity mismatches before bank filing.",
    },
    seo: {
      title: "UniEraX Trade OS — Phase 2 Trade Document Verification Concept",
      description:
        "UniEraX Trade OS is a Phase 2 selected idea (development pending) for cross-checking export invoices, packing lists, and compliance documents.",
    },
  },

  "trust-shield": {
    slug: "trust-shield",
    name: "UniEraX Trust Shield",
    tagline:
      "Selected Phase 2 concept for bilingual Urdu and English contract reading, scam warning checks, and dispute tracking.",
    vision:
      "Help everyday people and financial institutions spot suspicious payment requests, read fine print in plain Urdu or English, and organize user-approved dispute drafts.",
    phaseBadge: "Phase 2 · Selected Idea · Development Pending",
    isPhase2Idea: true,
    primaryAccent: "#3267E3",
    secondaryAccent: "#38E3AA",
    surfaceBg: "#101B36",
    uspTitle: "Planned Detect, Explain, Act & Track Loop",
    uspSummary:
      "Plain-language consumer protection workflow planned in Urdu and English so users understand fees and terms before paying or signing.",
    uspFlow: [
      "01 Check link, fee, or clause",
      "02 Explain risk in Urdu & English",
      "03 Prepare user-approved dispute draft",
      "04 Track complaint status",
    ],
    modulesTitle: "8 Planned Protection Engines & 15 Capabilities",
    modules: [
      { name: "Engine 1 · Scam & Fraud Shield", scope: "Analyze suspicious payment links & social claims" },
      { name: "Engine 2 · Financial Charge Intelligence", scope: "Highlight hidden bank, card & wallet fee deductions" },
      { name: "Engine 3 · Contract Intelligence", scope: "Plain-language breakdown of clauses before signing" },
      { name: "Engine 4 · Consumer Protection", scope: "Retail refund, warranty & defective goods rights guide" },
      { name: "Engine 5 · Citizen Rights Assistant", scope: "Structured bilingual civic & complaint pathways" },
      { name: "Engine 6 · Property Protection", scope: "Checklist of ownership & transfer risks before payment" },
      { name: "Engine 7 · Medical Billing Protection", scope: "Spot itemized clinic or hospital billing discrepancies" },
      { name: "Engine 8 · Freelancer Protection", scope: "Scope, milestone & payment-term safety checks" },
      { name: "Before You Pay / Before You Sign", scope: "Pre-payment and pre-signature fast risk checks" },
      { name: "Scam Intelligence & Evidence Vault", scope: "Tamper-aware screenshots & receipt storage" },
      { name: "Complaint Generator & Router", scope: "Draft consumer authority letters for user approval" },
      { name: "Case & Recovery Tracker", scope: "Track submitted complaints and dispute milestones" },
      { name: "Bilingual Voice Assistant", scope: "Planned Urdu + English spoken explanations & guidance" },
      { name: "Family & Privacy Shield", scope: "Shared protection alerts without exposing raw data" },
      { name: "Enterprise Dashboard & White-Label SDK", scope: "Embeddable protection workflows for fintechs & banks" },
    ],
    innovations: [],
    commercial: {
      buyers: "Banks, fintechs, telecoms, insurance firms & individual consumers (planned target market)",
      decisionMakers: "Chief Risk Officer, Head of Digital, CTO",
      revenueModel: "White-label SDK, institutional licensing, SaaS (planned)",
      techStack: "Next.js, React, PostgreSQL, secure storage, bilingual NLP (planned)",
      category: "Bilingual consumer protection & contract clarity concept (Phase 2 idea)",
      targetLicense: "Pre-development idea — pricing & scope to be defined after Phase 1 gates",
      marketNote: "Initial market focus: Pakistan (Urdu + English); regional later",
      proposedSubdomain: "trust.unierax.com (Proposed — not built)",
      trademarkNote: "Trademark clearance for the name UniEraX Trust Shield is currently pending.",
    },
    honestyNotice:
      "Selected idea · Development pending (Phase 2 — not yet coded). Protection honesty: Trust Shield is planned as consumer assistance only — never formal legal counsel, guaranteed fraud detection, or verified property title clearance.",
    reference: {
      what: "Planned bilingual (Urdu + English) tool for checking payment links, hidden fees, and contract fine print.",
      who: "Consumers, freelancers, families, and digital finance institutions.",
      example:
        "Planned concept: paste a fee receipt or rental clause under 'Before You Sign' to review flagged risks in plain Urdu or English.",
    },
    seo: {
      title: "UniEraX Trust Shield — Phase 2 Consumer Protection Concept",
      description:
        "UniEraX Trust Shield is a Phase 2 selected idea (development pending) for Urdu/English scam checks, contract clarity, and dispute tracking.",
    },
  },
};

export const PRODUCT_SLUG_ORDER = [
  "business-os",
  "creator-engine",
  "onecity",
  "aura-safe",
  "trade-os",
  "trust-shield",
] as const;
