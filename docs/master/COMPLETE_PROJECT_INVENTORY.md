# COMPLETE PROJECT INVENTORY

> **Workspace:** `UniEraX`  
> **Recovery Date:** 2026-12-02  
> **Backup Location:** `07-Recovery-Archive/original-workspace-backup/` (`1,427` non-`.git` source/doc/asset files + `.git` history; full machine-readable original index in `07-Recovery-Archive/original_file_inventory.json`)

---

## 1. Original Workspace State (Before Recovery)

| Original Path | Actual Contents Discovered | Issues Identified | Target Destination(s) |
|---|---|---|---|
| `package.json` (root) | Workspace proxy pointing to `creator engine` | Root `package.json` pointed only to `creator engine` | Archived in `07-Recovery-Archive/` |
| `storage/` | Empty directory (`0` files) | Unused empty root directory | Archived / removed from root |
| `unierax bussiness os/` | **Mixed monolith**: UniEraX Corporate Website + UniEraX Business OS (Phases 01–04) + orphaned University-Life v1 React/Mongoose code (`121` client + `29` server orphaned files) + uncommitted Finance Phase 04 changes in Git working tree | Folder name implied Business OS only; contained corporate site, brand assets, Business OS CRM/Commerce/Finance, and dead v1 code | Split into `01-UniEraX-Website/`, `02-UniEraX-Business-OS/apps/enterprise-os/`, and `07-Recovery-Archive/legacy-unierax-v1-orphans/` |
| `creator engine/` | Creator Engine monorepo: `apps/website`, `apps/dashboard`, `apps/api` (FastAPI + `unierax.db`), `apps/worker`, `engines/`, `packages/{ui,shared}`, `database/migrations/`, `docs/`, `storage/` | Missing Brand Studio P0 app from `unierax-three-apps-source.zip` | Consolidated into `03-UniEraX-Creator-Engine/` |
| `q safe/` | Q-SAFE Research platform (`client/`, `server/`, `design-reference/`, `scripts/`, ~50 `.md` docs) + 3 redundant phase snapshots in `backups/phase-{03,04,05}-verified/` (`272` duplicate hash groups) | Redundant historical snapshots bloated the project ~3x | Latest Phase 06 moved to `05-QSAFE-Research/`; snapshots moved to `07-Recovery-Archive/qsafe-phase-backups/` |
| `unierax-three-apps-source.zip` | 3 TypeScript + Drizzle + SQLite (`app.db`) apps: `business-os/`, `creator-engine/`, `onecity/` built for Bun + proprietary `@hatch/space-sdk` (`file:/opt/hatch/...`) + `audits/` + `.space-build/` | Dependent on unavailable Bun binary and `/opt/hatch/...` proprietary SDK | Extracted to `07-Recovery-Archive/staging-three-apps-source/`; SDK replaced with Node.js v24 + `node:sqlite` adapter; integrated into `02-UniEraX-Business-OS/apps/lead-to-cash/`, `03-UniEraX-Creator-Engine/apps/brand-studio/`, and `04-OneCity/` |

---

## 2. Final Recovered Directory Structure

| Folder | Role | Stack & Databases |
|---|---|---|
| `01-UniEraX-Website/` | Official UniEraX Corporate Website & Agency API | React 19 + Vite 6 + Tailwind v4 + Express 5 + Prisma schema (in-memory fallback) |
| `02-UniEraX-Business-OS/` | Independent Business OS (`apps/lead-to-cash/` + `apps/enterprise-os/`) | `lead-to-cash`: React 19 + TS + Drizzle + SQLite `app.db`; `enterprise-os`: React 19 + Express 5 + Prisma/in-memory stores |
| `03-UniEraX-Creator-Engine/` | Independent Creator Engine (`apps/{website,dashboard,api,worker,brand-studio}` + `engines/` + `packages/`) | React 18/19 + Python FastAPI (`storage/unierax.db`) + FFmpeg/Faster-Whisper + TS/Drizzle (`app.db`) |
| `04-OneCity/` | Independent OneCity Local Services Marketplace | React 19 + TS + Tailwind v4 + Drizzle + SQLite `app.db` + Express 5 `/actions` |
| `05-QSAFE-Research/` | Q-SAFE Quantum-Safe AI Cybersecurity Research Initiative | React 18 + Three.js/R3F + KaTeX + Express 4 + Vitest (`49` tests) + Supabase SQL migrations (`seedStore.js` fallback) |
| `06-Master-Documentation/` | Strategic, Research, Feature, Dependency & Audit Master Reports | 6 Markdown master documents |
| `07-Recovery-Archive/` | Complete Original Backup, Staging ZIP, V1 Orphans & Q-SAFE Phase Snapshots | Full non-destructive archive (`.env` redacted) |
| `08-Final-Exports/` | Clean Distributable ZIP Archives (excluding `node_modules`, caches, secrets) | 7 verified `.zip` archives |
