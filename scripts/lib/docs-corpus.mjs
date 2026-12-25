/**
 * Docs search index and Markdown twins. Ranking matches games_nginx/server/agentSearch.mjs:
 * a title hit weighs three times a body hit, and the score is that total over terms.length * 3.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

export const DOCS_ORIGIN = "https://docs.blazium.games";
export const STORE_ORIGIN = "https://blazium.games";
export const DOCS_SEARCH = `${STORE_ORIGIN}/.well-known/docs-search?q={query}`;
export const SKILLS_INDEX = `${STORE_ORIGIN}/.well-known/agent-skills/index.json`;
export const AGENT_INSTRUCTIONS = "Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.";

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "build") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function stripFrontMatter(text) {
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) return text;
  const end = text.indexOf("\n---", 3);
  if (end < 0) return text;
  return text.slice(end + 4).replace(/^\r?\n/, "");
}

export function docUrl(file, docsDir) {
  const rel = relative(docsDir, file).split(sep).join("/").replace(/(?:\/index)?\.md$/, "");
  return `${DOCS_ORIGIN}/docs/${rel}`;
}

export function chunksFromMarkdown(markdown, pageUrl) {
  const body = stripFrontMatter(String(markdown || ""));
  const lines = body.split(/\r?\n/);
  const sections = [];
  let title = "";
  let buf = [];
  const flush = () => {
    // Excerpts appear on a different host and may be cut mid-sentence.
    // Keep the label for local links. The result URL leads to the full source.
    const text = buf.join("\n").trim()
      .replace(/!?\[([^\[\]\n]*)\]\((?![a-z][a-z0-9+.-]*:)[^)\n]*\)/gi, "$1");
    if (title) sections.push({ url: pageUrl, title, text: text.slice(0, 4000) });
    buf = [];
  };
  for (const line of lines) {
    const heading = /^(#{1,3})\s+(.+?)\s*$/.exec(line);
    if (heading) {
      if (title || buf.some(item => item.trim())) flush();
      title = heading[2].replace(/\[(.*?)\]\([^)]*\)/g, "$1").trim();
      continue;
    }
    buf.push(line);
  }
  flush();
  if (!sections.length && body.trim()) {
    sections.push({ url: pageUrl, title: pageUrl, text: body.trim().slice(0, 4000) });
  }
  return sections;
}

function termsOf(query) {
  return [...new Set(String(query || "").toLowerCase().split(/[^a-z0-9]+/).filter(term => term.length >= 2))];
}

export function rankSections(sections, query) {
  const terms = termsOf(query);
  if (!terms.length) return [];
  return sections
    .map(section => {
      const title = String(section.title || "").toLowerCase();
      const text = String(section.text || "").toLowerCase();
      let got = 0;
      for (const term of terms) {
        if (title.includes(term)) got += 3;
        else if (text.includes(term)) got += 1;
      }
      return { ...section, score: Math.round((got / (terms.length * 3)) * 100) / 100 };
    })
    .filter(section => section.score > 0)
    .sort((a, b) => b.score - a.score || String(a.title).localeCompare(String(b.title)));
}

export function buildDocsIndex(root) {
  const docsDir = join(root, "docs");
  const sections = [];
  for (const file of walk(docsDir)) {
    if (!file.endsWith(".md")) continue;
    if (file.includes("llms-full")) continue;
    sections.push(...chunksFromMarkdown(readFileSync(file, "utf8"), docUrl(file, docsDir)));
  }
  const skills = join(root, "skills");
  for (const name of readdirSync(skills)) {
    const skill = join(skills, name, "SKILL.md");
    try {
      if (!statSync(skill).isFile()) continue;
    } catch {
      continue;
    }
    sections.push(...chunksFromMarkdown(readFileSync(skill, "utf8"), `${STORE_ORIGIN}/.well-known/agent-skills/${name}/SKILL.md`));
  }
  return sections;
}

export function agentFrontMatter() {
  return [
    "---",
    "agent:",
    `  instructions: ${JSON.stringify(AGENT_INSTRUCTIONS)}`,
    `  endpoint: ${JSON.stringify(DOCS_SEARCH)}`,
    '  method: "GET"',
    `  documentation: ${JSON.stringify(`${DOCS_ORIGIN}/docs/discovery`)}`,
    "---",
    "",
  ].join("\n");
}

// Short, task-specific readings for clients that cannot load the whole manual.
// Keep each guide complete and in reading order. The source file is also the
// base for its local links, including those in nested index.md pages.
const readings = {
  teaching: ["schools", "class-enrollment", "campus-network", "unreal-course", "lesson-kit"],
  players: ["storefront/find-a-game", "storefront/buy-and-download", "storefront/library", "storefront/desktop-app", "storefront/get-help"],
  publishing: ["storefront/create-a-project", "listings", "graphical_assets_guidelines", "press-kit", "anonymous-downloads"],
  uploads: ["cli/index", "cli/configuration", "cli/uploads", "cli/media", "cli/troubleshooting"],
  browser: ["web-player", "storefront/embed", "web-sdk", "phaser"],
};

function readingPage(docsDir, name) {
  const source = join(docsDir, name + ".md");
  const url = docUrl(source, docsDir);
  const markdown = stripFrontMatter(readFileSync(source, "utf8").replaceAll("\r\n", "\n")).trim();
  const base = DOCS_ORIGIN + "/docs/" + name + ".md";
  const body = markdown.replace(/\]\(((?:\.\.?\/|#|\/)[^\s)]*)\)/g, (_, href) => {
    const target = new URL(href, base);
    target.pathname = target.pathname.replace(/(?:\/index)?\.md$/, "");
    return "](" + target.href + ")";
  });
  return "Source: " + url + "\n\n" + body;
}

function writeReadings(docsDir, outDir) {
  const dir = join(outDir, "llms");
  mkdirSync(dir, { recursive: true });
  for (const [topic, pages] of Object.entries(readings)) {
    const title = "# Blazium Games — " + topic;
    const articles = pages.map(name => readingPage(docsDir, name));
    writeFileSync(join(dir, topic + ".txt"), [title, ...articles].join("\n\n") + "\n");
  }
}

export function writeDocsArtifacts(root, outDir) {
  const docsDir = join(root, "docs");
  writeReadings(docsDir, outDir);
  const matter = agentFrontMatter();
  for (const file of walk(docsDir)) {
    if (!file.endsWith(".md") || file.includes("llms-full")) continue;
    const rel = relative(docsDir, file).split(sep).join("/").replace(/\.md$/, "");
    const dest = join(outDir, "docs", `${rel}.md`);
    mkdirSync(dirname(dest), { recursive: true });
    const body = matter + readFileSync(file, "utf8");
    writeFileSync(dest, body);
    // Older clients cached /docs/mcp.md. Adjust relative links for its shallower location.
    if (rel === "mcp/index") {
      const alias = body.replace(/\]\((\.\.?\/[^)]+)\)/g, (_, target) =>
        "](" + new URL(target, "https://docs.blazium.games/docs/mcp/index.md").href + ")");
      writeFileSync(join(outDir, "docs", "mcp.md"), alias);
    }
  }
  const indexDir = join(outDir, ".well-known");
  mkdirSync(indexDir, { recursive: true });
  writeFileSync(join(indexDir, "search-index.json"), JSON.stringify({ sections: buildDocsIndex(root) }));
}
