// Compiles every GDScript sample of the docs with the released addon, in Godot
// and in Blazium Engine, and runs the ones that send events against a local
// receiver. It finds wrong names, types and arguments.
//
// node --test scripts/test_godot_samples.mjs   (needs git and unzip on Linux)
// GODOT and BLAZIUM can name an engine that is already on the computer.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

// The releases that the docs describe. Change them together with the pages.
const ADDON = { tag: "v1.13.0", commit: "701d57e" };
const ENGINES = {
  godot: {
    url: "https://github.com/godotengine/godot/releases/download/4.8-stable/Godot_v4.8-stable_linux.x86_64.zip",
    hash: ["sha512", "3b56f9fe8f0ea24c9af9ed820d6f7897664aef4aa0fba5fa8cfc2ed6022782bba1a7a1ca69b940e680b0e942b3e154c651db1609c9eb9c96f31f2fad8352193b"],
  },
  blazium: {
    url: "https://github.com/blazium-games/blazium/releases/download/v0.9.182/BlaziumEditor_v0.9.182_linux.x86_64.zip",
    hash: ["sha256", "532fb4d40c49711d9f7c2bd621276fca8093a6d3760256a7c580909044ba2994"],
  },
};
const GAME = "11111111-1111-4111-8111-111111111111";
const BUILD = "22222222-2222-4222-8222-222222222222";
const API = "https://api.blazium.online/api/v1";

const docs = fileURLToPath(new URL("../docs/", import.meta.url));
let dir;
before(() => {
  dir = mkdtempSync(join(tmpdir(), "godot-samples-"));
  execFileSync("git", ["-c", "advice.detachedHead=false", "clone", "-q", "--depth", "1", "--branch", ADDON.tag, "https://github.com/blazium-games/games_plugin.git", join(dir, "plugin")]);
  assert.ok(execFileSync("git", ["-C", join(dir, "plugin"), "rev-parse", "HEAD"], { encoding: "utf8" }).startsWith(ADDON.commit), `${ADDON.tag} moved`);
});
after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));

async function engine(name) {
  const own = process.env[name.toUpperCase()];
  if (own) return own;
  const { url, hash: [kind, want] } = ENGINES[name];
  const reply = await fetch(url, { signal: AbortSignal.timeout(180000) });
  assert.equal(reply.status, 200, url);
  const data = Buffer.from(await reply.arrayBuffer());
  assert.equal(createHash(kind).update(data).digest("hex"), want, url);
  const folder = join(dir, `${name}-engine`);
  mkdirSync(folder);
  writeFileSync(join(folder, "engine.zip"), data);
  execFileSync("unzip", ["-q", join(folder, "engine.zip"), "-d", folder]);
  const file = readdirSync(folder, { recursive: true }).map(String).find(f => /x86_64$|linux.*64bit$/i.test(f));
  assert.ok(file, `no program in ${url}`);
  chmodSync(join(folder, file), 0o755);
  return join(folder, file);
}

function samples() {
  const found = [];
  for (const file of readdirSync(docs, { recursive: true }).map(f => f.replaceAll("\\", "/")).filter(f => /\.mdx?$/.test(f)).sort()) {
    const text = readFileSync(join(docs, file), "utf8").replaceAll("\r\n", "\n");
    for (const match of text.matchAll(/^```gdscript[^\n]*\n([\s\S]*?)^```/gm)) {
      found.push({ name: `docs/${file}:${text.slice(0, match.index).split("\n").length + 1}`, code: match[1] });
    }
  }
  return found;
}

// These need the classes of Blazium Engine. All others must work in both.
const needsBlazium = code => /\b(Analytics|CrashReporter|TelemetryConsentDialog|Poki|CrazyGames|Newgrounds|GameDistribution|Playgama|YouTube|Discord|Telegram|Meta)\b|\bBlaziumGames\.(web_call|bug_report)_finished\b/.test(code);

// A sample is a whole script, some functions, or some lines of a function.
function wrap(code) {
  code = code.replaceAll("$BlaziumGames.", "blazium.");
  if (/^extends /m.test(code)) return code;
  const head = [
    "extends Node",
    ...(/\blives\b/.test(code) ? ["var lives := 0"] : []),
    ...(/\bblazium\./.test(code) ? ['const Games := preload("res://addons/blazium_games/blazium_games.gd")', "var blazium: Games"] : []),
  ].join("\n");
  if (/^func /m.test(code)) return `${head}\n${code}`;
  return `${head}\nfunc sample() -> void:\n${code.replace(/^(?=.)/gm, "\t")}`;
}

// A project with the addon, as somebody has it after turning on the plugin.
function project(name, blazium, api) {
  const folder = join(dir, name);
  mkdirSync(folder);
  cpSync(join(dir, "plugin", "addons"), join(folder, "addons"), { recursive: true });
  const main = join(folder, "addons", "blazium_games", "blazium_games.gd");
  let code = readFileSync(main, "utf8");
  assert.ok(code.startsWith("class_name BlaziumGames\n") && code.includes(API));
  if (blazium) code = `#${code}`; // The plugin does this in Blazium Engine.
  if (api) code = code.replaceAll(API, api);
  writeFileSync(main, code);
  const portal = samples().find(s => s.code.includes("## Ads, scores and the player's name on web game portals"));
  assert.ok(portal, "the Portal sample");
  writeFileSync(join(folder, "portal.gd"), portal.code);
  const legends = samples().find(s => s.code.includes("## Connects the game to Legends of Learning."));
  assert.ok(legends, "the Legends sample");
  writeFileSync(join(folder, "legends.gd"), legends.code);
  writeFileSync(join(folder, "main.tscn"), '[gd_scene load_steps=2 format=3]\n[ext_resource type="Script" path="res://main.gd" id="1"]\n[node name="Main" type="Node"]\nscript = ExtResource("1")\n');
  writeFileSync(join(folder, "project.godot"), `config_version=5\n[application]\nconfig/name="Docs samples"\nrun/main_scene="res://main.tscn"\n[autoload]\nPortal="*res://portal.gd"\nLegends="*res://legends.gd"\n[blazium]\ngame/game_uid="${GAME}"\ngame/build_id="${BUILD}"\n`);
  return folder;
}

function run(program, folder, ...args) {
  const home = join(dir, "home");
  const env = { ...process.env, HOME: home, APPDATA: home, LOCALAPPDATA: home, XDG_DATA_HOME: home, XDG_CONFIG_HOME: home, XDG_CACHE_HOME: home };
  return new Promise((resolve, reject) => {
    const child = spawn(program, ["--headless", "--path", folder, ...args], { env, timeout: 120000 });
    let out = "";
    child.stdout.on("data", d => (out += d));
    child.stderr.on("data", d => (out += d));
    child.on("error", reject);
    child.on("close", code => resolve({ code, out }));
  });
}

for (const name of Object.keys(ENGINES)) {
  test(`the GDScript samples work in ${name}`, async t => {
    const program = await engine(name);
    const found = samples().filter(s => name === "blazium" || !needsBlazium(s.code));
    assert.ok(found.length >= 20, `only ${found.length} samples found`);

    await t.test("they compile", async () => {
      const folder = project(`${name}-compile`, name === "blazium");
      found.forEach((s, i) => writeFileSync(join(folder, `sample${i}.gd`), wrap(s.code)));
      writeFileSync(join(folder, "main.gd"), `extends Node\nfunc _ready() -> void:\n\tfor i in ${found.length}:\n\t\tvar script: GDScript = load("res://sample%d.gd" % i)\n\t\tprint("SAMPLE ", i, " ", script != null and script.can_instantiate())\n\tget_tree().quit()\n`);
      await run(program, folder, "--import");
      const { out } = await run(program, folder);
      const bad = found.filter((s, i) => !new RegExp(`^SAMPLE ${i} true\\r?$`, "m").test(out));
      assert.deepEqual(bad.map(s => s.name), [], out.replace(/^SAMPLE \d+ true\r?\n/gm, ""));
    });

    await t.test("the first event and the launch events arrive", async () => {
      const got = [];
      const server = createServer((request, reply) => {
        let body = "";
        request.on("data", d => (body += d)).on("end", () => {
          if (!request.url.endsWith("/public/events")) return reply.writeHead(404).end();
          const { events } = JSON.parse(body);
          got.push(...events.map(e => ({ ...e, app: request.headers["x-app-id"], build: request.headers["x-build-id"] })));
          reply.writeHead(202, { "Content-Type": "application/json" }).end(JSON.stringify({ ok: true, count: events.length, inserted: events.length, rejected: [] }));
        });
      });
      await new Promise(done => server.listen(0, "127.0.0.1", done));
      try {
        const api = `http://127.0.0.1:${server.address().port}/api/v1`;
        const first = found.find(s => s.name.startsWith("docs/analytics/first-event.md"));
        const launch = found.find(s => s.name.startsWith("docs/analytics/launch-events.md") && s.code.includes("func start_after_consent"));
        const folder = project(`${name}-run`, name === "blazium", api);
        writeFileSync(join(folder, "first.gd"), first.code);
        writeFileSync(join(folder, "launch.gd"), launch.code.replace(API, api).replace("<game uid>", GAME).replace("<build_id>", BUILD));
        writeFileSync(join(folder, "main.gd"), 'extends Node\nfunc _ready() -> void:\n\tadd_child(load("res://first.gd").new())\n\tvar launch: Node = load("res://launch.gd").new()\n\tadd_child(launch)\n\tawait launch.start_after_consent()\n\tawait get_tree().create_timer(3.0).timeout\n\tlaunch.quit_game()\n');
        await run(program, folder, "--import");
        const { out } = await run(program, folder);
        assert.match(out, /^Accepted: 1\r?$/m, "the page says that the Output panel shows this");
        assert.ok(got.every(e => e.app === GAME && e.build === BUILD), "both IDs arrive");
        const event = kind => got.find(e => e.event === kind) ?? assert.fail(`${kind} did not arrive\n${out}`);
        assert.equal(event("level_complete").properties.level, "1-1");
        assert.equal(event("level_complete").properties.score, 120);
        for (const kind of ["session_start", "boot_ok", "session_end", "quit"]) assert.match(event(kind).install_id, /^[0-9a-f]{32}$/, kind);
        assert.ok(Number.isInteger(event("boot_ok").ms) && Number.isInteger(event("session_end").seconds));
      } finally {
        server.close();
      }
    });
  });
}
