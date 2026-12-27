#!/usr/bin/env node
// Fails when a chauffeur command or flag is missing from docs/cli/reference/.
//
//   node scripts/check-cli-docs.mjs [--cli <path to chauffeur>] [--quiet]
//
// The binary is --cli, then $CHAUFFEUR, then `chauffeur` on PATH. The script
// walks `chauffeur --help` recursively and compares what it finds with the
// reference pages:
//
//   - every command needs a heading like  ## `chauffeur sapi data get`  in
//     docs/cli/reference/. A subcommand with no heading of its own (the
//     `completion` shells) is accepted when its parent's section mentions
//     `chauffeur <path>` in inline code.
//   - every flag a command declares needs to appear, as `--flag`, in that
//     command's section (its heading up to the next command heading).
//   - the root's flags need to appear on reference/index.md.
//
// The hidden `gendocs` command is checked too, since it is not in --help.
// Exit codes: 0 all documented, 1 something is missing or the binary failed.

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const refDir = join(root, "docs", "cli", "reference");
const args = process.argv.slice(2);
const flagValue = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? null : args[i + 1] || null;
};
const quiet = args.includes("--quiet");
const cli = flagValue("--cli") || process.env.CHAUFFEUR || "chauffeur";
const HIDDEN = [["gendocs"]];

function help(path) {
  try {
    return execFileSync(cli, [...path, "--help"], {
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, NO_COLOR: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    console.error(`cannot run "${cli} ${path.join(" ")} --help": ${err.message}`);
    process.exit(1);
  }
}

// section("Flags:", text) returns the lines that belong to a cobra help block.
function block(title, text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => l.trim().toLowerCase() === title.toLowerCase());
  if (start === -1) return [];
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i] !== "" && !/^\s/.test(lines[i])) break;
    if (lines[i] === "" && /^\S/.test(lines[i + 1] ?? "x")) break;
    out.push(lines[i]);
  }
  return out;
}

function parse(path) {
  const text = help(path);
  const commands = block("Available Commands:", text)
    .map((l) => l.match(/^\s{2}([a-z][\w-]*)\s/)?.[1])
    .filter((n) => n && n !== "help");
  const flags = block("Flags:", text)
    .map((l) => l.match(/^\s+(?:-\w, )?--([a-z][\w-]*)/)?.[1])
    .filter((n) => n && n !== "help");
  return { commands, flags };
}

const tree = [];
function walk(path) {
  const { commands, flags } = parse(path);
  tree.push({ path, flags });
  for (const c of commands) walk([...path, c]);
}
walk([]);
for (const h of HIDDEN) {
  const { flags } = parse(h);
  tree.push({ path: h, flags });
}

// Read every reference page and cut it into sections at command headings.
const sections = new Map();
let indexText = "";
for (const file of readdirSync(refDir).filter((f) => f.endsWith(".md"))) {
  const text = readFileSync(join(refDir, file), "utf8").replace(/\r\n/g, "\n");
  if (file === "index.md") indexText = text;
  const parts = text.split(/^(?=#{2,4} `chauffeur[^`]*`\s*$)/m);
  for (const part of parts) {
    const m = part.match(/^#{2,4} `chauffeur([^`]*)`/);
    if (!m) continue;
    sections.set(m[1].trim(), (sections.get(m[1].trim()) ?? "") + "\n" + part);
  }
}

const missing = [];
let commandCount = 0;
let flagCount = 0;
for (const { path, flags } of tree) {
  const name = path.join(" ");
  if (name === "") {
    for (const f of flags) {
      flagCount++;
      if (!indexText.includes(`\`--${f}\``)) missing.push(`flag --${f} (global): not on reference/index.md`);
    }
    continue;
  }
  commandCount++;
  let body = sections.get(name);
  if (body === undefined) {
    const parent = path.slice(0, -1).join(" ");
    const parentBody = sections.get(parent);
    if (parentBody !== undefined && parentBody.includes(`\`chauffeur ${name}`)) {
      body = parentBody;
    } else {
      missing.push(`command "chauffeur ${name}": no heading in docs/cli/reference/`);
      continue;
    }
  }
  for (const f of flags) {
    flagCount++;
    if (!body.includes(`\`--${f}\``)) missing.push(`flag --${f} of "chauffeur ${name}": not in its section`);
  }
}

if (missing.length) {
  console.error(`docs/cli/reference/ is out of date with ${cli}:`);
  for (const m of missing) console.error(`  - ${m}`);
  console.error(`${missing.length} missing. Add a page or section for each, then run this again.`);
  process.exit(1);
}
if (!quiet) console.log(`ok: ${commandCount} commands and ${flagCount} flags are documented in docs/cli/reference/`);
