// Synchronizes docs/legal/privacy-policy.md from games_nginx/app/markdown/privacy-policy.md
// so the website and public documentation always share one canonical copy of the Privacy Policy.
//
// Usage:
//   node scripts/sync-privacy-policy.mjs [--source <path-to-nginx-privacy-policy.md>]
//   node scripts/sync-privacy-policy.mjs --check [--source <path>]
//   node scripts/sync-privacy-policy.mjs --live [--source <path>]
//
// --live asks blazium.games for the policy that is public now. It exits with 0 when this copy has the same
// text and with 3 when it has not. With --source it asks whether that file is what is public now.
// .github/workflows/privacy-policy.yml runs it every three hours.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const docsRoot = fileURLToPath(new URL("..", import.meta.url));
export const docsPrivacyPath = resolve(docsRoot, "docs/legal/privacy-policy.md");

const LEGAL_SLUGS = [
  "terms-of-service",
  "privacy-policy",
  "permissions",
  "chat-rules",
  "subprocessors",
  "github-api-disclosure",
  "x-api-disclosure",
  "discord-api-disclosure",
  "steam-api-disclosure",
];

/**
 * Converts website privacy-policy.md markdown into Docusaurus docs/legal/privacy-policy.md.
 * Only adds Docusaurus frontmatter, the canonical link admonition, and rewrites relative
 * website links to local docs links (for legal pages) or https://blazium.games URLs.
 */
export function renderDocsPrivacyPolicy(websiteMarkdown) {
  const normalized = websiteMarkdown.replace(/\r\n/g, "\n").trimEnd() + "\n";
  const sourceSha256 = createHash("sha256").update(normalized, "utf8").digest("hex");

  let body = normalized;
  for (const slug of LEGAL_SLUGS) {
    // Rewrite (/slug) and (/slug#anchor) to (./slug.md) and (./slug.md#anchor)
    const re = new RegExp(`\\(\\/${slug}(#[a-z0-9-]+)?\\)`, "g");
    body = body.replace(re, (_m, hash = "") => `(./${slug}.md${hash})`);
  }
  // Rewrite remaining site-root links (/settings/..., /support, etc.) to https://blazium.games/...
  body = body.replace(/\]\(\/([a-z0-9/_-]+(?:#[a-z0-9-]+)?)\)/gi, "](https://blazium.games/$1)");

  const header = [
    "---",
    "title: Privacy Policy",
    "sidebar_position: 1.2",
    `canonical_source_sha256: ${sourceSha256}`,
    "---",
    "",
    ":::note",
    "Canonical version: https://blazium.games/privacy-policy",
    ":::",
    "",
  ].join("\n");

  return { content: header + body, sourceSha256 };
}

export function findWebsitePrivacySource(explicitPath) {
  if (explicitPath) {
    return resolve(explicitPath);
  }
  const candidates = [
    resolve(docsRoot, "../games_nginx/app/markdown/privacy-policy.md"),
    resolve(docsRoot, "../gemini_223_games_nginx/app/markdown/privacy-policy.md"),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      return p;
    }
  }
  return null;
}

const LIVE_POLICY = "https://blazium.games/privacy-policy.md";

/** The words of the policy without markdown, so that this copy, its source and the website can be compared. */
export function policyWords(markdown) {
  const text = markdown.replace(/\r\n/g, "\n");
  const start = text.search(/^# Privacy Policy$/m);
  if (start < 0 || !/^\*\*Effective Date: /m.test(text)) {
    throw new Error("this is not the privacy policy");
  }
  return text
    .slice(start)
    .replace(/\n\[View the page\]\([^)]*\)\s*$/, "")
    .replace(/<((?:https?:|mailto:)[^>]+)>/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\\/g, "")
    .replace(/[*_`#>|-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Null when both say the same, else where the first difference is. */
export function policyDifference(ours, live) {
  const a = policyWords(ours);
  const b = policyWords(live);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return null;
  const near = (words) => words.slice(Math.max(0, i - 8), i + 12).join(" ") || "(end of the text)";
  return `ours: ... ${near(a)} ...\nwebsite: ... ${near(b)} ...`;
}

async function checkLive(path) {
  const response = await fetch(LIVE_POLICY, { headers: { Accept: "text/markdown" }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${LIVE_POLICY} answered ${response.status}`);
  const difference = policyDifference(readFileSync(path, "utf8"), await response.text());
  if (difference) {
    console.log(`${path} is not the policy on blazium.games.\n${difference}`);
    process.exitCode = 3;
  } else {
    console.log(`${path} has the same text as blazium.games.`);
  }
}

const isMain = process.argv[1] && fileURLToPath(new URL(import.meta.url)) === resolve(process.argv[1]);
if (isMain) {
  const args = process.argv.slice(2);
  const checkOnly = args.includes("--check");
  const srcIdx = args.indexOf("--source");
  const explicit = srcIdx >= 0 ? args[srcIdx + 1] : undefined;
  if (args.includes("--live")) {
    await checkLive(explicit ? resolve(explicit) : docsPrivacyPath);
  } else {
    copy(explicit, checkOnly);
  }
}

function copy(explicit, checkOnly) {
  const sourcePath = findWebsitePrivacySource(explicit);
  if (!sourcePath || !existsSync(sourcePath)) {
    console.error("Could not find games_nginx/app/markdown/privacy-policy.md. Pass --source <path>.");
    process.exit(1);
  }
  const websiteText = readFileSync(sourcePath, "utf8");
  const { content, sourceSha256 } = renderDocsPrivacyPolicy(websiteText);
  if (checkOnly) {
    const current = readFileSync(docsPrivacyPath, "utf8").replace(/\r\n/g, "\n");
    if (current !== content) {
      console.error(`docs/legal/privacy-policy.md is out of sync with ${sourcePath} (expected source sha256 ${sourceSha256}). Run node scripts/sync-privacy-policy.mjs`);
      process.exit(1);
    }
    console.log(`Privacy policy is in sync (source sha256: ${sourceSha256}).`);
  } else {
    writeFileSync(docsPrivacyPath, content, "utf8");
    console.log(`Synced ${docsPrivacyPath} from ${sourcePath} (source sha256: ${sourceSha256}).`);
  }
}
