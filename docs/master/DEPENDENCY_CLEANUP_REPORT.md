# DEPENDENCY CLEANUP & SDK RESOLUTION REPORT

> **Scope:** Static import inspection + build/runtime verification across all 5 recovered UniEraX projects.  
> **Safety Rule Applied:** Zero packages were removed solely on heuristic guesses; every removal was verified across source imports, Vite/Tailwind plugins, and shared workspace packages.

---

## 1. Proprietary SDK Replacement (`@hatch/space-sdk`)

Three applications recovered from `unierax-three-apps-source.zip` (`business-os`, `creator-engine`, `onecity`) originally targeted Bun (`bun@1.3.10`) and a proprietary local tarball (`"@hatch/space-sdk": "file:/opt/hatch/skills/spaces/ts-runtime/dist/space-sdk.tgz"`) unavailable outside its sandbox container.

### Replaced With Open Standard Node.js v24 + TypeScript Adapter (`sdk/` in each project):
- **`02-UniEraX-Business-OS/apps/lead-to-cash/sdk/`**
- **`03-UniEraX-Creator-Engine/apps/brand-studio/sdk/`**
- **`04-OneCity/sdk/`**

| Original Proprietary Primitive | Replacement Implementation | Verified Behavior |
|---|---|---|
| `@hatch/space-sdk` (`defineAction`, `Ctx`, `z`) | `sdk/index.ts` using `zod`, `node:sqlite` (`DatabaseSync` with `stmt.setReturnArrays(true)`), and `drizzle-orm/sqlite-proxy` | Full Drizzle query/insert/`.returning()`/update/delete compatibility with existing `app.db` SQLite databases and zero native C++ build dependencies |
| `ctx.blobs` (`put`, `getUrl`, `delete`) | Local filesystem blob store (`storage/blobs/`) served over Express `/blobs/*` static route with path-traversal guards | Verified for Creator Engine Brand Studio assets & PNG renders |
| `@hatch/space-sdk/client` (`createActionClient`, `spaceQueryClient`, `SafeAreaTopScrim`, `bytesToBase64`) | `sdk/client.tsx` wrapping `@tanstack/react-query` (`QueryClient`) and typed `fetch("/actions")` proxy with `z.input<T>` request typing | Typechecks strictly under TypeScript 5.6 and bundles cleanly in Vite 6 |
| `@hatch/space-sdk/fields` (`with { type: "macro" }`) | `sdk/fields.ts` providing typed field-attribute proxy; removed Bun-only `with { type: "macro" }` import attribute | Compiles cleanly under standard Vite/Rollup & `tsc --noEmit` |
| Bun server runtime (`server/dist/actions.js`) | `server/src/server.ts` using Express 5, Helmet, CORS, Zod request/response validation, and automatic Drizzle SQL migration bootstrap | Serves `/api/health`, `/actions`, `/blobs`, and built `client/dist/` SPA |

---

## 2. Packages Removed (Confirmed Unused)

| Project | Package Removed | Verification Evidence |
|---|---|---|
| `01-UniEraX-Website/client` | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | Belonged only to Business OS `DynamicDashboardBuilder.jsx`; 0 imports in the 47 corporate website files |
| `01-UniEraX-Website/client` | `recharts`, `react-is` | Belonged only to Business OS CRM/Commerce analytics pages; 0 imports in corporate website |
| `01-UniEraX-Website/client` | `@tanstack/react-query` | Belonged only to archived v1 `lib/query.js` & `features/*`; 0 imports in active corporate website |
| `01-UniEraX-Website/server` | `nodemailer` | 0 `require('nodemailer')` occurrences in `server/src/` |
| `02-UniEraX-Business-OS/apps/enterprise-os/client` | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@hookform/resolvers`, `@tanstack/react-query`, `react-hook-form`, `react-is`, `zod` | 0 imports in any of the 43 Business OS client files (all forms use controlled React state and Axios) |
| `02-UniEraX-Business-OS/apps/enterprise-os/server` | `nodemailer`, `bcryptjs`, `zod` (top-level server deps not used by OS routes) | Business OS routes use Express + `tenant`/`rbac`/`crm`/`commerce`/`finance` stores directly |
| `03-UniEraX-Creator-Engine/apps/website` | `framer-motion` | 0 imports in `apps/website/src/` or `packages/` |
| `03-UniEraX-Creator-Engine/apps/dashboard` | `framer-motion`, `@tanstack/react-query` | 0 imports in `apps/dashboard/src/` or `packages/` |
| `02/lead-to-cash`, `03/brand-studio`, `04-OneCity` | `@types/bun`, `bun-types` | Replaced with `@types/node`, `tsx`, `concurrently`, `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `express`, `cors`, `helmet` |

---

## 3. Packages Retained After Verification

- **`05-QSAFE-Research/client`:** Retained `katex` (imported by `main.jsx` & `ResearchManagement.jsx`), `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `framer-motion`, `@tanstack/react-query`, `@supabase/supabase-js`, `lucide-react`, `clsx`, `tailwind-merge`.
- **`05-QSAFE-Research/server`:** Retained `express`, `helmet`, `cors`, `express-rate-limit`, `morgan`, `dotenv`, `zod`, `@supabase/supabase-js`, `vitest`, `supertest`.
- **`01-UniEraX-Website`:** Retained `react`, `react-dom`, `react-router-dom`, `framer-motion`, `react-hook-form`, `@hookform/resolvers`, `zod`, `axios`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `oxlint`, `express`, `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `jsonwebtoken`, `bcryptjs`, `@prisma/client`.
- **`03-UniEraX-Creator-Engine`:** Retained `zustand`, `recharts`, `lucide-react`, `react-router-dom`, `jszip` (`apps/brand-studio`), and Python stack (`fastapi`, `uvicorn`, `sqlalchemy`, `aiosqlite`, `alembic`, `pyjwt`, `cryptography`, `faster-whisper`, `scenedetect`, `opencv-python`).

---

## 4. Code & Configuration Fixes Applied

1. **Lazy Prisma Initialization (`db.js` in `01-UniEraX-Website` & `02-UniEraX-Business-OS/apps/enterprise-os`):** Moved `require('@prisma/client')` inside `connectDB()` when `DATABASE_URL` is configured so servers start cleanly in Resilient In-Memory Mode without requiring generated `.prisma/client` binaries.
2. **Oxlint Scope (`client/package.json` in `01` & `02`):** Changed `"lint": "oxlint"` to `"lint": "oxlint src"` so `oxlint` does not scan `node_modules/`.
3. **Enterprise OS Test Script (`02-UniEraX-Business-OS/apps/enterprise-os/server/package.json`):** Updated `"test"` to execute all 4 standalone Node assertion suites (`businessOS.test.js`, `crm.test.js`, `commerce.test.js`, `finance.test.js`).
4. **TypeScript 5.6 Compatibility Fixes:**
   - Updated `ActionClient` request type in `sdk/client.tsx` from `z.infer` to `z.input` so Zod `.default()` fields remain optional on client calls (`adminAddService` in `04-OneCity`).
   - Replaced JSX `<div />` in `sdk/client.tsx` with `React.createElement` so `server/tsconfig.json` compiles without JSX flags.
   - Wrapped `Uint8Array` in `new Uint8Array(bytes)` for `crypto.subtle.digest` in `03-UniEraX-Creator-Engine/apps/brand-studio/server/src/actions.ts`.
5. **Creator Engine Workspace Isolation:** Excluded `apps/brand-studio` (React 19 + Tailwind v4) from root `workspaces` (`["apps/website", "apps/dashboard", "packages/*"]` which use React 18 + Tailwind v3) to prevent dependency hoisting collisions.
6. **Clean Lockfiles:** Regenerated fresh `package-lock.json` files for all recovered Node.js packages during clean `npm install`.
