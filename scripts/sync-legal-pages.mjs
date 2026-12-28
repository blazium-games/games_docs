// docs/legal/ holds copies of the legal pages of blazium.games. The website has the binding text, so a copy is
// never edited by hand: this script makes it from games_nginx/app/markdown.
//
//   node scripts/sync-legal-pages.mjs [--source <markdown folder>]           copy every page
//   node scripts/sync-legal-pages.mjs --check [--source <markdown folder>]   exit 1 when a copy differs
//   node scripts/sync-legal-pages.mjs --live                                 exit 3 when a copy is not what is public now
//   node scripts/sync-legal-pages.mjs --public --source <markdown folder>    copy only what is public now, and exit 4
//                                                                            when a public text is not in that folder
//
// Every pull request runs --live, and .github/workflows/legal-pages.yml runs --live and --public every three hours.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const docsRoot = fileURLToPath(new URL("..", import.meta.url));
const SITE = "https://blazium.games";

export const LEGAL_PAGES = [
  { slug: "terms-of-service", title: "Terms of Service", position: 1.1 },
  { slug: "privacy-policy", title: "Privacy Policy", position: 1.2 },
  { slug: "permissions", title: "Permissions & Scopes", position: 2 },
  { slug: "github-api-disclosure", title: "GitHub API disclosure", position: 3 },
  { slug: "x-api-disclosure", title: "X API disclosure", position: 4 },
  { slug: "discord-api-disclosure", title: "Discord API disclosure", position: 5 },
  { slug: "steam-api-disclosure", title: "Steam API disclosure", position: 5.5 },
  { slug: "chat-rules", title: "Chat Rules", position: 5.7 },
  { slug: "subprocessors", title: "Subprocessors", position: 6 },
];

export const docsPath = (slug) => resolve(docsRoot, `docs/legal/${slug}.md`);
const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");

/**
 * The docs copy of a website page. It only adds the front matter and the note about the canonical version,
 * and turns links of the website into links that work here.
 */
export function renderDocsPage(page, websiteMarkdown) {
  let body = websiteMarkdown.replace(/\r\n/g, "\n").trimEnd() + "\n";
  const sha256 = createHash("sha256").update(body, "utf8").digest("hex");
  for (const { slug } of LEGAL_PAGES) {
    body = body.replace(new RegExp(`\\]\\(/${slug}(#[^)\\s]+)?\\)`, "g"), (_m, hash = "") => `](./${slug}.md${hash})`);
  }
  body = body.replace(/\]\(\/(?!\/)([^)\s]*)\)/g, `](${SITE}/$1)`);
  return [
    "---",
    `title: ${page.title}`,
    `sidebar_position: ${page.position}`,
    `canonical_source_sha256: ${sha256}`,
    "---",
    "",
    ":::note",
    `Canonical version: ${SITE}/${page.slug}`,
    ":::",
    "",
    body,
  ].join("\n");
}

/** The words of a legal page without markdown, so that a copy, its source and the website can be compared. */
export function legalWords(markdown) {
  const text = markdown.replace(/\r\n/g, "\n");
  const start = text.search(/^# \S/m);
  if (start < 0 || !/^\*\*Effective Date: /m.test(text)) throw new Error("this is not a legal page");
  return text
    .slice(start)
    .replace(/\n\[View the page\]\([^)]*\)\s*$/, "")
    .replace(/<((?:https?:|mailto:)[^>]+)>/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[\\*_`]+/g, "")
    .replace(/[#>|-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Null when both say the same, else where the first difference is. */
export function legalDifference(ours, live) {
  const a = legalWords(ours);
  const b = legalWords(live);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return null;
  const near = (words) => words.slice(Math.max(0, i - 8), i + 12).join(" ") || "(end of the text)";
  return `  ours: ... ${near(a)} ...\n  website: ... ${near(b)} ...`;
}

async function publicPage(slug) {
  const url = `${SITE}/${slug}.md`;
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { headers: { Accept: "text/markdown" }, signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error(`${url} answered ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((done) => setTimeout(done, attempt * 5_000));
    }
  }
}

async function checkLive() {
  let stale = 0;
  for (const { slug } of LEGAL_PAGES) {
    const difference = legalDifference(read(docsPath(slug)), await publicPage(slug));
    if (!difference) continue;
    stale++;
    console.log(`docs/legal/${slug}.md is not the text on ${SITE}/${slug}.\n${difference}`);
  }
  if (stale) process.exitCode = 3;
  else console.log(`All ${LEGAL_PAGES.length} legal pages have the text of ${SITE}.`);
}

async function copyPublic(folder) {
  for (const page of LEGAL_PAGES) {
    const live = await publicPage(page.slug);
    const source = read(sourcePath(folder, page.slug));
    if (!legalDifference(source, live)) {
      writeFileSync(docsPath(page.slug), renderDocsPage(page, source), "utf8");
    } else if (legalDifference(read(docsPath(page.slug)), live)) {
      console.log(`${page.slug}: the public text is not the one in ${folder}, so it was not copied.`);
      process.exitCode = 4;
    }
  }
}

export function websiteFolder(explicit) {
  const folder = resolve(explicit ?? resolve(docsRoot, "../games_nginx/app/markdown"));
  return existsSync(folder) ? folder : null;
}

const sourcePath = (folder, slug) => resolve(folder, `${slug}.md`);

/** The slugs whose copy is not exactly what this script makes from the folder. */
export function outOfSync(folder) {
  return LEGAL_PAGES.filter((p) => read(docsPath(p.slug)) !== renderDocsPage(p, read(sourcePath(folder, p.slug)))).map((p) => p.slug);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--source");
  if (args.includes("--live")) {
    await checkLive();
  } else {
    const folder = websiteFolder(at >= 0 ? args[at + 1] : undefined);
    if (!folder) {
      console.error("Could not find games_nginx/app/markdown. Pass --source <folder>.");
      process.exit(1);
    }
    if (args.includes("--public")) {
      await copyPublic(folder);
    } else if (args.includes("--check")) {
      const stale = outOfSync(folder);
      if (stale.length) {
        console.error(`Not the copy of ${folder}: ${stale.join(", ")}. Run npm run sync:legal-pages.`);
        process.exit(1);
      }
      console.log("All legal pages are in sync.");
    } else {
      for (const page of LEGAL_PAGES) {
        writeFileSync(docsPath(page.slug), renderDocsPage(page, read(sourcePath(folder, page.slug))), "utf8");
      }
      console.log(`Copied ${LEGAL_PAGES.length} legal pages from ${folder}.`);
    }
  }
}
