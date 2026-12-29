// The docs tests run our examples in the web SDK that is live. This file knows
// which version somebody last compared with the docs, scripts/web-sdk.json.
// `npm run refresh:web-sdk` writes the live one there.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const url = "https://ee5fb7bf-cdcf-40cb-9aed-e3e4fe7083ed.play.blazium.online/blazium-sdk.js";
const file = new URL("web-sdk.json", import.meta.url);

export const describe = text => ({
  version: text.match(/\bVERSION = '([^']+)'/)?.[1] ?? "unknown",
  sha256: createHash("sha256").update(text).digest("hex"),
});

// Empty when the docs were compared with this file. A new one is no error: the tests show whether the examples still work.
export function newer(text, known = JSON.parse(readFileSync(file, "utf8"))) {
  const live = describe(text);
  if (live.sha256 === known.sha256) return "";
  return `The live web SDK (${live.version}) is not the file that was last compared with the docs (${known.version}). ` +
    "Compare docs/web-sdk.md with the change in games_player, then run: npm run refresh:web-sdk";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const text = await response.text();
  if (process.argv.includes("--check")) {
    // A yellow note on the pull request. GitHub wants it at the start of a line, so the tests cannot write it.
    const note = newer(text);
    console.log(note ? `${process.env.GITHUB_ACTIONS ? "::warning title=Web SDK::" : ""}${note}` : "The docs were compared with the live web SDK.");
  } else {
    const live = describe(text);
    writeFileSync(file, JSON.stringify(live, null, 2) + "\n");
    console.log(`scripts/web-sdk.json now names web SDK ${live.version}, ${live.sha256}`);
  }
}
