import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { lessonKit } from "./lesson-kit.mjs";
import { checkPublished, docMarkdown } from "./lib/published.mjs";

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
  assert.match(html, /\/docs\/cli\/index\.md/);

  const home = readFileSync(join(build, "index.html"), "utf8");
  assert.match(home, /CollectionPage/);
  assert.ok(!home.includes("SearchAction"));
});

test("every sitemap page has valid structured data and links to a real Markdown file", async () => {
  const result = await checkPublished(path => {
    const file = path === "/" ? "index.html" : path.includes(".") ? path : path + ".html";
    return readFileSync(join(build, file), "utf8");
  });
  assert.ok(result.markdown > 100);
});

test("teaching links lead to the current headings and keep every guide in the sidebar", () => {
  const page = path => readFileSync(join(build, path), "utf8");
  const guides = [
    ["schools", "set-up-a-class-for-a-new-term", "Set up a class"],
    ["class-enrollment", "join-as-a-student", "Join as a student"],
    ["campus-network", "", "Campus network guide"],
    ["lesson-kit", "", "Lesson kit"],
  ];
  for (const [slug, section, label] of guides) {
    const href = "/docs/" + slug + (section ? "#" + section : "");
    for (const file of ["index.html", "docs/intro.html"]) {
      const footer = page(file).split("<footer").at(-1).split("</footer>")[0];
      const links = [...footer.matchAll(/<a\b[^>]*\bhref=["']?([^"'\s>]+)["']?[^>]*>([^<]*)<\/a>/g)];
      assert.deepEqual(links.filter(([, url]) => url === href).map(([, , text]) => text), [label], file + " " + href);
    }
    const html = page("docs/" + slug + ".html");
    if (section) {
      const ids = [...html.matchAll(/<h2\b[^>]*\bid=["']?([^"'\s>]+)/g)].map(([, id]) => id);
      assert.ok(ids.includes(section), href);
    }
    const sidebar = html.match(/<aside\b[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? "";
    for (const [other] of guides) assert.ok(sidebar.includes("/docs/" + other), slug + " to " + other);
    assert.ok(page("llms.txt").includes("](https://docs.blazium.games" + href + ")"), href);
  }
});

test("the lesson kit download matches its folder", () => {
  assert.ok(lessonKit().equals(readFileSync(join(build, "lesson-kit.zip"))), "run node scripts/lesson-kit.mjs");
});

test("legacy and short connector links point to the canonical guide", () => {
  for (const path of ["docs/cursor-plugin.html", "docs/cursor-plugin/index.html", "connectors.html", "connectors/index.html"]) {
    const fallback = readFileSync(join(build, path), "utf8");
    assert.ok(fallback.includes(path.includes("cursor") ? "/docs/connectors#cursor" : "/docs/connectors"));
  }
  const guide = readFileSync(join(build, "docs", "connectors.html"), "utf8");
  assert.match(guide, /id=["']?cursor["' >]/);
});

test("install links and category headings lead to working destinations", () => {
  const developer = "https://mcp.blazium.games/developer";
  for (const file of ["connectors.html"]) {
    const html = readFileSync(join(build, "docs", file), "utf8");
    const links = [...html.matchAll(/<a [^>]*\bhref=["']?((?:cursor|vscode):[^"'\s>]+)/g)]
      .map(([, value]) => new URL(value.replaceAll("&amp;", "&")));
    assert.deepEqual(links.map(link => link.protocol), ["cursor:", "vscode:"]);
    for (const link of links) {
      const config = link.protocol === "cursor:"
        ? Buffer.from(link.searchParams.get("config"), "base64").toString()
        : decodeURIComponent(link.search.slice(1));
      assert.equal(JSON.parse(config).url, developer);
    }
    assert.doesNotMatch(html, /<a [^>]*href=["']?#["']?(?:\s|>)/);
  }
});

test("the three home illustrations expose one label each and hide their nested SVGs", () => {
  const home = readFileSync(join(build, "index.html"), "utf8");
  const main = home.split("<main>")[1].split("</main>")[0];
  for (const label of ["Blazium MCP", "Blazium store", "Blazium deploys"]) {
    assert.equal(main.split('aria-label="' + label + '"').length, 2);
  }
  assert.equal((main.match(/<svg [^>]*aria-hidden="?true"?/g) ?? []).length, 3);
});

test("unified SDK event API page, Markdown twin, and JSON schemas are built cleanly", () => {
  const html = readFileSync(join(build, "docs", "analytics", "sdk-event-api.html"), "utf8");
  for (const id of ["blazium-engine", "godot-plugin", "native-sdk-unity-and-unreal", "web-sdk-phaser-and-defold", "shared-contract-tests"]) {
    assert.match(html, new RegExp(`id=["']?${id}["' >]`), `missing heading anchor #${id}`);
  }
  const twin = readFileSync(join(build, "docs", "analytics", "sdk-event-api.md"), "utf8");
  assert.ok(twin.startsWith("---\nagent:\n"));
  assert.ok(twin.includes("# Unified SDK event API"));
  const schema = JSON.parse(readFileSync(join(build, "schemas", "sdk-event-api-v1.json"), "utf8"));
  const vectors = JSON.parse(readFileSync(join(build, "schemas", "sdk-event-contract-vectors-v1.json"), "utf8"));
  assert.equal(schema.calls.length, 20);
  assert.equal(Object.keys(schema.built_in_events).length, 14);
  assert.ok(vectors.cases.length >= 14);
});

test("short readings have complete guides, source links and reachable local targets", () => {
  const index = readFileSync(join(build, "llms.txt"), "utf8");
  const urls = [...index.matchAll(/\]\(https:\/\/docs\.blazium\.games\/llms\/([\w-]+\.txt)\)/g)].map(m => m[1]);
  assert.deepEqual(urls.sort(), readdirSync(join(build, "llms")).sort());
  const full = readFileSync(join(build, "llms-full.txt"), "utf8");
  assert.ok(urls.length > 0);
  for (const file of urls) {
    const reading = readFileSync(join(build, "llms", file), "utf8");
    assert.ok(Buffer.byteLength(reading) < Buffer.byteLength(full) / 4, file);
    assert.doesNotMatch(reading, /\]\((?:\.\.?\/|#|\/)|^---\ntitle:/m);
    const sources = [...reading.matchAll(/^Source: (https:\/\/docs\.blazium\.games\/docs\/\S+)\n\n# .+/gm)];
    assert.ok(sources.length > 1, file);
    assert.equal(new Set(sources.map(m => m[1])).size, sources.length);
    for (const [, target] of reading.matchAll(/(?:Source: |\]\()(https:\/\/docs\.blazium\.games\/[^\s)]+)/g)) {
      const { pathname, hash } = new URL(target);
      const html = [join(build, pathname + ".html"), join(build, pathname, "index.html")].find(existsSync);
      if (!html) assert.ok(existsSync(join(build, pathname)), target);
      if (html && hash) {
        // The HTML minifier can remove quotes from a heading ID.
        const ids = readFileSync(html, "utf8").matchAll(/\sid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g);
        const fragment = decodeURIComponent(hash.slice(1));
        assert.ok(Array.from(ids, m => m[1] ?? m[2] ?? m[3]).includes(fragment), target);
      }
    }
  }
});

test("missing or misdirected discovery tags fail the release check", () => {
  const home = readFileSync(join(build, "index.html"), "utf8");
  const origin = "https://docs.blazium.games/";
  const query = "https://blazium.games/.well-known/docs-search?q={query}";
  const skills = "https://blazium.games/.well-known/agent-skills/index.json";
  const bad = "https://docs.blazium.games/.well-known/search?q={query}";
  assert.equal(home.split(query).length - 1, 2);
  assert.throws(() => docMarkdown(home.replace(query, bad), origin), /docs search/);
  const last = home.lastIndexOf(query);
  assert.throws(() => docMarkdown(home.slice(0, last) + bad + home.slice(last + query.length), origin), /docs search/);
  assert.throws(() => docMarkdown(home.replace(skills, "/.well-known/agent-skills/index.json"), origin), /skills index/);
});

// A marker such as [DAY OF RELEASE] stands for a fact that is known only at the release.
test("no legal page has an open marker left", () => {
  const legal = join(root, "docs", "legal");
  for (const name of readdirSync(legal).filter(name => name.endsWith(".md"))) {
    const text = readFileSync(join(legal, name), "utf8");
    assert.deepEqual(text.match(/\[[A-Z]{2,}(?: [A-Z]+)+\]/g) ?? [], [], `${name}: fill in the marker`);
  }
});
