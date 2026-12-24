import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildDocsIndex, chunksFromMarkdown, rankSections, writeDocsArtifacts } from "./lib/docs-corpus.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("a known heading ranks above an unrelated page, and llms-full is not indexed", () => {
  const sections = [
    ...chunksFromMarkdown("# Plans\n\nFree, Grow, and Scale.\n", "https://docs.blazium.games/docs/plans"),
    ...chunksFromMarkdown("# Chauffeur\n\nDeploy with the chauffeur CLI.\n", "https://docs.blazium.games/docs/cli"),
  ];
  const ranked = rankSections(sections, "chauffeur");
  assert.equal(ranked[0].url, "https://docs.blazium.games/docs/cli");
  assert.ok(ranked[0].score > (ranked[1]?.score ?? 0));

  const index = buildDocsIndex(root);
  assert.ok(index.some(section => section.url.startsWith("https://docs.blazium.games/docs/")));
  assert.ok(index.some(section => section.url.includes("/.well-known/agent-skills/") && section.url.endsWith("/SKILL.md")));
  assert.ok(index.every(section => !section.url.includes("llms-full")));
});

test("markdown twins start with the agent block", () => {
  const dir = mkdtempSync(join(tmpdir(), "docs-search-"));
  try {
    writeDocsArtifacts(root, dir);
    const legacy = readFileSync(join(dir, "docs", "mcp.md"), "utf8");
    assert.ok(legacy.includes("(https://docs.blazium.games/docs/connectors.md)"));
    assert.ok(legacy.includes("(https://docs.blazium.games/docs/mcp/reference.md#scopes)"));
    assert.ok(!legacy.includes("](../"));
    const twin = readFileSync(join(dir, "docs", "discovery.md"), "utf8");
    assert.ok(twin.startsWith("---\nagent:\n"));
    assert.ok(twin.includes("https://blazium.games/.well-known/docs-search?q={query}"));
    assert.ok(twin.includes("# Discovery files"));
    const index = JSON.parse(readFileSync(join(dir, ".well-known", "search-index.json"), "utf8"));
    assert.ok(Array.isArray(index.sections));
    assert.ok(index.sections.every(section => !String(section.url).includes("llms-full")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("docs and agent instructions direct queries to the public search handler", () => {
  for (const name of [
    "docs/discovery.md", "docs/seo-and-indexing.md", "static/llms.txt",
    "scripts/templates/site-appendix.md", "skills/blazium-games-get-started/SKILL.md",
  ]) {
    const text = readFileSync(join(root, name), "utf8");
    assert.ok(text.includes("https://blazium.games/.well-known/docs-search?q={query}"), name);
    assert.ok(!text.includes("https://docs.blazium.games/.well-known/search?q="), name);
  }
});

test("search excerpts keep labels without pointing into the query handler's directory", () => {
  const source = [
    "# Guide",
    "See [Setup](../cli/index.md#install), [chat](./chat.md) and [help](#help).",
    "[Manual](https://docs.blazium.games/docs/cli) and [tools](references/tools.md).",
    "![Window](/img/example.png)",
  ].join("\n");
  const [section] = chunksFromMarkdown(source, "https://docs.blazium.games/docs/intro");
  assert.equal(section.text, [
    "See Setup, chat and help.",
    "[Manual](https://docs.blazium.games/docs/cli) and tools.",
    "Window",
  ].join("\n"));
  const relative = /\]\((?:\.{1,2}\/|\/|#|references\/)/;
  assert.ok(buildDocsIndex(root).every(item => !relative.test(item.text)));
});
