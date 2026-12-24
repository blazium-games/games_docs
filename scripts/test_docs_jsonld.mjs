import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { docPageGraph, docsHomeGraph, jsonLdText, ORG_ID } from "../src/docsJsonLd.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("a doc page graph is a TechArticle with breadcrumbs and one organization", () => {
  const graph = docPageGraph({
    title: "CLI </script>",
    description: "Deploy with chauffeur",
    permalink: "/docs/cli",
    source: "@site/docs/cli/index.md",
    lastUpdatedAt: Date.parse("2026-12-01T00:00:00.000Z"),
    breadcrumbs: [
      { label: "Docs", href: "/docs/intro" },
      { label: "CLI", href: "/docs/cli" },
    ],
  });
  const text = jsonLdText(graph);
  assert.ok(!text.includes("</script>"));
  assert.ok(text.includes("\\u003c"));
  const types = graph["@graph"].map(node => node["@type"]);
  assert.deepEqual(types.filter(type => type === "TechArticle"), ["TechArticle"]);
  assert.ok(types.includes("BreadcrumbList"));
  assert.equal(graph["@graph"].find(node => node["@type"] === "Organization")["@id"], ORG_ID);
  assert.equal(ORG_ID, "https://blazium.games/#org");
  const site = graph["@graph"].find(node => node["@type"] === "WebSite");
  assert.equal(site.potentialAction, undefined);
  assert.ok(!text.includes("SearchAction"));
  assert.equal(graph["@graph"][0].encoding.contentUrl, "https://docs.blazium.games/docs/cli/index.md");
  assert.equal(graph["@graph"][0].dateModified, "2026-12-01T00:00:00.000Z");

  const home = docsHomeGraph();
  assert.ok(home["@graph"].some(node => node["@type"] === "CollectionPage"));
  assert.equal(home["@graph"].find(node => node["@type"] === "CollectionPage").mainEntity["@id"], "https://docs.blazium.games/docs/intro");
  assert.ok(!jsonLdText(home).includes("SearchAction"));

  const theme = readFileSync(join(root, "src", "theme", "DocItem", "Metadata", "index.js"), "utf8");
  assert.ok(theme.includes("docPageGraph"));
  assert.ok(theme.includes("application/ld+json"));
  assert.ok(theme.includes('rel="alternate"'));
  const config = readFileSync(join(root, "docusaurus.config.js"), "utf8");
  assert.ok(config.includes("agent:endpoint"));
  assert.ok(config.includes("rel: 'search'"));
  assert.ok(config.includes("rel: 'describedby'"));
});
