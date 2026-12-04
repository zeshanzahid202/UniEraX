# UniEraX AIX — Agent System Guide (Founder Guide)

> **Pehle ek imaandari wali baat (honesty note):** Ye system **instruction-level training** hai — har agent ko ek role prompt (us ka kaam, us ki limits, us ke tools, us ko check karne ke criteria) diya gaya hai. Ye **per-agent fine-tuning nahi hai** — kisi agent ke liye alag model train nahi hua, aur ek single PC par 650 agents ki alag-alag fine-tuning feasible (mumkin) nahi hai. Sab agents ek hi local model (aap ke PC par Ollama, Qwen3.5 2B) ko apni apni instruction ke saath use karte hain. Training profiles file: `agent-training-profiles.json` (650 entries).

## Agent system kya hai

- Ye UniEraX ka apna agent system hai — **650 agents, 26 departments** — jo aap ke apne PC par local chalta hai (local brain).
- Koi paid API nahi, koi Google service nahi. Sirf local Ollama model aur local database (PostgreSQL).
- **Sab kuch Draft hai — abhi kuch bhi run nahi hua.** Code aur registry tayyar hain, lekin aap ki machine par pehli real run abhi baaki hai.
- Ek waqt par ek hi task chalta hai (single worker). 650 agents ka matlab 650 ek saath kaam nahi — kaam ek-ek kar ke queue (line) se hota hai.

## 26 departments — har ek ek line mein

- **ENG — Software Engineering:** approved brief ke liye code likhta aur review karta hai — har file change aur test ke saath.
- **AI — Artificial Intelligence and ML:** local model ka kaam — prompts, retrieval, evaluation — sirf aap ke PC par Ollama se.
- **AUT — Automation and Robotics:** fixed workflows aur automation steps banata hai — trigger aur failure handling ke saath.
- **INF — Cloud Infrastructure and DevOps:** infrastructure aur delivery plan banata hai — rollback (wapas jaane ka rasta) hamesha saath.
- **SEC — Cybersecurity and Privacy:** approved scope ki security review — har finding severity aur evidence ke saath; sirf defensive (bachao wala), kabhi exploit nahi.
- **QSF — Q-SAFE and Cryptography Research:** post-quantum cryptography research — har claim approved document se, lab evidence only (lab saboot hi saboot hai).
- **DAT — Data Science and Analytics:** approved datasets ka analysis — figures, sources aur caveats (shartein/limits) ke saath.
- **PRO — Product and SaaS:** brief ko prioritised product plan banata hai — acceptance criteria ke saath.
- **DES — UI/UX and Creative Design:** interface aur experience design — concrete specs ke saath.
- **MKT — Marketing and Growth:** marketing content aur campaign plans — channels aur metrics ke saath.
- **SAL — Sales and Client Acquisition:** approved company records se leads dhoondhta aur score karta hai — draft-only outreach, kabhi send nahi.
- **OPS — Business Operations and Strategy:** operating plan — owners, timeline aur risks ke saath.
- **FIN — Finance and Commercial Analytics:** approved financial inputs ka analysis — sources aur assumptions ke saath; paisa kabhi move nahi karta.
- **LEG — Legal Research and Governance:** approved documents se legal research — research only, ye legal advice (qanooni mashwara) nahi hai.
- **RND — Science and Advanced Research:** approved documents se sawal ka jawab — cited claims aur uncertainties ke saath.
- **EDU — Academy and Learning:** learning content — topics, outline, exercises.
- **CRE — Creator Engine and Publications:** creator content plans — script, captions, checklist — local-first.
- **COM — Digital Marketplace and Commerce:** approved product inputs se marketplace listings aur checks — drafts only.
- **QA — Quality Engineering and Evaluation:** tests design karta hai aur results, defects, severity report karta hai.
- **PPL — People and Customer Support:** approved knowledge se jawab — sources aur clear next actions ke saath.
- **SEO — Website SEO:** UniEraX website ka SEO audit — on-page, technical, keywords, rankings — har finding ke saath evidence.
- **WCP — Website Content & Posting:** website content produce aur check karta hai — pages, announcements, blog, waitlist posts — founder review ke liye ready.
- **WDS — Website Design:** website interface aur page design — concrete specs, UniEraX signature look consistent.
- **WQA — Website QA & Debugging:** website check karta hai — broken links, errors, defects, performance — har defect ke saath evidence.
- **BRS — Browser Research:** browser se public web par research — har fact 2+ independent sources se verify karta hai; kabhi ChatGPT, Claude ya Muse hone ka daawa nahi karta.
- **BOP — Browser Operations:** approved public pages ko browser se monitor, collect aur capture karta hai — page checks, change detection, screenshot/PDF.

## Voice system kya karta hai

- **Push-to-talk (button daba kar bolo):** aap button dabate hain, bolte hain, chhod dete hain — hamesha sunna (always-listening mic) nahi hai.
- **STT (speech-to-text):** aap ki awaaz ko local **whisper.cpp** se text mein badla jata hai — aap ke PC par, koi cloud nahi.
- **TTS (text-to-speech):** agent ka jawab local **Sherpa-ONNX** se awaaz mein bola jata hai — phir bhi aap ke PC par.
- **Commands AIX-MASTER ko jate hain:** voice command Master Orchestrator tak jata hai, woh sahi agent ko kaam deta hai.
- **Approval phir bhi zaroori hai:** awaaz se kehne par bhi sensitive kaam (bahar bhejna, paisa, live change) aap ki approval ke baghair nahi hoga.
- **Imaandari se:** voice system **abhi bana nahi hai** — prototype mein is ka code nahi hai. Ye next phase hai; install steps `founder-machine-steps.md` mein hain.

## Founder kya control karta hai — aur kya touch NA kare

**Aap control karte hain:**
- Agents ko step by step on karna (pehle 3 pilots, phir 10, phir measured batches — neeche dekhein).
- Voice on/off — per agent (jab voice phase ban jaye).
- Approvals — har sensitive kaam par aap haan ya na kehte hain; approval ek task, ek action ke liye hoti hai.
- Kaun se inputs approved hain — agents sirf wohi documents/records parhte hain jo aap approve karein.

**Aap touch NA karein:**
- **Registry ki `enabled` flags haath se edit na karein** — agent on/off sirf bataye gaye tareeqe se (admin/API ya coordinator ke through) hota hai, JSON file ko haath se badal kar nahi.
- **Pilot grants haath se na badlein** — kisi agent ko extra tool apni marzi se na dein (khaas tor par `send_email`, `execute_payment`, `mutate_production_db`, `read_sensitive_file` — ye kisi agent ko nahi milte).
- **Database haath se na badlein** — tables ya data ko direct edit/delete na karein; migration/seed commands hi use karein.
- **Secrets/keys kahin paste na karein** — is system mein koi paid API key nahi hoti; `.env` mein sirf local settings hain.

## Agents step by step on karna

**650 ek saath kabhi on nahi karne.** Order ye hai:

**Step 1 — 3 pilot agents (pehle yehi):** `AIX-MASTER-001` (Master Orchestrator), `AIX-RND-S01` (Research), `AIX-SAL-S01` (Lead Finder).
Check karein: health endpoint ok (`/api/health` — Ollama + DB connected), ek research task (fixture document se, cited claims aaye), ek lead-finder task (fixture companies se, fit evidence ke saath), approval flow (sensitive kaam ruke aur aap approve karein tab hi aage badhe), aur audit log mein har step record ho.

**Step 2 — 10-agent pilot:** 3 pilots + 7 mazeed agents (alag departments se, coordinator ke saath chun kar — har ek ek alag task type ke liye).
Check karein: routing sahi agent tak jata hai (galat agent ko task na jaye), evaluation criteria pass hote hain, ek task ke baad server restart kar ke dekhein ke task database mein mehfooz raha, aur RAM/CPU check karein (2B model par 1 inference ek waqt par).

**Step 3 — measured batches mein expand karein:** har batch ke baad pehle wale checks dobara karein — routing, evaluation, approvals, audit, resources. Jo batch kharab result de, us ko rok kar pehle fix karein, aage na badhein.
Check karein har batch par: kya tasks sahi complete ho rahe hain, kya koi agent evidence ke baghair daawa kar raha hai, kya approval ke baghair koi sensitive kaam hua (agar haan to foran rok dein), aur kya machine slow to nahi ho rahi.

## Draft vs Live — imaandari se

| Cheez | Status |
|---|---|
| 650-agent registry (v0.2.0-draft) | Tayyar — Draft, sab `enabled: false` |
| Prototype code (3-agent pilot + generated 648 + browse_page tool) | Tayyar — code likha hua, unit tests pass |
| Training profiles (`agent-training-profiles.json`) | Tayyar — 650 entries, validation pass |
| Ye guide aur founder-machine steps | Tayyar |
| Ollama + model aap ke PC par | **Baaki — aap ki PC par install hoga** |
| PostgreSQL + pgvector + database | **Baaki — aap ki PC par install hoga** |
| Obscura + Chrome (browser tool ke liye) | **Baaki — aap ki PC par chalana hoga** |
| Voice (whisper.cpp + Sherpa-ONNX + mic) | **Baaki — code bhi abhi likhna hai** |
| Real domain (website ke liye) | **Baaki — domain abhi choose nahi hua** |
| Pehli real run / 15 acceptance criteria | **0/15 — koi bhi abhi execute nahi hua** |

Seedha lafzon mein: **code + registry + docs tayyar hain; aap ki machine par abhi kuch bhi run nahi hua.** Pehli run ke steps `founder-machine-steps.md` mein hain.
