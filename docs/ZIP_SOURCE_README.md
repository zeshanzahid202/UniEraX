# UniEraX — Full Source (exported 2 Dec 2026, v24 website)

Ye ZIP poori UniEraX ka source hai — website, agents prototype, aur teenon apps.
Antigravity mein edit karne ke liye banaya gaya hai.

## Andar kya hai

- `unierax-website/` — UniEraX ki main website (live v24 wali).
  React 19 + TypeScript client, Bun server, SQLite database (`app.db`).
  Is mein waitlist, contact messages, admin panel, Bots Workspace (650 agents,
  Draft status) aur Q-Safe pages shamil hain.
- `agents/` — AIX-650 setup package: 3-agent local prototype (Node + TypeScript +
  Express + PostgreSQL + pgvector + Ollama), 500/650-agent registry files,
  training profiles, voice-management spec, Antigravity setup prompt.
- `three-apps/` — Business OS, Creator Engine aur OneCity — teenon alag apps,
  client + server, demo data ke saath.

## Kya nahi hai

- `node_modules` nahi hain — har folder mein `bun install` chalana hoga.
- Koi real secret/key nahi hai. `.env.example` sirf template hai.
- Built `dist` folders nahi hain — `bun run build` se dobara banenge.

## Antigravity mein kholna

1. ZIP unzip karo.
2. `unierax-website/` kholo, phir `bun install`, phir `bun run build`.
3. Agents ke liye `agents/ANTIGRAVITY_SETUP_PROMPT.md` parho — us mein poora
   setup hai (PostgreSQL, Ollama, model qwen3.5:2b-q4_K_M).
4. Teenon apps ke liye har app ke folder mein `bun install` chalao.

## Aik zaroori baat

Website Muse ke hosted runtime par bani hai — `package.json` mein
`@hatch/space-sdk` aik local file path (`file:/opt/hatch/...`) se aata hai jo
aapke PC par nahi hoga. Antigravity mein `bun install` is dependency par ruk
sakta hai. Is ka matlab ye nahi ke code kharab hai — SDK sirf Muse ke andar
server actions aur data layer ke liye hota hai. Agar install ruk jaye to
pehle yehi dependency check karo; baaki code plain React + TypeScript + Bun hai.

## Data

`unierax-website/app.db` (1.6 MB) live database ki copy hai — waitlist,
messages aur bots registry is mein hain. Isko backup karke rakho; edit se
pehle iski aik copy alag bana lo.
