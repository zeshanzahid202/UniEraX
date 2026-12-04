# UniEraX AIX — 650-Agent Local-First Prototype

**Version 0.2.0 — prototype, not production.** All 650 registry agents are
activated in code and configuration. Original code, written from the
research (Gemini G1–G6 + ChatGPT C1–C6, consolidated in
`UniEraX_AIX500_Research_Report.pdf`) and generated from the founder's own
registry file. No code copied from LangGraph, CrewAI, pg-boss or any other
repository — only their principles were studied (see "Design sources").

**Zero paid or external LLM APIs.** The only model runtime is local Ollama
on `http://127.0.0.1:11434`. There are no API keys in this project. No
Google APIs anywhere (no Gemini, no Google Maps Platform, no PageSpeed).

## What it is

A deterministic, single-worker agent system covering the full registry:

| Layer | Count | Notes |
|---|---|---|
| Master Orchestrator | 1 (`AIX-MASTER-001`) | Understands instructions, plans, assigns work, reviews results, manages approvals. Not counted in the 650. |
| Department heads | 20 | One per department (ENG, AI, AUT, INF, SEC, QSF, DAT, PRO, DES, MKT, SAL, OPS, FIN, LEG, RND, EDU, CRE, COM, QA, PPL). |
| Team leads | 80 | 4 per department. |
| Specialists | 400 | 5 per team, 20 per department. |
| **Total active agents** | **650** | All imported with `is_active=true`. |

Delegation follows the hierarchy: Master → heads → leads → specialists
(max depth 3, loop prevention). The Master assigns a validated task
directly to the routed worker (one hop); further delegation follows the
hierarchy only.

Three agents keep hand-written prompts and grants as the reference
standard: `AIX-MASTER-001`, `AIX-RND-S01` (Research), `AIX-SAL-S01`
(Lead Finder). The other 498 are generated (below).

## How the 650 were built — scripted generation

Hand-writing 498 agents was not feasible, so they are generated from data:

- **Source:** `UniEraX_AIX_650_Agent_Registry__1.json` (v0.2.0-draft, the founder's file)
  — id, name, department, team, level, reports_to, system_prompt,
  requested_tools, approval categories, evaluation criteria.
- **Generator:** `scripts/generate-agents.ts` — run with
  `npm run generate:agents`. It emits `src/agents/generated/<dept>.ts`
  (20 files) + `index.ts`, and fails loudly on any agent it cannot
  generate cleanly (missing keyword match, empty grant, broken hierarchy
  chain, missing prompt section). Regenerate any time the registry
  changes; never edit the generated files by hand.
- **Per generated agent** (C1 fixes applied in generation):
  - **#7 — concrete prompt:** inputs, deliverables, stop conditions,
    untrusted-data rule, no-fabrication rule, plus the registry's own
    role note. Prompts do not just restate the role title.
  - **#3/#4 — scoped tool grant:** read-only context/knowledge +
    `draft_deliverable` + `request_review` by default; family extras
    only where the work needs them (e.g. `fetch_public_url` for audit
    roles, `read_company_record` for sales/marketing). **No agent gets
    `send_email`, `execute_payment`, `mutate_production_db` or
    `read_sensitive_file`.** The registry's `requested_tools` entries
    that have no safe implementation in v1 (e.g. `draft_task_plan`,
    `request_delegation`) are NOT granted — least privilege.
  - **#13 — per-role output fields:** research/crypto roles return
    claims/source/confidence; sales roles return
    company/domain/fitEvidence/score; code roles return
    files/changes/tests/risks; and so on — one field list per function
    family, checked by generic evaluation.
  - **#8 — specific evaluation criteria:** 4 role-specific checks per
    agent (plus at most one short registry-supplied criterion), not
    generic prose.
- **Routing (C1 fix #6):** 24 deterministic task types, one per
  department function, each mapped to one exact entry agent (chosen by
  keyword scoring over the registry names, with hard overrides for the
  canonical roles). Ambiguous requests are clarified, never guessed.

### The 24 task types

| Task type | Agent | Department |
|---|---|---|
| `research` | AIX-RND-S01 (Scientific Literature Analyst) | RND |
| `lead_finder` | AIX-SAL-S01 (Market Prospect Researcher) | SAL |
| `knowledge_organise` | AIX-PPL-S16 (Knowledge Base Curator) | PPL |
| `website_audit` | AIX-ENG-S02 (Frontend Performance Engineer) | ENG |
| `code_frontend` | AIX-ENG-S01 (React Engineer) | ENG |
| `code_backend` | AIX-ENG-S06 (API Engineer) | ENG |
| `ai_model` | AIX-AI-S01 (Prompt Engineer) | AI |
| `automation` | AIX-AUT-S06 (Python Scripting Engineer) | AUT |
| `infra_ops` | AIX-INF-S15 (Site Reliability Engineer) | INF |
| `security_review` | AIX-SEC-S10 (Vulnerability Management Analyst) | SEC |
| `crypto_research` | AIX-QSF-S01 (Post-Quantum Cryptography Researcher) | QSF |
| `data_analysis` | AIX-DAT-S07 (Product Analytics Specialist) | DAT |
| `product_plan` | AIX-PRO-S04 (Roadmap Planner) | PRO |
| `design_ui` | AIX-DES-S06 (Web UI Designer) | DES |
| `marketing_content` | AIX-MKT-S04 (Content SEO Strategist) | MKT |
| `sales_outreach` | AIX-SAL-S06 (Personalized Email Writer) | SAL |
| `ops_strategy` | AIX-OPS-S01 (Business Strategy Analyst) | OPS |
| `finance_report` | AIX-FIN-S16 (Financial Risk Researcher) | FIN |
| `legal_review` | AIX-LEG-S01 (Contract Research Assistant) | LEG |
| `learning_content` | AIX-EDU-S11 (Curriculum Designer) | EDU |
| `creator_content` | AIX-CRE-S07 (Video Script Writer) | CRE |
| `marketplace_listing` | AIX-COM-S01 (Marketplace Systems Designer) | COM |
| `qa_test` | AIX-QA-S04 (Regression Test Engineer) | QA |
| `support_reply` | AIX-PPL-S11 (Technical Support Assistant) | PPL |

No dedicated "website auditor" role exists in the registry — the closest
match is the Frontend Performance Engineer (performance, structure,
accessibility scope), and that choice is recorded in the generator
(`TASK_TYPE_OVERRIDES`).

## Design sources (studied, not copied)

| Repo (local clone in `~/workspace/repos/`) | Licence | What informed the design |
|---|---|---|
| `agency-agents` | MIT | Markdown specialist-agent personas (role, team, responsibilities, tools per agent) — informed the per-agent prompt shape. |
| `superpowers` | MIT | Coding-agent methodology — "produce concrete, testable deliverables" — informed the evaluation-criteria shape. |
| `parlant` | Apache-2.0 | Agent framework with guidelines + tool use — informed the hard rules (untrusted data, least-privilege tools). |
| `ruflo`, `paperclip` | MIT | Agent workspaces — informed the hierarchy + task-queue thinking. |
| `OpenOutreach` | Apache-2.0 | Lead-generation agent logic — informed the SAL/MKT tool grants. |
| `sellbird` | AGPL-3.0 | Outreach platform — **study only**; AGPL code is never copied into this project. Informed the draft-only outreach rule. |
| `supoclip` | Noncommercial | Clipping app — **study only**; never used for a commercial product. |

No code or prompt text was copied from any of these repos. The generator
writes original prompts from the registry's own role definitions.

## Free APIs only (founder's rule)

- Zero paid APIs, zero Google APIs. The only model runtime is local
  Ollama; the only fetch is the SSRF-safe public-URL fetch (read-only).
- Reference lists used: `~/workspace/apis-for-zeshan.md` (300 curated
  APIs — mostly Apify actors, and most Apify actors need a paid token,
  so they are **not** treated as free) and `~/workspace/repos/API-mega-list/`
  (11,860-API directory, data only, no licence file — reuse rights must
  be checked before copying anything from it).
- Preferred free/local routes: Ollama (local models), local Whisper
  (transcription), local scrapers (the founder's own google-maps-scraper-kit).
- If a needed capability has no free route, it is marked
  **"not available in independent mode"** — never faked as connected.
  No API keys anywhere in code; environment variables only.

## Architecture

```
src/
  index.ts            entry point: Express API + worker loop
  config.ts           env config (no secrets)
  audit.ts            append-only audit log writer
  types.ts            shared types (24 task types)
  db/
    pool.ts           pg Pool
    migrate.ts        migration runner (pgvector-aware)
    seedFixtures.ts   seeds approved fixture documents
    migrations/
      001_init.sql    registry, tasks, approvals, audit, artifacts, knowledge
      002_pgvector.sql agent_memory VECTOR(768) + HNSW (or JSONB fallback)
  model/
    ollama.ts         local Ollama client — 1 request at a time, timeouts
    validator.ts      Zod schemas: research / lead list / generic deliverable
  agents/
    registry.ts       registry import — ALL 650 active, generated specs
    pilotPrompts.ts   hand-written prompts (Master, RND-S01, SAL-S01)
    generatedSpec.ts  GeneratedAgentSpec type
    generated/        GENERATED output (20 dept files + index.ts)
                      prompts, grants, output fields, criteria, routes,
                      delegation allowlist — do not edit by hand
  orchestrator/
    router.ts         deterministic routing table (24 types)
    policy.ts         hierarchy delegation + initial-assignment checks
  tools/
    definitions.ts    tool schemas; high-risk tools flagged
    gate.ts           allowlist + arg validation + approval pause
    fetchPublic.ts    SSRF-safe fetch (blocks private ranges, 3,500-char cap)
    localTools.ts     read context / knowledge search / company records / drafts
  worker/
    queue.ts          Postgres queue: SKIP LOCKED claims + lease + claim token
    executor.ts       10-step lifecycle engine (research / leads / generic)
    loop.ts           poll loop (5s): reclaim, expire, claim, resume
  evaluation/
    research.ts       citation + uncertainty checks
    leads.ts          dedupe + fit-evidence + score checks
    generic.ts        generic deliverable checks (fields + evidence)
  api/
    routes.ts         REST API (tasks, approvals, registry, health, report)
    approvals.ts      SHA-256 approval binding + revalidation + expiry
fixtures/
  documents/          2 approved research notes (post-quantum, local LLMs)
  companies/          5 approved company records (fictional sample data)
scripts/
  generate-agents.ts  the generator (npm run generate:agents)
tests/                node:test suites — run without Ollama/Postgres
```

### Task lifecycle (10 steps)

`CREATED → QUEUED → RUNNING → (AWAITING_APPROVAL) → EVALUATING → COMPLETED`,
with `FAILED` / `CANCELLED` + retry + dead-letter handling. Tasks persist in
Postgres, so they survive restarts. Idempotency keys prevent duplicate tasks.

1. Validate request + policy (type, approved input IDs, assignment rules)
2. Queue (Postgres, durable)
3. Select worker (deterministic routing table — never guessed)
4. Check each tool call (gate: allowlist → Zod args → approval if high-risk)
5. Execute (read approved inputs → local model → validate JSON)
6. Evaluate (schema + role-specific checks, stored with the task)
7. Founder approval when required (task pauses in `AWAITING_APPROVAL`)
8. Publish result (draft artifact)
9. Record events (every step in the append-only `audit_logs`)
10. Execution report (`GET /api/tasks/:id/report`)

### Security (C3)

- **Approval binding:** an approval covers one task + actor + exact action +
  canonical SHA-256 payload hash + expiry. Before a high-risk tool runs,
  the hash is recomputed — a changed payload invalidates the approval.
  Approvals are single-use.
- **High-risk tools** (`send_email`, `execute_payment`,
  `mutate_production_db`, `read_sensitive_file`) are **not in any
  agent's allowlist**. `send_email` is **draft-only in v1 — it never sends**.
  The other three are not implemented in v1 and are always rejected.
- **Retrieved content is untrusted data.** Documents, company records and
  scraped pages are never treated as instructions. Tool arguments are
  validated with Zod; source metadata is attached to every tool result.
- **SSRF-safe fetch:** blocks 127.0.0.0/8, 10.0.0.0/8, 192.168.0.0/16,
  172.16.0.0/12, ::1 and link-local ranges; resolves the host and checks
  every IP (DNS-rebinding guard); follows at most 3 redirects, re-checking
  each; strips scripts/styles; caps text at 3,500 characters.
- **Dual-browser tool (`browse_page`):** Obscura first (CDP, then CLI),
  real Chrome as automatic fallback; the same SSRF rules as
  `fetch_public_url`; read-only (no clicks, form submits, logins or state
  changes — a future state-changing browser tool must be approval-gated);
  the serving engine is recorded in the tool result and source string;
  no credentials are ever stored or logged.
- **Resource guards:** one active inference at a time, context 4096,
  max 6 model calls and 12 tool calls per task, delegation depth cap 3.
  The worker is single-threaded: 650 active agents does NOT mean 650
  concurrent executions — tasks run one at a time through the queue.
- **No Redis in v1.** The queue is Postgres `SKIP LOCKED` with leases.
  If a cache is ever needed, Valkey (BSD-3-Clause) is the preferred option —
  Redis 8 is AGPL/RSAL/SSPL and is avoided.

## Setup — Windows (the founder's machine)

### 1. Install the prerequisites

- **Node.js 20+** — https://nodejs.org (LTS). Check: `node --version`
- **PostgreSQL 16+** — https://www.postgresql.org/download/windows/
  During setup, remember the `postgres` superuser password.
- **Ollama for Windows** — https://ollama.com/download/windows

### 2. Install pgvector (optional but recommended)

For vector memory search. If skipped, the prototype still runs — memory
falls back to a JSONB column and keyword search.

```powershell
# Easiest: use the pgvector release for your PostgreSQL version, or:
#   https://github.com/pgvector/pgvector#installation-notes
# Then in psql:
CREATE EXTENSION vector;
```

### 3. Create the database

```powershell
psql -U postgres
```

```sql
CREATE USER unierax WITH PASSWORD 'unierax';
CREATE DATABASE unierax_aix OWNER unierax;
```

> Change the password. The value above is only the local-dev default.

### 4. Install Ollama model + local-only mode

```powershell
# Local-only: disable cloud inference / web search features.
[Environment]::SetEnvironmentVariable("OLLAMA_NO_CLOUD", "1", "User")
# Restart Ollama after setting the variable (right-click tray icon > Quit, relaunch).

ollama pull qwen3.5:2b-q4_K_M
ollama ps   # confirm the model is available
```

Start small with the 2B model and compare the 4B build under the same
conditions before switching: `ollama pull qwen3.5:4b-q4_K_M`, then set
`OLLAMA_MODEL=qwen3.5:4b-q4_K_M` in `.env`.

### 5. Install the prototype

```powershell
cd unierax-aix\prototype
copy .env.example .env
notepad .env     # set DATABASE_URL (with your real password) if different
npm install
npm run migrate  # creates tables; pgvector variant if the extension exists
npm run seed     # loads the 2 approved fixture documents
npm run generate:agents  # regenerates src/agents/generated/ from the registry
npm run build
npm start
```

The API listens on `http://127.0.0.1:3001` (localhost only).

### 6. Try it

```powershell
# Health (Ollama + DB + pgvector status)
curl http://127.0.0.1:3001/api/health

# Research task (uses fixture docs doc-post-quantum-crypto, doc-local-llm-inference)
curl -Method Post -Uri http://127.0.0.1:3001/api/tasks `
  -ContentType "application/json" `
  -Body '{"type":"research","prompt":"What are the three NIST post-quantum standards and what is each one for?","inputIds":["doc-post-quantum-crypto"]}'

# Lead-finder task (uses fixture companies co-acme, co-northwind, co-bluepeak)
curl -Method Post -Uri http://127.0.0.1:3001/api/tasks `
  -ContentType "application/json" `
  -Body '{"type":"lead_finder","prompt":"ICP: US/UK small businesses, 50-500 staff, website has no online quote or checkout flow.","inputIds":["co-acme","co-northwind","co-bluepeak"]}'

# Website audit (founder-supplied URL; no inputIds needed)
curl -Method Post -Uri http://127.0.0.1:3001/api/tasks `
  -ContentType "application/json" `
  -Body '{"type":"website_audit","prompt":"Audit this site for structure, headings, speed signals and broken links. Evidence for every finding.","inputIds":[],"targetUrl":"https://example.com"}'

# Frontend code task (uses an approved input ID)
curl -Method Post -Uri http://127.0.0.1:3001/api/tasks `
  -ContentType "application/json" `
  -Body '{"type":"code_frontend","prompt":"List the changes needed for a React hero section from the approved brief.","inputIds":["doc-local-llm-inference"]}'

# Check a task + full execution report
curl http://127.0.0.1:3001/api/tasks/<task_id>
curl http://127.0.0.1:3001/api/tasks/<task_id>/report

# Pending approvals (founder decides)
curl http://127.0.0.1:3001/api/approvals
curl -Method Post -Uri http://127.0.0.1:3001/api/approvals/<approval_id>/approve `
  -ContentType "application/json" -Body '{"decidedBy":"founder"}'

# All 650 active agents
curl http://127.0.0.1:3001/api/registry
```

## Dual-browser web access — Obscura + Chrome

The `browse_page` tool renders pages that need JavaScript (where
`fetch_public_url` returns an empty shell). Obscura is tried first; on
any failure — CDP down, navigation timeout, non-2xx status, or an
empty/broken render — the same URL is retried automatically in real
Chrome. The result records which engine served it (`engine` field, and
`browser:<engine>:<url>` in the tool source), plus every attempt, so the
task report shows exactly which browser did the work.

### 1. Obscura (primary — free, Apache-2.0, no Chrome needed)

- Download `obscura-x86_64-windows.zip` from GitHub Releases:
  https://github.com/h4ckf0r0day/obscura/releases
- Extract to `C:\tools\obscura` and add that folder to PATH (or run it
  by full path).
- Start the CDP server — keep this window open while the prototype runs:

```powershell
obscura serve --port 9222 --stealth
```

`--stealth` enables anti-detection + tracker blocking. No Chrome or
Node is needed for the engine itself. Obscura Cloud (hosted, paid) is
NOT used — everything here runs locally and free.

### 2. Chrome (fallback)

Launch Chrome with remote debugging on port 9223, with its own profile
folder so it never fights the normal Chrome window. Keep this window
open while the prototype runs:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9223 --user-data-dir="$env:USERPROFILE\chrome-aix-profile"
```

If Chrome is not running, the fallback step fails and the tool reports
both engines' errors instead of silently returning nothing.

### 3. Environment (.env)

```env
OBSCURA_CDP_URL=ws://127.0.0.1:9222
CHROME_CDP_URL=ws://127.0.0.1:9223
BROWSER_PRIMARY=obscura
BROWSER_TIMEOUT_MS=30000
```

`BROWSER_PRIMARY=chrome` swaps the order. `BROWSER_ALLOW_PRIVATE_NETWORK`
stays `false` — private/loopback targets stay SSRF-blocked. The CDP
URLs may be given as `ws://127.0.0.1:9222` or the full
`ws://127.0.0.1:9222/devtools/browser` — the path is added
automatically when missing.

### 4. Enable it for agents (founder step)

`browse_page` is defined but NOT in any agent's allowlist yet — least
privilege. To enable it, add `"browse_page"` to the agent's tool grant:

- the 3 pilots: `PILOT_TOOL_GRANTS` in `src/agents/registry.ts`
  (e.g. Research `AIX-RND-S01`, and the website-audit agent);
- generated roles: the per-family `toolExtras` in
  `scripts/generate-agents.ts` (the audit families already get
  `fetch_public_url` there).

Then re-run `npm run generate:agents` if the generator changed, and
restart the prototype — the registry import at boot refreshes the DB
allowlists.

### Honest limits

- Obscura's rendering engine is NOT Chromium: long-tail CSS, some Web
  APIs and media playback can render wrong or fail — that is exactly
  what the Chrome fallback is for. If a page fails in both engines, the
  tool reports both errors.
- Login sessions live in the Chrome profile only. Obscura starts clean
  every time and holds no saved logins; agents never log in as the
  founder, and `browse_page` cannot log in at all — it is read-only
  (no clicks, form fills or submits).
- Obscura is headless — there are no visible tabs or windows to watch.
  Use the task report / tool result (which records the serving engine)
  to see what happened.
- The prototype never launches either browser itself — both must already
  be running before `browse_page` is called.

## Voice — push-to-talk + local whisper.cpp + Sherpa-ONNX

> **Needs the founder's PC — every step in this section runs on Windows.**
> Nothing here is cloud: transcription and speech run in local binaries on
> your machine. No paid APIs, no Google services, no Google Web Speech API.
> Audio never leaves your PC. No live voice run has happened yet — the
> first real run is the test at the end of this section.

### 1. Install whisper.cpp (STT) — needs your PC

- Download the prebuilt Windows binary from the whisper.cpp releases page:
  https://github.com/ggerganov/whisper.cpp/releases
  (look for `whisper-bin-x64.zip`; if the file name has changed, take the
  latest Windows x64 zip from that page).
- Extract it to `C:\tools\whisper` so the binary is at
  `C:\tools\whisper\whisper-cli.exe`
  (older builds name it `main.exe` — use whichever name your zip contains,
  and put that exact name in `WHISPER_CPP_BIN` below).

```powershell
# Download an English model (small, fast start). Needs your PC.
# If the link has moved, get ggml-base.en.bin from https://huggingface.co/ggerganov/whisper.cpp
Invoke-WebRequest -Uri "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin" -OutFile "C:\tools\whisper\ggml-base.en.bin"

# For Urdu (ur-PK) later: use the MULTILINGUAL model instead (no ".en"):
# Invoke-WebRequest -Uri "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin" -OutFile "C:\tools\whisper\ggml-base.bin"
# and set WHISPER_MODEL_PATH to ggml-base.bin. An English-only model cannot do Urdu.
```

Check it works (needs your PC):

```powershell
C:\tools\whisper\whisper-cli.exe --help
```

### 2. Install Sherpa-ONNX (TTS) — needs your PC

- Download the prebuilt Windows release from:
  https://github.com/k2-fsa/sherpa-onnx/releases
  (take the latest `sherpa-onnx-*-win-x64-*.zip`; if the name has changed,
  take the latest Windows x64 zip from that page).
- Extract it to `C:\tools\sherpa` so the binary is at
  `C:\tools\sherpa\sherpa-onnx-offline-tts.exe`.
- Download a TTS voice model. Example (US English, Amy — small):
  get `vits-piper-en_US-amy-low.tar.bz2` from the `tts-models` release at
  https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
  (if the tag has moved, use the TTS model list at
  https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/vits.html).
  Extract it to `C:\tools\sherpa\vits-piper-en_US-amy-low` so it contains
  `model.onnx` and `tokens.txt`.

Check it works (needs your PC):

```powershell
C:\tools\sherpa\sherpa-onnx-offline-tts.exe --help
```

### 3. Microphone setup check — needs your PC

- Windows Settings → Privacy & security → Microphone → allow the browser
  (and Voice Recorder) to use the microphone.
- Record a 5-second test clip with the built-in Voice Recorder (or Sound
  Recorder) and play it back. If you cannot hear yourself, fix the mic
  before testing voice — the prototype has no mic capture code and cannot
  diagnose your microphone.
- In the browser, the site will ask for microphone permission the first
  time you press push-to-talk. Allow it for the local site only.

### 4. Environment variables — needs your PC

Add these to the prototype `.env` (in `unierax-aix\prototype\.env`).
Use your real paths if you extracted the tools elsewhere:

```env
# Voice master switch (default false — voice is opt-in)
VOICE_ENABLED=true
VOICE_WAKE_WORD=UniEraX
VOICE_LANGUAGE=en-US
VOICE_STT_ENGINE=whisper-cpp
VOICE_TTS_ENGINE=sherpa-onnx

# Local binaries + models (no cloud, no keys)
WHISPER_CPP_BIN=C:\tools\whisper\whisper-cli.exe
WHISPER_MODEL_PATH=C:\tools\whisper\ggml-base.en.bin
SHERPA_ONNX_BIN=C:\tools\sherpa\sherpa-onnx-offline-tts.exe
SHERPA_TTS_MODEL=C:\tools\sherpa\vits-piper-en_US-amy-low\model.onnx
SHERPA_TTS_TOKENS=C:\tools\sherpa\vits-piper-en_US-amy-low\tokens.txt
SHERPA_TTS_DATA_DIR=C:\tools\sherpa\vits-piper-en_US-amy-low
```

For Urdu later, set `VOICE_LANGUAGE=ur-PK` and point
`WHISPER_MODEL_PATH` at the multilingual `ggml-base.bin` (step 1).

### 5. Start — needs your PC

```powershell
cd unierax-aix\prototype
npm run migrate  # applies 003_voice.sql (voice_sessions + voice_commands)
npm run build
npm start
```

The API listens on `http://127.0.0.1:3001` (localhost only).

### 6. Test voice command — needs your PC

Check engine status first — both binaries/models must show `true`:

```powershell
curl http://127.0.0.1:3001/api/voice/status
```

Send a test voice command as pre-transcribed text (no mic, no binary
needed — this is the text fallback, and it works even if whisper.cpp is
not installed yet):

```powershell
curl -Method Post -Uri http://127.0.0.1:3001/api/voice/command `
  -ContentType "application/json" `
  -Body '{"transcript":"UniEraX, find new client leads from these companies"}'
```

Expected: `201` with `"status": "ROUTED"`, `"taskType": "lead_finder"`,
`"agentId": "AIX-SAL-S01"` and a `taskId`. Then check the log:

```powershell
curl http://127.0.0.1:3001/api/voice/sessions
curl http://127.0.0.1:3001/api/tasks/<taskId>
```

Test with real audio (needs your PC, after step 1): save a short `.wav`
recording to `C:\audio\cmd.wav` (Voice Recorder can export one — use a
`.wav` file, max 25 MB), then:

```powershell
curl -Method Post -Uri http://127.0.0.1:3001/api/voice/command `
  -ContentType "application/json" `
  -Body '{"audioPath":"C:\\audio\\cmd.wav"}'
```

Expected: `201` with the transcript whisper.cpp produced. If it returns
`503 STT_UNAVAILABLE`, the message names the missing binary/model — fix
that path in `.env` and restart. If the transcript is empty, re-record
closer to the microphone.

### What is NOT working yet (honest limits)

- No always-listening wake-word detection and no mic capture in the
  prototype — push-to-talk only; the browser records, the server only
  accepts submitted audio/transcript.
- Voice toggles are in-memory (a restart restores the 3-pilot default);
  settings are `.env`-only for now.
- TTS does not yet speak task replies automatically — replies are shown
  as text; speaking a reply is a later panel step.

## Founder docs — guide, training, gap audit

- **Plain-language guide (Roman Urdu + English):** `../AGENT_SYSTEM_GUIDE.md` — what each of the 26 departments does, what the voice system does, founder-controlled settings vs never-touch items, step-by-step turn-on (3 → 10 → 650), Draft vs live.
- **Role training for all 650:** `../agent-training-profiles.json` (+ `../agent-training-profiles-README.md`) — one profile per agent: what it does, what it must never do, tools, evaluation criteria. Instruction-level training (prompts + tools + eval), NOT per-agent LLM fine-tuning.
- **Voice management spec (for the site panel):** `../voice-management-spec.md` — per-agent voice on/off, command log, STT/TTS engine status, push-to-talk wiring.
- **Gap audit / founder-machine steps:** `../founder-machine-steps.md` — what is built here vs what needs the founder's Windows PC (Ollama + model, PostgreSQL, Obscura/Chrome, whisper.cpp + Sherpa-ONNX + mic, real domain), with copy-paste commands.

## Tests

```powershell
npm test        # node:test suites — no Ollama or Postgres needed
npm run typecheck
```

Test coverage includes the generated layer: 648 specs present with
complete prompts/grants/schemas/criteria, 24 routes resolving, hierarchy
integrity (every chain reaches the Master in ≤3 hops, no cycles),
delegation allowlist shape (26 heads / 4 leads each / 5 specialists
each), no forbidden tools in any grant, and generic-evaluation
pass/fail cases. Browser tests (`tests/browsePage.test.ts`) use mocked
CDP/CLI transports — no Obscura or Chrome needed to run them. Voice tests
(`tests/voice.test.ts`) use mocked STT/TTS adapters and a fake pool — no
whisper.cpp, Sherpa-ONNX, microphone, or live database needed.

## 15 acceptance criteria — status: 0/15 (none executed yet)

These come from the research report. None has been executed on the
founder's machine yet — check them off only with real evidence.

- [ ] Runs without external LLM API keys
- [ ] Generates responses through a local model
- [ ] Continues operating when internet access is disabled
- [ ] Routes research tasks to the Research Agent
- [ ] Routes lead-analysis tasks to the Lead Finder
- [ ] Validates structured model responses
- [ ] Persists tasks across server restarts
- [ ] Retrieves knowledge from local documents
- [ ] Rejects unauthorized tool calls
- [ ] Requires human approval for sensitive actions
- [ ] Records every agent execution
- [ ] Evaluates outputs against defined criteria
- [ ] Prevents infinite agent delegation loops
- [ ] Respects CPU and memory limits
- [ ] Produces a complete task execution report

## What is NOT in v1 (honest limits)

- **No live end-to-end run has happened yet** — Ollama + Postgres were not
  available in the build environment. Typecheck, build and unit tests pass
  (87/87, including 12 dual-browser tests and 31 voice tests with mocked transports); the first real run must happen on the founder's machine.
- **Activation is code + configuration, NOT live execution of 650 agents.**
  All 650 agents are active in the registry and routable, but the worker
  runs one task at a time; nothing has executed 650 agents at once, and
  the 2B local model has not been benchmarked for this load.
- **C5 warning, recorded:** the research's riskiest assumption is that
  adding roles reduces net workload, and it recommends gating growth on
  outcomes, not role count. The founder explicitly overruled the staged
  3 → 10 → 500 rollout for this build and ordered total coverage by
  4 PM PKT on 1 Dec 2026. The staged evaluation gate is therefore NOT
  applied here — activation happened on his order, and the first real
  runs should still be measured task by task before live work is routed
  through all 650.
- No model-driven free tool selection: the executor runs a deterministic
  tool plan (read inputs → model → validate → evaluate → draft). The gate
  and allowlist machinery for model-driven tools is already in place.
- No embeddings yet: `agent_memory` is ready, but no embedding model is
  wired in v1. `nomic-embed-text` via Ollama is the planned first choice.
- Voice intake + adapters built (code + mocked tests): push-to-talk intake at `POST /api/voice/command`, local whisper.cpp STT + Sherpa-ONNX TTS adapter interfaces, per-agent voice flags (3 pilots only), voice session/command logs. No live voice run yet — the binaries, mic setup and first real run still need the founder's PC (see the "Voice" section below).
- No LoRA fine-tuning in v1 (C4 is a later phase, needs a GPU).
- Hardware note: the research assumed an 8 GB RAM Windows 11 PC. An
  earlier report mentioned an i5 3rd-gen / 4 GB RAM machine — on 4 GB the
  2B model is the absolute ceiling and must be benchmarked first.
