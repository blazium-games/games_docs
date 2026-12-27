import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const read = name => readFileSync(new URL(`../static/lesson-kit/starter/${name}`, import.meta.url), "utf8");

// Play a short student map through the same keyboard handler as the offline game.
function play(rows) {
  const elements = Object.fromEntries(["board", "title", "count", "status", "problem", "controls", "again"]
    .map(id => [id, { hidden: id === "problem", addEventListener() {} }]));
  const noop = () => {};
  elements.board.getContext = () => ({ fillRect: noop, beginPath: noop, arc: noop, fill: noop });
  const keys = {};
  const document = {
    getElementById: id => elements[id],
    querySelectorAll: () => [],
    addEventListener(type, handler) { keys[type] = handler; },
  };
  const level = read("level.js").replace(/const MAP = \[[\s\S]*?\];/, () => `const MAP = ${JSON.stringify(rows)};`);
  const context = vm.createContext({ document, clearInterval: noop });
  vm.runInContext(level, context);
  vm.runInContext(read("game.js"), context);
  const press = key => keys.keydown({key, preventDefault: noop});
  return { ...elements, press };
}

test("the locked door warning clears when leaving and returns with the current count", () => {
  const { press, status, count } = play(["S.EL.L"]);
  const hint = status.textContent;
  press("ArrowRight");
  press("ArrowRight");
  assert.match(status.textContent, /Lanterns to light: 2/);
  press("ArrowUp");
  assert.match(status.textContent, /locked/); // A wall kept us at the door.
  press("ArrowRight");
  assert.equal(status.textContent, hint);
  press("ArrowLeft");
  assert.match(status.textContent, /Lanterns to light: 1/);
  for (let i = 0; i < 3; i++) press("ArrowRight");
  assert.equal(count.textContent, "Lanterns: 2 of 2.");
  assert.doesNotMatch(status.textContent, /locked/);
  for (let i = 0; i < 3; i++) press("ArrowLeft");
  assert.match(status.textContent, /play again/);
  press("r");
  assert.equal(status.textContent, hint);
  assert.equal(count.textContent, "Lanterns: 0 of 2.");
});

test("a mistyped row shows the correction without leaving inactive controls", () => {
  const { board, controls, problem } = play(["S.E", "##"]);
  assert.equal(problem.hidden, false);
  assert.match(problem.textContent, /Row 2/);
  assert.equal(board.hidden, true);
  assert.equal(controls.hidden, true);
});
