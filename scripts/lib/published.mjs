import assert from "node:assert/strict";
import { DOCS_ORIGIN, DOCS_SEARCH, SKILLS_INDEX } from "./docs-corpus.mjs";

function pathOf(url) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, DOCS_ORIGIN, url);
  return parsed.pathname;
}

// Docusaurus minifies attributes, dropping quotes when the value permits.
function attribute(tag, name) {
  const pattern = new RegExp("\\s" + name + "=(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i");
  const match = tag.match(pattern);
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

export function docMarkdown(html, expected) {
  const head = html.split("</head>")[0];
  const links = head.match(/<link\s[^>]*>/gi) ?? [];
  const endpoints = (head.match(/<meta\s[^>]*>/gi) ?? [])
    .filter(tag => attribute(tag, "name") === "agent:endpoint");
  const search = links.filter(tag => attribute(tag, "rel") === "search" && attribute(tag, "type") === "text/markdown");
  const skills = links.filter(tag => attribute(tag, "rel") === "describedby" && attribute(tag, "type") === "application/json");
  assert.deepEqual(endpoints.map(tag => attribute(tag, "content")), [DOCS_SEARCH], "docs search endpoint on " + expected);
  assert.deepEqual(search.map(tag => attribute(tag, "href")), [DOCS_SEARCH], "docs search link on " + expected);
  assert.deepEqual(skills.map(tag => attribute(tag, "href")), [SKILLS_INDEX], "skills index on " + expected);
  const canonical = links.filter(link => attribute(link, "rel") === "canonical");
  assert.equal(canonical.length, 1, expected);
  assert.equal(attribute(canonical[0], "href"), expected);
  // Local callback URLs are legitimate in code examples, never in page metadata.
  assert.doesNotMatch(head, /https?:\/\/(?:localhost|127\.0\.0\.1)\b/i, expected);
  const graphs = [...html.matchAll(/(<script\s[^>]*>)([\s\S]*?)<\/script>/gi)]
    .filter(([, tag]) => attribute(tag, "type") === "application/ld+json")
    .flatMap(([, , json]) => JSON.parse(json)["@graph"]);
  assert.ok(graphs.some(node => node?.["@type"] === "WebSite"), expected);
  if (pathOf(expected) === "/") return null;
  const items = links.filter(link => attribute(link, "rel") === "alternate" && attribute(link, "type") === "text/markdown");
  assert.equal(items.length, 1, expected);
  const markdown = attribute(items[0], "href");
  const article = graphs.find(node => node["@type"] === "TechArticle");
  assert.equal(article?.url, expected);
  assert.equal(article?.encoding?.contentUrl, markdown, expected);
  const path = pathOf(markdown);
  assert.match(path, /^\/docs\/.+\.md$/, expected);
  return path;
}

export async function checkPublished(read) {
  assert.match(await read("/robots.txt"), /Sitemap:\s*https:\/\/docs\.blazium\.games\/sitemap\.xml/);
  for (const file of ["/llms.txt", "/llms-full.txt"]) {
    assert.match(await read(file), /^# /, file);
  }
  const legacy = await read("/docs/mcp.md");
  assert.match(legacy, /^---\r?\nagent:\r?\n/);
  assert.ok(legacy.includes(JSON.stringify(DOCS_SEARCH)), "legacy docs search endpoint");
  assert.ok(legacy.includes("https://docs.blazium.games/docs/connectors.md"));
  const sitemap = await read("/sitemap.xml");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.ok(urls.includes(DOCS_ORIGIN + "/") && urls.includes(DOCS_ORIGIN + "/docs/mcp"));
  const files = new Set();
  const work = urls.values();
  async function worker() {
    for (const url of work) {
      const path = docMarkdown(await read(pathOf(url)), url);
      if (!path) continue;
      const markdown = await read(path);
      assert.match(markdown, /^---\r?\nagent:\r?\n/, path);
      assert.ok(markdown.split("\n---")[0].includes("endpoint: " + JSON.stringify(DOCS_SEARCH)), "docs search endpoint in " + path);
      files.add(path);
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  assert.equal(files.size, urls.length - 1);
  return { pages: urls.length, markdown: files.size };
}
