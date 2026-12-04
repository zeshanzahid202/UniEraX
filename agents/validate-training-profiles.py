#!/usr/bin/env python3
"""Validate ~/workspace/unierax-aix/agent-training-profiles.json against the
650-agent registry (~/workspace/user/files/UniEraX_AIX_650_Agent_Registry__1.json).

Checks:
  1. 650 entries, no duplicate ids.
  2. Ids exactly match the registry (no missing, no extra).
  3. id/name/department/level match the registry; evaluationCriteria are the
     registry's verbatim.
  4. does, mustNeverDo, notes present and single-line; notes is 2-3 sentences.
  5. allowedTools is non-empty and contains no forbidden tool
     (send_email, execute_payment, mutate_production_db, read_sensitive_file).
  6. All 50 BRS/BOP notes state 2+ independent sources + never claim to be
     ChatGPT, Claude or Muse.
  7. All 100 SEO/WCP/WDS/WQA notes state UniEraX-website-only + never publish
     or change anything live without founder approval.
  8. Every does and notes value is unique (role-specific, not copy-paste).

Exit code 0 = PASS, 1 = FAIL.
Usage: python3 validate-training-profiles.py
"""
import json
import re
import sys
from pathlib import Path

HOME = Path("/home/hatch")
REGISTRY_PATH = HOME / "workspace/user/files/UniEraX_AIX_650_Agent_Registry__1.json"
PROFILES_PATH = HOME / "workspace/unierax-aix/agent-training-profiles.json"

FORBIDDEN_TOOLS = {"send_email", "execute_payment", "mutate_production_db",
                   "read_sensitive_file"}
BROWSER_DEPTS = {"BRS", "BOP"}
WEBSITE_OPS_DEPTS = {"SEO", "WCP", "WDS", "WQA"}


def main() -> None:
    failures, notes = [], []

    def check(ok, label, detail=""):
        (notes if ok else failures).append(
            f"  {'PASS' if ok else 'FAIL'}  {label}" + (f" — {detail}" if detail else ""))

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    profiles = json.loads(PROFILES_PATH.read_text(encoding="utf-8"))
    agents = profiles["agents"]
    reg_by_id = {a["id"]: a for a in registry["agents"]}
    prof_ids = [a["id"] for a in agents]

    check(len(agents) == 650, "650 entries", f"got {len(agents)}")
    check(len(set(prof_ids)) == len(prof_ids), "no duplicate ids",
          f"{len(prof_ids) - len(set(prof_ids))} duplicates")
    check(set(prof_ids) == set(reg_by_id),
          "ids exactly match the registry",
          f"missing={sorted(set(reg_by_id) - set(prof_ids))[:5]} "
          f"extra={sorted(set(prof_ids) - set(reg_by_id))[:5]}")

    bad_fields, bad_match, bad_eval, bad_tools = [], [], [], []
    bad_sentences, bad_single_line = [], []
    for a in agents:
        r = reg_by_id.get(a["id"])
        if not r:
            continue
        for f in ("id", "name", "department", "level", "does", "mustNeverDo",
                  "notes", "allowedTools", "evaluationCriteria"):
            if not a.get(f):
                bad_fields.append((a["id"], f))
        if (a.get("name") != r["name"] or a.get("department") != r["department"]
                or a.get("level") != r["level"]):
            bad_match.append(a["id"])
        if list(a.get("evaluationCriteria", [])) != list(r.get("evaluation_criteria", [])):
            bad_eval.append(a["id"])
        tools = a.get("allowedTools", [])
        if not tools or FORBIDDEN_TOOLS & set(tools):
            bad_tools.append(a["id"])
        for f in ("does", "mustNeverDo", "notes"):
            if "\n" in str(a.get(f, "")):
                bad_single_line.append((a["id"], f))
        n = len([s for s in re.split(r"(?<=[.!?])\s+", a.get("notes", ""))
                 if s.strip()])
        if n < 2 or n > 3:
            bad_sentences.append((a["id"], n))
    check(not bad_fields, "all required fields present", str(bad_fields[:5]))
    check(not bad_match, "name/department/level match registry", str(bad_match[:5]))
    check(not bad_eval, "evaluationCriteria match registry verbatim", str(bad_eval[:5]))
    check(not bad_tools, "allowedTools non-empty, no forbidden tools", str(bad_tools[:5]))
    check(not bad_single_line, "does/mustNeverDo/notes are single-line",
          str(bad_single_line[:5]))
    check(not bad_sentences, "notes are 2-3 sentences", str(bad_sentences[:5]))

    check(len(set(a["does"] for a in agents)) == 650,
          "all 650 does values distinct")
    check(len(set(a["notes"] for a in agents)) == 650,
          "all 650 notes values distinct")

    brs = [a for a in agents if a["department"] in BROWSER_DEPTS]
    check(len(brs) == 50, "50 browser agents (BRS/BOP)", f"got {len(brs)}")
    check(all("2+ independent sources" in a["notes"] for a in brs),
          "browser notes: verify against 2+ independent sources")
    check(all("never claims to be ChatGPT, Claude or Muse" in a["notes"] for a in brs),
          "browser notes: never claim to be ChatGPT, Claude or Muse")
    web = [a for a in agents if a["department"] in WEBSITE_OPS_DEPTS]
    check(len(web) == 100, "100 website-ops agents (SEO/WCP/WDS/WQA)", f"got {len(web)}")
    check(all("UniEraX website only" in a["notes"] for a in web),
          "website-ops notes: UniEraX website only unless founder assigns another site")
    check(all("never publishes or changes anything live" in a["notes"] for a in web),
          "website-ops notes: never publish/change live without founder approval")

    print("\n".join(notes))
    if failures:
        print("\n".join(failures))
        print(f"\nRESULT: FAIL ({len(failures)} failures)")
        return 1
    print(f"\nRESULT: PASS ({len(notes)} checks)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
