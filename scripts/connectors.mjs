import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = path => readFileSync(resolve(root, path), "utf8").replaceAll("\r\n", "\n");
const guide = "https://docs.blazium.games/docs/connectors";

export function validate(data, now = Date.now()) {
  assert.equal(data.version, 1);
  const required = "claude claude-app chatgpt codex cursor vscode copilot copilot-cloud grok grok-chat antigravity opencode opencode-v1 devin devin-cloud goose cline kiro hermes openclaw gemini zed amp roo muse aider".split(" ");
  const ids = new Set();
  for (const a of data.agents) {
    assert.ok(/^[a-z0-9-]+$/.test(a.id) && !ids.has(a.id), "Duplicate or invalid agent " + a.id);
    ids.add(a.id);
    for (const key of ["name", "maker", "setup", "limits", "checked", "oauth", "plugins", "editorTip"]) {
      assert.ok(a[key]?.trim(), a.id + " requires " + key);
    }
    const date = Date.parse(a.checked);
    assert.ok(/^\d{4}-\d\d-\d\d$/.test(a.checked) && Number.isFinite(date) &&
      new Date(date).toISOString().slice(0, 10) === a.checked,
      a.id + " requires a valid calendar date for checked (YYYY-MM-DD)");
    assert.ok(date <= now && now - date < 91 * 86400000,
      "Review " + a.name + " against " + a.docs + " within 90 days of " + a.checked);
    assert.equal(new URL(a.docs).protocol, "https:");
    assert.ok(["tested", "documented", "not-supported", "unverified"].includes(a.status));
    if (a.hostedCommand) {
      assert.ok(a.checkedWith && a.hostedCommand.includes(data.servers.developer), a.id);
      assert.ok(!/token|authorization|[;&|]/i.test(a.hostedCommand));
    }
    if (a.cli) {
      assert.equal(a.cli.id, a.id);
      assert.equal(a.cli.name, a.name);
      assert.equal(a.cli.supports_acp, a.acp);
      assert.ok(a.cli.mcp_root_key && a.cli.mcp_shape && a.skillsFolder && a.editorPath);
      const scope = a.cli.project_mcp_file ? "project" : "global";
      assert.equal(a.editorCommand, "blazium-cli skill mcp-setup --agent " + a.id + " --scope " + scope);
    } else {
      assert.equal(a.editorCommand, "");
    }
  }
  for (const id of required) assert.ok(ids.has(id), "Missing agent " + id);
  const skills = data.packs["blazium-games"];
  assert.deepEqual([...new Set(skills)].sort(), readdirSync(resolve(root, "skills")).sort(), "Refresh packs.py skill list");
  for (const name of Object.values(data.packs).flat()) assert.ok(skills.includes(name));
}

function hostedInstall(id, developer) {
  if (id === "cursor") {
    const config = Buffer.from(JSON.stringify({url: developer})).toString("base64");
    return "[Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=blazium-games&config=" + config + ")";
  }
  if (id === "vscode") {
    return "[Add to VS Code](vscode:mcp/install?" + encodeURIComponent(JSON.stringify({name:"blazium-games",type:"http",url:developer})) + ")";
  }
  return "";
}

const code = text => "\x60" + text + "\x60";
const block = command => "\x60\x60\x60sh\n" + command + "\n\x60\x60\x60";
const status = a => a.status === "not-supported" ? "Not supported" : a.status === "unverified" ? "Unverified" : a.status === "tested" ? "Tested" : "Documented";
const title = a => "### " + a.name + " {/* #" + a.id + " */}";

function details(a, servers) {
  const parts = [title(a), a.setup, hostedInstall(a.id, servers.developer)];
  if (a.hostedCommand) parts.push(block(a.hostedCommand));
  if (a.status === "documented" && a.oauth !== "key-only") {
    parts.push("Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”");
  }
  parts.push(a.limits);
  if (a.cli) {
    parts.push("**Blazium Engine** · " + a.editorTip + " The local CLI writes " + code(a.editorPath) + ".",
      block(a.editorCommand), "Ask “Describe the current scene without editing it.”");
  } else if (a.status === "documented") parts.push(a.editorTip);
  const checked = a.checkedWith ? " Configuration checked with " + a.checkedWith + "." : "";
  parts.push("[" + a.maker + " reference](" + a.docs + ") · " + status(a) + " · Reviewed " + a.checked + "." + checked);
  return parts.filter(Boolean).join("\n\n");
}

export function outputs(data) {
  const { servers, agents, packs } = data;
  const lines = [
    "---",
    "title: Connectors",
    "description: Choose an AI client, connect to Blazium Games as a developer or player and verify its permissions. Connect a local client to Blazium Engine separately.",
    "---",
  ].join("\n");
  const roles = [
    "- **Developer MCP** manages store pages, builds, analytics, crash reports, keys and payouts. Copy " + code(servers.developer) + ".",
    "- **Player MCP** searches the catalog and handles your library, purchases and installs. Copy " + code(servers.player) + ".",
    "- **Blazium Engine editor MCP** inspects scenes, resources and scripts in your local editor. The default is " + code(servers.editor) + ".",
    "- **Skills** are task instructions that load as needed. Choose " + code("@blazium-games/skills") + " for the platform or " + code("@blazium-engine/skills") + " for the editor.",
  ].join("\n");
  const parts = [lines, "# Connectors",
    "Connect an AI client to the **Blazium Games platform** to manage a published game or explore your library. For work inside your project, use the separate **Blazium Engine** instructions with a local client.",
    "## Choose a connection", roles,
    "**Blazium Games** uses Streamable HTTP and OAuth. Select one role and copy its URL. The commands below register the developer server. For the player server, change the name to " + code("blazium-games-player") + " and the final URL path to " + code("/player") + ". Complete browser sign-in and review permissions. Never paste a key into a prompt or a shared configuration.",
    "**Blazium Engine** uses the local JustAMCP editor server. Enable it in the editor settings, open your project and give your client the current editor token through the private " + code("BLAZIUM_MCP_TOKEN") + " environment variable. Install the [Engine CLI](https://github.com/blazium-games/blazium-cli) and run your client's local command from the project folder. It starts a local stdio bridge to the editor. The CLI must be on the client's PATH. Refresh the token when the editor restarts. Never expose this port to the internet.",
    "**Engine add-ons** are optional. [Editor skills](https://github.com/blazium-games/blazium-skills) supply task instructions. [Subagents](https://github.com/blazium-games/blazium-subagents) provide specialist roles. ACP lets you start a compatible agent from the editor dock. Configure the agent’s local MCP connection separately.",
    "## Choose your agent",
    "A documented setup describes the vendor’s connection method. Version notes record a local configuration check. An authenticated tool call has not been verified for every client.",
    agents.map(a => "[" + a.name + "](#" + a.id + ")").join(" · "),
    ...agents.map(a => details(a, servers)),
    "## Other clients",
    "Choose Streamable HTTP, enter " + code(servers.developer) + " or " + code(servers.player) + " and sign in with OAuth. Check the server name and tools before allowing changes. If the client only accepts an API key, use a client with OAuth or a supported secret store.",
    "## Included skills",
    "The full [Blazium Games plugin](https://github.com/blazium-games/games_skill) includes both servers and all the skills below. Role packs contain only instructions. [Skills over MCP](./mcp/skills.md) work without a local plugin.",
    ["| Skill | Role packs |", "| --- | --- |", ...packs["blazium-games"].map(name =>
      "| " + code(name) + " | " + ["developer","player"].filter(role => packs["blazium-games-" + role].includes(name)).join(", ") + " |")].join("\n"),
    "## Requirements",
    "Public tool lists need no account. For personal actions, sign in to Blazium Games. Publishing requires [developer mode](./developer-mode.md). The [Free plan](./plans.md) includes MCP access. Project quotas still apply. AI providers set their own subscriptions, model usage limits and workspace policies. Check the vendor link for your account before purchasing access.",
    "## Privacy and safety",
    "A connected client can read the information and request changes within its approved scope. Prefer one project and read-only tools. Review purchase limits on the player server and check each [approval](./mcp/approvals.md) before allowing spending, publication or deletion. Revoke access under [Settings → AI tools](https://blazium.games/settings/mcp), then remove the connection from the client. Signing out of the website alone leaves existing grants active.",
    "The local editor can expose project files and running scenes to your agent. Review the AI provider’s data handling policy, restrict tools to those you need and disable the editor server after use.",
    "## Troubleshooting",
    "- **Only 50 tools appear.** Refresh discovery and check the client's tool limit. Older servers or a custom editor page size can require fetching every page with the next cursor.",
    "- **No sign-in window opens.** Ensure the server is enabled. Select Authenticate in your client and allow the browser to return to it. Confirm that your server URL ends in " + code("/developer") + " or " + code("/player") + ".",
    "- **A timeout appears.** Check whether sign-in is pending and review [service status](https://status.blazium.games). Reconnect and retry a read. Check activity before repeating a payment, deployment or other change.",
    "- **The editor refuses access.** Check the local port and session token. Restart the client with the refreshed private environment.",
    "- **The editor answers HTTP 401 with a correct token.** Some clients remove token variables before they start a local command. For Codex, Copilot CLI, Gemini CLI, Hermes, OpenClaw and Roo Code, update the Engine CLI, run the setup command again and restart the client. The new entry names the variables to pass on and holds no token.",
  ];
  const readme = [
    "## Connectors",
    "",
    "Follow [the setup guide](" + guide + ") for account requirements, local editor setup and privacy controls.",
    "",
    "| Client | Hosted access | Engine CLI | Checked |",
    "| --- | --- | --- | --- |",
    ...agents.map(a => "| [" + a.name + "](" + guide + "#" + a.id + ") | " + (a.oauth === "key-only" ? "Key only" : status(a)) + " | " + (a.cli ? code(a.id) : "—") + " | " + a.checked + " |"),
    "",
    "Update " + code("connectors.json") + " from vendor references at least every 90 days. Run " + code("npm run connectors") + " to regenerate this table, the setup guide and the discovery section. See [the maintenance guide](scripts/connectors.md).",
  ].join("\n");
  const hosted = agents.filter(a => a.status === "documented" && a.oauth !== "key-only");
  const index = [
    "### 2. Connect",
    "[Connectors](" + guide + ") covers setup, sign-in, permissions and the separate local Blazium Engine connection.",
    "Documented clients include " + hosted.map(a => a.name).join(", ") + ". Review each client's limits and verification notes.",
    "Choose Streamable HTTP and OAuth. Use " + servers.developer + " or " + servers.player + ". Leave secrets out of shared files and prompts.",
  ].join("\n\n");
  const README = read("README.md").split("\n## Connectors\n")[0].trimEnd() + "\n\n" + readme + "\n";
  const llms = read("static/llms.txt").replace(/### 2\. Connect[\s\S]*?(?=### 3\. Sign in)/, index + "\n\n");
  return {"docs/connectors.md":parts.join("\n\n") + "\n", "README.md":README, "static/llms.txt":llms};
}

// Match games_nginx/scripts/sync-connectors.mjs without running downstream
// code in the refresh job. Keep local editor fields out of the website copy.
export function siteProfiles(catalog) {
  const agents = catalog.agents.map(({ id, name, docs, checked, status, oauth, setup, limits, hostedCommand, checkedWith }) =>
    ({ id, name, docs, checked, status, oauth, setup, limits, hostedCommand, checkedWith: checkedWith || "" }));
  return JSON.stringify({ servers: catalog.servers, agents, packs: catalog.packs }, null, 2) + "\n";
}

function guides(data, check) {
  for (const [path, body] of Object.entries(outputs(data))) {
    if (check) assert.ok(read(path) === body, path + " is stale. Run npm run connectors.");
    else writeFileSync(resolve(root, path), body);
  }
  console.log((check ? "Checked" : "Generated") + " setup instructions for " + data.agents.length + " clients.");
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = JSON.parse(read("connectors.json"));
  validate(data);
  if (process.argv.includes("--site-profiles")) process.stdout.write(siteProfiles(data));
  else guides(data, process.argv.includes("--check"));
}
