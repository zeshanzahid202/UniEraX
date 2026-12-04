# FEATURE RECOVERY MATRIX

Comparison of **Local Workspace** vs **`unierax-three-apps-source.zip`** across all recovered UniEraX projects, documenting every merge, separation, SDK replacement, and preserved database.

---

## 1. UniEraX Business OS (`02-UniEraX-Business-OS/`)

| Feature Domain | Local (`unierax bussiness os/`) | ZIP (`business-os/`) | Final Recovery Resolution |
|---|---|---|---|
| **Tenant / Org Management** | `tenant.store.js`, `BusinessOSContext.jsx`, 3 seeded demo businesses | `organizations` & `members` SQLite tables (`app.db`), 7 server-enforced roles | **Both preserved:** Enterprise multi-tenant engine in `apps/enterprise-os/`; SQLite persistent orgs in `apps/lead-to-cash/` |
| **13 Business Types & 22 Modules** | `businessTypes.data.js`, `moduleRegistry.js`, `DynamicDashboardBuilder.jsx`, `OnboardingWizard.jsx` | Not present | **Preserved** in `apps/enterprise-os/` |
| **CRM & Sales Pipeline** | 12 React pages (`Contacts`, `Customer360`, `Companies`, `Leads`, `Pipeline`, `Quotations`, `Segments`, `Analytics`) + `crm.store.js` | `leads` & `deals` SQLite tables + Won Deal -> Project conversion (`crm.tsx`) | **Both preserved:** Full UI suite in `enterprise-os`; real SQLite persistence in `lead-to-cash` |
| **Projects, Milestones & Tasks** | Not in `/os` UI | `projects`, `milestones`, `tasks` SQLite tables (`work.tsx`) | **Recovered from ZIP** into `apps/lead-to-cash/` |
| **Commerce, POS & Supply Chain** | 16 React pages (`PosTerminal`, `InventoryStock`, `PurchaseOrders`, `Suppliers`, `Returns`, etc.) + `commerce.store.js` | Listed as Roadmap | **Preserved** in `apps/enterprise-os/` |
| **Invoicing, Payments & Double-Entry Finance** | Uncommitted `finance.store.js`, `finance.routes.js`, `FinanceSubNav.jsx`, `finance.test.js` | `invoices`, `invoice_items`, `payments` (integer minor units + idempotency keys) in `finance.tsx` | **Both preserved:** Uncommitted Phase 04 Finance API rescued into `enterprise-os/`; working SQLite invoicing UI in `lead-to-cash/` |
| **Autopilot & Audit Log** | Not present | Deterministic rules engine (`autopilot.tsx`) + `audit_log` + `ledger_items` | **Recovered from ZIP** into `apps/lead-to-cash/` |
| **Runtime & SDK** | Express 5 + React 19 JS | Bun + `@hatch/space-sdk` | **Replaced** `@hatch/space-sdk` in `lead-to-cash/` with Node.js v24 `node:sqlite` + `drizzle-orm/sqlite-proxy` + Express `/actions` |

---

## 2. UniEraX Creator Engine (`03-UniEraX-Creator-Engine/`)

| Feature Domain | Local (`creator engine/`) | ZIP (`creator-engine/`) | Final Recovery Resolution |
|---|---|---|---|
| **Product Marketing Website** | 11-page React 18 site (`apps/website/`) | Not present | **Preserved** in `apps/website/` |
| **Video Editor & AI Clipping** | 15 Studio views (`apps/dashboard/`), FastAPI (`apps/api/`, `unierax.db`), FFmpeg worker (`apps/worker/`), 7 Python engines (`engines/`) | Listed as P1/P2 Roadmap | **Preserved** in `apps/{dashboard,api,worker}` & `engines/` |
| **Versioned Brand Kits & Briefs** | `brand_kits` table stub in SQLite | Full versioned `brand_kits`, `brand_versions`, `campaigns`, `deliverables` + rule-based planner | **Recovered from ZIP** into `apps/brand-studio/` |
| **2D Design Studio & PNG Verification** | `ThumbnailStudio.jsx` (client UI) | Canvas 2D Scene JSON editor + server-side PNG IHDR & SHA-256 verification (`DesignStudio.tsx`, `scene.ts`) | **Recovered from ZIP** into `apps/brand-studio/` |
| **Writing Studio & Review Links** | `AIWritingStudio.jsx` (client UI) | Immutable `revisions` with content hashes, expiring review tokens & comments (`WritingStudio.tsx`, `Panels.tsx`) | **Recovered from ZIP** into `apps/brand-studio/` |
| **Campaign ZIP Export & Blobs** | FFmpeg MP4 exports (`storage/exports/`) | `JSZip` export (`captions.csv`, `calendar.csv`, `manifest.json`, rendered PNGs) + `ctx.blobs` | **Recovered from ZIP** into `apps/brand-studio/` with local disk `/blobs` store |

---

## 3. OneCity (`04-OneCity/`)

| Feature Domain | Local Workspace | ZIP (`onecity/`) | Final Recovery Resolution |
|---|---|---|---|
| **Marketplace, Customer, Provider, Admin** | Not present | Complete P0 TypeScript + Drizzle + SQLite (`app.db`) app (`customer.tsx`, `provider.tsx`, `admin.tsx`, `actions.ts`) | **Recovered from ZIP** into `04-OneCity/`, `@hatch/space-sdk` replaced with Node.js v24 `node:sqlite` adapter |
| **Booking State Machine & Ledger** | Not present | 10-state server-enforced machine + unique-indexed commission & reversal ledger | **Preserved intact** with `app.db` |
| **Parcel Delivery & Directory** | Not present | Labeled P1 Roadmap in Admin Console | **Preserved honestly** as labeled Roadmap |

---

## 4. UniEraX Corporate Website (`01-UniEraX-Website/`) & Q-SAFE (`05-QSAFE-Research/`)

- **`01-UniEraX-Website/`:** Extracted 47 corporate website client files + brand assets + 21 agency/website Express server files from `unierax bussiness os/`; stripped `/os/*` and `/api/os/*` Business OS code; redirected Navbar Business OS button to `/ecosystem`; archived 121 client + 29 server orphaned university-life v1 files into `07-Recovery-Archive/legacy-unierax-v1-orphans/`.
- **`05-QSAFE-Research/`:** Recovered latest Phase 06 client + server + 49 Vitest tests + ~50 docs + Supabase migrations; moved 3 redundant historical snapshots (`phase-03-verified`, `phase-04-verified`, `phase-05-verified`) to `07-Recovery-Archive/qsafe-phase-backups/`.
