# UniEraX — Merged Ecosystem Source

**Founder:** Zeshan Zahid (`zeshanzahid202@gmail.com`)  
**Website Theme:** v24 Obsidian / Electric Cyan / Imperial Gold (self-hosted fonts, zero external Google Fonts or paid APIs)

---

## Folder Structure

- `website/` — Primary UniEraX v24 web application (React 19 + TypeScript client, Bun + Express backend, Drizzle ORM + SQLite `app.db`). Includes public ecosystem pages, single site-wide `ContactForm`, Waitlist, Founder Admin Panel (Messages, Research Panel, Bots Workspace with 650 Draft bots, Voice/Chat/Meet & Call tabs, Settings & Guide), and the passcode-gated Researcher Panel.
- `q-safe/` — Public Q-Safe educational wing merged from `05-QSAFE-Research/` into the v24 theme (`"Launching January 2027 · In Development"`). Includes proposed framework overview cards (`Proposed · In Development`) and three client-side interactive educational sandboxes: **Quantum Computing Lab** (3D Three.js Bloch Sphere + Circuit Studio), **Post-Quantum Cryptography Lab** (NIST FIPS 203/204/205), and **Defensive AI Security Lab**. Private Q-Safe research fields, collaborators, and the founder blueprint stay strictly server-side behind the founder passcode.
- `agents/` — UniEraX AIX-650 setup package (`registry/UniEraX_AIX_650_Agent_Registry__1.json`, training profiles, voice-management spec, Python validators, and the standalone 3-agent local Ollama + PostgreSQL + pgvector prototype). Kept as a separate module; not wired into the live website.
- `apps/` — The three standalone UniEraX P0 applications kept in separate folders:
  - `apps/business-os/` — Business OS (Lead-to-Cash)
  - `apps/creator-engine/` — Creator Engine (Brand Studio)
  - `apps/onecity/` — OneCity (Local Services Marketplace)
- `docs/` — Merged master documentation, Q-Safe research & architecture guides, legacy website notes, and source README (deduplicated by SHA-256).

*(Note: Original pre-merge workspace folders `01-UniEraX-Website/`, `05-QSAFE-Research/`, `06-Master-Documentation/`, `07-Recovery-Archive/`, `08-Final-Exports/`, and `UniEraX_Full_Source/` were left intact pending separate post-verification cleanup.)*

---

## Prerequisites

- **Bun** `1.3+` (installed at `%USERPROFILE%\.bun\bin\bun.exe`; used for `website/`)
- **Node.js** `20+` (used for `agents/prototype/` and legacy local tooling if needed)
- **Python** `3.10+` (optional, for `agents/` validation scripts)

---

## Install & Run (`website/` + `q-safe/`)

1. Copy the environment template and configure optional SMTP settings:
   ```powershell
   cd website
   copy .env.example .env
   ```
   > **Note:** Never commit `.env` or real secrets. Leave `SMTP_*` blank if running locally without email delivery; contact submissions still save to `website/app.db` and show live status in **Admin → Messages**.

2. Install dependencies:
   ```powershell
   bun install
   ```

3. Typecheck and build client + server bundles:
   ```powershell
   bun run typecheck
   bun run build
   ```

4. Start the local Bun + Express server:
   ```powershell
   bun run start
   ```
   Open `http://127.0.0.1:3000` in your browser.

---

## Running Other Modules Separately

- **AIX-650 Agents Prototype:** Follow `agents/ANTIGRAVITY_SETUP_PROMPT.md` and `agents/prototype/README.md` (requires PostgreSQL 16 + pgvector and local Ollama).
- **Three Standalone Apps (`apps/business-os/`, `apps/creator-engine/`, `apps/onecity/`):** Each app is independent with its own `package.json`, `drizzle/`, and `app.db`. (Note: those standalone source folders still retain their original `@hatch/space-sdk` references from the ZIP until adapted separately.)
