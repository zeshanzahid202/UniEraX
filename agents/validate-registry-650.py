#!/usr/bin/env python3
"""Validate UniEraX_AIX_650_Agent_Registry__1.json (v0.2.0-draft) against the
v0.1.0 500-agent registry. Stdlib only.

Checks:
  1. 650 total agents; 26 departments; counts head 26 / lead 104 / specialist 520.
  2. No duplicate agent ids.
  3. All 150 new agents are draft_unvalidated / enabled false / granted_tools [].
  4. Every reports_to target exists (AIX-MASTER or another agent).
  5. Every direct_reports entry exists and is reciprocal (child reports to parent).
  6. The first 500 agents are identical (parsed JSON) to v0.1.0.
  7. All 50 browser agents (BRS + BOP) have browse_page + fetch_public_url
     in requested_tools.
  8. Department codes unique; every agent's department exists; every
     department head exists and is a head of that department.

Exit code 0 = PASS, 1 = FAIL.
"""
import json
import sys

OLD_PATH = "/home/hatch/workspace/user/files/UniEraX_AIX_500_Agent_Registry__1.json"
NEW_PATH = "/home/hatch/workspace/user/files/UniEraX_AIX_650_Agent_Registry__1.json"

BROWSER_DEPTS = {"BRS", "BOP"}


def main():
    failures = []
    notes = []

    with open(OLD_PATH, encoding="utf-8") as f:
        old = json.load(f)
    with open(NEW_PATH, encoding="utf-8") as f:
        new = json.load(f)

    def check(ok, label, detail=""):
        if ok:
            notes.append(f"  PASS  {label}" + (f" — {detail}" if detail else ""))
        else:
            failures.append(f"  FAIL  {label}" + (f" — {detail}" if detail else ""))

    agents = new["agents"]
    by_id = {}
    dupes = set()
    for a in agents:
        if a["id"] in by_id:
            dupes.add(a["id"])
        by_id[a["id"]] = a

    # 1. Totals
    check(len(agents) == 650, "650 total agents", f"got {len(agents)}")
    check(len(new["departments"]) == 26, "26 departments", f"got {len(new['departments'])}")
    counts = {"head": 0, "lead": 0, "specialist": 0}
    for a in agents:
        counts[a["level"]] = counts.get(a["level"], 0) + 1
    check(counts == {"head": 26, "lead": 104, "specialist": 520},
          "level counts 26 heads / 104 leads / 520 specialists", str(counts))
    check(new.get("counts") == {"head": 26, "lead": 104, "specialist": 520},
          "top-level counts block matches", str(new.get("counts")))
    check(new.get("version") == "0.2.0-draft", "version is 0.2.0-draft", str(new.get("version")))
    check(new.get("name") == "UniEraX AIX-650", "name is UniEraX AIX-650", str(new.get("name")))
    check(len(new["master_orchestrator"]["direct_reports"]) == 26,
          "Master has 26 direct reports",
          f"got {len(new['master_orchestrator']['direct_reports'])}")

    # 2. No duplicate ids
    check(not dupes, "no duplicate agent ids",
          f"duplicates: {sorted(dupes)}" if dupes else "650 unique ids")

    # 3. New 150 agents all draft / disabled / no granted tools
    old_ids = {a["id"] for a in old["agents"]}
    new_agents = [a for a in agents if a["id"] not in old_ids]
    check(len(new_agents) == 150, "150 new agents", f"got {len(new_agents)}")
    bad_status = [a["id"] for a in new_agents if a["status"] != "draft_unvalidated"]
    bad_enabled = [a["id"] for a in new_agents if a["enabled"] is not False]
    bad_granted = [a["id"] for a in new_agents if a["granted_tools"] != []]
    check(not bad_status, "all 150 new agents draft_unvalidated",
          f"bad: {bad_status}" if bad_status else "")
    check(not bad_enabled, "all 150 new agents enabled=false",
          f"bad: {bad_enabled}" if bad_enabled else "")
    check(not bad_granted, "all 150 new agents granted_tools empty",
          f"bad: {bad_granted}" if bad_granted else "")

    # 4. Every reports_to target exists
    missing_parents = [(a["id"], a["reports_to"]) for a in agents
                       if a["reports_to"] not in ("AIX-MASTER",) and a["reports_to"] not in by_id]
    check(not missing_parents, "every reports_to target exists",
          f"missing: {missing_parents[:5]}" if missing_parents else "650/650 resolve")

    # 5. direct_reports entries exist and are reciprocal
    bad_child = []
    bad_reciprocal = []
    for a in agents:
        for child_id in a["direct_reports"]:
            if child_id not in by_id:
                bad_child.append((a["id"], child_id))
            elif by_id[child_id]["reports_to"] != a["id"]:
                bad_reciprocal.append((a["id"], child_id, by_id[child_id]["reports_to"]))
    check(not bad_child, "every direct_reports entry exists",
          f"missing: {bad_child[:5]}" if bad_child else "")
    check(not bad_reciprocal, "direct_reports reciprocal (child reports to parent)",
          f"mismatches: {bad_reciprocal[:5]}" if bad_reciprocal else "")

    # Hierarchy shape: heads -> 4 leads, leads -> 5 specialists, specialists -> none
    bad_shape = []
    for a in agents:
        want = {"head": 4, "lead": 5, "specialist": 0}[a["level"]]
        if len(a["direct_reports"]) != want:
            bad_shape.append((a["id"], a["level"], len(a["direct_reports"])))
    check(not bad_shape, "hierarchy shape (head 4 / lead 5 / specialist 0)",
          f"bad: {bad_shape[:5]}" if bad_shape else "")

    # 6. First 500 identical to v0.1.0
    check(agents[:500] == old["agents"], "first 500 agents identical to v0.1.0 (parsed JSON)")
    check(new["departments"][:20] == old["departments"], "first 20 departments identical to v0.1.0")
    check(new["master_orchestrator"]["direct_reports"][:20] == old["master_orchestrator"]["direct_reports"],
          "first 20 Master direct reports identical to v0.1.0")

    # 7. Browser agents have browse_page + fetch_public_url in requested_tools
    browser_agents = [a for a in agents if a["department"] in BROWSER_DEPTS]
    check(len(browser_agents) == 50, "50 browser agents (BRS + BOP)",
          f"got {len(browser_agents)}")
    missing_tools = [a["id"] for a in browser_agents
                     if "browse_page" not in a["requested_tools"]
                     or "fetch_public_url" not in a["requested_tools"]]
    check(not missing_tools, "all 50 browser agents request browse_page + fetch_public_url",
          f"missing: {missing_tools}" if missing_tools else "")
    bad_browser_grants = [a["id"] for a in browser_agents if a["granted_tools"] != []]
    check(not bad_browser_grants, "browser agents granted_tools stays empty",
          f"bad: {bad_browser_grants}" if bad_browser_grants else "")

    # 8. Departments
    dept_ids = [d["id"] for d in new["departments"]]
    check(len(set(dept_ids)) == 26, "department codes unique", str(dept_ids))
    dept_set = set(dept_ids)
    bad_dept = [a["id"] for a in agents if a["department"] not in dept_set]
    check(not bad_dept, "every agent's department exists",
          f"bad: {bad_dept[:5]}" if bad_dept else "")
    bad_heads = []
    for d in new["departments"]:
        h = by_id.get(d["head_agent_id"])
        if h is None or h["level"] != "head" or h["department"] != d["id"]:
            bad_heads.append(d["id"])
    check(not bad_heads, "every department head exists and heads its own department",
          f"bad: {bad_heads}" if bad_heads else "")

    # Summary
    print("UniEraX AIX-650 registry validation")
    print(f"  old: {OLD_PATH}")
    print(f"  new: {NEW_PATH}")
    print(f"  agents: {len(agents)}  departments: {len(new['departments'])}  "
          f"heads: {counts['head']}  leads: {counts['lead']}  specialists: {counts['specialist']}")
    for line in notes:
        print(line)
    for line in failures:
        print(line)
    if failures:
        print(f"RESULT: FAIL ({len(failures)} check(s) failed, {len(notes)} passed)")
        return 1
    print(f"RESULT: PASS ({len(notes)} checks passed, 0 failed)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
