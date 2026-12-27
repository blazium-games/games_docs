// Read Markdown as data. Only run commands discovered in --help, never example arguments.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const cache = new Map();
function help(binary, path) {
  const key = [binary, ...path].join(" ");
  if (cache.has(key)) return cache.get(key);
  const text = execFileSync(binary, [...path, "--help"], {
    encoding: "utf8", env: { ...process.env, NO_COLOR: "1" }, timeout: 30000,
  });
  const children = new Set();
  const options = new Map();
  let section = "";
  for (const line of text.split(/\r?\n/)) {
    if (/^\S/.test(line)) section = line.trim();
    if (section.toLowerCase() === "available commands:") {
      const command = line.match(/^  ([a-z][\w-]*)\s/);
      if (command) children.add(command[1]);
    } else if (section.endsWith("Flags:")) {
      const flag = line.match(/^\s+(?:(-\w), )?(--[\w-]+)( \S+)?/);
      if (flag) {
        options.set(flag[2], Boolean(flag[3]));
        if (flag[1]) options.set(flag[1], Boolean(flag[3]));
      }
    }
  }
  if (binary === "chauffeur" && !path.length) children.add("gendocs"); // hidden
  // Both build listing commands take a UUID and also expose a pull subcommand.
  const takesBuildId = text.split(/\r?\n/).some(line => line.trim().startsWith(key + " <build-id>"));
  const result = { children, options, takesBuildId };
  cache.set(key, result);
  return result;
}

function check(binary, tokens) {
  const path = [];
  const flags = [];
  let current = help(binary, path);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].replace(/^\[|\]$/g, "");
    if (token === "--") break;
    if (/^--?[a-z]/i.test(token)) {
      const name = token.split("=")[0];
      flags.push(name);
      if (!token.includes("=") && current.options.get(name)) i++;
    } else if (current.children.size && !token.startsWith("<") && token !== "flags") {
      if (current.takesBuildId && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(token)) continue;
      if (!current.children.has(token)) return `unknown subcommand ${[binary, ...path, token].join(" ")}`;
      path.push(token);
      current = help(binary, path);
    }
  }
  for (const flag of flags) {
    if (!current.options.has(flag)) return `unknown flag ${flag} for ${[binary, ...path].join(" ")}`;
  }
}

function* examples(text) {
  const lines = text.split(/\r?\n/);
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (/^\s*(?:```|~~~)/.test(line)) {
      fence = !fence;
      continue;
    }
    const number = i + 1;
    if (fence) {
      while (/[\\`]\s*$/.test(line) && i + 1 < lines.length) {
        line = line.replace(/[\\`]\s*$/, " ") + lines[++i].trim();
      }
    }
    const spans = fence ? [line] : [...line.matchAll(/`([^`]+)`/g)].map(m => m[1]);
    for (const span of spans) {
      if (span.trimStart().startsWith("#")) continue;
      const invocation = /(?:^|[\s(/\\|])(chauffeur|blazium-cli)(?:\.exe|\.cmd)?["']?\s+(?=[\w<[-])/g;
      for (const match of span.matchAll(invocation)) {
        const rest = span.slice(match.index + match[0].length).trim();
        const words = rest.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
        const boundary = words.findIndex(w => /^(?:[;#>]|[|&]+$)/.test(w));
        const tokens = words.slice(0, boundary < 0 ? undefined : boundary).map(w => w.replace(/[);]+$/, ""));
        if (tokens[0] === "completion" && tokens[1]?.includes("|")) {
          for (const shell of tokens[1].split("|")) yield [number, match[1], ["completion", shell, ...tokens.slice(2)]];
        } else {
          yield [number, match[1], tokens];
        }
      }
    }
  }
}

const fixture = "```sh\n./chauffeur build \\\n --unknown-example\n```\n`blazium-cli deploy unknown-example`";
const invalid = [...examples(fixture)].map(([, binary, words]) => check(binary, words));
assert.equal(invalid.length, 2);
assert.match(invalid[0], /unknown flag/);
assert.match(invalid[1], /unknown subcommand/);
assert.match(check("chauffeur", ["class", "unknown-example"]), /unknown subcommand/);
assert.match(check("blazium-cli", ["skill", "mcp-setup", "--unknown-example=x"]), /unknown flag/);
console.log("Rejected invalid command and flag examples for both CLIs");

const counts = { chauffeur: 0, "blazium-cli": 0 };
let errors = 0;
for (const file of readdirSync("docs", { recursive: true }).filter(f => /\.mdx?$/.test(f))) {
  const name = join("docs", file);
  for (const [line, binary, words] of examples(readFileSync(name, "utf8"))) {
    counts[binary]++;
    const error = check(binary, words);
    if (error) {
      console.error(`${name}:${line}: ${error}`);
      errors++;
    }
  }
}
console.log("CLI examples checked against --help:", counts);
assert.ok(Object.values(counts).every(n => n > 0), "Missing CLI examples");
if (errors) process.exitCode = 1;
