export type ColorSwatch = {
  name: string;
  hex: string;
};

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
  palette: ColorSwatch[];
  uspTitle: string;
  uspSummary: string;
  uspFlow: string[];
  modulesTitle: string;
  modules: Array<{ name: string; scope: string }>;
  extraModulesNote?: string;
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
    tagline: "Your Entire Business. One Intelligent Operating System.",
    vision:
      "Replace disconnected spreadsheets and single-purpose apps with one unified operating system for finance, commerce, HR, CRM, projects and authorized automation.",
    phaseBadge: "Phase 1 · Existing Code · Active Development",
    isPhase2Idea: false,
    primaryAccent: "#1261D6",
    secondaryAccent: "#00D9FF",
    surfaceBg: "#080A0F",
    palette: [
      { name: "Obsidian Black", hex: "#080A0F" },
      { name: "Royal Blue", hex: "#1261D6" },
      { name: "Electric Cyan", hex: "#00D9FF" },
      { name: "Arctic White", hex: "#F4F7FA" },
      { name: "Imperial Gold", hex: "#D4AF37" },
    ],
    uspTitle: "Signature USP — Business Autopilot",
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
    innovations: [
      { name: "Adaptive Business DNA", desc: "Tailors menus, fields and terminology to your trade (retail, pharmacy, textile, agency)." },
      { name: "Business Digital Twin", desc: "Real-time structured operational mirror linking inventory, cash flow and team capacity." },
      { name: "Revenue Intelligence", desc: "Connects pipeline velocity, quote win rates and margin leaks in one view." },
      { name: "Executive Copilot", desc: "Natural-language operational briefing backed by live company records — zero fabricated stats." },
      { name: "Business Simulator", desc: "Scenario planning before committing stock, pricing or staffing decisions." },
    ],
    commercial: {
      buyers: "Enterprises, manufacturers, agencies, software houses",
      decisionMakers: "CEO, COO, CFO, CTO",
      revenueModel: "SaaS subscriptions, enterprise license, private deployment",
      techStack: "React, TypeScript, Node.js, PostgreSQL, Python AI services",
      category: "Competes in SAP, Odoo, Zoho & Microsoft Dynamics segment",
      targetLicense: "Illustrative license target after validation: $5,000–$25,000 (not a sold price or guarantee)",
      proposedSubdomain: "business.unierax.com (Proposed — not configured or live)",
    },
    honestyNotice:
      "Honest status: Phase 1 active development — local Enterprise OS and Lead-to-Cash codebases exist in development; no public SaaS subscriptions or live enterprise deployments are on sale yet.",
    reference: {
      what: "All-in-one enterprise OS unifying CRM, POS, inventory, accounting, HR and approved automation.",
      who: "Growing businesses, factories, pharmacies and agencies tired of disconnected software.",
      example: "A converted CRM deal automatically provisions project milestones and draft invoice line items after manager sign-off.",
    },
    seo: {
      title: "UniEraX Business OS — Intelligent Enterprise Operating System",
      description:
        "UniEraX Business OS unifies CRM, POS, inventory, accounting, HR, projects and Business Autopilot into one system. Phase 1 active development.",
    },
  },

  "creator-engine": {
    slug: "creator-engine",
    name: "UniEraX Creator Engine",
    tagline: "One Vision. Infinite Creative Possibilities.",
    vision:
      "Turn a single creative brief or long recording into edited videos, branded graphics, articles, voiceovers and multi-channel campaigns inside one local-first studio.",
    phaseBadge: "Phase 1 · Existing Code · Active Development",
    isPhase2Idea: false,
    primaryAccent: "#7545C5",
    secondaryAccent: "#A78BFA",
    surfaceBg: "#101018",
    palette: [
      { name: "Studio Black", hex: "#101018" },
      { name: "Royal Violet", hex: "#7545C5" },
      { name: "Lilac", hex: "#A78BFA" },
      { name: "Soft White", hex: "#F7F5FC" },
      { name: "Imperial Gold", hex: "#D4AF37" },
    ],
    uspTitle: "Signature USP — One-Click Campaign Factory",
    uspSummary:
      "Transform one core creative brief into synchronized assets across video, design, writing and scheduling with structured human approval.",
    uspFlow: [
      "One brief",
      "Videos, graphics, articles, ads, voiceovers, decks & emails",
      "Edit in unified workspace",
      "Client & team review",
      "Approve deliverables",
      "Publish & export ZIP pack",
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
    innovations: [
      { name: "Brand DNA Engine", desc: "Enforces exact brand colours, typography and voice across every generated deliverable." },
      { name: "Universal Creative Timeline", desc: "Inspect video cuts, copy revisions and visual graphics from one brief timeline." },
      { name: "Content Transformation Engine", desc: "Repurposes one long video into clips, posts, articles and newsletter drafts." },
      { name: "AI Creative Director", desc: "Structured campaign planning & checklist recommendations without external rented APIs." },
      { name: "Client Collaboration System", desc: "Immutable revision hashes and approval links so client sign-offs stay unambiguous." },
    ],
    commercial: {
      buyers: "Creative agencies, production houses, brands, media companies",
      decisionMakers: "CMO, Creative Director, Agency Founder",
      revenueModel: "SaaS, studio licensing, enterprise deployment",
      techStack: "React, TypeScript, FastAPI, FFmpeg, Python, local AI models",
      category: "Competes in Adobe Creative Cloud, Canva, CapCut & Descript space",
      targetLicense: "Illustrative license target after validation: $5,000–$20,000 (not a sold price or guarantee)",
      proposedSubdomain: "creator.unierax.com (Proposed — not configured or live)",
    },
    honestyNotice:
      "Honest status: Phase 1 active development — local FastAPI/FFmpeg clipping engine and Brand Studio TS/SQLite code exist in development; no public SaaS launch yet.",
    reference: {
      what: "Unified video, graphic, copy and campaign studio turning one brief into complete multi-format assets.",
      who: "Creators, agencies, YouTubers and brand teams shipping content daily.",
      example: "Upload one recorded briefing to extract clipped shorts, verified PNG graphics, copy drafts and a campaign ZIP pack.",
    },
    seo: {
      title: "UniEraX Creator Engine — AI Creative Production Studio",
      description:
        "UniEraX Creator Engine turns one brief into videos, graphics, captions and campaigns across 15 studios with Brand DNA and local AI.",
    },
  },

  onecity: {
    slug: "onecity",
    name: "OneCity by UniEraX",
    tagline: "One City. One Platform. Everything Connected.",
    vision:
      "Launch an entire local commerce, service booking and city delivery ecosystem under your own brand with deterministic settlement ledgers and live tracking.",
    phaseBadge: "Phase 1 · Existing Code · Active Development",
    isPhase2Idea: false,
    primaryAccent: "#087F72",
    secondaryAccent: "#14B8A6",
    surfaceBg: "#073B35",
    palette: [
      { name: "Deep Teal", hex: "#073B35" },
      { name: "Emerald", hex: "#087F72" },
      { name: "Mint", hex: "#14B8A6" },
      { name: "Amber", hex: "#F59E0B" },
      { name: "Soft White", hex: "#F4F8F6" },
    ],
    uspTitle: "Signature USP — City Marketplace in a Box",
    uspSummary:
      "Any company or regional operator can license OneCity infrastructure to launch a multi-zone urban services and delivery marketplace across 4 connected apps.",
    uspFlow: [
      "Customer App request",
      "Zone & Provider matching",
      "Quote / Fixed confirmation",
      "Provider or Delivery execution",
      "Admin Console verification",
      "Deterministic Commission Ledger",
    ],
    modulesTitle: "4 Dedicated Apps & 18 Platform Modules",
    modules: [
      { name: "App 1 · Customer App", scope: "Saved addresses, service discovery, booking & live timeline" },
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
    innovations: [
      { name: "Smart Service Matching", desc: "Matches requests with verified nearby providers using zone coverage and active capacity." },
      { name: "City Intelligence Engine", desc: "Highlights demand hotspots, SLA bottlenecks and zone fulfillment metrics." },
      { name: "Dynamic Marketplace Builder", desc: "Configure categories, pricing rules (fixed/quote) and commission rates without code." },
      { name: "Unified Service Journey", desc: "Consistent 10-state booking timeline across customer, provider, rider and admin." },
      { name: "White-Label City Infrastructure", desc: "Deploy an entire local marketplace under a partner company's own brand." },
    ],
    commercial: {
      buyers: "Logistics companies, marketplace startups, retailers",
      decisionMakers: "CEO, Founder, Head of Operations",
      revenueModel: "Platform commissions, white-label licensing, provider subscriptions",
      techStack: "React, React Native, Node.js, PostgreSQL, map integrations",
      category: "Competes in Urban Company, local service marketplaces & delivery platforms space",
      targetLicense: "Illustrative license target after validation: $5,000–$20,000 (not a sold price or guarantee)",
      proposedSubdomain: "onecity.unierax.com (Proposed — not configured or live)",
    },
    honestyNotice:
      "Honest status: Phase 1 active development — P0 Customer/Provider/Admin SQLite codebase exists in development (payments simulated/cash); Parcel Delivery & Directory are P1 roadmap.",
    reference: {
      what: "White-label local services and urban commerce marketplace powering Customer, Provider, Delivery and Admin apps.",
      who: "Founders, logistics teams and operators building a city-level booking platform.",
      example: "An operator configures zones, verifies providers, and runs bookings with an automatic 10% deterministic commission ledger.",
    },
    seo: {
      title: "OneCity by UniEraX — Urban Commerce & Marketplace Platform",
      description:
        "OneCity by UniEraX is a white-label local services and urban commerce platform with 4 connected apps, 18 modules and commission ledger.",
    },
  },

  "aura-safe": {
    slug: "aura-safe",
    name: "AURA SAFE by UniEraX",
    tagline: "Your Safety. Always Connected.",
    vision:
      "Coordinate personal safety check-ins, live location sharing, trusted contacts and institutional safety teams through one calm, privacy-first response network.",
    phaseBadge: "Phase 1 · Existing Code · Finalization",
    isPhase2Idea: false,
    primaryAccent: "#8957B5",
    secondaryAccent: "#C83F62",
    surfaceBg: "#30243D",
    palette: [
      { name: "Deep Plum", hex: "#30243D" },
      { name: "Orchid", hex: "#8957B5" },
      { name: "Lilac Mist", hex: "#DCC9F1" },
      { name: "SOS Rose", hex: "#C83F62" },
      { name: "Soft White", hex: "#FAF7FC" },
    ],
    uspTitle: "Signature USP — Intelligent Safety Response Network (Proposed)",
    uspSummary:
      "Structured multi-party escalation linking user alerts, trusted contacts and authorized organizational coordinators — clearly scoped as software assistance.",
    uspFlow: [
      "User-triggered emergency",
      "Trusted Contacts notified",
      "Location Sharing activated",
      "Safety Coordinator alerted",
      "Acknowledgment logged",
      "Coordination workflow",
      "Incident Resolution record",
    ],
    modulesTitle: "17 Safety & Coordination Modules",
    modules: [
      { name: "User SOS Trigger Flow", scope: "Clear deliberate activation reducing accidental alerts" },
      { name: "Trusted Contacts Circle", scope: "Approved family or peer emergency recipients" },
      { name: "Live GPS Location Beacon", scope: "Time-bounded coordinate sharing during active incidents" },
      { name: "Journey Guardian", scope: "Scheduled route & ETA check-in timers for commutes" },
      { name: "Silent Check-In Prompt", scope: "Discrete confirmation when a check-in window lapses" },
      { name: "Intelligent Escalation Ladder", scope: "Tiered alert routing if primary contact does not ack" },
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
    innovations: [
      { name: "Safety Timeline", desc: "Real-time chronological audit of every notification, acknowledgment and resolution." },
      { name: "Journey Guardian", desc: "Opt-in commute monitoring that checks in automatically if arrival is overdue." },
      { name: "Intelligent Escalation", desc: "Step-by-step fallback routing across contacts and coordinators." },
      { name: "Institutional Safety Command Center", desc: "Purpose-built console for universities, factories and employer security teams." },
      { name: "Privacy-First Protection", desc: "Zero continuous background tracking outside explicitly active check-ins or alerts." },
    ],
    commercial: {
      buyers: "Universities, factories, corporations, security organizations",
      decisionMakers: "HR Director, Security Head, University Administration",
      revenueModel: "Institutional licensing, white-label deployment",
      techStack: "Flutter, React, Firebase, GPS and notification services",
      category: "Personal safety and employee protection platforms",
      targetLicense: "Illustrative license target after validation: $3,000–$15,000 (not a sold price or guarantee)",
      proposedSubdomain: "aura.unierax.com (Proposed — not configured or live)",
    },
    honestyNotice:
      "Safety honesty notice: AURA SAFE's emergency workflow is PROPOSED and in finalization — not a live SOS service. Emergency reliability testing, privacy verification and actual human response arrangements are mandatory before any production deployment. Software never guarantees physical rescue.",
    reference: {
      what: "Personal and institutional safety coordination app with Journey Guardian and tiered alert acknowledgment.",
      who: "Universities, factories, corporate HR/security teams and individuals coordinating safety check-ins.",
      example: "A student or shift worker triggers a Journey Guardian check-in; only when an alert activates do trusted contacts and the campus coordinator see live coordinates.",
    },
    seo: {
      title: "AURA SAFE by UniEraX — Personal & Institutional Safety",
      description:
        "AURA SAFE by UniEraX offers proposed Journey Guardian check-ins, trusted contact alerts and institutional safety command workflows.",
    },
  },

  "trade-os": {
    slug: "trade-os",
    name: "UniEraX Trade OS",
    tagline: "Every Transaction. Every Document. Greater Confidence.",
    vision:
      "Assist exporters, banks and manufacturers by cross-checking invoices, customs files, contracts and ESG declarations through an Evidence-to-Approval Gate before execution.",
    phaseBadge: "Phase 2 · Selected Idea · Development Pending",
    isPhase2Idea: true,
    primaryAccent: "#0F766E",
    secondaryAccent: "#5EEAD4",
    surfaceBg: "#0C1D29",
    palette: [
      { name: "Trade Navy", hex: "#0C1D29" },
      { name: "Deep Teal", hex: "#0F766E" },
      { name: "Electric Mint", hex: "#5EEAD4" },
      { name: "Imperial Gold", hex: "#D4AF37" },
      { name: "Platinum", hex: "#F8FAFC" },
    ],
    uspTitle: "Signature USP — Evidence-to-Approval Gate",
    uspSummary:
      "Cross-verifies trade packages against documents and regulatory rules, surfaces evidence-linked discrepancies and routes verified dossiers for executive sign-off.",
    uspFlow: [
      "Upload documents",
      "Extract structured info",
      "Cross-check documents & rules",
      "Identify evidence-linked discrepancies",
      "Recommend corrections",
      "Authorized management review",
      "Export verified review package",
    ],
    modulesTitle: "6 Intelligence Engines & 14 Planned Capabilities",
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
    innovations: [
      { name: "Evidence-to-Approval Gate", desc: "Every anomaly points back to exact source document lines before CFO release." },
      { name: "6-Engine Cross-Verification", desc: "Checks trade, fiscal, contract, procurement, credit and ESG in one pass." },
      { name: "Duplicate Invoice Guard", desc: "Detects duplicate submissions and quantity drift across shipment folders." },
      { name: "Enterprise Knowledge Graph", desc: "Connects suppliers, buyers, contracts and historical exceptions cleanly." },
      { name: "Private Deployment Ready", desc: "Designed so sensitive export & banking trade packets can run inside private environments." },
    ],
    commercial: {
      buyers: "Exporters, banks, textile mills, manufacturing companies (negotiation targets only — no existing clients claimed)",
      decisionMakers: "CFO, Head of Trade, Compliance Head",
      revenueModel: "Enterprise licensing, ERP integration, private deployment",
      techStack: "Next.js, TypeScript, PostgreSQL, Python, OCR and AI services",
      category: "Enterprise trade compliance & financial document verification",
      targetLicense: "Illustrative license target after validation: $10,000–$40,000 (not a sold price or guarantee)",
      marketNote: "Market focus: Pakistan initially, international expansion later",
      proposedSubdomain: "trade.unierax.com (Proposed — not configured or live)",
      trademarkNote: "Trademark clearance for the name UniEraX Trade OS is currently pending.",
    },
    honestyNotice:
      "Selected idea · Development pending (Phase 2). Compliance honesty: Trade OS provides compliance ASSISTANCE — never automatic legal certification or a zero-discrepancy guarantee. Illustrative specification figures (e.g., 1,482 documents, 24 discrepancies, $124,850 exposure) are example modeling numbers only, not real client outcomes.",
    reference: {
      what: "Planned trade, procurement and document verification OS built around an Evidence-to-Approval Gate.",
      who: "Export houses, textile mills, manufacturers and trade finance desks handling complex document sets.",
      example: "Illustrative workflow: scan an invoice against a bill of lading and letter of credit to flag quantity mismatches before bank submission (development pending).",
    },
    seo: {
      title: "UniEraX Trade OS — Trade & Compliance Operating System",
      description:
        "UniEraX Trade OS (Phase 2 selected idea) is a trade & supply chain compliance assistant with 6 engines and Evidence-to-Approval Gate.",
    },
  },

  "trust-shield": {
    slug: "trust-shield",
    name: "UniEraX Trust Shield",
    tagline: "Know Your Rights. Protect What Matters.",
    vision:
      "Help everyday people and financial institutions detect scams, translate fine print into plain Urdu and English, prepare evidence-backed disputes and track resolution.",
    phaseBadge: "Phase 2 · Selected Idea · Development Pending",
    isPhase2Idea: true,
    primaryAccent: "#3267E3",
    secondaryAccent: "#38E3AA",
    surfaceBg: "#101B36",
    palette: [
      { name: "Trust Navy", hex: "#101B36" },
      { name: "Royal Blue", hex: "#3267E3" },
      { name: "Sky Blue", hex: "#80B5FF" },
      { name: "Secure Mint", hex: "#38E3AA" },
      { name: "Ice White", hex: "#F3F7FF" },
    ],
    uspTitle: "Signature USP — Detect, Explain, Act & Track",
    uspSummary:
      "Plain-language consumer protection workflow available in Urdu and English — translating risk into clear user-approved action drafts.",
    uspFlow: [
      "01 Detect risk or hidden fee",
      "02 Explain in Urdu & English",
      "03 Act with evidence & user-approved drafts",
      "04 Track dispute & confirmed outcome",
    ],
    modulesTitle: "8 Protection Engines & 15 Planned Capabilities",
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
    innovations: [
      { name: "Before You Pay & Before You Sign", desc: "Fast risk checks designed to catch hidden terms before money leaves your account." },
      { name: "Urdu + English Voice & Explanation", desc: "Breaks down legal and financial jargon in everyday Urdu and English." },
      { name: "Evidence Vault & Complaint Router", desc: "Organizes timestamps, receipts and user-approved dispute drafts cleanly." },
      { name: "8-Domain Protection Engines", desc: "Covers scams, bank charges, contracts, freelancers, property and medical bills." },
      { name: "White-Label Fintech SDK", desc: "Designed so banks, wallets and telecoms can embed consumer protection natively." },
    ],
    commercial: {
      buyers: "Banks, fintechs, telecom companies, insurance companies (negotiation targets only — no existing clients claimed)",
      decisionMakers: "Chief Risk Officer, Head of Digital, CTO",
      revenueModel: "White-label licensing, enterprise SaaS, SDK licensing",
      techStack: "Next.js, React, PostgreSQL, secure storage, multimodal AI",
      category: "Digital consumer protection, anti-fraud & bilingual rights platform",
      targetLicense: "Illustrative license target after validation: $7,500–$30,000 (not a sold price or guarantee)",
      marketNote: "Market focus: Pakistan initially, Middle East and international expansion later",
      proposedSubdomain: "trust.unierax.com (Proposed — not configured or live)",
      trademarkNote: "Trademark clearance for the name UniEraX Trust Shield is currently pending.",
    },
    honestyNotice:
      "Selected idea · Development pending (Phase 2). Protection honesty: Trust Shield clearly communicates limitations around formal legal representation, fraud detection accuracy, financial recovery and property title verification — it assists users and never replaces licensed counsel. Illustrative metrics (e.g., 148 scans, 16 findings, 4 disputes, Rs. 18,500) are specification example figures only.",
    reference: {
      what: "Planned bilingual (Urdu + English) platform for fraud detection, contract translation and consumer dispute tracking.",
      who: "Consumers, freelancers, families and fintech/banking teams embedding user protection.",
      example: "Illustrative workflow: paste a fee receipt or contract clause under 'Before You Sign' to review flagged charges in plain Urdu or English (development pending).",
    },
    seo: {
      title: "UniEraX Trust Shield — Digital & Consumer Protection",
      description:
        "UniEraX Trust Shield (Phase 2 selected idea) helps users detect scams, understand contracts in Urdu & English and track consumer disputes.",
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
