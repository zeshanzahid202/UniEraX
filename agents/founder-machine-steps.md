# Founder Machine Steps — UniEraX AIX

> **Note (updated):** Voice ka code **ban gaya hai** — prototype mein `src/voice/` hai (push-to-talk intake, whisper.cpp STT + Sherpa-ONNX TTS adapter interfaces, `POST /api/voice/command`, voice session/command logs; 31 mocked tests pass). Is liye voice list (a) mein bhi hai — sirf binaries, mic setup aur pehli live run ke liye aap ka PC chahiye (neeche section 5).

## (a) Built here — code / config / docs (done)

- **650-agent registry** — `UniEraX_AIX_650_Agent_Registry__1.json` (v0.2.0-draft): 26 departments, 26 heads / 104 leads / 520 specialists; sab `draft_unvalidated`, `enabled: false`, `granted_tools: []`.
- **Prototype with 3-agent pilot** — `prototype/` (Express API + Postgres queue + local Ollama client + approvals + audit log + evaluation): hand-written pilots `AIX-MASTER-001`, `AIX-RND-S01`, `AIX-SAL-S01`; baaki 648 agents generated (`src/agents/generated/`, 26 files) — prompts, scoped tool grants, output fields, evaluation criteria, routing. Unit tests pass; koi real run abhi nahi hui.
- **browse_page dual-browser tool** — Obscura (primary, CDP port 9222) + real Chrome (fallback, CDP port 9223); read-only (no clicks, form submits, logins); SSRF-safe; serving engine tool result mein record hota hai.
- **Voice system (code built, no live run yet)** — `prototype/src/voice/` (push-to-talk intake, whisper.cpp STT + Sherpa-ONNX TTS adapter interfaces, per-agent voice flags — 3 pilots only, `/api/voice/*` endpoints, voice_sessions + voice_commands tables via migration 003; 31 mocked tests pass); spec `voice-management-spec.md`; Windows setup steps prototype README ke "Voice" section mein.
- **Training profiles** — `agent-training-profiles.json` (650 entries) + `agent-training-profiles-README.md` + generator `generate-training-profiles.py` + validation `validate-training-profiles.py` (17/17 checks pass).
- **Ye guide** — `AGENT_SYSTEM_GUIDE.md` (Roman Urdu + English, founder guide).
- **Note:** prototype ki `README.md` mein kuch jagah abhi bhi "500 agents" likha hai — wo stale (purana) text hai; registry aur generated code 650 ka hai. Coordinator merge karte waqt README update karega.

## (b) CANNOT be built here — needs his own Windows PC

Neeche har cheez ke exact steps hain. PowerShell commands copy-paste ready hain (jahan command upstream release par depend karta hai, wahan link ke saath likha hai — pehle us page ko check kar lein).

### 1. Node.js 20+ install karein

- Download: https://nodejs.org (LTS version lein) aur install karein.
- Check karein:

```powershell
node --version
npm --version
```

### 2. Ollama install karein + Qwen3.5 2B model pull karein

- Download: https://ollama.com/download/windows aur install karein.
- Local-only mode on karein (cloud inference / web search features band), phir Ollama restart karein (tray icon par right-click > Quit, phir dobara kholein):

```powershell
[Environment]::SetEnvironmentVariable("OLLAMA_NO_CLOUD", "1", "User")
```

- Model pull karein aur confirm karein:

```powershell
ollama pull qwen3.5:2b-q4_K_M
ollama ps
```

- Baad mein 4B se compare karna ho to:

```powershell
ollama pull qwen3.5:4b-q4_K_M
```

(phir `.env` mein `OLLAMA_MODEL=qwen3.5:4b-q4_K_M` set karein. Pehle 2B par benchmark karein — hardware note: research ne 8 GB RAM Windows 11 PC assume kiya tha; ek purani report mein i5 3rd-gen / 4 GB RAM bhi likha tha — 4 GB par 2B hi ceiling hai, pehle benchmark zaroori hai.)

### 3. PostgreSQL 16 + pgvector install karein + database banayein

- Download: https://www.postgresql.org/download/windows/ — PostgreSQL 16+ install karein. Setup ke dauraan `postgres` superuser ka password yaad rakhein.
- **pgvector:** apne PostgreSQL version ke mutabiq pgvector release lein (https://github.com/pgvector/pgvector/releases — Windows release, ya install notes: https://github.com/pgvector/pgvector#installation-notes), phir psql mein:

```sql
CREATE EXTENSION vector;
```

(Agar ye step na ho sake to bhi prototype chalta hai — memory JSONB column par fallback karti hai.)

- Database banayein:

```powershell
psql -U postgres
```

```sql
CREATE USER unierax WITH PASSWORD 'unierax';
CREATE DATABASE unierax_aix OWNER unierax;
```

> Password badal lein — upar wala sirf local-dev default hai.

### 4. Obscura + Chrome (browse_page tool ke liye) — dono windows khuli rakhein

**Obscura (primary — free, Apache-2.0, Chrome ki zaroorat nahi):**

- Download `obscura-x86_64-windows.zip`: https://github.com/h4ckf0r0day/obscura/releases
- Extract karein `C:\tools\obscura` mein aur us folder ko PATH mein add karein (ya full path se chalayein).
- CDP server start karein — prototype chalte waqt ye window khuli rakhein:

```powershell
obscura serve --port 9222 --stealth
```

(`--stealth` anti-detection + tracker blocking on karta hai. Obscura Cloud (hosted, paid) use **nahi** hota — sab local aur free hai.)

**Chrome (fallback):**

- Chrome ko remote debugging ke saath, apne alag profile folder se, launch karein — ye window bhi khuli rakhein:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9223 --user-data-dir="$env:USERPROFILE\chrome-aix-profile"
```

- `.env` mein ye values hoti hain (pehle se likhi hui):

```env
OBSCURA_CDP_URL=ws://127.0.0.1:9222
CHROME_CDP_URL=ws://127.0.0.1:9223
BROWSER_PRIMARY=obscura
BROWSER_TIMEOUT_MS=30000
```

### 5. Voice — whisper.cpp + Sherpa-ONNX + mic setup (code built; binaries + mic need your PC)

> Voice ka code **ban gaya hai** (intake, adapters, API, logs — 31 mocked tests pass). Neeche sirf install steps hain taake tools tayyar rahein; jab tak binaries install aur mic set nahi, koi voice command nahi chalegi.

**whisper.cpp (STT — speech-to-text, local):**

```powershell
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
cmake -B build
cmake --build build --config Release
.\models\download-ggml-model.cmd base.en
```

Test (koi chhoti WAV file par):

```powershell
.\build\bin\Release\whisper-cli.exe -m models\ggml-base.en.bin -f test.wav
```

**Sherpa-ONNX (TTS — text-to-speech, local):**

```powershell
pip install sherpa-onnx
```

Phir TTS model download karein: https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models — wahan se `vits-piper-en_US-amy-low.tar.bz2` (ya us waqt ki current file — release page par naam check kar lein), extract karein, aur release ke binary se test karein. (Piper ab GPL hai — sirf study ke liye; final TTS choice Sherpa-ONNX ke saath hi rehti hai.)

**Mic setup:**

- Windows Settings > System > Sound > Input — apna microphone select karein aur test karein (input level hilna chahiye).
- Push-to-talk hi design hai — site ka button audio/transcript bhejta hai `POST /api/voice/command` par; wake word default `UniEraX` hai (`.env` mein `VOICE_WAKE_WORD` se badal sakte hain). Jab tak mic set nahi, text transcript se test kar sakte hain (README ke "Voice" section ka step 6).

### 6. Real domain (website ke liye)

- Domain abhi choose nahi hua — koi domain invent na karein. Jab founder domain chun le:
  1. Domain registrar se domain khareedein.
  2. DNS mein A record hosting ki taraf point karein.
  3. Website config, sitemap aur robots mein real domain update karein.
- Jab tak real domain nahi, website local/preview par hi rehti hai — sitemap ka kaam domain ke baghair complete nahi ho sakta.

### 7. Prototype ki pehli run (first-run commands)

```powershell
cd unierax-aix\prototype
copy .env.example .env
notepad .env
```

`.env` mein apna real database password set karein (`DATABASE_URL` line). Phir:

```powershell
npm install
npm run migrate
npm run seed
npm run generate:agents
npm run build
npm start
```

API `http://127.0.0.1:3001` (localhost only) par sunti hai. Check karein:

```powershell
curl http://127.0.0.1:3001/api/health
```

Research task (fixture document `doc-post-quantum-crypto` se):

```powershell
curl -Method Post -Uri http://127.0.0.1:3001/api/tasks -ContentType "application/json" -Body '{"type":"research","prompt":"What are the three NIST post-quantum standards and what is each one for?","inputIds":["doc-post-quantum-crypto"]}'
```

Lead-finder task (fixture companies se):

```powershell
curl -Method Post -Uri http://127.0.0.1:3001/api/tasks -ContentType "application/json" -Body '{"type":"lead_finder","prompt":"ICP: US/UK small businesses, 50-500 staff, website has no online quote or checkout flow.","inputIds":["co-acme","co-northwind","co-bluepeak"]}'
```

Task check karein aur approvals dekhein:

```powershell
curl http://127.0.0.1:3001/api/tasks/<task_id>
curl http://127.0.0.1:3001/api/tasks/<task_id>/report
curl http://127.0.0.1:3001/api/approvals
```

Approve karna ho to:

```powershell
curl -Method Post -Uri http://127.0.0.1:3001/api/approvals/<approval_id>/approve -ContentType "application/json" -Body '{"decidedBy":"founder"}'
```

Tests (Ollama/Postgres ke baghair chalte hain):

```powershell
npm test
npm run typecheck
```

**Pehli run ke baad:** 15 acceptance criteria (prototype README mein) mein se sirf wohi tick karein jo real evidence se pass hua ho — abhi status **0/15** hai.
