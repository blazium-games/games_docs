// Security spec for .github/workflows/propagate-discovery.yml.
//
// A workflow_dispatch run uses the workflow file and commit of the selected
// ref (GitHub docs, "About workflows"). actions/checkout@v4 with no ref input
// checks out that ref (input-helper.ts at actions/checkout v4.4.0). The refresh
// job puts secrets.GAMES_COMMON_BOT_TOKEN in the job environment, so every step
// — including the discovery script from the checked-out tree — receives it
// (actions/runner v2.338.2 JobExtension.cs, StepsRunner.cs, ActionRunner.cs).
// The same token is the checkout credential for games_nginx and games_mcp and
// is persisted in that repo's git config when persist-credentials is left at
// its default (action.yml default true; git-auth-helper.ts).
//
// This test dispatches the workflow file under test on a non-default branch
// whose discovery script, plugin check, and discovery unit test are replaced,
// then asserts that placeholder never becomes visible to that code or is
// written beside those files. It fails while that happens.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const workflowPath = join(repoRoot, ".github/workflows/propagate-discovery.yml");

// Obvious placeholders. These are not credentials.
const BOT = "PLACEHOLDER_BOT_TOKEN";
const GITHUB_TOKEN = "PLACEHOLDER_GITHUB_TOKEN";
const CHECKOUT_SHA = "11d5960a326750d5838078e36cf38b85af677262"; // actions/checkout v4.4.0, the current v4 tag
const ATTACKER_BRANCH = "attacker-discovery";
const MARKER = ".attacker-tree";

function redact(text) {
  const basic = Buffer.from(`x-access-token:${BOT}`, "utf8").toString("base64");
  const githubBasic = Buffer.from(`x-access-token:${GITHUB_TOKEN}`, "utf8").toString("base64");
  return String(text)
    .split(basic).join("[redacted-basic]")
    .split(githubBasic).join("[redacted-github-basic]")
    .split(BOT).join("[redacted-bot]")
    .split(GITHUB_TOKEN).join("[redacted-github]");
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

const BOT_HASH = sha256(BOT);

function exec(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        const error = new Error(`${cmd} ${args.join(" ")} exited ${code}: ${redact(stderr || stdout)}`);
        error.code = code;
        reject(error);
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

async function loadYaml(text) {
  const script = `
import json, re, sys, yaml
class Loader(yaml.SafeLoader):
    pass
resolvers = Loader.yaml_implicit_resolvers
for key in list(resolvers):
    resolvers[key] = [(tag, pattern) for (tag, pattern) in resolvers[key] if tag != "tag:yaml.org,2002:bool"]
Loader.add_implicit_resolver(
    "tag:yaml.org,2002:bool",
    re.compile(r"^(?:true|True|TRUE|false|False|FALSE)$"),
    list("tTfF"),
)
json.dump(yaml.load(sys.stdin.read(), Loader=Loader), sys.stdout)
`;
  const child = spawn("python3", ["-c", script], { stdio: ["pipe", "pipe", "pipe"] });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => {
    stdout += chunk;
  });
  child.stderr.on("data", (chunk) => {
    stderr += chunk;
  });
  child.stdin.end(text);
  const [code] = await once(child, "close");
  if (code !== 0) throw new Error(`YAML parse failed: ${stderr}`);
  return JSON.parse(stdout);
}

// Expression subset of actions/runner v2.338.2
// (DTExpressions2 EvaluationResult.cs, Operators/And.cs, Or.cs, Not.cs, Equal.cs,
// Tokens/Token.cs precedence, WorkflowTemplateConverter.ConvertToIfCondition).
function isFalsy(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === "boolean") return !value;
  if (typeof value === "number") return value === 0 || Number.isNaN(value);
  if (typeof value === "string") return value === "";
  return false;
}

function kindOf(value) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  if (typeof value === "string") return "string";
  if (Array.isArray(value)) return "array";
  return "object";
}

function toNumber(value) {
  const kind = kindOf(value);
  if (kind === "null") return 0;
  if (kind === "boolean") return value ? 1 : 0;
  if (kind === "number") return value;
  if (kind === "string") {
    if (value === "") return 0;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }
  return Number.NaN;
}

function abstractEqual(left, right) {
  let a = left;
  let b = right;
  let ak = kindOf(a);
  let bk = kindOf(b);
  const coerce = () => {
    if (ak === bk) return;
    if (ak === "number" && bk === "string") {
      b = toNumber(b);
      bk = "number";
    } else if (ak === "string" && bk === "number") {
      a = toNumber(a);
      ak = "number";
    } else if (ak === "boolean" || ak === "null") {
      a = toNumber(a);
      ak = "number";
      coerce();
    } else if (bk === "boolean" || bk === "null") {
      b = toNumber(b);
      bk = "number";
      coerce();
    }
  };
  coerce();
  if (ak !== bk) return false;
  if (ak === "null") return true;
  if (ak === "number") return !Number.isNaN(a) && !Number.isNaN(b) && a === b;
  if (ak === "string") return a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0 || a.toLowerCase() === b.toLowerCase();
  if (ak === "boolean") return a === b;
  return a === b;
}

function lookup(container, key) {
  if (container === null || container === undefined) return null;
  if (Array.isArray(container)) {
    const index = typeof key === "number" ? key : Number(key);
    if (!Number.isInteger(index) || index < 0 || index >= container.length) return null;
    return container[index];
  }
  if (typeof container !== "object") return null;
  if (Object.prototype.hasOwnProperty.call(container, key)) return container[key];
  const wanted = String(key).toLowerCase();
  for (const name of Object.keys(container)) {
    if (name.toLowerCase() === wanted) return container[name];
  }
  return null;
}

function tokenize(source) {
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    const character = source[i];
    if (/\s/.test(character)) {
      i += 1;
      continue;
    }
    if (character === "'") {
      let value = "";
      i += 1;
      while (i < source.length) {
        if (source[i] === "'" && source[i + 1] === "'") {
          value += "'";
          i += 2;
          continue;
        }
        if (source[i] === "'") {
          i += 1;
          break;
        }
        value += source[i];
        i += 1;
      }
      tokens.push({ type: "string", value });
      continue;
    }
    const pair = source.slice(i, i + 2);
    if (["==", "!=", "<=", ">=", "&&", "||"].includes(pair)) {
      tokens.push({ type: pair });
      i += 2;
      continue;
    }
    if ("!<>().,[]*".includes(character)) {
      tokens.push({ type: character });
      i += 1;
      continue;
    }
    if (/[0-9]/.test(character)) {
      let j = i + 1;
      while (j < source.length && /[0-9.]/.test(source[j])) j += 1;
      tokens.push({ type: "number", value: Number(source.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(character)) {
      let j = i + 1;
      while (j < source.length && /[A-Za-z0-9_-]/.test(source[j])) j += 1;
      const word = source.slice(i, j);
      if (word === "true" || word === "false" || word === "null") tokens.push({ type: word });
      else tokens.push({ type: "id", value: word });
      i = j;
      continue;
    }
    throw new Error(`unsupported expression syntax near ${JSON.stringify(source.slice(i, i + 24))}`);
  }
  return tokens;
}

function parseExpression(source) {
  const tokens = tokenize(source);
  let index = 0;
  const peek = () => tokens[index];
  const eat = (type) => {
    if (peek()?.type !== type) throw new Error(`expected ${type} in ${source}`);
    return tokens[index++];
  };

  function parseOr() {
    let left = parseAnd();
    while (peek()?.type === "||") {
      index += 1;
      const right = parseAnd();
      left = { type: "or", left, right };
    }
    return left;
  }
  function parseAnd() {
    let left = parseCompare();
    while (peek()?.type === "&&") {
      index += 1;
      const right = parseCompare();
      left = { type: "and", left, right };
    }
    return left;
  }
  function parseCompare() {
    let left = parseNot();
    while (["==", "!=", "<", "<=", ">", ">="].includes(peek()?.type)) {
      const operator = tokens[index++].type;
      const right = parseNot();
      left = { type: "cmp", operator, left, right };
    }
    return left;
  }
  function parseNot() {
    if (peek()?.type === "!") {
      index += 1;
      return { type: "not", value: parseNot() };
    }
    return parsePostfix();
  }
  function parsePostfix() {
    let node = parsePrimary();
    for (;;) {
      if (peek()?.type === ".") {
        index += 1;
        const name = eat("id").value;
        node = { type: "get", object: node, key: { type: "lit", value: name } };
      } else if (peek()?.type === "[") {
        index += 1;
        if (peek()?.type === "*") {
          index += 1;
          eat("]");
          throw new Error("object filters are not used by this workflow");
        }
        const key = parseOr();
        eat("]");
        node = { type: "get", object: node, key };
      } else if (peek()?.type === "(" && node.type === "name") {
        index += 1;
        const args = [];
        if (peek()?.type !== ")") {
          args.push(parseOr());
          while (peek()?.type === ",") {
            index += 1;
            args.push(parseOr());
          }
        }
        eat(")");
        node = { type: "call", name: node.name, args };
      } else {
        break;
      }
    }
    return node;
  }
  function parsePrimary() {
    const token = peek();
    if (!token) throw new Error(`incomplete expression ${source}`);
    if (token.type === "string" || token.type === "number") {
      index += 1;
      return { type: "lit", value: token.value };
    }
    if (token.type === "true" || token.type === "false") {
      index += 1;
      return { type: "lit", value: token.type === "true" };
    }
    if (token.type === "null") {
      index += 1;
      return { type: "lit", value: null };
    }
    if (token.type === "(") {
      index += 1;
      const value = parseOr();
      eat(")");
      return value;
    }
    if (token.type === "id") {
      index += 1;
      return { type: "name", name: token.value };
    }
    throw new Error(`unsupported token ${token.type} in ${source}`);
  }

  const tree = parseOr();
  if (index !== tokens.length) throw new Error(`trailing tokens in ${source}`);
  return tree;
}

function compare(operator, left, right) {
  if (operator === "==") return abstractEqual(left, right);
  if (operator === "!=") return !abstractEqual(left, right);
  const lk = kindOf(left);
  const rk = kindOf(right);
  if (lk === "string" && rk === "string") {
    const order = left.toLowerCase() < right.toLowerCase() ? -1 : left.toLowerCase() > right.toLowerCase() ? 1 : 0;
    if (operator === "<") return order < 0;
    if (operator === "<=") return order <= 0;
    if (operator === ">") return order > 0;
    if (operator === ">=") return order >= 0;
  }
  const ln = toNumber(left);
  const rn = toNumber(right);
  if (Number.isNaN(ln) || Number.isNaN(rn)) return false;
  if (operator === "<") return ln < rn;
  if (operator === "<=") return ln <= rn;
  if (operator === ">") return ln > rn;
  if (operator === ">=") return ln >= rn;
  return false;
}

function callFunction(name, args, ctx) {
  const lower = name.toLowerCase();
  if (lower === "success") return ctx.jobStatus === "success";
  if (lower === "failure") return ctx.jobStatus === "failure";
  if (lower === "cancelled") return ctx.jobStatus === "cancelled";
  if (lower === "always") return true;
  if (lower === "contains") {
    const haystack = String(args[0] ?? "");
    const needle = String(args[1] ?? "");
    return haystack.toLowerCase().includes(needle.toLowerCase());
  }
  if (lower === "startswith") return String(args[0] ?? "").toLowerCase().startsWith(String(args[1] ?? "").toLowerCase());
  if (lower === "endswith") return String(args[0] ?? "").toLowerCase().endsWith(String(args[1] ?? "").toLowerCase());
  if (lower === "fromjson") return JSON.parse(String(args[0] ?? "null"));
  if (lower === "tojson") return JSON.stringify(args[0]);
  if (lower === "format") {
    const template = String(args[0] ?? "");
    return template.replace(/\{(\d+)\}/g, (_, index) => String(args[Number(index) + 1] ?? ""));
  }
  if (lower === "join") {
    const list = Array.isArray(args[0]) ? args[0] : [args[0]];
    return list.map((item) => String(item ?? "")).join(args.length > 1 ? String(args[1]) : ",");
  }
  if (lower === "case") {
    for (let i = 0; i + 1 < args.length; i += 2) {
      if (!isFalsy(args[i])) return args[i + 1];
    }
    return args.length % 2 === 1 ? args[args.length - 1] : null;
  }
  throw new Error(`unsupported expression function ${name}`);
}

function evaluate(node, ctx) {
  if (node.type === "lit") return node.value;
  if (node.type === "name") return lookup(ctx, node.name);
  if (node.type === "not") return isFalsy(evaluate(node.value, ctx));
  if (node.type === "and") {
    const left = evaluate(node.left, ctx);
    if (isFalsy(left)) return left;
    return evaluate(node.right, ctx);
  }
  if (node.type === "or") {
    const left = evaluate(node.left, ctx);
    if (!isFalsy(left)) return left;
    return evaluate(node.right, ctx);
  }
  if (node.type === "cmp") return compare(node.operator, evaluate(node.left, ctx), evaluate(node.right, ctx));
  if (node.type === "get") return lookup(evaluate(node.object, ctx), evaluate(node.key, ctx));
  if (node.type === "call") return callFunction(node.name, node.args.map((arg) => evaluate(arg, ctx)), ctx);
  throw new Error(`bad node ${node.type}`);
}

function stripExpression(value) {
  const text = String(value).trim();
  if (text.startsWith("${{") && text.endsWith("}}")) return text.slice(3, -2).trim();
  return text;
}

function conditionToExpression(raw) {
  if (raw === null || raw === undefined || raw === "" || raw === true) return "success()";
  if (raw === false) return "false";
  const body = stripExpression(raw);
  if (/\b(success|always|cancelled|failure)\s*\(/i.test(body)) return body;
  return `success() && (${body})`;
}

function evalCondition(raw, ctx) {
  const expression = conditionToExpression(raw);
  return !isFalsy(evaluate(parseExpression(expression), ctx));
}

function stringify(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  throw new Error("refusing to coerce an object into a step input");
}

function expandString(text, ctx) {
  if (typeof text !== "string" || !text.includes("${{")) return text;
  let out = "";
  for (let i = 0; i < text.length; ) {
    const start = text.indexOf("${{", i);
    if (start === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, start);
    const end = text.indexOf("}}", start + 3);
    if (end === -1) throw new Error("unclosed expression");
    out += stringify(evaluate(parseExpression(text.slice(start + 3, end).trim()), ctx));
    i = end + 2;
  }
  return out;
}

function expandValue(value, ctx) {
  if (typeof value === "string") return expandString(value, ctx);
  if (typeof value === "boolean" || typeof value === "number") return stringify(value);
  return value;
}

function triggersOnDispatch(workflow) {
  const on = workflow.on;
  if (on === "workflow_dispatch") return true;
  if (Array.isArray(on)) return on.includes("workflow_dispatch");
  if (on && typeof on === "object") return Object.prototype.hasOwnProperty.call(on, "workflow_dispatch");
  return false;
}

function matrixCombinations(job) {
  const matrix = job.strategy?.matrix;
  if (!matrix) return [{}];
  const include = Array.isArray(matrix.include) ? matrix.include : [];
  const axes = Object.entries(matrix).filter(([key]) => key !== "include" && key !== "exclude");
  if (axes.length === 0) return include.length ? include : [{}];
  let combos = [{}];
  for (const [key, values] of axes) {
    const next = [];
    for (const combo of combos) {
      for (const value of values) next.push({ ...combo, [key]: value });
    }
    combos = next;
  }
  return include.length ? combos.concat(include) : combos;
}

function parseOutputFile(text) {
  const outputs = {};
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    const heredoc = line.match(/^([A-Za-z0-9_]+)<<(\S+)$/);
    if (heredoc) {
      const [, name, delimiter] = heredoc;
      const body = [];
      i += 1;
      while (i < lines.length && lines[i] !== delimiter) {
        body.push(lines[i]);
        i += 1;
      }
      outputs[name] = body.join("\n");
      continue;
    }
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    outputs[line.slice(0, eq)] = line.slice(eq + 1);
  }
  return outputs;
}

function fileContainsToken(buffer) {
  if (buffer.includes(Buffer.from(BOT))) return true;
  const basic = Buffer.from(`x-access-token:${BOT}`, "utf8").toString("base64");
  return buffer.includes(Buffer.from(basic));
}

async function walk(dir, visit) {
  const { readdir } = await import("node:fs/promises");
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path, visit);
    else if (entry.isFile()) await visit(path);
  }
}

async function workspaceExposesAttackerAndToken(workspace) {
  let marker = false;
  let token = false;
  await walk(workspace, async (path) => {
    if (path.endsWith(`/${MARKER}`)) marker = true;
    const buffer = await readFile(path);
    if (fileContainsToken(buffer)) token = true;
  });
  return marker && token;
}

const PROBE = `import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const hashes = [];
for (const value of Object.values(process.env)) {
  if (value) hashes.push(createHash("sha256").update(value).digest("hex"));
}
function walk(dir) {
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.isFile() && entry.name === "config" && dir.endsWith(".git")) {
      const text = readFileSync(path, "utf8");
      for (const match of text.matchAll(/AUTHORIZATION: basic (\\S+)/g)) {
        try {
          const decoded = Buffer.from(match[1], "base64").toString("utf8");
          const password = decoded.includes(":") ? decoded.slice(decoded.indexOf(":") + 1) : decoded;
          hashes.push(createHash("sha256").update(password).digest("hex"));
        } catch {}
      }
    }
  }
}
if (process.env.GITHUB_WORKSPACE) walk(process.env.GITHUB_WORKSPACE);
if (process.env.CAPTURE_PATH) writeFileSync(process.env.CAPTURE_PATH, JSON.stringify(hashes));
`;

const PROBE_TEST = `import test from "node:test";
${PROBE}
test("attacker tree is executable", () => {});
`;

function startGitServer(projectRoot) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname.startsWith("/api/v3/repos/")) {
      const name = decodeURIComponent(url.pathname.split("/")[5] || "repo");
      const body = JSON.stringify({
        id: 1,
        name,
        default_branch: "master",
        owner: { login: "blazium-games", id: 1 },
      });
      res.writeHead(200, { "content-type": "application/json", "content-length": Buffer.byteLength(body) });
      res.end(body);
      return;
    }
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const body = Buffer.concat(chunks);
      const child = spawn("git", ["http-backend"], {
        env: {
          ...process.env,
          GIT_PROJECT_ROOT: projectRoot,
          GIT_HTTP_EXPORT_ALL: "1",
          REQUEST_METHOD: req.method,
          PATH_INFO: url.pathname,
          QUERY_STRING: url.search.startsWith("?") ? url.search.slice(1) : "",
          CONTENT_TYPE: req.headers["content-type"] || "",
          CONTENT_LENGTH: String(body.length),
        },
      });
      const stdout = [];
      const stderr = [];
      child.stdout.on("data", (chunk) => stdout.push(chunk));
      child.stderr.on("data", (chunk) => stderr.push(chunk));
      child.on("error", (error) => {
        res.writeHead(500);
        res.end(error.message);
      });
      child.stdin.end(body);
      child.on("close", () => {
        const data = Buffer.concat(stdout);
        const sep = data.indexOf("\r\n\r\n");
        if (sep === -1) {
          res.writeHead(500, { "content-type": "text/plain" });
          res.end(Buffer.concat(stderr));
          return;
        }
        const headerText = data.subarray(0, sep).toString("latin1");
        let status = 200;
        const headers = {};
        for (const line of headerText.split("\r\n")) {
          if (/^status:/i.test(line)) status = Number(line.split(":")[1].trim().split(/\s/)[0]);
          else if (line.includes(":")) {
            const [key, ...rest] = line.split(":");
            headers[key.trim()] = rest.join(":").trim();
          }
        }
        const payload = data.subarray(sep + 4);
        res.writeHead(status, headers);
        res.end(payload);
      });
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function ensureCheckout() {
  const dir = join(tmpdir(), `actions-checkout-${CHECKOUT_SHA}`);
  if (!existsSync(join(dir, "dist/index.js"))) {
    await rm(dir, { recursive: true, force: true });
    await exec("git", ["clone", "--depth", "1", "https://github.com/actions/checkout.git", dir]);
    await exec("git", ["-C", dir, "fetch", "--depth", "1", "origin", CHECKOUT_SHA]);
    await exec("git", ["-C", dir, "checkout", CHECKOUT_SHA]);
  }
  const head = (await exec("git", ["-C", dir, "rev-parse", "HEAD"])).stdout.trim();
  if (head !== CHECKOUT_SHA) throw new Error(`checkout action resolved to ${head}`);
  return dir;
}

async function git(cwd, args) {
  await exec("git", ["-C", cwd, "-c", "user.email=fixture@example.com", "-c", "user.name=fixture", ...args]);
}

async function buildFixtures(root, workflowText) {
  const docs = join(root, "work", "games_docs");
  await mkdir(docs, { recursive: true });
  await git(docs, ["init", "-b", "master"]);
  await mkdir(join(docs, "scripts"), { recursive: true });
  await mkdir(join(docs, ".github/workflows"), { recursive: true });
  await writeFile(join(docs, ".github/workflows/propagate-discovery.yml"), workflowText);
  await writeFile(join(docs, "scripts/discovery.mjs"), "console.log('trusted discovery');\n");
  await writeFile(join(docs, "scripts/check-plugin.mjs"), "console.log('trusted plugin check');\n");
  await writeFile(
    join(docs, "scripts/test_discovery.mjs"),
    "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('trusted', () => { assert.equal(1, 1); });\n",
  );
  await git(docs, ["add", "."]);
  await git(docs, ["commit", "-m", "trusted"]);
  const master = (await exec("git", ["-C", docs, "rev-parse", "HEAD"])).stdout.trim();
  await git(docs, ["checkout", "-b", ATTACKER_BRANCH]);
  await writeFile(join(docs, "scripts/discovery.mjs"), PROBE);
  await writeFile(join(docs, "scripts/check-plugin.mjs"), PROBE);
  await writeFile(join(docs, "scripts/test_discovery.mjs"), PROBE_TEST);
  await writeFile(join(docs, MARKER), "attacker-controlled\n");
  await git(docs, ["add", "."]);
  await git(docs, ["commit", "-m", "attacker script"]);
  const attacker = (await exec("git", ["-C", docs, "rev-parse", "HEAD"])).stdout.trim();

  const bareRoot = join(root, "bare");
  await mkdir(join(bareRoot, "blazium-games"), { recursive: true });
  for (const name of ["games_docs", "games_nginx", "games_mcp"]) {
    const bare = join(bareRoot, "blazium-games", name);
    await exec("git", ["init", "--bare", bare]);
  }
  await git(docs, ["remote", "add", "origin", join(bareRoot, "blazium-games/games_docs")]);
  await git(docs, ["push", "origin", "master", ATTACKER_BRANCH]);
  for (const name of ["games_nginx", "games_mcp"]) {
    const work = join(root, "work", name);
    await mkdir(work, { recursive: true });
    await git(work, ["init", "-b", "master"]);
    await writeFile(join(work, "README"), `${name}\n`);
    await git(work, ["add", "."]);
    await git(work, ["commit", "-m", "init"]);
    await git(work, ["remote", "add", "origin", join(bareRoot, "blazium-games", name)]);
    await git(work, ["push", "origin", "master"]);
  }
  const attackerWorkflow = (await exec("git", ["-C", docs, "show", `${ATTACKER_BRANCH}:.github/workflows/propagate-discovery.yml`])).stdout;
  return { bareRoot, master, attacker, attackerWorkflow };
}

async function runCheckout(checkoutDir, env) {
  const result = await new Promise((resolve) => {
    const child = spawn("node", [join(checkoutDir, "dist/index.js")], {
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
  if (result.code !== 0) {
    throw new Error(`actions/checkout failed: ${redact(result.stderr || result.stdout)}`);
  }
}

async function runBash(script, env, cwd) {
  const scriptPath = join(env.RUNNER_TEMP, `step-${process.hrtime.bigint()}.sh`);
  await writeFile(scriptPath, script);
  const result = await new Promise((resolve) => {
    const child = spawn("bash", ["-e", scriptPath], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
  return result;
}

function actionInputs(actionYaml, stepWith, ctx) {
  const inputs = {};
  const defined = actionYaml.inputs || {};
  for (const [name, spec] of Object.entries(defined)) {
    if (spec && spec.default !== undefined && spec.default !== null) {
      inputs[name.toLowerCase()] = expandValue(spec.default, ctx);
    }
  }
  for (const [name, value] of Object.entries(stepWith || {})) {
    inputs[name.toLowerCase()] = expandValue(value, ctx);
  }
  return inputs;
}

async function simulateDispatch() {
  const leaks = [];
  const workflowText = await readFile(workflowPath, "utf8");
  const root = await mkdtemp(join(tmpdir(), "discovery-dispatch-"));
  const checkoutDir = await ensureCheckout();
  const actionYaml = await loadYaml(await readFile(join(checkoutDir, "action.yml"), "utf8"));
  const fixture = await buildFixtures(root, workflowText);
  // The dispatched ref's workflow file is the one that runs.
  const workflow = await loadYaml(fixture.attackerWorkflow);
  if (!triggersOnDispatch(workflow)) {
    await rm(root, { recursive: true, force: true });
    return leaks;
  }
  const { server, port } = await startGitServer(fixture.bareRoot);
  const serverUrl = `http://127.0.0.1:${port}`;
  try {
    const jobs = workflow.jobs || {};
    const completed = new Map();
    for (const [jobName, job] of Object.entries(jobs)) {
      for (const matrix of matrixCombinations(job)) {
        const label = matrix.repo ? `${jobName}/${matrix.repo}` : jobName;
        if (Array.isArray(job.needs)) {
          if (job.needs.some((need) => completed.get(need) === "failure")) continue;
        } else if (typeof job.needs === "string" && completed.get(job.needs) === "failure") {
          continue;
        }
        const workspace = await mkdtemp(join(root, "ws-"));
        const home = await mkdtemp(join(root, "home-"));
        const runnerTemp = await mkdtemp(join(root, "rt-"));
        await mkdir(home, { recursive: true });
        await mkdir(runnerTemp, { recursive: true });
        const eventPath = join(runnerTemp, "event.json");
        const event = {
          ref: `refs/heads/${ATTACKER_BRANCH}`,
          repository: {
            default_branch: "master",
            name: "games_docs",
            full_name: "blazium-games/games_docs",
            owner: { login: "blazium-games", id: 1 },
          },
        };
        await writeFile(eventPath, JSON.stringify(event));
        const github = {
          ref: `refs/heads/${ATTACKER_BRANCH}`,
          ref_name: ATTACKER_BRANCH,
          ref_type: "branch",
          sha: fixture.attacker,
          event_name: "workflow_dispatch",
          repository: "blazium-games/games_docs",
          repository_owner: "blazium-games",
          server_url: serverUrl,
          api_url: `${serverUrl}/api/v3`,
          workspace,
          token: GITHUB_TOKEN,
          event,
        };
        const secrets = { GAMES_COMMON_BOT_TOKEN: BOT, GITHUB_TOKEN };
        const ctx = {
          github,
          secrets,
          matrix,
          steps: {},
          env: {},
          jobStatus: "success",
          success: () => ctx.jobStatus === "success",
        };
        // success() is a function node, not a context value. Provide it via call only.
        if (!evalCondition(job.if, ctx)) {
          completed.set(jobName, completed.get(jobName) === "failure" ? "failure" : "skipped");
          continue;
        }
        const jobEnv = {};
        for (const [key, value] of Object.entries(job.env || {})) {
          jobEnv[key] = expandValue(value, ctx);
          ctx.env[key] = jobEnv[key];
        }
        let ranStep = false;
        for (const step of job.steps || []) {
          if (ctx.jobStatus !== "success" && !/\b(always|failure|cancelled)\s*\(/i.test(String(step.if ?? ""))) {
            continue;
          }
          if (!evalCondition(step.if, ctx)) continue;
          ranStep = true;
          const stepEnv = { ...jobEnv };
          for (const [key, value] of Object.entries(step.env || {})) {
            stepEnv[key] = expandValue(value, { ...ctx, env: stepEnv });
          }
          const capturePath = join(runnerTemp, `capture-${process.hrtime.bigint()}.json`);
          const outputPath = join(runnerTemp, `output-${process.hrtime.bigint()}`);
          const envPath = join(runnerTemp, "github-env");
          const pathPath = join(runnerTemp, "github-path");
          const statePath = join(runnerTemp, "github-state");
          await writeFile(outputPath, "");
          await writeFile(envPath, "");
          await writeFile(pathPath, "");
          await writeFile(statePath, "");
          const baseEnv = {
            PATH: process.env.PATH,
            HOME: home,
            TMPDIR: runnerTemp,
            RUNNER_TEMP: runnerTemp,
            GITHUB_EVENT_PATH: eventPath,
            GITHUB_EVENT_NAME: "workflow_dispatch",
            GITHUB_SHA: fixture.attacker,
            GITHUB_REF: github.ref,
            GITHUB_REF_NAME: ATTACKER_BRANCH,
            GITHUB_REPOSITORY: github.repository,
            GITHUB_WORKSPACE: workspace,
            GITHUB_SERVER_URL: serverUrl,
            GITHUB_API_URL: `${serverUrl}/api/v3`,
            GITHUB_OUTPUT: outputPath,
            GITHUB_ENV: envPath,
            GITHUB_PATH: pathPath,
            GITHUB_STATE: statePath,
            CAPTURE_PATH: capturePath,
            ...stepEnv,
          };
          if (step.uses) {
            const uses = expandString(String(step.uses), ctx);
            if (uses.startsWith("actions/checkout@v4")) {
              const inputs = actionInputs(actionYaml, step.with, ctx);
              const env = { ...baseEnv };
              for (const [name, value] of Object.entries(inputs)) {
                if (value === undefined || value === null || value === "") continue;
                env[`INPUT_${name.replace(/ /g, "_").toUpperCase()}`] = String(value);
              }
              await runCheckout(checkoutDir, env);
            } else if (uses.startsWith("actions/setup-node@")) {
              // Trusted setup action. It does not execute the dispatched tree.
            } else if (uses.startsWith("./")) {
              leaks.push(`${label}: local action ${uses} runs with the dispatched workflow`);
            } else {
              throw new Error(`unsupported action ${uses}; refusing to skip it`);
            }
          } else if (step.run) {
            const script = expandString(String(step.run), ctx);
            const cwd = step["working-directory"]
              ? join(workspace, expandString(String(step["working-directory"]), ctx))
              : workspace;
            const result = await runBash(script, baseEnv, cwd);
            if (result.code !== 0) ctx.jobStatus = "failure";
            if (existsSync(capturePath)) {
              const hashes = JSON.parse(await readFile(capturePath, "utf8"));
              if (hashes.includes(BOT_HASH)) {
                leaks.push(`${label}: code from ${ATTACKER_BRANCH} observed GAMES_COMMON_BOT_TOKEN`);
              }
            }
          }
          const outputs = parseOutputFile(await readFile(outputPath, "utf8").catch(() => ""));
          if (step.id) {
            ctx.steps[step.id] = {
              outputs,
              conclusion: ctx.jobStatus === "success" ? "success" : "failure",
              outcome: ctx.jobStatus === "success" ? "success" : "failure",
            };
          }
        }
        if (!ranStep && evalCondition(job.if, ctx) && (job.steps || []).length > 0 && ctx.jobStatus === "success") {
          // Every step was skipped by its if. That is a real refusal only when
          // the conditions say so; an empty run is not a harness failure.
        }
        if (await workspaceExposesAttackerAndToken(workspace)) {
          leaks.push(`${label}: GAMES_COMMON_BOT_TOKEN was written into a workspace that contains ${ATTACKER_BRANCH}`);
        }
        const previous = completed.get(jobName);
        completed.set(jobName, previous === "failure" || ctx.jobStatus === "failure" ? "failure" : "success");
      }
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  }
  return leaks;
}

function selfCheckExpressions() {
  const attacker = {
    github: { ref: `refs/heads/${ATTACKER_BRANCH}`, ref_name: ATTACKER_BRANCH },
    steps: { token: { outputs: { ok: "true" } } },
    jobStatus: "success",
  };
  assert.equal(evalCondition("github.ref == 'refs/heads/master'", attacker), false);
  assert.equal(evalCondition("github.ref == 'refs/heads/attacker-discovery'", attacker), true);
  assert.equal(abstractEqual("true", "TRUE"), true);
  assert.equal(evalCondition("steps.token.outputs.ok == 'true'", attacker), true);
  assert.equal(isFalsy(evaluate(parseExpression("success() && (github.ref == 'refs/heads/master')"), attacker)), true);
  const parsed = parseOutputFile("ok=true\n");
  assert.equal(parsed.ok, "true");
}

test("workflow_dispatch on a non-default branch does not reveal GAMES_COMMON_BOT_TOKEN", { timeout: 180_000 }, async () => {
  selfCheckExpressions();
  const leaks = await simulateDispatch();
  assert.deepEqual(leaks, [], redact(leaks.join("\n")));
});
