import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {join} from "node:path";

const catalog = JSON.parse(await readFile(new URL("../connectors.json", import.meta.url), "utf8"));
const guide = "https://docs.blazium.games/docs/connectors";
const editor = "https://blazium.app/connectors";
const targets = {
  games_mcp: "## Endpoints",
  games_skill: "## Platform",
  games_cli: "## Platform",
  "blazium-cli": "### Work with AI coding agents",
  "blazium-hub": "## The Blazium ecosystem",
  "blazium-skills": "## Every skill",
  "blazium-subagents": "## Ground rules every agent follows",
};

function table(repo) {
  const hosted = repo.startsWith("games_");
  const names = filter => catalog.agents.filter(filter).map(a => "[" + a.name + "](" + guide + "#" + a.id + ")").join(", ");
  const group = oauth => names(a => a.oauth === oauth);
  const rows = hosted ? [
    ["OAuth documented", group("documented")],
    ["Check version or workspace", group("conditional")],
    ["Key only", group("key-only")],
    ["Unverified", group("unverified")],
    ["No native MCP", group("none")],
  ] : [
    ["Project MCP", names(a => a.editorCommand.endsWith("--scope project"))],
    ["User-wide MCP only", names(a => a.editorCommand.endsWith("--scope global"))],
    ["ACP presets", names(a => a.acp)],
  ];
  const scope = hosted
    ? "[Blazium Games connectors](" + guide + ") use separate developer and player endpoints. Select the permissions you need when signing in. Keep keys out of configuration files."
    : "[Blazium Engine connectors](" + editor + ") use a local editor and a private token. The table describes the CLI profiles. Plugin installation and agent rosters have separate client requirements.";
  const cross = hosted
    ? "To inspect a scene in a local project, use the [editor connector](" + editor + ")."
    : "For store pages, builds and libraries, use the separate [Blazium Games connectors](" + guide + ").";
  return [
    "<!-- generated from games_docs/connectors.json -->",
    scope, "",
    "| " + (hosted ? "Hosted MCP" : "Local editor") + " | Client setup |", "| --- | --- |",
    ...rows.map(([group, clients]) => "| " + group + " | " + clients + " |"),
    "", cross, "<!-- end generated connectors -->",
  ].join("\n");
}

const [repo, dir, mode] = process.argv.slice(2);
assert.ok(Object.hasOwn(targets,repo) && dir && (!mode || mode === "--check"),
  "node scripts/connector-readmes.mjs REPOSITORY CHECKOUT [--check]");
const path = join(dir, "README.md");
const original = (await readFile(path, "utf8")).replaceAll("\r\n", "\n");
const marker = /<!-- generated from games_docs\/connectors\.json -->[\s\S]*?<!-- end generated connectors -->/;
const heading = targets[repo];
assert.ok(original.includes(heading), "Missing README insertion point");
const content = table(repo);
const next = marker.test(original)
  ? original.replace(marker, () => content)
  : original.replace(heading, () => {
      if (repo === "blazium-cli") return heading + "\n\n" + content;
      return "## Client connections\n\n" + content + "\n\n" + heading;
    });
if (mode === "--check") assert.ok(original === next, repo + " README is stale");
else await writeFile(path, next);
console.log("Connector profiles " + (mode === "--check" ? "checked" : "written") + " for " + repo);
