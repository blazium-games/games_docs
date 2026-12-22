import { setTimeout as wait } from "node:timers/promises";
import { DOCS_ORIGIN } from "./lib/docs-corpus.mjs";
import { checkPublished } from "./lib/published.mjs";

async function read(path) {
  const response = await fetch(DOCS_ORIGIN + path, { signal: AbortSignal.timeout(20000) });
  if (response.status !== 200 || new URL(response.url).origin !== DOCS_ORIGIN) {
    throw new Error(path + " returned " + response.status + " at " + response.url);
  }
  return response.text();
}

// Allow the Pages CDN to settle after a production rollout.
for (let attempt = 1; ; attempt++) {
  try {
    console.log("Checked live docs", await checkPublished(read));
    break;
  } catch (error) {
    if (attempt === 4) throw error;
    console.warn("Waiting for Pages to update", error.message.slice(0, 240));
    await wait(30000);
  }
}
