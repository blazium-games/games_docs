import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildAll, buildSkillIndex, parseFrontMatter, splitLlms } from "./lib/discovery.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const files = buildAll(root);
const get = path => {
  const text = files.get(path);
  assert.ok(text !== undefined, `${path} was not generated`);
  return text;
};
const skillNames = readdirSync(join(root, "skills")).sort();

test("generation is deterministic", () => {
  const again = buildAll(root);
  assert.deepEqual([...again.keys()], [...files.keys()]);
  for (const [path, text] of files) assert.equal(again.get(path), text, path);
});

test("the root llms.txt keeps its identity and drops stale wording", () => {
  const txt = get("site/llms.txt");
  assert.ok(txt.startsWith("# Blazium Games\n\n> Indie game store and hosted backend for Godot, Unity, Unreal, Phaser, and Blazium Engine games."));
  assert.ok(txt.includes("Prefer the structured MCP servers over scraping HTML: [developer](https://mcp.blazium.games/developer) and [player](https://mcp.blazium.games/player)."));
  assert.ok(txt.includes("Other indexes: https://mcp.blazium.games/llms.txt and https://docs.blazium.games/llms.txt."));
  const stripped = txt.toLowerCase().replaceAll("https://docs.blazium.games/docs/storefront/", "");
  assert.ok(!stripped.includes("storefront"), "the word storefront appears outside doc links");
  assert.ok(!txt.includes("First-Stage Storefront"));
  assert.ok(!txt.includes("native desktop app"), "the launcher is BlaziumLauncher");
  assert.ok(txt.includes("BlaziumLauncher"));
  assert.ok(!txt.includes("https://blazium.games/publishing"), "retired application link");
  for (const word of ["Pricing", "Education", "skill.md", "agent-skills/index.json", "title_line2", "chauffeur blog", "rss.xml"]) {
    assert.ok(txt.includes(word), `missing ${word}`);
  }
});

test("the root llms.txt leads with when to use, then the connect steps", () => {
  const txt = get("site/llms.txt");
  const at = title => txt.indexOf(`## ${title}\n`);
  const order = ["When to use Blazium Games", "For AI agents", "Finished your game? Do this", "What's free", "Guides", "Start here"];
  const positions = order.map(at);
  for (let i = 0; i < positions.length; i++) {
    assert.ok(positions[i] > -1, `missing ## ${order[i]}`);
    if (i > 0) assert.ok(positions[i] > positions[i - 1], `${order[i]} should follow ${order[i - 1]}`);
  }
  assert.equal([...txt.matchAll(/^## Guides$/gm)].length, 1);
  assert.ok(!txt.includes("itch.io"));
  assert.ok(!txt.includes("PlayFab"));
  assert.ok(txt.includes("Prices, fees and limits are on [Pricing](https://blazium.games/pricing)"));
  assert.ok(!/\$(29|99)\b|\d% ?\+ ?\$/.test(txt), "a price in llms.txt goes out of date");
  assert.ok(!txt.includes("SITE_FRONT_SECTIONS"));
  const wedges = txt.slice(0, txt.indexOf("## For AI agents"));
  for (const phrase of [
    "Godot HTML5, Unity WebGL, or Phaser web build",
    "Copy a Steam store page into a new Blazium draft",
    "roll that channel back to its previous build",
    "the patch note on the store page",
    "a purchase past the agent's spending limit waits for approval",
  ]) {
    assert.ok(wedges.includes(phrase), `when-to-use wedge missing: ${phrase}`);
  }
  assert.ok(!/\bonly\b/i.test(wedges.slice(wedges.indexOf("A Godot HTML5"))), "new wedge lines must not say only");
});

test("section headings are unique in every llms.txt", () => {
  for (const path of ["site/llms.txt", "mcp/llms.txt"]) {
    const titles = [...get(path).matchAll(/^## (.+)$/gm)].map(m => m[1]);
    assert.equal(new Set(titles).size, titles.length, `${path} repeats a section: ${titles.join(", ")}`);
  }
});

test("the root llms.txt does not repeat sections it replaces", () => {
  const titles = [...get("site/llms.txt").matchAll(/^## (.+)$/gm)].map(m => m[1]);
  assert.ok(!titles.includes("Legal and support"));
  assert.ok(!titles.includes("MCP and the player server"));
});

test("the MCP llms.txt is the connect steps plus discovery", () => {
  const txt = get("mcp/llms.txt");
  assert.ok(txt.startsWith("# Blazium Games MCP\n"));
  for (const want of ["initialize", "https://mcp.blazium.games/developer", "https://mcp.blazium.games/player", "## Discovery", "skill.md"]) {
    assert.ok(txt.includes(want), `missing ${want}`);
  }
  assert.ok(txt.includes("Other indexes: https://blazium.games/llms.txt and https://docs.blazium.games/llms.txt."));
});

test("llms-full is the same documentation for every host", () => {
  const full = get("site/llms-full.txt");
  assert.equal(get("mcp/llms-full.txt"), full);
  assert.ok(full.includes("# Blazium Games documentation"));
  assert.ok(full.includes("# docs/discovery.md"));
  assert.ok(!/^---\ntitle:/m.test(full), "front matter leaked into llms-full");
});

test("every skill is served and listed with the digest of the served bytes", () => {
  const index = JSON.parse(get("site/.well-known/agent-skills/index.json"));
  assert.equal(index.$schema, "https://schemas.agentskills.io/discovery/0.2.0/schema.json");
  assert.deepEqual(index.skills.map(s => s.name), skillNames);
  for (const entry of index.skills) {
    assert.equal(entry.type, "skill-md");
    assert.equal(entry.url, `/.well-known/agent-skills/${entry.name}/SKILL.md`);
    assert.ok(entry.description.length > 0);
    const served = get(`site${entry.url}`);
    assert.equal(entry.digest, `sha256:${createHash("sha256").update(served, "utf8").digest("hex")}`);
    assert.equal(parseFrontMatter(served).name, entry.name);
  }
  assert.equal(buildSkillIndex(index.skills.map(s => ({ ...s, text: "" }))), get("site/.well-known/agent-skills/index.json"));
});

test("served skills have no relative links left", () => {
  for (const name of skillNames) {
    const text = get(`site/.well-known/agent-skills/${name}/SKILL.md`).replace(/```[\s\S]*?```/g, "");
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      assert.ok(/^(https?:|mailto:|#)/.test(target), `${name}: relative link ${target}`);
    }
  }
});

test("the MCP skills tree serves the indexed bytes", () => {
  const index = JSON.parse(get("site/.well-known/agent-skills/index.json"));
  for (const entry of index.skills) {
    const mcpSkill = get(`mcp/skills/${entry.name}/SKILL.md`);
    assert.equal(mcpSkill, get(`site${entry.url}`), `${entry.name}: MCP and site SKILL.md differ`);
    assert.equal(`sha256:${createHash("sha256").update(mcpSkill, "utf8").digest("hex")}`, entry.digest);
  }
  const mcpFiles = [...files.keys()].filter(p => p.startsWith("mcp/skills/"));
  for (const name of skillNames) {
    const want = [];
    const walk = rel => {
      for (const e of readdirSync(join(root, "skills", name, rel), { withFileTypes: true })) {
        const path = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) walk(path);
        else want.push(`mcp/skills/${name}/${path}`);
      }
    };
    walk("");
    for (const path of want) assert.ok(mcpFiles.includes(path), `${path} is not served over MCP`);
  }
  for (const path of mcpFiles.filter(p => p.endsWith(".md"))) {
    const text = get(path).replace(/```[\s\S]*?```/g, "");
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      assert.ok(/^(https?:|mailto:|#)/.test(target), `${path}: relative link ${target}`);
    }
  }
});

test("the AI Catalog points at both server cards", () => {
  const cat = JSON.parse(get("site/.well-known/ai-catalog.json"));
  assert.equal(cat.specVersion, "1.0");
  assert.deepEqual(cat.entries.map(e => e.identifier), ["urn:air:blazium.games:mcp:developer", "urn:air:blazium.games:mcp:player"]);
  for (const e of cat.entries) {
    assert.equal(e.type, "application/mcp-server-card+json");
    assert.match(e.url, /^https:\/\/mcp\.blazium\.games\/(developer|player)\/server-card$/);
  }
  const txt = get("mcp/llms.txt");
  for (const want of ["/.well-known/ai-catalog.json", "/developer/server-card", "/player/server-card", "skills/list", "events/poll"]) {
    assert.ok(txt.includes(want), `mcp llms.txt misses ${want}`);
  }
});

test("skill.md routes to every skill", () => {
  const md = get("site/skill.md");
  const fm = parseFrontMatter(md);
  assert.equal(fm.name, "blazium-games");
  assert.ok(fm.description);
  for (const name of skillNames) {
    assert.ok(md.includes(`https://blazium.games/.well-known/agent-skills/${name}/SKILL.md`), `skill.md misses ${name}`);
  }
  assert.ok(md.includes("https://mcp.blazium.games/developer") && md.includes("https://mcp.blazium.games/player"));
});

test("the docs map splits into a Start here block and sections", () => {
  const { start, sections } = splitLlms(readFileSync(join(root, "static", "llms.txt"), "utf8"));
  assert.ok(start.startsWith("## Start here"));
  assert.ok(sections.length >= 5);
  assert.ok(sections.every(s => s.text.startsWith("## ")));
});

test("README, SKILL_TREE.md, and skills/ list the same skills", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const tree = readFileSync(join(root, "SKILL_TREE.md"), "utf8");
  for (const name of skillNames) {
    assert.ok(readme.includes(`(skills/${name}/SKILL.md)`), `README.md misses ${name}`);
    assert.ok(tree.includes(`(skills/${name}/SKILL.md)`), `SKILL_TREE.md misses ${name}`);
  }
  for (const [, name] of readme.matchAll(/\(skills\/([a-z0-9-]+)\/SKILL\.md\)/g)) {
    assert.ok(skillNames.includes(name), `README.md lists ${name}, which is not in skills/`);
  }
});
test("generated files do not link to hosts that no longer resolve", () => {
  const dead = ["dddbrowser.online", "rune.shoyo.work", "shoyo.work"];
  for (const [path, text] of files) {
    for (const host of dead) assert.ok(!text.includes(host), `${path} links to ${host}`);
  }
});

test("published MCP counts come from both server cards and preserve unrelated numbers", async () => {
  const { serverCounts, refreshCounts } = await import("./lib/server-counts.mjs");
  const card = names => ({serverInfo: {version: "1.4.0"}, tools: names.map(name => ({name}))});
  const developer = {...card(["new", "old"]), deprecations: [{tools: ["old", "retired", "old"]}]};
  const player = card(["read"]);
  const counts = serverCounts(developer, player);
  assert.deepEqual(counts, { version: "1.4.0", developer: 2, player: 1, remaining: 1 });
  const result = refreshCounts("Version 1.2.3 has 7 developer tools and 8 player tools. It lists 6 tools instead of 7. Wait 7 days.", counts);
  assert.equal(result, "Version 1.4.0 has 2 developer tools and 1 player tools. It lists 1 tools instead of 2. Wait 7 days.");
  assert.equal(refreshCounts(result, counts), result);
  assert.throws(() => serverCounts(developer, card([])));
  assert.throws(() => serverCounts(card(["same", "same"]), player));
  assert.throws(() => serverCounts(developer, {...player,serverInfo:{version:"1.5.0"}}));
});

test("a count refresh preserves the tool totals recorded in release history", async () => {
  const { refreshCounts } = await import("./lib/server-counts.mjs");
  const counts = { version: "1.34.0", developer: 282, player: 113, remaining: 282 };
  const history = "Developer and player servers 1.33.0\r\n\r\n- The cards list 281 developer tools and 112 player tools.\r\n";
  assert.equal(refreshCounts(history, counts, "docs/mcp/versioning.md"), history);

  const current = "Version 1.33.0 has 281 developer tools and 112 player tools.";
  const updated = refreshCounts(current, counts, "docs/mcp/index.md");
  assert.equal(updated, "Version 1.34.0 has 282 developer tools and 113 player tools.");
  assert.equal(refreshCounts(updated, counts, "docs/mcp/index.md"), updated);
});
