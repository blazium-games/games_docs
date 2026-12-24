import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  docsPrivacyPath,
  findWebsitePrivacySource,
  renderDocsPrivacyPolicy,
} from "./sync-privacy-policy.mjs";

test("docs privacy policy carries canonical source hash and required telemetry disclosures", () => {
  const docsText = readFileSync(docsPrivacyPath, "utf8").replace(/\r\n/g, "\n");
  assert.match(docsText, /^canonical_source_sha256: [0-9a-f]{64}$/m, "missing canonical_source_sha256 frontmatter field");
  assert.match(docsText, /\*\*Effective Date: [A-Z][a-z]+ \d{1,2}, \d{4}\*\*/, "missing effective date");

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
    assert.ok(docsText.includes(phrase), `docs/legal/privacy-policy.md missing required telemetry disclosure: ${phrase}`);
  }
});

test("docs privacy policy matches games_nginx canonical copy when sibling checkout is present", () => {
  const sourcePath = findWebsitePrivacySource();
  if (!sourcePath || !existsSync(sourcePath)) {
    return;
  }
  const websiteText = readFileSync(sourcePath, "utf8");
  const { content } = renderDocsPrivacyPolicy(websiteText);
  const docsText = readFileSync(docsPrivacyPath, "utf8").replace(/\r\n/g, "\n");
  assert.equal(
    docsText,
    content,
    `docs/legal/privacy-policy.md drifted from ${sourcePath}; run node scripts/sync-privacy-policy.mjs`,
  );
});
