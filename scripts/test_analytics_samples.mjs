// The samples of docs/analytics are what a new developer copies. This compares
// them with scripts/testdata, whose copies games_service sends to its real
// handlers (testdata/sdk), and with the released Godot addon and web SDK.
import assert from "node:assert/strict";
import { createHash, webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { describe, newer, url as webSdk } from "./web-sdk.mjs";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const page = name => read(`docs/analytics/${name}.md`);
const requests = file => JSON.parse(read(`scripts/testdata/${file}.json`)).requests;
const blocks = (text, lang) => [...text.matchAll(new RegExp("^```" + lang + "\\n([\\s\\S]*?)^```", "gm"))].map(m => m[1]);
const section = (text, title) => text.split(/^### /m).find(part => part.startsWith(`${title}\n`));

const docs = Object.fromEntries(requests("docs-pages").map(r => [r.id, r]));
const firstEvent = page("first-event");
const eventList = page("events");
const spec = JSON.parse(read("static/schemas/sdk-event-api-v1.json"));

const released = {
  // The live file, without a checksum: a new version must not stop other work. What the examples use is still checked.
  web: [webSdk],
  godot: ["https://raw.githubusercontent.com/blazium-games/games_plugin/49ed9581f4a76641cdd55325c9b45c392dc5531b/addons/blazium_games/blazium_games.gd", "50b75dc09dc36944938f12278efda02abfa920d2cf049f1c38b742268d2153c6"],
};

const note = text => text && console.log(`Note: ${text}`);

// Everything in want is in got. The SDK may add calls and fields.
function covers(got, want, where = "") {
  if (want === null || typeof want !== "object") return assert.deepEqual(got, want, where);
  assert.ok(got !== null && typeof got === "object" && Array.isArray(got) === Array.isArray(want), where);
  if (Array.isArray(want)) assert.equal(got.length, want.length, where);
  for (const key of Object.keys(want)) covers(got[key], want[key], `${where}.${key}`);
}

function documented(listed, declared, what) {
  assert.deepEqual(listed.filter(name => !declared.includes(name)), [], `${what}: in docs/web-sdk.md, but not in the live web SDK`);
  const missing = declared.filter(name => !listed.includes(name));
  note(missing.length ? `docs/web-sdk.md does not name these ${what}: ${missing.join(", ")}` : "");
}

const sources = new Map();
function source(name) {
  if (!sources.has(name)) sources.set(name, loadRelease(name));
  return sources.get(name);
}

async function loadRelease(name) {
  const [url, hash] = released[name];
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      assert.equal(response.status, 200, url);
      const text = await response.text();
      if (hash) assert.equal(createHash("sha256").update(text).digest("hex"), hash, url);
      return text;
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
}

function curl(text) {
  const command = blocks(text, "bash").find(b => b.startsWith("curl"));
  return {
    url: command.match(/https:\S+/)[0],
    headers: Object.fromEntries([...command.matchAll(/-H "([^:]+): ([^"]*)"/g)].map(m => [m[1].toLowerCase(), m[2]])),
    body: JSON.parse(command.match(/-d '([\s\S]*)'/)[1]),
  };
}

test("the terminal samples send the checked requests", () => {
  const first = curl(firstEvent);
  assert.equal(new URL(first.url).pathname, docs["first-event"].path);
  assert.deepEqual(first.body, docs["first-event"].body);
  assert.ok(first.headers["x-app-id"] && first.headers["x-build-id"]);

  const server = curl(page("from-your-server"));
  assert.equal(new URL(server.url).pathname, docs["from-your-server"].path);
  assert.deepEqual(server.body, docs["from-your-server"].body);
  assert.ok(server.headers["x-server-key"] && server.headers["x-build-id"]);
});

test("the Unity and Unreal samples send the same event as the terminal sample", () => {
  const [unity, cs] = blocks(section(firstEvent, "Unity"), "csharp");
  const [, level, fields] = unity.match(/LevelComplete\(("[^"]+"), ("(?:\\.|[^"\\])*")\)/);
  const [event] = docs["first-event"].body.events;
  assert.deepEqual({ level: JSON.parse(level), ...JSON.parse(JSON.parse(fields)) }, event.properties);
  const [, name, properties] = cs.match(/Send\(("[^"]+"), ("(?:\\.|[^"\\])*")\)/);
  const parts = [...cs.match(/string body = (.*);/)[1].matchAll(/"(?:\\.|[^"\\])*"|name|properties/g)].map(m => m[0]);
  const values = { name: JSON.parse(name), properties: JSON.parse(properties) };
  assert.deepEqual(JSON.parse(parts.map(p => values[p] ?? JSON.parse(p)).join("")), docs["first-event"].body);

  const [cpp] = blocks(section(firstEvent, "Unreal"), "cpp");
  const text = [...cpp.matchAll(/TEXT\(("(?:\\.|[^"\\])*")\)/g)].map(m => JSON.parse(m[1]));
  const fill = [text.find(t => t === "level_complete"), text.find(t => t.startsWith('{"level"'))];
  const body = text.find(t => t.startsWith('{"editor_test"')).replaceAll("%s", () => fill.shift());
  assert.deepEqual(JSON.parse(body), docs["first-event"].body);
  for (const code of [cs, cpp]) {
    for (const part of [docs["first-event"].path, "X-App-Id", "X-Build-Id"]) assert.ok(code.includes(part), part);
  }
});

function browser(sdk, page = {}) {
  const sent = [];
  const quiet = { log() {}, info() {}, warn() {}, error() {} };
  const window = {
    fetch: async (url, init) => { sent.push({ url: String(url), init }); return new Response('{"ok":true,"count":1}', { status: 202 }); },
    crypto: webcrypto, console: quiet, navigator: { language: "en-US" },
    location: { href: "https://game.example/", origin: "https://game.example", hostname: "game.example", protocol: "https:", search: "" },
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, addEventListener() {}, removeEventListener() {},
    TextEncoder, TextDecoder, URL, URLSearchParams, AbortController, Response, ...page,
  };
  window.window = window.self = window.parent = window.top = window;
  vm.createContext(window);
  vm.runInContext(sdk, window);
  return { bridge: window.Blazium, sent, run: code => vm.runInContext(`(async () => {\n${code}\n})()`, window) };
}

const ids = text => text.replaceAll("YOUR_GAME_ID", docs["first-event"].headers["x-app-id"]).replaceAll("YOUR_BUILD_ID", docs["first-event"].headers["x-build-id"]);
const steady = event => Object.fromEntries(Object.entries(event).filter(([key]) => !["event_id", "session_id", "client_time"].includes(key)));

test("the browser samples send the checked request, and the event list works in the web SDK", async () => {
  const sdk = await source("web");
  const [code] = blocks(section(firstEvent, "Browser game"), "js");
  const game = browser(sdk);
  await game.run(ids(code));
  const [want] = requests("web-docs-first-event");
  assert.equal(game.sent.length, 1);
  assert.equal(new URL(game.sent[0].url).pathname, want.path);
  assert.equal(game.sent[0].init.headers["X-App-Id"], want.headers["x-app-id"]);
  assert.equal(game.sent[0].init.headers["X-Build-Id"], want.headers["x-build-id"]);
  const body = JSON.parse(game.sent[0].init.body);
  assert.ok(Number.isSafeInteger(body.sent_at) && body.sent_at > 0);
  covers({ ...body, sent_at: want.body.sent_at }, { ...want.body, events: want.body.events.map(e => ({ ...steady(e), sdk_version: `blazium-web/${describe(sdk).version}` })) }, "body");

  const helper = code.slice(0, code.indexOf("await "));
  const setup = `${helper}\nawait analytics("configure", { app_id: "a", build_id: "b" });\n`;
  for (const name of Object.keys(spec.built_in_events)) {
    const list = browser(sdk);
    await list.run(`${setup}${blocks(section(eventList, name), "js")[0]}\nawait analytics("flush");`);
    const [event] = JSON.parse(list.sent[0].init.body).events;
    assert.equal(event.event, name);
    const { properties } = JSON.parse(blocks(section(eventList, name), "json")[0]);
    for (const [field, value] of Object.entries(properties)) assert.deepEqual(event[field], value, `${name}.${field}`);
  }

  const launch = browser(sdk);
  await launch.run(`const performance = { now: () => 1800.4 };\n${setup}${blocks(page("launch-events"), "js")[0]}\nawait analytics("flush");`);
  assert.deepEqual(launch.sent.flatMap(s => JSON.parse(s.init.body).events).map(e => [e.event, e.ms]), [["session_start", undefined], ["boot_ok", 1800]]);
});

test("a new web SDK gives a note and not an error", async () => {
  const sdk = await source("web");
  note(newer(sdk));
  assert.equal(newer("var VERSION = '9.0.0';", describe("var VERSION = '9.0.0';")), "");
  assert.match(newer("var VERSION = '9.0.0';"), /\(9\.0\.0\).*npm run refresh:web-sdk/);
  assert.throws(() => covers({ a: 1 }, { b: 1 }));
  assert.throws(() => covers({ a: [1] }, { a: [2] }));
  covers({ a: [{ b: 1, added: 2 }] }, { a: [{ b: 1 }] });
  assert.throws(() => documented(["gone"], ["new"], "calls"));
});

test("Web SDK reference matches the player API, dispatch names, payloads and events", async () => {
  const sdk = await source("web");
  const text = read("docs/web-sdk.md");
  const names = line => [...line.matchAll(/`([^`]+)`/g)].map(m => m[1]);
  const rows = text.split("\n").filter(line => line.startsWith("| `"));
  const methods = rows.flatMap(row => names(row.split("|")[1]));
  const dispatch = sdk.slice(sdk.indexOf("async function dispatch("));
  const routes = [...dispatch.matchAll(/case '([\w.]+\.[\w.]+)':/g)].map(m => m[1]);
  assert.equal(methods.length, 34);
  documented(methods, routes, "calls");
  const shortCalls = text.split("\n").find(line => line.startsWith("`hub`,"));
  const [namespaces, actions] = shortCalls.split(" are `GET`")[0].split("`namespace.action`. ");
  for (const [name, section] of [["NS", namespaces], ["GET_ACTIONS", actions]]) {
    const declared = sdk.split(`var ${name} = { `)[1].split(" };")[0];
    documented(names(section), declared.split(", ").map(item => item.split(":")[0]), name);
  }
  assert.ok(shortCalls.includes("`social.setPresence`") && sdk.includes("action !== 'setPresence'"));
  const authRow = rows.find(row => row.startsWith("| `auth.getState`"));
  const authSource = dispatch.split("case 'auth.getState':")[1].split("case 'auth.logout':")[0];
  for (const field of names(authRow).slice(1).flatMap(value => value.match(/\w+/g))) {
    assert.ok(authSource.includes(field), field);
  }
  const start = rows.find(row => row.startsWith("| `lifecycle.gameplayStart`"));
  assert.equal(names(start)[1], "mode");
  assert.ok(dispatch.includes("mode: str(params.mode)"));
  const events = names(text.split("## Events\n")[1].split("`getInitDataJson")[0]);
  assert.equal(events.length, 16);
  for (const name of events) assert.ok(sdk.includes("'" + name + "'"), name);

  const { bridge, sent } = browser(sdk);
  assert.equal(bridge.version, describe(sdk).version);
  const calls = names(text.split(" exposes ")[1].split("`paramsJson`")[0]);
  assert.deepEqual(calls, ["version", "godotCall(method, paramsJson, callback)", "godotOnEvent(callback)", "getInitDataJson()", "getServerNowMs()"]);
  for (const signature of calls.slice(1)) {
    const [, name, params] = signature.match(/^(\w+)\((.*)\)$/);
    assert.equal(bridge[name].length, params ? params.split(",").length : 0, name);
  }
  const received = [];
  bridge.godotOnEvent((name, data) => received.push([name, JSON.parse(data)]));
  const call = (method, params = {}) => new Promise(resolve => {
    bridge.godotCall(method, params, body => resolve(JSON.parse(body)));
  });
  const auth = await call("auth.getState", "{}");
  assert.equal(auth.data.guest, true);
  assert.equal(auth.data.signed_in, false);
  assert.ok(received.some(([name]) => name === "ready"));
  assert.ok(JSON.parse(bridge.getInitDataJson()).game);
  assert.ok(Math.abs((await call("time.now")).data.server_now_ms - bridge.getServerNowMs()) < 1000);
  assert.ok((await call("lifecycle.gameplayStart", { mode: "story" })).ok);
  assert.ok((await call("lifecycle.gameplayStop")).ok);
  for (const method of ["auth.promptSignIn", "host.requestFullscreen"]) {
    assert.equal((await call(method)).error.code, "NO_HOST");
  }

  // The bridge forwards the bug fields to the player. Mirror its request keys
  // here and inspect the actual body without contacting the service.
  const report = { message: "sample", log: "log", screenshot: "data:image/png;base64,AA==", engine: "custom",
    report_id: "0123456789abcdef", build_id: "test-build", session_id: "test-session" };
  const fields = names(rows.find(row => row.startsWith("| `bugs.report`")).split(" takes ")[1].split(". Use")[0]);
  assert.deepEqual(fields, Object.keys(report));
  await call("bugs.report", report);
  const request = sent.find(s => s.url === "/blazium/bug");
  assert.equal(request.init.method, "POST");
  covers(JSON.parse(request.init.body), report, "bug report");
});

test("the SDK event and error-report examples work with the deployed web bridge", async () => {
  const sdk = await source("web");
  const helper = blocks(section(firstEvent, "Browser game"), "js")[0].split("await ")[0];
  const actions = page("sdk-event-api").split("### Idiomatic names by language")[1].split("###")[0];
  const methods = [...actions.matchAll(/^\| `[^|]+.*\| `(\w+)` \|$/gm)].map(m => m[1]);
  assert.equal(methods.length, 20);
  for (const method of methods) assert.ok(sdk.includes("case '" + method + "':"), method);
  const [sample] = blocks(page("sdk-event-api"), "js");
  const setup = helper + 'await analytics("configure", { app_id: "a", build_id: "b", require_consent: true });\n';
  const game = browser(sdk);
  await game.run(setup + sample + 'await analytics("flush");');
  const events = game.sent.flatMap(s => JSON.parse(s.init.body).events);
  assert.deepEqual(events.map(e => e.event), ["level_complete", "ui_action"]);
  assert.equal(events[0].level, "w1-3");
  assert.equal(events[0].score, 120);
  assert.equal(events[0].seconds, 48);
  assert.equal(events[1].name, "screen_view");
  assert.equal(events[1].screen, "inventory");

  const calls = text => [...text.matchAll(/`(window\.Blazium\.godotCall\([^`]+\))`/g)].map(match => match[1]);
  const switches = calls(read("docs/script-errors.md"));
  assert.equal(switches.length, 3);
  for (const code of switches) {
    let stopped = false;
    const frame = browser(sdk, { blaziumErrorReports: { off() { stopped = true; } } });
    await frame.run(setup + code + '; await analytics("getState");');
    assert.ok(stopped, code);
  }
  const [configure] = calls(page("sdk-event-api"));
  const preview = browser(sdk);
  await preview.run(`${helper}
    await analytics("configure", { app_id: "a", build_id: "b" });
    ${configure};
    await analytics("levelStart", { level: "one" });
    await analytics("flush");`);
  assert.equal(JSON.parse(preview.sent[0].init.body).editor_test, true);
});

test("the browser consent sample sends only after yes", async () => {
  const sdk = await source("web");
  const helper = blocks(section(firstEvent, "Browser game"), "js")[0].split("await ")[0];
  const [sample] = blocks(page("consent"), "js");
  const parts = {};
  const document = { querySelector: id => (parts[id] ??= { opened: 0, showModal() { this.opened++; }, close() {} }) };
  const game = browser(sdk, { document });
  const finish = 'await analytics("levelComplete", { level: "1-1" });\nawait analytics("flush");';
  await game.run(`${helper}\n${sample}\n${finish}`);
  assert.equal(parts["#ask"].opened, 1);
  assert.equal(game.sent.length, 0, "nothing is sent before the answer");
  await parts["#no"].onclick();
  await game.run(`${helper}\n${finish}`);
  assert.equal(game.sent.length, 0, "nothing is sent after no");
  await parts["#yes"].onclick();
  await game.run(`${helper}\n${finish}`);
  assert.equal(game.sent.length, 1);
});

// The text between the bracket at start and the one that closes it.
function inside(text, start) {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if ("([{".includes(text[i])) depth++;
    if (")]}".includes(text[i]) && --depth === 0) return text.slice(start + 1, i);
  }
}

function count(args) {
  if (!args.trim()) return 0;
  let depth = 0, parts = 1;
  for (const char of args.replace(/"[^"]*"/g, "x")) {
    if ("([{".includes(char)) depth++;
    if (")]}".includes(char)) depth--;
    if (char === "," && depth === 0) parts++;
  }
  return parts;
}

test("the event list has every built-in event with its fields", () => {
  const known = /^`([a-z_]+)`$/;
  const names = eventList.split("## Events\n")[1].split(/^### /m).slice(1).map(part => part.split("\n")[0]);
  assert.deepEqual([...names].sort(), Object.keys(spec.built_in_events).sort());
  for (const [name, { required, optional }] of Object.entries(spec.built_in_events)) {
    const rows = section(eventList, name).split("\n").map(line => line.split("|").map(cell => cell.trim())).filter(cells => known.test(cells[1] ?? ""));
    const fields = Object.fromEntries(rows.map(cells => [cells[1].match(known)[1], cells[3]]));
    assert.deepEqual(fields, Object.fromEntries([...Object.keys(required).map(f => [f, "Yes"]), ...Object.keys(optional).map(f => [f, "No"])]), name);
    const sample = JSON.parse(blocks(section(eventList, name), "json")[0]);
    assert.equal(sample.event, name);
    for (const field of Object.keys(sample.properties)) assert.ok(field in fields, `${name}.${field}`);
    for (const field of Object.keys(required)) assert.ok(field in sample.properties, `${name}.${field}`);
  }
});

test("the Godot samples only use what the released addon has", async () => {
  const addon = await source("godot");
  const pages = ["first-event", "events", "launch-events", "consent"].map(page).join("\n");
  const code = blocks(pages, "gdscript").join("\n");
  const used = new Set([...code.matchAll(/(?<!\.)\bblazium\.([a-z_]+)/g)].map(m => m[1]));
  assert.ok(used.size > 15);
  for (const name of used) assert.ok(new RegExp(`^(func|signal|var) ${name}\\b`, "m").test(addon), name);
  let calls = 0;
  for (const call of code.matchAll(/(?<!\.)\bblazium\.([a-z_]+)\(/g)) {
    const args = inside(code, call.index + call[0].length - 1);
    const signature = inside(addon, addon.search(new RegExp(`^func ${call[1]}\\(`, "m")) + `func ${call[1]}`.length);
    const optional = (signature.match(/=/g) ?? []).length;
    assert.ok(count(args) <= count(signature) && count(args) >= count(signature) - optional, `${call[1]}(${args}) and ${signature}`);
    calls++;
  }
  assert.ok(calls > 15);
});
