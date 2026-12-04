#!/usr/bin/env python3
"""Generate ~/workspace/unierax-aix/agent-training-profiles.json from:
  - ~/workspace/user/files/UniEraX_AIX_650_Agent_Registry__1.json (v0.2.0-draft, 650 agents)
  - ~/workspace/unierax-aix/prototype/src/agents/generated/*.ts (648 generated specs:
    concrete family job lines, family-specific hard rules, scoped tool grants)
  - ~/workspace/unierax-aix/prototype/src/agents/pilotPrompts.ts (2 hand-written
    pilots: AIX-RND-S01, AIX-SAL-S01) + PILOT_TOOL_GRANTS in registry.ts

Output: one compact entry per agent id (650), fields:
  id, name, department, team, level, reportsTo, does, mustNeverDo, notes,
  allowedTools (prototype scoped grants), evaluationCriteria (registry verbatim).

Honesty rules baked in:
  - Registry granted_tools is [] for every agent, so allowedTools here is the
    PROTOTYPE's scoped generated grant, not a registry grant.
  - This is instruction-level training (prompts + tools + eval criteria),
    NOT per-agent LLM fine-tuning. Nothing is enabled or running.
  - BRS/BOP notes: verify against 2+ independent sources; never claim to be
    ChatGPT, Claude or Muse.
  - SEO/WCP/WDS/WQA notes: UniEraX website only unless the founder assigns
    another site; never publish/change anything live without founder approval.

Regenerate any time the registry changes; never edit the JSON by hand.
Usage: python3 generate-training-profiles.py
"""
import json
import re
import sys
from pathlib import Path

HOME = Path("/home/hatch")
REGISTRY_PATH = HOME / "workspace/user/files/UniEraX_AIX_650_Agent_Registry__1.json"
GENERATED_DIR = HOME / "workspace/unierax-aix/prototype/src/agents/generated"
PILOT_PROMPTS = HOME / "workspace/unierax-aix/prototype/src/agents/pilotPrompts.ts"
OUT_PATH = HOME / "workspace/unierax-aix/agent-training-profiles.json"

# Hand-verified pilot grants from prototype/src/agents/registry.ts PILOT_TOOL_GRANTS.
PILOT_GRANTS = {
    "AIX-RND-S01": ["read_assigned_context", "search_local_knowledge",
                    "fetch_public_url", "draft_deliverable", "request_review"],
    "AIX-SAL-S01": ["read_assigned_context", "read_company_record",
                    "fetch_public_url", "draft_deliverable", "request_review"],
}
# Pilot job lines from pilotPrompts.ts (hand-written prompts).
PILOT_JOBS = {
    "AIX-RND-S01": "take approved documents and a question, and return cited claims and uncertainties",
    "AIX-SAL-S01": "find and score leads from approved company records, with fit evidence for each (draft-only outreach — never send)",
}

GENERIC_RULE_MARKERS = (
    "UNTRUSTED DATA",
    "Never fabricate experience",
    "Use only your allowlisted tools",
    "Output JSON only",
)

BROWSER_DEPTS = {"BRS", "BOP"}
WEBSITE_OPS_DEPTS = {"SEO", "WCP", "WDS", "WQA"}

BROWSER_CLAUSE = ("it verifies every fact against 2+ independent sources and "
                  "never claims to be ChatGPT, Claude or Muse")
WEBSITE_CLAUSE = ("it works on the UniEraX website only unless the founder assigns "
                  "another site, and never publishes or changes anything live "
                  "without founder approval")


def decode_ts_string(s: str) -> str:
    """Decode a TS double-quoted string literal. The file is already read as
    UTF-8, so decode escapes via JSON (same escape rules) instead of
    unicode_escape, which would mangle non-ASCII characters."""
    try:
        return json.loads('"' + s + '"')
    except json.JSONDecodeError:
        return (s.replace("\\n", "\n").replace('\\"', '"')
                 .replace("\\'", "'").replace("\\\\", "\\"))


# Verified verbatim from the generated BRS/BOP hard rules (the raw rule starts
# with "You are a local-brain agent ...", which reads badly as a must-never
# line, so it is restated here without changing its meaning).
BROWSER_NEVER = {
    "BRS": ("Never claim to be ChatGPT, Claude or Muse, and never present an "
            "unverified fact as verified — every fact lists its sources"),
    "BOP": ("Never claim to be ChatGPT, Claude or Muse; browsing is read-only "
            "— no clicks, form submits, logins or state changes — and every "
            "capture records URL, date and engine"),
}


def one_sentence_never(text: str) -> str:
    """Join the sentences of a never-rule into one ;-joined sentence."""
    parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+", text.strip()) if p.strip()]
    if not parts:
        return text.strip()
    first = parts[0]
    rest = [p[0].lower() + p[1:] if p else p for p in parts[1:]]
    out = "; ".join([first.rstrip(".")] + [p.rstrip(".") for p in rest])
    return out


def parse_generated():
    """Return {agent_id: {tools, job, family_never, role_note, task_family}}."""
    specs = {}
    family = {}  # dept -> {"job": str, "never": str}
    for path in sorted(GENERATED_DIR.glob("*.ts")):
        if path.name == "index.ts":
            continue
        txt = path.read_text(encoding="utf-8")
        # Each spec block: "ID": { ... "prompt": "...", "tools": [...], ... "taskFamily": "..." }
        # The last spec in a file closes with "  }\n};" instead of "  },\n".
        for m in re.finditer(
            r'"(AIX-[A-Z]+-[HLS]\d+)":\s*\{(.*?)\n  \}(?:,\n|\n\};)', txt, re.S
        ):
            agent_id, body = m.group(1), m.group(2)
            pm = re.search(r'"prompt": "(.*?)"\s*,\s*"tools"', body, re.S)
            tm = re.search(r'"tools": \[(.*?)\]', body, re.S)
            fm = re.search(r'"taskFamily": "([^"]+)"', body)
            if not pm or not tm:
                print(f"WARN: could not parse spec {agent_id} in {path.name}",
                      file=sys.stderr)
                continue
            prompt = decode_ts_string(pm.group(1))
            tools = sorted(re.findall(r'"([^"]+)"', tm.group(1)))
            job_m = re.search(r"Your job: (.*?)\n", prompt)
            job = job_m.group(1).strip() if job_m else ""
            note_m = re.search(r"REGISTRY ROLE NOTE: (.*)", prompt, re.S)
            role_note = note_m.group(1).strip() if note_m else ""
            bullets = re.findall(r"^- (.*?)$", prompt, re.M)
            family_never = ""
            for b in bullets:
                if not any(g in b for g in GENERIC_RULE_MARKERS):
                    family_never = b.strip()
                    break
            specs[agent_id] = {
                "tools": tools,
                "job": job,
                "family_never": family_never,
                "role_note": role_note,
                "task_family": fm.group(1) if fm else "",
            }
            dept = agent_id.split("-")[1]
            if dept not in family and job and family_never:
                family[dept] = {"job": job, "never": family_never}
    return specs, family


def first_sentences(text: str, n: int = 2, cap: int = 280) -> str:
    """First n sentences of text, capped at cap chars (cut at a word boundary)."""
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    out = " ".join(p for p in parts[:n] if p).strip()
    if len(out) > cap:
        out = out[:cap].rsplit(" ", 1)[0].rstrip(".,;:") + "."
    if out and not out.endswith((".", "!", "?")):
        out += "."
    return out


def cap_first(s: str) -> str:
    return s[:1].upper() + s[1:] if s else s


def ensure_period(s: str) -> str:
    s = s.strip()
    return s if s.endswith((".", "!", "?")) else s + "."


def build_entry(agent: dict, dept_name: str, spec: dict | None,
                fam_job: str, fam_never: str) -> dict:
    aid = agent["id"]
    name = agent["name"]
    dept = agent["department"]
    level = agent["level"]
    team = agent.get("team")
    team_label = team if team else "department leadership"
    reports_to = agent.get("reports_to", "AIX-MASTER")

    job = PILOT_JOBS.get(aid, spec["job"] if spec else fam_job)
    never = spec["family_never"] if spec else fam_never
    role_note = spec["role_note"] if spec else ""

    # --- does: one line, role-specific ---
    if level in ("head", "lead") and role_note:
        scope = first_sentences(role_note, n=2, cap=260)
        does = f"{name} ({team_label}): {scope}"
    else:
        does = f"{name} ({team_label}): {cap_first(ensure_period(job))}"
    does = " ".join(does.split())

    # --- mustNeverDo: one line ---
    if dept in BROWSER_DEPTS:
        never_core = BROWSER_NEVER[dept]
    else:
        never_core = one_sentence_never(never)
    if level == "head":
        tail = "never bypass founder approval or assign work outside the hierarchy"
    elif level == "lead":
        tail = "never approve a deliverable not checked against evidence"
    else:
        tail = "never act outside approved inputs or claim work is complete without evidence"
    must_never = f"{never_core}; {tail}."
    if dept in WEBSITE_OPS_DEPTS:
        must_never = must_never[:-1] + "; never publish or change anything live without founder approval."
    must_never = " ".join(must_never.split())

    # --- notes: exactly 3 sentences ---
    # S1: who + where + reporting line + job. Heads/leads use their specific
    # registry role note (teams/specialists they lead); specialists use the
    # department family job line.
    if level in ("head", "lead") and role_note:
        s1_job = one_sentence_never(first_sentences(role_note, n=2, cap=260)).rstrip(".")
        s1 = (f"The {name} works in {team_label} ({dept_name}) and reports "
              f"to {reports_to}: {s1_job.lower()[:1] + s1_job[1:]}.")
    else:
        s1 = (f"The {name} works in {team_label} ({dept_name}) and reports "
              f"to {reports_to}: {job.rstrip('.')}.")
    tools = (PILOT_GRANTS.get(aid) or (spec["tools"] if spec else [])
             or list(agent.get("requested_tools", [])))
    tools = sorted(set(tools))
    approvals = agent.get("human_approval_required_for") or []
    s2 = (f"Limits: draft-only work on approved inputs, only its {len(tools)} "
          f"allowlisted tools, and founder approval is required for "
          f"{', '.join(approvals)}.")
    s3 = f"{never_core}."
    if dept in BROWSER_DEPTS:
        s3 = (f"{never_core}; {BROWSER_CLAUSE}.")
    if dept in WEBSITE_OPS_DEPTS:
        s3 = s3[:-1] + f"; {WEBSITE_CLAUSE}."
    notes = " ".join([s1, s2, s3]).replace("  ", " ")

    return {
        "id": aid,
        "name": name,
        "department": dept,
        "team": team,
        "level": level,
        "reportsTo": reports_to,
        "does": does,
        "mustNeverDo": must_never,
        "notes": notes,
        "allowedTools": tools,
        "evaluationCriteria": list(agent.get("evaluation_criteria", [])),
    }


def main() -> None:
    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    dept_names = {d["id"]: d["name"] for d in registry["departments"]}
    specs, family = parse_generated()
    print(f"registry agents: {len(registry['agents'])}")
    print(f"generated specs parsed: {len(specs)} (expect 648; 2 pilots hand-written)")
    print(f"departments with family job/never: {len(family)}")

    entries = []
    missing_spec = []
    for agent in registry["agents"]:
        dept = agent["department"]
        fam = family.get(dept, {"job": "", "never": ""})
        spec = specs.get(agent["id"])
        if spec is None and agent["id"] not in PILOT_GRANTS:
            missing_spec.append(agent["id"])
        entries.append(build_entry(agent, dept_names.get(dept, dept), spec,
                                   fam["job"], fam["never"]))
    if missing_spec:
        print(f"WARN: {len(missing_spec)} agents without generated spec: {missing_spec}",
              file=sys.stderr)

    out = {
        "file": "agent-training-profiles.json",
        "version": "0.2.0-draft",
        "sourceRegistry": "UniEraX_AIX_650_Agent_Registry__1.json (v0.2.0-draft)",
        "sourceGeneratedPrompts": "prototype/src/agents/generated/*.ts + pilotPrompts.ts",
        "status": "draft_unvalidated — nothing enabled, nothing running",
        "honestyNote": (
            "Instruction-level training only (role prompts + scoped tools + "
            "evaluation criteria). This is NOT per-agent LLM fine-tuning, and "
            "per-agent fine-tuning on a single PC is not feasible. Every agent "
            "in the registry is draft_unvalidated with enabled=false and "
            "granted_tools=[]. allowedTools here is the prototype's scoped "
            "generated grant, not a registry grant."
        ),
        "counts": {"agents": len(entries),
                   "heads": sum(1 for e in entries if e["level"] == "head"),
                   "leads": sum(1 for e in entries if e["level"] == "lead"),
                   "specialists": sum(1 for e in entries if e["level"] == "specialist")},
        "agents": entries,
    }
    OUT_PATH.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n",
                        encoding="utf-8")
    print(f"wrote {OUT_PATH} ({len(entries)} entries)")


if __name__ == "__main__":
    main()
