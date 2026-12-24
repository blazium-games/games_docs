import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {outputs, siteProfiles, validate} from "./connectors.mjs";

const data = JSON.parse(readFileSync(new URL("../connectors.json", import.meta.url)));
const day = 86400000;
const start = Date.parse(data.agents[0].checked);

test("the website receives only the public profile fields in the order used by its checker", () => {
  const catalog = structuredClone(data);
  catalog.agents[0].privateNote = "omit this";
  delete catalog.agents[1].checkedWith;
  const keys = ["id", "name", "docs", "checked", "status", "oauth", "setup", "limits", "hostedCommand"];
  const agents = catalog.agents.map(a => ({
    ...Object.fromEntries(keys.map(key => [key, a[key]])),
    checkedWith: a.checkedWith || "",
  }));
  const bytes = siteProfiles(catalog);
  assert.equal(bytes, JSON.stringify({ servers: catalog.servers, agents, packs: catalog.packs }, null, 2) + "\n");
  catalog.agents[0].editorTip += " Local change.";
  assert.equal(siteProfiles(catalog), bytes);
  catalog.agents[0].limits += " New published limit.";
  assert.notEqual(siteProfiles(catalog), bytes);
});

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

test("review dates must exist on the calendar, including in leap years", () => {
  const copy = structuredClone(data);
  const review = (date, now) => {
    for (const agent of copy.agents) agent.checked = date;
    validate(copy, Date.parse(now));
  };
  review("2028-02-29", "2028-03-01");
  for (const [date, now] of [
    ["2027-02-29", "2027-03-01"],
    ["2028-02-30", "2028-03-01"],
    ["2026-11-31", "2026-12-01"],
  ]) {
    assert.throws(() => review(date, now), /valid calendar date/);
  }
});

test("an omitted skill or a broken pack fails verification", () => {
  const copy = structuredClone(data);
  copy.packs["blazium-games"].pop();
  assert.throws(() => validate(copy));
});
