# Antigravity Prompt — Install & First Live Run of UniEraX AIX-650 on Windows

Copy this whole prompt into Antigravity, with the project folder set to the unzipped `UniEraX_AIX650_Setup_Package` folder.

---

## 1. Project context

UniEraX is a single-founder software ecosystem. Its AI agent system (AIX) is a local-first,
independent agent system: no paid LLM APIs, no Google services, no cloud inference. The
"brain" is a local open model served by Ollama on the founder's own Windows PC. Agents are
orchestrated by deterministic Express + PostgreSQL code (queue, approvals, audit log).
Everything is Draft until the founder activates it.

The system has **650 agents in 26 departments** (26 heads, 104 leads, 520 specialists), all `draft_unvalidated`, `enabled: false`, no tools
granted. Only a **3-agent pilot** may run live: AIX-MASTER (Master Orchestrator),
AIX-RND-S01 (Research), AIX-SAL-S01 (Lead Finder). Rollout rule: 3 → 10 → measured
batches. Never enable all 650.

## 2. Current status (verified, do not re-derive)

- Registry: `registry/UniEraX_AIX_650_Agent_Registry__1.json` (v0.2.0-draft, 650 agents,
  validated 25/25 checks by `validate-registry-650.py`). The old 500-agent file is kept
  only for reference — use the 650 file.
- Prototype code: `prototype/` (Node.js 20 + TypeScript + Express + PostgreSQL + Zod).
  `npx tsc --noEmit` clean, `npm run build` clean, `npm test` **87/87 pass** (in the
  build environment, with mocked transports — no live services were available there).
- Built features: deterministic routing, Postgres SKIP LOCKED queue, approval gates
  (canonical-JSON SHA-256, single-use), SSRF-safe `fetch_public_url`, dual-browser
  `browse_page` tool (Obscura CDP → Obscura CLI → real Chrome CDP fallback,
  `prototype/src/tools/browser.ts`), voice system (`prototype/src/voice/`: push-to-talk
  intake, local whisper.cpp STT adapter, local Sherpa-ONNX TTS adapter, per-agent voice
  flags, voice logs, wake-word "UniEraX"), role training profiles for all 650 agents
  (`agent-training-profiles.json`, validated 17/17).
- NOT done yet (this prompt's job): nothing is installed on this Windows PC. No live
  end-to-end run has ever happened. Acceptance criteria: **0/15** (see section 8).

## 3. Objective

Install every dependency on THIS Windows machine, configure the prototype, fix the two
known issues in section 6, and complete the **first live run of the 3-agent pilot** with
real evidence — then report exactly what works, what failed, and what is still blocked.

## 4. Technical requirements

- Node.js 20 LTS or newer (verify with `node --version`).
- PostgreSQL 16 + pgvector extension. Create database `unierax_aix` and a dedicated user.
  Run `CREATE EXTENSION vector;` (optional in v1 but required for the memory design).
- Ollama for Windows. Set user environment variable `OLLAMA_NO_CLOUD=1` and bind to
  `127.0.0.1:11434` only. Pull the model (see hardware rule below).
- Obscura headless browser (Windows x86_64 zip from
  https://github.com/h4ckf0r0day/obscura/releases). Run `obscura serve --port 9222
  --stealth`, keep it running.
- Google Chrome, launched with a separate profile for the agents (never the founder's
  normal profile): `--remote-debugging-port=9223
  --user-data-dir="$env:USERPROFILE\chrome-aix-profile"`, keep it running.
- Voice (local only): whisper.cpp (STT) + Sherpa-ONNX (TTS) + a working microphone.
  No cloud STT/TTS. No Google Web Speech API. Ever.

### Hardware rule (check FIRST, before pulling any model)

1. Check installed RAM. If **4 GB**: the ceiling is Qwen3.5 2B — pull only
   `qwen3.5:2b-q4_K_M`, `OLLAMA_MAX_PARALLEL=1`, `OLLAMA_NUM_CTX=4096`.
2. If **8 GB or more**: start with `qwen3.5:2b-q4_K_M`, then compare the 4B build under
   the same task and record which one answers better within the RAM limit. Never pull a
   model larger than the machine can hold.
3. Record the real hardware (CPU, RAM, disk type) in the final report.

## 5. Existing architecture (inspect before changing anything)

- `prototype/README.md` — full setup + design + acceptance criteria. Read it first.
- `prototype/src/config.ts` — all env vars (DB, Ollama, browser CDP URLs, voice).
  Default registry path resolves to the 650 file — verify it, and set `REGISTRY_PATH` in
  `.env` to the local copy in this package if the default does not resolve here.
- `prototype/src/agents/registry.ts`, `prototype/scripts/generate-agents.ts` — agent
  import/generation. `prototype/src/agents/generated/` — generated role files.
- `prototype/src/tools/` — `fetchPublic.ts`, `browser.ts` (dual-browser), `localTools.ts`
  (dispatch), `definitions.ts` (tool definitions).
- `prototype/src/voice/` — voice intake, STT/TTS adapters, logs.
- `prototype/src/db/migrations/` — incl. `003_voice.sql`. `prototype/src/worker/` —
  executor, queue, approvals. `prototype/tests/` — 87 tests.
- `AGENT_SYSTEM_GUIDE.md` (plain-language guide), `founder-machine-steps.md`
  (founder-machine steps), `voice-management-spec.md` (voice panel spec).

## 6. Implementation instructions (in this order)

1. **Hardware check** (section 4) and record it.
2. **Install** Node 20+, PostgreSQL 16 + pgvector, Ollama, Obscura, Chrome (agent
   profile), whisper.cpp, Sherpa-ONNX. Verify each one with its own check command
   (`node --version`, `psql --version`, `ollama list`, `obscura --version`, Chrome CDP
   `http://127.0.0.1:9223/json/version` reachable, whisper + Sherpa binaries run).
3. **Copy `.env.example` to `.env`** and fill it in. Fix the stale comment in
   `.env.example` that still says "500-agent registry" — it is the 650-agent registry
   now. Set `REGISTRY_PATH` to this package's `registry/` copy if the default path does
   not resolve. Never put a real secret or paid API key in `.env` — this system uses
   none.
4. **Fix known issue 1 — activation mismatch:** audit how agents are imported/seeded
   into the database and make the import honour the registry's `enabled: false`. No
   agent may be marked active in the DB while its registry entry says `enabled: false`.
   Verify with a direct DB query after seeding (expect: 650 rows, 0 active except the 3
   pilots the founder explicitly enables for the pilot run).
5. **Fix known issue 2 — stale references:** search the prototype for any remaining
   "500 agents" text or old registry filename and correct it to 650 /
   `UniEraX_AIX_650_Agent_Registry__1.json` (code comments, `.env.example`, README
   only where factually wrong — do not touch passing logic to chase text).
6. **Database:** create user/db, run migrations (`npm run migrate`), seed (`npm run
   seed`), generate agents (`npm run generate:agents` if the script exists), then
   `npm install`, `npm run build`.
7. **Start services in order:** PostgreSQL → Ollama → Obscura serve (port 9222,
   `--stealth`) → Chrome agent profile (port 9223) → prototype (`npm start`, bound to
   `127.0.0.1:3001`).
8. **Smoke tests (live, on this machine):** `npx tsc --noEmit`, `npm run build`,
   `npm test` (expect 87/87). Then live checks: Ollama answers a test prompt; Postgres
   persists a task across a server restart; Obscura CDP answers; Chrome CDP answers;
   `browse_page` fetches a public page first via Obscura, and falls back to Chrome when
   Obscura is stopped (stop Obscura, re-run, confirm Chrome served it, restart Obscura);
   whisper.cpp transcribes a 5-second mic test; Sherpa-ONNX speaks one test sentence.
9. **First live pilot run (3 agents only):** run ONE real research task with AIX-RND-S01
   (use a real research question about the founder's own lead-finding work), ONE real
   lead-analysis task with AIX-SAL-S01 (use one of the sample company records in
   `prototype/fixtures/`), and ONE browser task through AIX-MASTER. Every sensitive
   action must pause for founder approval — demonstrate one approval being granted and
   one being rejected, and show both in the audit log. Record every execution.
10. **Do NOT:** enable any agent beyond the 3 pilots; run any task that sends email,
    posts, messages, or changes a live website; bypass an approval; claim a step passed
    without the evidence for it.

## 7. Security and restrictions

- Local-only: server binds `127.0.0.1`, Ollama binds `127.0.0.1`, no port exposed to
  the network. No credentials in code — `.env` only. No paid APIs, no Google APIs, no
  cloud inference, no telemetry. Never store or log passwords or keys.
- Preserve working features. Inspect the codebase first; do not rewrite working code
  or reinstall dependencies that already work. Back up `.env` and the database before
  any migration change.
- Agents never log in as the founder anywhere. Login sessions live only in the Chrome
  agent profile, never in Obscura. No agent may act on the founder's Facebook, Gmail,
  or any other account.

## 8. Testing and acceptance criteria

Run the full unit suite and every live smoke test in step 6.8–6.9. Check off ONLY the
criteria below with real evidence (command output, log lines, or file contents).
Current status: 0/15 — none executed yet.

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

## 9. Final reporting format

Report back in this exact structure, in plain language, no filler:

1. **Hardware found** — CPU, RAM, disk, and which model was pulled and why.
2. **Installed versions** — Node, PostgreSQL (+ pgvector yes/no), Ollama, Obscura,
   Chrome, whisper.cpp, Sherpa-ONNX, with the verify command used for each.
3. **Fixes made** — the two known issues (activation mismatch, stale references):
   files changed and the DB query proving 0 agents active except the 3 pilots.
4. **Test results** — `tsc`, `build`, `npm test` (x/87), and each live smoke test with
   its evidence.
5. **First live pilot run** — the 3 tasks (research, lead, browser), what each agent
   returned, the approval granted + the approval rejected, and where the audit log
   shows them.
6. **Acceptance criteria** — the 15 items with pass/fail + evidence each.
7. **What is still blocked** — anything not working, with the exact error and the next
   step. Never claim success without testing. If something cannot be done on this
   machine, say so plainly instead of working around it silently.
