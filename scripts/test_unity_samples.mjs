// Compiles every C# sample of the docs against the released Unity package and
// its small stand-ins for the Unity classes. It finds wrong names and types. It
// does not replace a build in the Unity editor.
//
// node --test scripts/test_unity_samples.mjs   (needs git and the .NET SDK)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// The release that the docs describe. Change both together with the pages.
const TAG = "v2.11.1";
const COMMIT = "0937931";

const docs = fileURLToPath(new URL("../docs/", import.meta.url));

function samples() {
  const found = [];
  for (const file of readdirSync(docs, { recursive: true }).map(f => f.replaceAll("\\", "/")).filter(f => /\.mdx?$/.test(f)).sort()) {
    const text = readFileSync(join(docs, file), "utf8").replaceAll("\r\n", "\n");
    for (const match of text.matchAll(/^( *)```(?:csharp|cs|c#)(?: [^\n]*)?\n([\s\S]*?)^ *```/gm)) {
      const line = text.slice(0, match.index).split("\n").length + 1;
      found.push({ name: `docs/${file}`, line, code: match[2] });
    }
  }
  return found;
}

// A sample is a whole file, some methods, or some lines of a method.
function wrap({ name, line, code }, index) {
  const source = `#line ${line} "${name}"\n${code}\n#line default\n`;
  const using = "using System.Collections; using Blazium.Games; using UnityEngine;\n";
  if (/^\s*(public |internal )?(sealed |static )*class /m.test(code)) return `namespace DocsSample${index} {\n${source}}\n`;
  if (/^(public |private )?[\w.]+ \w+\([^;]*\)\s*\n?\{/m.test(code)) return `namespace DocsSample${index} { ${using}public class Sample : MonoBehaviour {\n${source}} }\n`;
  const returns = /\byield return\b/.test(code) ? "IEnumerator" : "void";
  return `namespace DocsSample${index} { ${using}public class Sample : MonoBehaviour { ${returns} Run() {\n${source}} } }\n`;
}

test("no page tells a game to create a lobby with a type of its own", () => {
  // The lobby server takes an empty text or the type that is set for the game.
  for (const name of readdirSync("docs", { recursive: true }).filter(file => file.endsWith(".md"))) {
    const text = readFileSync(join("docs", name), "utf8");
    assert.doesNotMatch(text, /CreateLobby\((TEXT\()?"[^"]|create_lobby\([^)\n]*"(?!relay"|scripted")[^"\n]+"\)|type `public`|passes `public`/, name);
  }
});

test("the C# samples compile with the released Unity package", () => {
  const found = samples();
  assert.ok(found.length >= 10, `only ${found.length} samples found`);
  const dir = mkdtempSync(join(tmpdir(), "unity-samples-"));
  try {
    const repo = join(dir, "games_unity");
    execFileSync("git", ["-c", "advice.detachedHead=false", "clone", "-q", "--depth", "1", "--branch", TAG, "https://github.com/blazium-games/games_unity.git", repo], { env: { ...process.env, GIT_LFS_SKIP_SMUDGE: "1" } });
    assert.ok(execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).startsWith(COMMIT), `${TAG} moved`);
    // The project of the package compiles everything under Samples~.
    mkdirSync(join(repo, "Samples~", "Docs"), { recursive: true });
    found.forEach((sample, i) => writeFileSync(join(repo, "Samples~", "Docs", `Sample${i}.cs`), wrap(sample, i)));
    const build = spawnSync("dotnet", ["build", join(repo, "tests", "UnityCompile"), "-nologo", "-v", "q", "-p:UnityPlatform=UNITY_STANDALONE_WIN"], { encoding: "utf8", timeout: 300000 });
    if (build.error) throw build.error;
    const errors = [...new Set((build.stdout + build.stderr).split("\n").filter(l => /error/i.test(l)).map(l => l.trim()))];
    assert.equal(build.status, 0, errors.join("\n") || build.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  }
});
