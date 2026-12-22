"""Compare the published client matrix with source files. Never execute another repo's code."""

import ast
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "connectors.json").read_text(encoding="utf8"))
cli, hub, dev, stable, skills = map(Path, sys.argv[1:6])


def read(repo, path):
    return (repo / path).read_text(encoding="utf8")


agents = {a["id"]: a["cli"] for a in data["agents"] if a.get("cli")}
targets = json.loads(read(cli, "skill/targets.json"))
assert len(targets) == len(agents) and {a["id"]: a for a in targets} == agents, "CLI target drift"
view = read(hub, "scripts/gdscript/learn_view.gd")
assert 'agent_args("list"' in view and 'data.get("agents")' in view, "Hub must use CLI discovery"
for repo in (dev, stable):
    body = read(repo, "modules/justamcp/tools/justamcp_agent_policy.cpp")
    table = body.split("EditorClientProfile editor_profiles[] = {")[1].split("};")[0]
    actual = dict(re.findall(r'\{\s*"([^"]+)",\s*"[^"]+",\s*"([^"]+)"\s*\}', table))
    for name, client in agents.items():
        if client["mcp_format"] == "yaml":
            continue
        path = client["project_mcp_file"] or "~/" + client["global_mcp_file"]
        assert actual.pop(name, None) == path, f"{repo} editor profile mismatch for {name}"
    assert not actual, f"{repo} has undocumented profiles: {sorted(actual)}"

declarations = ast.parse(read(skills, "scripts/packs.py")).body
packs = next(n.value for n in declarations if isinstance(n, ast.Assign) and n.targets[0].id == "PACKS")
matrix = {name: spec["skills"] for name, spec in ast.literal_eval(packs).items()}
if "--refresh-packs" in sys.argv:
    data["packs"] = matrix
    (root / "connectors.json").write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
assert matrix == data["packs"], "Run check_connectors.py --refresh-packs and regenerate the guide"
print(f"Matched {len(agents)} CLI profiles, Hub discovery, both editor branches and {len(matrix)} skill packs")
