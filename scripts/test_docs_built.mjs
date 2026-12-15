import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const build = join(root, "build");

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (name.endsWith(".html")) out.push(path);
  }
  return out;
}

test("a built doc page contains one TechArticle and no docs SearchAction", () => {
  assert.ok(existsSync(build), "run npm run build before this test");
  const pages = walk(join(build, "docs")).filter(path => !path.endsWith(`${join("docs", "godot.html")}`) && !path.endsWith(`${join("docs", "godot", "index.html")}`));
  const page = pages.find(path => path.endsWith(`${join("cli.html")}`) || path.endsWith(`${join("cli", "index.html")}`)) || pages[0];
  assert.ok(page, "no built doc html");
  const html = readFileSync(page, "utf8");
  const scripts = [...html.matchAll(/<script[^>]*type=application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  assert.equal(scripts.length, 1, page);
  const graph = JSON.parse(scripts[0]);
  const types = graph["@graph"].map(node => node["@type"]);
  assert.deepEqual(types.filter(type => type === "TechArticle"), ["TechArticle"]);
  assert.ok(types.includes("BreadcrumbList"));
  assert.equal(graph["@graph"].find(node => node["@type"] === "Organization")["@id"], "https://blazium.games/#org");
  assert.ok(!html.includes("SearchAction"));
  assert.match(html, /name="?agent:endpoint"?/);
  assert.match(html, /rel="?alternate"?/);
  assert.match(html, /\/docs\/cli\.md/);

  const home = readFileSync(join(build, "index.html"), "utf8");
  assert.match(home, /CollectionPage/);
  assert.ok(!home.includes("SearchAction"));
});
