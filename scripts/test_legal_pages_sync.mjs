import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import test from "node:test";
import { LEGAL_PAGES, docsPath, legalDifference, outOfSync, renderDocsPage, websiteFolder } from "./sync-legal-pages.mjs";

const docsText = (slug) => readFileSync(docsPath(slug), "utf8").replace(/\r\n/g, "\n");

test("every page in docs/legal is copied by the script", () => {
  const files = readdirSync(dirname(docsPath("x"))).filter((f) => f.endsWith(".md") && f !== "index.md");
  assert.deepEqual(files.sort(), LEGAL_PAGES.map((p) => `${p.slug}.md`).sort());
  for (const { slug } of LEGAL_PAGES) {
    assert.match(docsText(slug), /^canonical_source_sha256: [0-9a-f]{64}$/m, slug);
    assert.match(docsText(slug), /^\*\*Effective Date: [A-Z][a-z]+ \d{1,2}, \d{4}\*\*$/m, slug);
  }
});

test("docs privacy policy has the required telemetry disclosures", () => {
  const requiredPhrases = [
    "Telemetry choices in games",
    "crash reports",
    "script errors",
    "performance metrics",
    "usage and launch health",
    "Game launch health and sessions",
    "Script errors",
    "Performance metrics",
    "School projects and child sessions",
    "Export or delete game telemetry by installation ID",
    "Historical aggregate totals that contain no installation identifier remain in place",
  ];
  for (const phrase of requiredPhrases) {
    assert.ok(docsText("privacy-policy").includes(phrase), `docs/legal/privacy-policy.md lacks: ${phrase}`);
  }
});

const page = { slug: "privacy-policy", title: "Privacy Policy", position: 1.2 };
const source =
  "# Privacy Policy\n\n**Effective Date: December 28, 2026**\n\nWe keep\nit, see [Permissions](/permissions#a-b) and [Settings](/settings/mcp?tab=a_b#top).\n\n## 1. More\n- One_two (`MPP`)\n";

test("links of the website become links that work in the docs", () => {
  const copy = renderDocsPage(page, source);
  assert.match(copy, /\]\(\.\/permissions\.md#a-b\)/);
  assert.match(copy, /\]\(https:\/\/blazium\.games\/settings\/mcp\?tab=a_b#top\)/);
  assert.equal(renderDocsPage(page, source.replace(/\n/g, "\r\n")), copy);
  for (const { slug } of LEGAL_PAGES) assert.doesNotMatch(docsText(slug), /\]\(\//, `${slug} has a link that works only on the website`);
});

test("the copy and the website are compared by their words", () => {
  const website =
    "---\nagent:\n  method: \"GET\"\n---\n\n# Privacy Policy\n\n**Effective Date: December 28, 2026**\n\nWe keep it, see [Permissions](https://blazium.games/permissions) and [Settings](https://blazium.games/settings/mcp).\n\n## 1\\. More\n\n- One\\_two (`MPP`)\n\n[View the page](https://blazium.games/privacy-policy)\n";
  assert.equal(legalDifference(source, website), null);
  assert.equal(legalDifference(renderDocsPage(page, source), website), null);
  assert.match(legalDifference(source, website.replace("We keep it", "We never keep it")), /never keep/);
  assert.match(legalDifference(source, website.replace("- One\\_two (`MPP`)\n", "- One\\_two (`MPP`)\n- Three\n")), /Three/);
  assert.equal(legalDifference("# A\n\n**Effective Date: x**\n\n(`MPP` / `x402`).", "# A\n\n**Effective Date: x**\n\n(MPP / x402)."), null);
  // An error page is no answer.
  assert.throws(() => legalDifference(source, "<!DOCTYPE html><title>Page not found</title>"), /not a legal page/);
});

test("the copies match games_nginx when it is checked out next to this repository", { skip: !websiteFolder() }, () => {
  assert.deepEqual(outOfSync(websiteFolder()), []);
});
