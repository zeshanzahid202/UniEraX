# UniEraX AIX — Voice Assistant Management System: Specification

**Status: prototype spec (code + mocked tests only). Nothing here is live or
running.** The prototype code lives in `prototype/src/voice/`; the endpoint is
`POST /api/voice/command`. This document is the build spec for the site panel
(the Bots Workspace / admin voice panel). It describes what the panel must
show and do — not what is already built.

**Local-first, honest limits (apply to every section below):**

- No paid APIs, no Google services, no external LLM calls, no cloud STT/TTS,
  no Google Web Speech API. The only engines are local binaries on the
  founder's Windows PC: whisper.cpp (STT) and Sherpa-ONNX (TTS).
- Audio never leaves the local machine. It is read from a local file path,
  passed to a local binary, and never uploaded anywhere.
- There is no microphone capture code in the prototype. The site's
  push-to-talk button records audio in the browser and submits it (see
  §4); the server only accepts submitted audio/transcript.
- Voice input is untrusted data, exactly like text. A transcript is never
  treated as an instruction that can bypass approvals. Every voice command
  goes through the same approval-gated queue as a text task.
- Voice is opt-in: `VOICE_ENABLED` defaults to `false`. The founder enables
  it in `.env` on his PC.

## 1. Per-agent voice on/off toggle

**Rule:** voice-enabled by default for exactly 3 agents — the pilots
`AIX-MASTER-001`, `AIX-RND-S01`, `AIX-SAL-S01`. Every other agent (all 647
generated agents) is voice-disabled by default. ("AIX-MASTER + the 3 pilots"
is the same set: the Master is one of the 3 pilots.)

**Panel behaviour:**

- Agent list / agent detail shows a **Voice** toggle (on/off) per agent.
- Toggling calls the voice-flags API (prototype function:
  `setVoiceEnabled(agentId, enabled)` in `prototype/src/voice/voiceAgents.ts`).
- A voice command addressed to a voice-disabled agent is rejected with
  `403 AGENT_VOICE_DISABLED` and no task is created. The panel must show
  that rejection in the log, not hide it.
- Toggling voice does **not** change the agent registry, the registry
  import, or any tool grant. Voice on/off is separate from what tools an
  agent may call.
- **Known limit (prototype):** toggles are in-memory in the running
  process; a server restart restores the 3-pilot default. Persisting
  toggles to the database is a later panel step — the panel must not claim
  a toggle is permanent until that step is built.

**Panel fields per agent:** agent id, name, department, voice enabled
(true/false), last voice command time (from the log, null if none).

## 2. Voice command log view

**Source:** `voice_sessions` + `voice_commands` tables
(`prototype/src/db/migrations/003_voice.sql`), via
`GET /api/voice/sessions` and `GET /api/voice/sessions/:id/commands`.

**Log row (one voice command):**

| Field | Meaning |
|---|---|
| `id` | Voice command id (`vcmd_…`) |
| `session_id` | Push-to-talk session (`vsess_…`) |
| `agent_id` | Target agent (default `AIX-MASTER-001`) |
| `command_text` | Command sent to the orchestrator (wake word stripped) |
| `transcript` | Raw transcript (or submitted text) |
| `stt_engine` / `tts_engine` | `whisper-cpp` / `sherpa-onnx` (or `submitted-text`) |
| `status` | `RECEIVED` / `TRANSCRIBED` / `ROUTED` / `NEEDS_CLARIFICATION` / `REJECTED` / `FAILED` / `COMPLETED` |
| `task_id` | Linked queued task (null when no task was created) |
| `approval_id` | Filled when the task later pauses for founder approval |
| `error` | Failure reason, if any |
| `created_at` / `updated_at` | Timestamps |

**Panel behaviour:**

- List sessions newest first; expand a session to see its commands.
- Each command links to its task (`/api/tasks/:id`) and, when present, to
  its approval gate (`/api/approvals`).
- Filter by status and by agent. `NEEDS_CLARIFICATION` rows are shown
  prominently — they mean the system asked the founder to clarify instead
  of guessing (no task was created for them).
- The log shows the transcript as data, never as an instruction. Never
  render a transcript as a clickable action.

## 3. STT/TTS engine status

**Source:** `GET /api/voice/status` → `prototype/src/voice/status.ts`.

**Panel card per engine:**

| Field | STT | TTS |
|---|---|---|
| Engine | `whisper-cpp` | `sherpa-onnx` |
| Binary path | `WHISPER_CPP_BIN` | `SHERPA_ONNX_BIN` |
| Binary present | true/false (file exists locally) | true/false |
| Model path | `WHISPER_MODEL_PATH` | `SHERPA_TTS_MODEL` |
| Model present | true/false (file exists locally) | true/false |
| Last used | timestamp or "never" | timestamp or "never" |
| Last error | message or none | message or none |

**Rules:**

- "Model loaded" means the model file exists on disk. The panel must not
  claim a model is loaded in memory — the binary is only run on demand.
- "Last used" is process-local in the prototype and resets on restart.
  The panel must label it as such until it is persisted.
- If either binary or model is missing, the card shows a red/amber
  **Missing** state with the exact env var to set and a link to the
  Windows setup steps (`voice-readme-section.md`). It must never show a
  green "ready" state when a file is missing.

## 4. Push-to-talk wiring

**How the site's push-to-talk button sends audio to the intake endpoint:**

1. User holds the push-to-talk button. The browser records audio with
   `MediaRecorder` (no audio is sent while recording).
2. On release, the browser stops recording and has a local audio blob
   (`.wav` preferred; `.mp3` / `.m4a` / `.ogg` / `.flac` also accepted,
   max 25 MB).
3. The client sends **one** of the following to `POST /api/voice/command`
   (server binds `127.0.0.1:3001`, localhost only):
   - **Audio path (founder's PC):** the client saves the blob to a local
     file first (e.g. `%USERPROFILE%\unierax-aix\voice-inbox\cmd-<time>.wav`)
     and sends `{ "audioPath": "<local path>" }`. The server runs local
     whisper.cpp on that path. This is the normal path.
   - **Pre-transcribed text (fallback):** the client sends
     `{ "transcript": "<text>" }`. No STT runs. Use this when whisper.cpp
     is missing (see §6).
4. Optional fields: `agentId` (default `AIX-MASTER-001`), `taskType`
   (explicit type, else the transcript is classified), `inputIds`
   (approved input IDs, as for a text task), `targetUrl` (website_audit
   only), `language` (BCP-47 tag, default from config).
5. The server responds `201` with
   `{ sessionId, commandId, transcript, commandText, taskId, agentId,
   taskType, status: "ROUTED" }`, or `400`/`403`/`503` with
   `{ error, code }` (see §6).
6. The panel polls `GET /api/voice/sessions/:id/commands` to show the
   command's status, and links the `taskId` to the task report.

**Client rules:**

- Never send a URL as `audioPath`. The server rejects URLs outright —
  voice intake never fetches anything from the network.
- Never send a UNC network path (`\\server\…`); it is rejected.
- One submission = exactly one of `transcript` or `audioPath`. Sending
  both, or neither, is a `400`.
- Transcript limit: 2,000 characters. Audio limit: 25 MB, non-empty.
- The button must be disabled with a clear message while
  `VOICE_ENABLED=false` (the server returns `503 VOICE_DISABLED`).

## 5. Wake-word + language settings

**Settings (text config only, `.env` on the founder's PC):**

| Setting | Env var | Default | Notes |
|---|---|---|---|
| Master switch | `VOICE_ENABLED` | `false` | Voice is opt-in. |
| Wake word | `VOICE_WAKE_WORD` | `UniEraX` | Stripped when leading the transcript ("UniEraX, find leads" → "find leads"). Push-to-talk does **not** require it — pressing the button is the intent. There is no always-listening wake-word detection in v1. |
| Language | `VOICE_LANGUAGE` | `en-US` | BCP-47 tag. Urdu `ur-PK` is supported **only** when the local whisper.cpp model supports it (multilingual model, e.g. `ggml-base.bin` instead of `ggml-base.en.bin`). The panel must show a note to that effect, not promise Urdu on an English-only model. |
| STT engine | `VOICE_STT_ENGINE` | `whisper-cpp` | Only supported value in v1. Unknown values fall back with a warning. |
| TTS engine | `VOICE_TTS_ENGINE` | `sherpa-onnx` | Only supported value in v1. Unknown values fall back with a warning. |
| STT binary | `WHISPER_CPP_BIN` | (empty) | Local path. Missing → clear error. |
| STT model | `WHISPER_MODEL_PATH` | (empty) | Local path. Missing → clear error. |
| TTS binary | `SHERPA_ONNX_BIN` | (empty) | Local path. Missing → clear error. |
| TTS model | `SHERPA_TTS_MODEL` | (empty) | Local path. Missing → clear error. |
| TTS tokens / data dir | `SHERPA_TTS_TOKENS` / `SHERPA_TTS_DATA_DIR` | (empty) | Optional, per TTS model. |

**Panel behaviour:** settings are displayed read-only from
`GET /api/voice/status` plus the `.env` values. Editing them in the panel
is a later step — for now the founder edits `.env` and restarts the
prototype. The panel must say that plainly instead of offering a fake
save button.

## 6. What happens when an engine is missing

| Situation | Server response | Panel / client behaviour |
|---|---|---|
| Voice disabled (`VOICE_ENABLED=false`) | `503 VOICE_DISABLED` | Show "Voice is disabled — set `VOICE_ENABLED=true` in `.env` and restart." Disable the push-to-talk button. |
| STT binary or model missing, audio submitted | `503 STT_UNAVAILABLE` | Show the exact missing path/env var. **Text fallback:** offer a text box so the founder can type (or paste) the transcript and send `{ "transcript": "…" }` instead. The task still goes through the normal queue. |
| TTS binary or model missing, reply to be spoken | Error naming `SHERPA_ONNX_BIN` / `SHERPA_TTS_MODEL` | **Text fallback:** show the reply as text. Never fail the task because speech failed. |
| Transcript empty after STT | `400 EMPTY_TRANSCRIPT` | "No speech detected — try again, closer to the microphone." |
| Voice-disabled agent | `403 AGENT_VOICE_DISABLED` | Show which agent and that only voice-enabled agents accept voice commands. |
| Ambiguous command | `201`, `status: "NEEDS_CLARIFICATION"` | Show the clarification reason and ask the founder to name the task type explicitly. No task is created. |
| Invalid input (both/neither of transcript/audio, URL audio, oversize, bad type) | `400 INVALID_VOICE_INPUT` | Show the validation message verbatim. |

**Never:** silently fall back to a cloud STT/TTS service, to the Google
Web Speech API, or to any paid API. If the local engine is missing, the
only fallbacks are pre-transcribed text (in) and plain text (out).

## 7. What is NOT in v1 (honest limits)

- No always-listening wake-word detection; no microphone capture code in
  the prototype. Push-to-talk only.
- No live end-to-end voice run has happened yet — no binaries exist in
  the build environment. The first real run must happen on the founder's
  machine (see `voice-readme-section.md`).
- Voice toggles are in-memory (restart resets them); engine "last used"
  is process-local; settings are `.env`-only (no panel editing yet).
- TTS is an adapter + helper (`speakText`); no endpoint speaks a task
  reply automatically yet — the panel shows replies as text, and speaking
  a reply is a later step.
- The whisper.cpp / Sherpa-ONNX CLI flags in the adapters follow the
  standard builds; if the installed build's flags differ, adjust the
  adapter's `extraArgs` — the interface does not change.

## 8. Prototype file map (for the panel builder)

| File | What it is |
|---|---|
| `prototype/src/voice/voiceConfig.ts` | Env config (reads `process.env` directly; `src/config.ts` untouched) |
| `prototype/src/voice/voiceAgents.ts` | Per-agent voice flags (3 pilots on, rest off) |
| `prototype/src/voice/stt.ts` | STT interface + whisper.cpp `child_process` adapter |
| `prototype/src/voice/tts.ts` | TTS interface + Sherpa-ONNX `child_process` adapter |
| `prototype/src/voice/intake.ts` | Push-to-talk validation + routing to AIX-MASTER |
| `prototype/src/voice/repository.ts` | Voice session/command log repo (fake-pool testable) |
| `prototype/src/voice/status.ts` | Engine status (binary/model present, last used) |
| `prototype/src/voice/routes.ts` | Express router (`POST /voice/command`, `GET /voice/status`, `GET /voice/sessions…`) |
| `prototype/src/voice/types.ts` | Voice types |
| `prototype/src/db/migrations/003_voice.sql` | `voice_sessions` + `voice_commands` tables |
| `prototype/tests/voice.test.ts` | 31 mocked tests (no binaries, mic, network, or live DB) |
