# UNIERAX — COMPLETE MASTER DOCUMENT

> **Recovery Provenance:** Compiled directly from the verified local UniEraX workspace (`unierax bussiness os/`, `creator engine/`, `q safe/`) and the recovered `unierax-three-apps-source.zip` (`business-os/`, `creator-engine/`, `onecity/`).  
> **Epistemic Labeling Standard:** Every section explicitly separates **(A) Existing Verified Facts** observed in source files, **(B) Proposed / Roadmap Plans**, and **(C) Missing / Unrecorded Information**. Zero fictional details have been invented.

---

## 1. Company Identity

### Existing Verified Facts
- **Brand Name:** **UniEraX** (`01-UniEraX-Website/client/src/components/common/Logo.jsx`, `README.md`)
- **Taglines & Positioning Statements:**
  - *"Future-Focused Technology Platform"* (`01-UniEraX-Website/client/src/data/pillarsData.js`)
  - *"Future Digital Civilization"* (`01-UniEraX-Website/client/src/styles/globals.css`, `server/src/app.js`)
  - *"UniEraX is a global technology company helping businesses transform ideas, challenges, and opportunities into powerful digital products, intelligent systems, and scalable technology."* (`01-UniEraX-Website/client/src/components/layout/Footer.jsx`)
  - *"An international software technology studio and future product ecosystem serving startups, SaaS platforms, e-commerce brands, and enterprise clients across the US, UK, and worldwide."* (`unierax bussiness os/README.md`)
- **Platform Version (Corporate Website & API):** `v2.4.0` (`01-UniEraX-Website/package.json`, `Footer.jsx`, `server/src/app.js`)
- **Primary Domains & Contact Placeholders in Code:**
  - Website Admin Seed Email: `admin@unierax.com` (`01-UniEraX-Website/server/src/routes/admin.routes.js`, `prisma/seed.js`)
  - Creator Engine Dev/Seed Identities: `zeshan@unierax.com`, `creator@unierax.com`, `creator@unierax.io`, `creator@unierax.local` (`03-UniEraX-Creator-Engine/apps/dashboard/src/contexts/AuthContext.jsx`, `AgencySuite.jsx`, `apps/website/src/pages/Login.jsx`)
  - Operating Context in `OneCity` & `Business OS` Data Plans: Pakistan (`PKR` currency, `Asia/Karachi` wall-clock timezone context in `04-OneCity/DATA-PLAN.md` and `02-UniEraX-Business-OS/apps/lead-to-cash/DATA-PLAN.md`) alongside international US/UK agency positioning (`unierax bussiness os/README.md`).

### Missing / Unrecorded Information
- Legal entity registration details (e.g., LLC/Inc/Pvt Ltd name, incorporation jurisdiction, registration/tax ID, physical street address, phone number, official public support email beyond `admin@unierax.com`) are **not recorded** in the local workspace files.

---

## 2. Founder Information

### Existing Verified Facts
- **Founder Blueprint Document Reference:** `UniEraX_Three_Product_Master_Build_Blueprint.pdf` (v1.0, 2 Dec 2026, 35 pages) is cited as the founder's master build specification in `03-UniEraX-Creator-Engine/apps/brand-studio/DATA-PLAN.md` and `04-OneCity/DATA-PLAN.md`. *(Note: the PDF itself is NOT present in the local UniEraX workspace; its requirements were transcribed into the `DATA-PLAN.md` files and database schemas of `business-os`, `creator-engine`, and `onecity`.)*
- **Workspace / Seed References:** Local workspace path owner is `muhmmad zeshan zahid`, and `03-UniEraX-Creator-Engine/apps/dashboard/src/contexts/AuthContext.jsx` & `AgencySuite.jsx` include `zeshan@unierax.com` / `zeshan@unierax.io` as team/creator account identifiers.

### Missing / Unrecorded Information
- No formal founder biography, co-founder roster, equity structure, or executive leadership page exists in the recovered corporate website or documentation.

---

## 3. Vision, Mission & Brand Pillars

### Existing Verified Facts
Source: `01-UniEraX-Website/client/src/pages/AboutPage.jsx`, `client/src/data/pillarsData.js`, `unierax bussiness os/README.md`

- **Brand Essence Statement:** *"UniEraX is a future-focused platform empowering innovation, education, and technology to create limitless opportunities."*
- **Mission (`AboutPage.jsx` — Empower Business Evolution):** *"To transform complex business challenges into intuitive, high-performance digital products, intelligent AI automation, and resilient cloud architectures."*
- **Vision (`AboutPage.jsx` — An Interconnected Ecosystem):** *"To build a global technology platform where engineering services, developer tooling, applied masterclasses, and digital marketplaces work in perfect harmony."*
- **Long-Term Horizon (`07-Recovery-Archive/.../FutureVisionSection.jsx`):** *"In 10 years, UniEraX will power the infrastructure of the next generation of global companies."* Four long-term pillars listed in that archived section: **Technology Platform**, **AI-First Products**, **Global Developer Community**, and **Learning Ecosystem**.
- **The 8 Official Brand Mind-Map Pillars (`pillarsData.js`):**
  1. **Innovation** (`#6C47FF`) — Pushing technical boundaries and creating new possibilities.
  2. **Technology** (`#1E3A8A`) — Architecting modern, smart, high-performance software solutions.
  3. **Education** (`#8B5CF6`) — Empowering creators, builders, and businesses with knowledge and skills.
  4. **Creativity** (`#14B8A6`) — Turning ambitious ideas into intuitive, impactful user experiences.
  5. **Growth** (`#FF9F1C`) — Driving measurable business progress and customer acquisition.
  6. **Trust & Security** (`#0A1E3F`) — Building zero-trust, resilient digital environments.
  7. **SaaS & Cloud** (`#06D6A0`) — Engineering scalable, highly available platforms.
  8. **Community** (`#6C47FF`) — Connecting visionaries, developers, and businesses into a collaborative ecosystem.

---

## 4. Business Model & Revenue Streams

### Existing Verified Facts
1. **B2B Engineering Services & Agency Delivery (`01-UniEraX-Website/client/src/data/servicesData.js`, `ContactPage.jsx`, `EngagementModelsSection.jsx`):**
   - Custom Web Development, AI Development & Integration, SaaS Product Engineering (MVP in 6–8 weeks), UI/UX Design, Growth/Technical SEO, Security & Infrastructure.
   - Budget ranges captured in inquiry form (`ContactPage.jsx`): e.g. `$15k - $35k`.
   - Archived engagement models (`EngagementModelsSection.jsx`): Dedicated Engineering Squads, Turnkey Product Delivery, AI & Agentic R&D Labs, 24/7 Managed Cloud & SRE.
2. **SaaS Product Divisions (Recovered Codebases):**
   - **UniEraX Business OS:** Multi-tenant SMB/enterprise operating system (Enterprise OS + Lead-to-Cash CRM/Projects/Invoicing/Autopilot).
   - **UniEraX Creator Engine:** AI-powered content & video creation OS (`apps/website` includes `Pricing.jsx`, Creator Solutions, Agency multi-tenant workspaces) + Brand Studio (`apps/brand-studio`).
   - **OneCity:** Local services booking marketplace with a configurable **platform commission model** (default **10%**, e.g. PKR 2,000 order = PKR 200 fee, PKR 1,800 provider net; `04-OneCity/DATA-PLAN.md` & `server/src/actions.ts`).
3. **Technical Education Platform (`01-UniEraX-Website/client/src/data/coursesData.js`, `CoursesPage.jsx`):**
   - Structured engineering masterclasses and learning paths across Web Dev, AI/ML, Cybersecurity, UI/UX, Digital Marketing, Business & Strategy, Software Engineering.
4. **Digital Marketplace (Proposed / Roadmap — `MarketplaceComingSoonPage.jsx`, `EcosystemPage.jsx`):**
   - Planned marketplace for React UI component systems, SaaS boilerplates, and AI agent templates (currently a coming-soon waitlist page).

### Missing / Unrecorded Information
- Official public pricing tiers for Business OS and OneCity subscriptions, actual revenue/financial statements, and live Stripe/payment gateway credentials are not present in the workspace (Creator Engine `Pricing.jsx` holds static UI pricing cards; Business OS and OneCity explicitly label payment recording as manual/test-mode).

---

## 5. Products & Divisions Ecosystem

| Division / Product | Recovered Folder | Architecture & Stack | Status in Workspace |
|---|---|---|---|
| **UniEraX Corporate Website** | `01-UniEraX-Website/` | React 19, Vite 6, Tailwind v4, Framer Motion + Express 5 + Prisma schema (with in-memory fallback) | Implemented (Frontend + Contact/Lead CRM API) |
| **UniEraX Business OS** | `02-UniEraX-Business-OS/` | Dual modules: `enterprise-os` (React 19 + Express 5 + Prisma + in-memory multi-tenant stores) & `lead-to-cash` (React 19 + TS + Drizzle + SQLite `app.db`) | Implemented (P0 Lead-to-Cash + Phases 01–03 Enterprise OS + Phase 04 Finance API) |
| **UniEraX Creator Engine** | `03-UniEraX-Creator-Engine/` | `website` (React 18), `dashboard` (React 18 + Zustand), `api` (Python FastAPI + SQLAlchemy + `unierax.db`), `worker` + `engines/` (FFmpeg, Faster-Whisper, PySceneDetect), plus `brand-studio` (React 19 + TS + Drizzle + `app.db`) | Implemented (Phase 01–04 Video/AI + Brand Studio P0) |
| **OneCity** | `04-OneCity/` | React 19 + TS + Tailwind v4 + Drizzle + SQLite `app.db` + Express `/actions` | Implemented (P0 Customer, Provider, Admin, Commission Ledger; P1 Delivery/Directory labeled Roadmap) |
| **Q-SAFE Research** | `05-QSAFE-Research/` | React 18 + Three.js/R3F + KaTeX + Express 4 + Vitest (49 tests) + Supabase SQL migrations + `seedStore.js` | Implemented (Research portal, 3 Interactive Labs, Admin CMS, 50+ technical docs) |

*(Note: An earlier "university life" React + Mongoose v1 prototype was discovered orphaned inside `unierax bussiness os` and archived in `07-Recovery-Archive/legacy-unierax-v1-orphans/`.)*

---

## 6. Brand Identity & Design Systems

### 6.1 Corporate Website & Brand Mind-Map Palette (`01-UniEraX-Website/client/src/styles/globals.css`, `unierax bussiness os/README.md`)
- **Official Brand Assets (`01-UniEraX-Website/client/public/assets/brand/`):** `brand logo mind .png`, `colour palte.png`, `logo icon .png`, `logo text .png`, plus `media_1788879081453.png`, `media_1788879081642.png`, `media_1788879081795.png`, `media_1788879081921.png`.
- **Colors:**
  - Deep Tech Blue `#0A1E3F` (Primary dark background & text anchor)
  - Electric Purple `#6C47FF` (Primary accent & logo swoosh)
  - Royal Blue `#1E3A8A` (Structural accent)
  - Vivid Violet `#8B5CF6` (Interactive gradient hover)
  - Tech Teal `#14B8A6` & Neon Mint `#06D6A0` (System indicators / active metrics)
  - Vibrant Amber `#FF9F1C` (Milestones & CTA badges)
  - Dark Navy `#0F172A` (Contrast surfaces)
  - Soft White `#F8FAFC` (Canvas background)
- **Typography:** Display `Montserrat`, Body `Open Sans`, Mono `ui-monospace`.

### 6.2 Three-App Signature Light Theme (2 Dec 2026 Redesign in `DATA-PLAN.md` of Business OS, Creator Engine Brand Studio, OneCity)
- **Base Canvas:** Arctic White `#F4F7FA`, Pure White `#FFFFFF` surfaces, `#EAF1F7`/`#EDF2F8` alt surfaces.
- **Accents:** Signature Electric Cyan `#00D9FF` (with contrast-safe `#007EA6` / `#0090B8` on light backgrounds), Imperial Gold `#D4AF37` (darker `#8A6D1F` for text), Obsidian Black `#080A0F` (sidebar/dark accents).
- **Typography:** `Archivo` (Business OS) and `Plus Jakarta Sans` (Creator Engine Brand Studio & OneCity).

---

## 7. Corporate Website Content & Routes (`01-UniEraX-Website/`)

- **Routes (`App.jsx`):** `/` (13-section `HomePage`), `/about`, `/services`, `/services/:slug`, `/solutions`, `/solutions/:slug`, `/industries`, `/work`, `/projects`, `/case-studies`, `/work/:slug`, `/technologies`, `/process`, `/build`, `/ecosystem`, `/marketplace`, `/courses`, `/courses/:slug`, `/blog`, `/insights`, `/blog/:slug`, `/contact`, `/start-project`, `/admin`, `/admin/login`, `*` (404).
- **Services (`servicesData.js`):** 6 categories (`Technology & Development`, `AI & Automation`, `SaaS & Cloud`, `Design & Product`, `Growth & Marketing`, `Security & Infrastructure`).
- **Solutions (`solutionsData.js`):** 7 industry tracks (`Tech Startups`, `SaaS Companies`, `E-Commerce & Retail`, `Healthcare & HealthTech`, `Finance & Fintech`, `Education & EdTech`, `Enterprise & Global Corporations`).
- **Case Studies (`projectsData.js`, explicitly labeled by type):**
  - `PulseFlow` (Internal Project — Multi-Tenant SaaS Telemetry & Billing Architecture)
  - `CogniSearch` (Demo Project — Enterprise RAG System)
  - `Nexus Commerce` (Concept Project — Headless Digital Storefront)
  - `Aegis Sentinel` (Internal Project — Cloud Security & API Boundary Inspector)
- **Labs & Build (`BuildPage.jsx`):** `AgenticFlow` (Active Experiment), `Prism` (Internal Production RLS Middleware), `VitalsScan` (Internal Production CI/CD Performance Daemon), `Synapse Cache` (Research Concept).
- **The UniEraX Method (`ProcessPage.jsx`):** 6-stage discipline: `01 Discover` → `02 Define` → `03 Design` → `04 Build` → `05 Launch` → `06 Grow`.

---

## 8. Technology & AI Infrastructure

- **Frontend Stack:** React 18/19, Vite 5/6/8, Tailwind CSS v3/v4, Framer Motion, Three.js / React Three Fiber (Q-SAFE), Recharts, TanStack Query, React Hook Form + Zod.
- **Backend & Persistence:**
  - Node.js v24 + Express 4/5 + Zod + Helmet + CORS + Rate Limiting + JWT (`01`, `02`, `04`, `05`)
  - Drizzle ORM + Node `node:sqlite` (`app.db` in `02/apps/lead-to-cash`, `03/apps/brand-studio`, `04-OneCity`)
  - Prisma ORM PostgreSQL schema + resilient in-memory fallback (`01-UniEraX-Website`, `02/apps/enterprise-os`)
  - Supabase PostgreSQL migrations + `seedStore.js` fallback (`05-QSAFE-Research`)
  - Python 3.14 FastAPI + SQLAlchemy + `aiosqlite` (`storage/unierax.db`) (`03-UniEraX-Creator-Engine/apps/api`)
- **AI & Media Infrastructure:**
  - **Local-First Media & AI Pipeline (`03-UniEraX-Creator-Engine`):** `faster-whisper` (INT8 CPU quantization), `PySceneDetect`, `MediaPipe` / `opencv-python`, `FFmpeg`/`FFprobe`, optional local `Ollama` provider with heuristic NLP fallback.
  - **Deterministic Rules & Math Engines:** Rules-based Business OS Autopilot (`02/apps/lead-to-cash`), rule-based campaign planner (`03/apps/brand-studio`), linear-algebra Quantum Simulator & Winitzki Certified Robustness engine (`05-QSAFE-Research`).
  - **Enterprise RAG & Agent Concepts (`01-UniEraX-Website`):** Proposed architectures for OpenAI/Claude/Gemini + Pinecone/Qdrant + LangChain/LlamaIndex (conceptual/service offerings; no live paid AI keys are embedded in this workspace).

---

## 9. Business Strategy, Development Roadmap & Future Expansion

### Existing Plans Recorded in Source Files
- **Ecosystem Rollout (`EcosystemPage.jsx`):**
  - **NOW:** Services, Solutions, Products & Tools
  - **NEXT:** Applied AI, SaaS Platform, Education Platform
  - **FUTURE:** Collaborative Community, Digital Marketplace
- **Product Roadmaps (`DATA-PLAN.md` & `DEVELOPMENT_ROADMAP.md`):**
  - **Business OS P1/P2 Roadmap:** Full ERP, HR/Payroll, Inventory & BI modules (listed as Roadmap in `lead-to-cash`; Enterprise OS already has prototype Commerce/POS/Inventory & Finance double-entry stores).
  - **Creator Engine P1/P2 Roadmap:** Video Studio, Audio Studio, AI Image Generation, Animation, Direct Social Publishing, Analytics, AI Video (partially prototyped in `03-UniEraX-Creator-Engine/apps/dashboard` + `apps/api` + `engines/`).
  - **OneCity P1 Roadmap:** Parcel Delivery & Business Directory / Appointments (explicitly marked Roadmap in `04-OneCity` Admin Console).
  - **Q-SAFE Phases 02–04 Roadmap:** WebGPU/GLSL shaders, WebAssembly ML-KEM-1024 testbed, live ONNX adversarial playground, Supabase production deployment & preprint DOI pipeline.

### Missing / Unrecorded Information
- Financial projections, investor pitch decks, team hiring roadmap, go-to-market budgets, and customer acquisition KPIs are not present in the local workspace.
