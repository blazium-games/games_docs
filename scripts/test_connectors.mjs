import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {outputs, validate} from "./connectors.mjs";

const data = JSON.parse(readFileSync(new URL("../connectors.json", import.meta.url)));
const day = 86400000;
const start = Date.parse(data.agents[0].checked);

test("every setup has its own dated anchor and command", () => {
  validate(data);
  const files = outputs(data);
  for (const a of data.agents) {
    assert.ok(files["docs/connectors.md"].includes("{/* #" + a.id + " */}"));
    assert.ok(files["README.md"].includes("/connectors#" + a.id + ")"));
    for (const command of [a.hostedCommand, a.editorCommand].filter(Boolean)) {
      assert.ok(files["docs/connectors.md"].includes("\n" + command + "\n"));
    }
  }
  assert.ok(!files["static/llms.txt"].includes("mcp.blazium.games/mcp\n"));
});

test("duplicate, missing, unreviewed or mismatched agent entries fail verification", () => {
  for (const change of [
    a => a.pop(),
    a => a.push(a[0]),
    a => { a[0].checked = "1970-01-01"; },
    a => { a[0].checked = "invalid"; },
    a => { a[0].checkedWith = ""; },
    a => { a[0].cli.id = "other"; },
    a => { a[0].editorCommand = ""; },
  ]) {
    const copy = structuredClone(data);
    change(copy.agents);
    assert.throws(() => validate(copy));
  }
});

test("the review window allows 90 calendar days and rejects the next day", () => {
  const copy = structuredClone(data);
  for (const a of copy.agents) a.checked = data.agents[0].checked;
  validate(copy, start + 90 * day);
  assert.throws(() => validate(copy, start + 91 * day), /within 90 days/);
});

test("an omitted skill or a broken pack fails verification", () => {
  const copy = structuredClone(data);
  copy.packs["blazium-games"].pop();
  assert.throws(() => validate(copy));
});
