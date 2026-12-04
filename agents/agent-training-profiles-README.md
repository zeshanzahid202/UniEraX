# agent-training-profiles.json — README

## Ye file kya hai

Ye file UniEraX AIX ke **650 agents** ki training profiles hai — har agent ke liye ek entry (id, name, department, level, `does`, `mustNeverDo`, 3-jumlon wali `notes`, `allowedTools`, aur `evaluationCriteria`). Har entry us agent ke naam, team aur prototype ke generated prompt se banayi gayi hai, is liye har entry us role ke liye specific hai — copy-paste generic text nahi. Source registry: `UniEraX_AIX_650_Agent_Registry__1.json` (v0.2.0-draft); prompts aur tool grants prototype ke `src/agents/generated/*.ts` aur hand-written pilots (`AIX-RND-S01`, `AIX-SAL-S01`) se liye gaye hain. Validation: `python3 validate-training-profiles.py` — 650 entries, ids registry se exact match, koi missing/extra/duplicate nahi.

## Instruction-level training vs fine-tuning — imaandari se

Ye file **instruction-level training** hai: har agent ko role prompt, sirf uske kaam ke tools (least privilege), aur check karne ke criteria diye gaye hain. Ye **per-agent LLM fine-tuning nahi hai** — kisi agent ke liye alag model train nahi hua, aur ek single PC par 650 agents ki alag-alag fine-tuning feasible bhi nahi hai. Sab agents ek hi local model (Ollama par Qwen3.5 2B) ko apni apni instruction ke saath use karte hain. Registry mein har agent `draft_unvalidated`, `enabled: false`, `granted_tools: []` hai — is file ki `allowedTools` prototype ki scoped generated grants hain, registry ki grant nahi. Kuch bhi enabled nahi hai, kuch bhi run nahi hua.

## Regenerate / extend kaise karein

Is JSON ko haath se edit **na karein**. Registry ya prototype prompts badlein to dobara generate karein: `python3 generate-training-profiles.py`, phir `python3 validate-training-profiles.py` — validation pass hone par hi file theek mani jayegi. Naya department ya role add karna ho to pehle registry update karein, phir prototype regenerate karein (`npm run generate:agents`), phir ye script dobara chalain.
