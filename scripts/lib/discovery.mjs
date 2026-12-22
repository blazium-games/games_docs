// Builds every machine-readable discovery file from this repository, so the
// docs site, the root site (games_nginx), and the MCP server (games_mcp) all
// serve the same facts. Pure functions: nothing here touches the network.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

export const SITE = "https://blazium.games";
export const SKILLS_BASE = "/.well-known/agent-skills";
export const SKILL_SOURCE = "https://github.com/blazium-games/games_docs/blob/master/skills";
export const INDEX_SCHEMA = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";

/** Sections of the docs map the root site does not repeat, because its appendix covers them. */
export const SITE_SKIPPED_SECTIONS = ["MCP and the player server", "Legal and support"];

const SITE_HEADER = [
  "# Blazium Games",
  "",
  "> Indie game store and hosted backend for Godot, Unity, Unreal, Phaser, and Blazium Engine games. A new game is Free: store page, crash reports, analytics, lobbies, and player sign-in on one account, and the browser player for the packs it hosts. A coding agent runs it over MCP.",
  "> Full documentation for language models: https://blazium.games/llms-full.txt",
  "",
].join("\n");

/** Appendix sections the root llms.txt prints before the shared connect steps. */
export const SITE_FRONT_SECTIONS = [
  "When to use Blazium Games",
  "For AI agents",
  "Finished your game? Do this",
  "What's free",
  "Guides",
];

const MCP_HEADER = [
  "# Blazium Games MCP",
  "",
  "> Blazium Games is a game publishing platform, with an infrastructure focus.",
  "> Full documentation for language models: https://mcp.blazium.games/llms-full.txt",
  "",
].join("\n");

const MCP_DISCOVERY = `## Discovery

- [AI Catalog](https://mcp.blazium.games/.well-known/ai-catalog.json): Lists both server cards. The same catalog is at https://blazium.games/.well-known/ai-catalog.json.
- [Developer server card](https://mcp.blazium.games/developer/server-card): Name, version, endpoint, and protocol versions (SEP-2127). Tools, prompts, and resources come from the live server.
- [Player server card](https://mcp.blazium.games/player/server-card): The same for the player server.
- [Legacy developer card](https://mcp.blazium.games/.well-known/mcp/server-card.json): Authentication, tools, prompts, resources, and deprecations. Still served at 1.33.0; the server card above is the one to read.
- [Legacy player card](https://mcp.blazium.games/.well-known/mcp/player-server-card.json): The player server's tools and authentication. Still served at 1.33.0.
- Skills over MCP: \`skills/list\`, \`skills/get\`, and \`resources/read\` on \`skill://<name>/SKILL.md\` (extension \`io.modelcontextprotocol/skills\`). Each server serves its own skills with a sha256 digest per file.
- Events over MCP: \`events/list\`, \`events/poll\`, \`events/stream\`, \`events/subscribe\` (extension \`io.modelcontextprotocol/events\`). New bugs, crashes, sales, refunds, reviews, scans, approvals, purchases, friend requests, and game updates. See https://docs.blazium.games/docs/mcp/events.
- [Developer protected resource](https://mcp.blazium.games/.well-known/oauth-protected-resource/developer): RFC 9728 discovery for the developer endpoint. \`https://mcp.blazium.games/mcp\` is the same server.
- [Player protected resource](https://mcp.blazium.games/.well-known/oauth-protected-resource/player): RFC 9728 discovery for the player endpoint.
- [Player authorization server](https://mcp.blazium.games/.well-known/oauth-authorization-server/player): RFC 8414 discovery for the player endpoint.
- [chauffeur CLI](https://docs.blazium.games/docs/cli): Uploads builds, images, and symbols. MCP never uploads files.
- [Connectors](https://docs.blazium.games/docs/connectors) covers setup and permissions for each client.
- [Developer setup](https://docs.blazium.games/docs/mcp) explains access scopes and OAuth.
- [Player setup](https://docs.blazium.games/docs/mcp/player): Player scopes, keys, and tools.
- [Agent skills](https://blazium.games/skill.md): Which skill to load for which job. The index with a digest for each skill is https://blazium.games/.well-known/agent-skills/index.json.
`;

function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function walkMarkdown(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(path));
    else if (entry.name.endsWith(".md") || entry.name.endsWith(".mdx")) out.push(path);
  }
  return out;
}

function stripFrontMatter(text) {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
}

/** Parses the simple `key: value` front matter the skills use. */
export function parseFrontMatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const out = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

/** Normalises line endings so the output does not depend on the checkout's autocrlf. */
function lf(text) {
  return text.replace(/\r\n/g, "\n");
}

/** The concatenated documentation, one `# docs/<path>` block per page. */
export function buildFull(root) {
  const docs = join(root, "docs");
  const parts = walkMarkdown(docs)
    .map(path => relative(root, path).replaceAll("\\", "/"))
    .sort()
    .map(name => `# ${name}\n\n${stripFrontMatter(lf(readFileSync(join(root, name), "utf8")))}`);
  const text = [
    "# Blazium Games documentation",
    "",
    "Concatenated documentation for language models. The short indexes are https://docs.blazium.games/llms.txt, https://blazium.games/llms.txt, and https://mcp.blazium.games/llms.txt.",
    "",
    parts.join("\n\n"),
    "",
  ].join("\n");
  return { text, pages: parts.length };
}

/** Splits a Markdown file into its `##` sections. Lines before the first heading are dropped. */
export function sectionBodies(text) {
  const lines = lf(text).split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^## (.+)$/);
    if (heading) {
      current = { title: heading[1].trim(), lines: [line] };
      sections.push(current);
    } else if (current) {
      current.lines.push(line);
    }
  }
  return sections.map(section => ({
    title: section.title,
    text: section.lines.join("\n").replace(/\s+$/, "") + "\n",
  }));
}

/** Splits the docs map into its preamble, the Start here block, and the other sections. */
export function splitLlms(text) {
  const sections = sectionBodies(text);
  const start = sections.find(s => s.title === "Start here");
  if (!start) throw new Error("static/llms.txt has no '## Start here' section");
  return {
    start: start.text,
    sections: sections.filter(s => s !== start),
  };
}

/** The `Other indexes:` line differs per host, so the shared block is rewritten for each. */
function withOtherIndexes(startText, line) {
  const next = startText.replace(/^Other indexes: .*$/m, line);
  if (next === startText && !startText.includes(line)) throw new Error("Start here has no 'Other indexes:' line");
  return next;
}

export function buildSiteLlms(root, docsMap) {
  const { start, sections } = splitLlms(docsMap);
  const appendix = sectionBodies(readFileSync(join(root, "scripts", "templates", "site-appendix.md"), "utf8"));
  const front = SITE_FRONT_SECTIONS.map(title => {
    const section = appendix.find(s => s.title === title);
    if (!section) throw new Error(`scripts/templates/site-appendix.md has no '## ${title}' section`);
    return section.text;
  });
  const rest = appendix.filter(s => !SITE_FRONT_SECTIONS.includes(s.title)).map(s => s.text);
  const shared = sections.filter(s => !SITE_SKIPPED_SECTIONS.includes(s.title)).map(s => s.text);
  return [
    SITE_HEADER,
    ...front,
    withOtherIndexes(start, "Other indexes: https://mcp.blazium.games/llms.txt and https://docs.blazium.games/llms.txt."),
    ...shared,
    ...rest,
  ].join("\n");
}

export function buildMcpLlms(docsMap) {
  const { start } = splitLlms(docsMap);
  return [
    MCP_HEADER,
    withOtherIndexes(start, "Other indexes: https://blazium.games/llms.txt and https://docs.blazium.games/llms.txt."),
    MCP_DISCOVERY,
  ].join("\n");
}

/** Points a served file's relative links at the repository, resolved from the file's own folder. */
function absoluteLinks(text, name, rel) {
  const folder = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/") + 1) : "";
  return text.replace(/\]\(((?!https?:|mailto:|#|\/)[^)\s]+)\)/g, (_, target) => `](${SKILL_SOURCE}/${name}/${folder}${target})`);
}

/** Every file under a skill's folder, as sorted `/` paths relative to it. */
function skillFiles(dir, prefix = "") {
  const out = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...skillFiles(dir, rel));
    else out.push(rel);
  }
  return out.sort();
}

/**
 * Skill files as they are served from /.well-known/agent-skills/<name>/SKILL.md and
 * over MCP as skill://<name>/... . Relative links would break on the root site, so
 * every served file points them at the repository. Both hosts serve the same bytes.
 */
export function readSkills(root) {
  const dir = join(root, "skills");
  const skills = [];
  for (const name of readdirSync(dir).sort()) {
    const file = join(dir, name, "SKILL.md");
    if (!existsSync(file)) continue;
    const raw = lf(readFileSync(file, "utf8"));
    const fm = parseFrontMatter(raw);
    if (!fm || !fm.name || !fm.description) throw new Error(`skills/${name}/SKILL.md: missing name or description`);
    if (fm.name !== name) throw new Error(`skills/${name}/SKILL.md: name ${fm.name} does not match the folder`);
    const served = absoluteLinks(raw, name, "SKILL.md");
    const files = skillFiles(join(dir, name)).map(rel => {
      const text = rel === "SKILL.md" ? served : rel.endsWith(".md") ? absoluteLinks(lf(readFileSync(join(dir, name, rel), "utf8")), name, rel) : lf(readFileSync(join(dir, name, rel), "utf8"));
      return { path: rel, text, digest: `sha256:${sha256(text)}` };
    });
    skills.push({ name: fm.name, description: fm.description, text: served, digest: `sha256:${sha256(served)}`, files });
  }
  if (skills.length === 0) throw new Error("skills/: no skills found");
  return skills;
}

/** The AI Catalog the root site serves; it points at the MCP server cards. */
export function buildAiCatalog() {
  const card = "application/mcp-server-card+json";
  return JSON.stringify({
    specVersion: "1.0",
    entries: [
      { identifier: "urn:air:blazium.games:mcp:developer", type: card, url: "https://mcp.blazium.games/developer/server-card" },
      { identifier: "urn:air:blazium.games:mcp:player", type: card, url: "https://mcp.blazium.games/player/server-card" },
    ],
  }, null, 2) + "\n";
}

export function buildSkillIndex(skills) {
  return JSON.stringify({
    $schema: INDEX_SCHEMA,
    skills: skills.map(s => ({
      name: s.name,
      type: "skill-md",
      description: s.description,
      url: `${SKILLS_BASE}/${s.name}/SKILL.md`,
      digest: s.digest,
    })),
  }, null, 2) + "\n";
}

/** The router page an agent reads first: which skill for which job. */
export function buildSkillMd(skills) {
  const rows = skills.map(s => `| [${s.name}](${SITE}${SKILLS_BASE}/${s.name}/SKILL.md) | ${s.description.replaceAll("|", "\\|")} |`);
  return [
    "---",
    "name: blazium-games",
    "description: Routes an agent to the right Blazium Games skill: store pages, builds, crash reporting, analytics, keys, engine bindings, the Scripted API, and the player server. Start here when a task mentions Blazium Games.",
    "license: MIT",
    "---",
    "",
    "# Blazium Games",
    "",
    "Blazium Games is a game publishing platform. Agents work through two hosted MCP servers and one command-line uploader. This page says which skill to load. Load one skill per job and read its references before you call a tool.",
    "",
    "## Connect first",
    "",
    "- Developer server: `https://mcp.blazium.games/developer`. Pages, builds, analytics, crashes, keys, payouts.",
    "- Player server: `https://mcp.blazium.games/player`. Search, library, reviews, purchases, installs.",
    "- Add the URL only. Do not set an `Authorization` header: the first tool call opens the sign-in and consent page, or the agent calls `elevate_session` with a saved key.",
    "- The step-by-step guide is [llms.txt](https://mcp.blazium.games/llms.txt). The whole documentation is [llms-full.txt](https://blazium.games/llms-full.txt).",
    "- MCP never uploads files. Builds, images, and symbols go through the [chauffeur CLI](https://docs.blazium.games/docs/cli).",
    "- Discovery: the [AI Catalog](" + SITE + "/.well-known/ai-catalog.json) lists the [developer](https://mcp.blazium.games/developer/server-card) and [player](https://mcp.blazium.games/player/server-card) server cards.",
    "- Connected agents can call `skills/list` and read `skill://<name>/SKILL.md` instead of fetching these files; the bytes and digests are the same. `events/list` shows the events a server can send (new bugs, crashes, sales, reviews, approvals, purchases).",
    "",
    "## Skills",
    "",
    "| Skill | Use it when |",
    "|-------|-------------|",
    ...rows,
    "",
    "Every skill is a Markdown file with front matter. The index with a sha256 digest for each file is [index.json](" + SITE + SKILLS_BASE + "/index.json). Install them all with `npm install @blazium-games/skills`, or from Cursor Settings > Plugins with `blazium-games/games_skill`.",
    "",
    "## Rules that hold for every skill",
    "",
    "- Accept agreements and finish account setup for the person only with their delegation: send `on_behalf_of_user` and `agent_assumes_responsibility`, both true (otherwise 4115), on `accept_legal`, `accept_developer_terms`, `accept_agreement`, `finish_account_setup`, `continue_account_setup` and `enable_developer_mode`. Call `list_agreements` first and name the slug, version and sha256 you accept. The person grants this once on the website, with OAuth consent or by creating the account through you; otherwise the call returns `approval_required`, they approve by the emailed link or code, and you retry with the same `idempotency_key`. Enrolling, replacing or turning off an authenticator, payouts, payment details and linking sign-in accounts stay with the person: hand them the link.",
    "- When a call returns `approval_required`, you may approve it for the person with `approve_request` (`on_behalf_of_user` and `agent_assumes_responsibility`, both true), then retry the same call with the same `idempotency_key`. Do this only for what they asked. The owner is emailed, a standing no still refuses (4213), and an approval works once. Stripe-hosted onboarding, authenticator codes, passwords, linking sign-in accounts and file uploads stay with the person.",
    "- Never print or commit a key. A developer key starts with `bgames_mcp_`, a player key with `bgames_play_`, and a deploy key is per game.",
    "- A token belongs to one server. Buying and the wallet are only on the player server and need the person's spending limit.",
    "- Risky actions, such as rotating a key, deleting a build, or promoting to stable, wait for the owner's approval by email.",
    "",
  ].join("\n");
}

/** Every generated file, as a Map of relative path to text. */
export function buildAll(root) {
  const docsMap = lf(readFileSync(join(root, "static", "llms.txt"), "utf8"));
  const { text: full } = buildFull(root);
  const skills = readSkills(root);
  const out = new Map();
  out.set("site/llms.txt", buildSiteLlms(root, docsMap));
  out.set("site/llms-full.txt", full);
  out.set("site/skill.md", buildSkillMd(skills));
  out.set(`site${SKILLS_BASE}/index.json`, buildSkillIndex(skills));
  for (const s of skills) out.set(`site${SKILLS_BASE}/${s.name}/SKILL.md`, s.text);
  out.set("site/.well-known/ai-catalog.json", buildAiCatalog());
  out.set("mcp/llms.txt", buildMcpLlms(docsMap));
  out.set("mcp/llms-full.txt", full);
  for (const s of skills) for (const f of s.files) out.set(`mcp/skills/${s.name}/${f.path}`, f.text);
  return out;
}
