import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const source = readFileSync(
  new URL("../.github/workflows/propagate-discovery.yml", import.meta.url),
  "utf8",
).replaceAll("\r\n", "\n");
const [checks, refresh] = source.split(/^  refresh:\n/m);
const [header, ...steps] = refresh.split(/^      - /m);

test("only master can run the publishing job", () => {
  assert.match(header, /^    if: github\.ref == 'refs\/heads\/master'$/m);
  assert.match(header, /^    needs: test$/m);
  assert.doesNotMatch(checks + header, /secrets\.|BOT_TOKEN|GH_TOKEN/);
});

test("the generator and tests have no bot credential", () => {
  const secretSteps = steps.filter(step => step.includes("secrets."));
  assert.deepEqual(secretSteps.map(step => step.split("\n")[0]), [
    "name: Require bot token",
    "uses: actions/checkout@v4",
    "name: Open or update PR",
  ]);
  for (const step of secretSteps) assert.doesNotMatch(step, /\b(node|npm)\b.*\.mjs\s+--/);
  const generate = steps.find(step => step.startsWith("name: Regenerate\n"));
  assert.ok(generate);
  assert.doesNotMatch(generate, /token:|env:|BOT_TOKEN|GH_TOKEN|secrets\./);
});

test("no checkout leaves credentials behind and only the push authenticates Git", () => {
  const checkouts = source.split(/^      - /m).filter(step => step.startsWith("uses: actions/checkout@"));
  assert.equal(checkouts.length, 3);
  for (const step of checkouts) assert.match(step, /^          persist-credentials: false$/m);
  const push = steps.find(step => step.startsWith("name: Open or update PR\n"));
  assert.match(push, /credential\.helper=!gh auth git-credential/);
  assert.match(push, /push --force-with-lease origin "\$BRANCH"/);
});
