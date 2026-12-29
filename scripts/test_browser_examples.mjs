// These snippets are separate from the play-page SDK. Exercise their public
// callbacks and fallback behaviour without a third-party account or network.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

function scripts(page) {
  const text = readFileSync(new URL(`../docs/${page}.md`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
  const blocks = text.matchAll(/^ *```(js|html)\b[^\n]*\n([\s\S]*?)^ *```/gm);
  return [...blocks].flatMap(([, lang, block]) => lang === "js" ? [block] :
    [...block.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(code => code.trim()));
}

test("the signed webhook sample accepts the original body only", async () => {
  const [code] = scripts("crash-reporting");
  const { isFromBlazium } = await import("data:text/javascript," + encodeURIComponent(code));
  const now = Math.floor(Date.now() / 1000);
  const body = Buffer.from('{"action":"sample"}');
  const signature = createHmac("sha256", "fixture").update(now + ".").update(body).digest("hex");
  const header = `t=${now},v1=${signature}`;
  assert.equal(isFromBlazium(header, body, "fixture"), true);
  assert.equal(isFromBlazium(header, Buffer.from("{}"), "fixture"), false);
});

test("the meeting examples wait for Zoom and Teams", async () => {
  const [zoom, teams] = scripts("web-meeting-apps");
  const events = [];
  const frame = {
    zoomSdk: { config: async ({ capabilities }) => events.push(...capabilities) },
    microsoftTeams: { app: { initialize: async () => events.push("start"), notifySuccess: () => events.push("ready") } },
    console: { log() {}, error: assert.fail },
  };
  await vm.runInNewContext(zoom, frame);
  await vm.runInNewContext(teams, frame);
  assert.deepEqual(events, ["getRunningContext", "start", "ready"]);
});

test("TV back sends an Escape key pair, and the redirect opens the game", () => {
  const [keys, redirect] = scripts("headsets-and-tv");
  const events = [], listeners = {};
  const tv = {
    addEventListener(name, handler) { listeners[name] = handler; },
    KeyboardEvent: class { constructor(type, options) { this.type = type; this.key = options.key; } },
    document: { getElementById: id => id === "canvas" && { dispatchEvent: e => events.push([e.type, e.key]) } },
    location: { replace: url => events.push(url) },
  };
  vm.runInNewContext(keys, tv);
  for (const keyCode of [70, 461, 10009]) listeners.keydown({ keyCode, preventDefault() {}, stopImmediatePropagation() {} });
  const pair = [["keydown", "Escape"], ["keyup", "Escape"]];
  vm.runInNewContext(redirect, tv);
  assert.deepEqual(events, [...pair, ...pair, "https://example.com/my-game/index.html"]);
});

test("the learning game forwards messages from its parent and replies", () => {
  const [code] = scripts("legends-of-learning");
  const listeners = {}, events = [];
  const parent = { postMessage: ({ message, payload }) => events.push([message, payload]) };
  const window = { parent, addEventListener(name, fn) { listeners[name] = fn; } };
  vm.runInNewContext(code, { window });
  const data = { messageName: "start", payload: { level: 1 } };
  listeners.message({ source: {}, data });
  listeners.message({ source: parent, data });
  window.legends.listen((...args) => events.push(args));
  window.legends.send("score", 42);
  assert.deepEqual(events, [["start", '{"level":1}'], ["score", 42]]);
});

test("all six portal adapters finish an ad without a reward when no provider loads", async () => {
  const adapters = scripts("web-portals");
  assert.equal(adapters.length, 6);
  for (const code of adapters) {
    const events = [];
    const frame = {
      document: { addEventListener() {} }, addEventListener() {}, console: { error() {} },
      setTimeout(fn, delay, ...args) { if (!delay) fn(...args); }, clearTimeout() {},
    };
    frame.window = frame.parent = frame;
    vm.runInNewContext(code, frame);
    frame.portal.listen((...args) => events.push(args));
    frame.portal.signIn();
    frame.portal.score("test", 42);
    await frame.portal.ad(true);
    assert.deepEqual(events, [["ad_finished", false]]);
  }
});
