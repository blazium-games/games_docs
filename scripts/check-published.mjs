import { setTimeout as wait } from "node:timers/promises";
import { DOCS_ORIGIN, DOCS_SEARCH, SKILLS_INDEX } from "./lib/docs-corpus.mjs";
import { checkPublished } from "./lib/published.mjs";

async function read(path) {
  const response = await fetch(DOCS_ORIGIN + path, { signal: AbortSignal.timeout(20000) });
  if (response.status !== 200 || new URL(response.url).origin !== DOCS_ORIGIN) {
    throw new Error(path + " returned " + response.status + " at " + response.url);
  }
  return response.text();
}

async function checkDiscovery() {
  const query = DOCS_SEARCH.replace("{query}", "chauffeur");
  const read = url => fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
  const results = await read(query);
  if (!results.ok || !results.headers.get("content-type")?.startsWith("text/markdown")
    || !(await results.text()).includes("https://docs.blazium.games/docs/")) {
    throw new Error("The docs search did not return Markdown results for chauffeur");
  }
  const skills = await read(SKILLS_INDEX);
  if (!skills.ok || !(await skills.json()).skills?.some(skill => skill.name === "blazium-games-get-started")) {
    throw new Error("The Games skills index does not list the starting guide");
  }
}

// Allow the Pages CDN to settle after a production rollout.
for (let attempt = 1; ; attempt++) {
  try {
    await checkDiscovery();
    console.log("Checked live docs", await checkPublished(read));
    break;
  } catch (error) {
    if (attempt === 4) throw error;
    console.warn("Waiting for Pages to update", error.message.slice(0, 240));
    await wait(30000);
  }
}
