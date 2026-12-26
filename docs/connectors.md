---
title: Connectors
description: Choose an AI client, connect to Blazium Games as a developer or player and verify its permissions. Connect a local client to Blazium Engine separately.
---

# Connectors

Connect an AI client to the **Blazium Games platform** to manage a published game or explore your library. For work inside your project, use the separate **Blazium Engine** instructions with a local client.

## Choose a connection

- **Developer MCP** manages store pages, builds, analytics, crash reports, keys and payouts. Copy `https://mcp.blazium.games/developer`.
- **Player MCP** searches the catalog and handles your library, purchases and installs. Copy `https://mcp.blazium.games/player`.
- **Blazium Engine editor MCP** inspects scenes, resources and scripts in your local editor. The default is `http://127.0.0.1:6506/mcp`.
- **Skills** are task instructions that load as needed. Choose `@blazium-games/skills` for the platform or `@blazium-engine/skills` for the editor.

**Blazium Games** uses Streamable HTTP and OAuth. Select one role and copy its URL. The commands below register the developer server. For the player server, change the name to `blazium-games-player` and the final URL path to `/player`. Complete browser sign-in and review permissions. Never paste a key into a prompt or a shared configuration.

**Blazium Engine** uses the local JustAMCP editor server. Enable it in the editor settings, open your project and give your client the current editor token through the private `BLAZIUM_MCP_TOKEN` environment variable. Install the [Engine CLI](https://github.com/blazium-games/blazium-cli) and run your client's local command from the project folder. It starts a local stdio bridge to the editor. The CLI must be on the client's PATH. Refresh the token when the editor restarts. Never expose this port to the internet.

**Engine add-ons** are optional. [Editor skills](https://github.com/blazium-games/blazium-skills) supply task instructions. [Subagents](https://github.com/blazium-games/blazium-subagents) provide specialist roles. ACP lets you start a compatible agent from the editor dock. Configure the agent’s local MCP connection separately.

## Choose your agent

A documented setup describes the vendor’s connection method. Version notes record a local configuration check. An authenticated tool call has not been verified for every client.

[Claude Code](#claude) · [Claude, Desktop and Cowork](#claude-app) · [ChatGPT](#chatgpt) · [Codex CLI](#codex) · [Cursor](#cursor) · [VS Code with Copilot](#vscode) · [GitHub Copilot CLI](#copilot) · [Copilot cloud agent and code review](#copilot-cloud) · [Grok Build](#grok) · [Grok chat](#grok-chat) · [Antigravity](#antigravity) · [OpenCode V2](#opencode) · [OpenCode V1](#opencode-v1) · [Devin Desktop and CLI](#devin) · [Devin Cloud](#devin-cloud) · [Goose](#goose) · [Cline CLI](#cline) · [Kiro](#kiro) · [Hermes Agent](#hermes) · [OpenClaw](#openclaw) · [Gemini CLI](#gemini) · [Zed](#zed) · [Amp](#amp) · [Roo Code](#roo) · [Muse](#muse) · [Aider](#aider)

### Claude Code {/* #claude */}

Run once in the working folder. Then run /mcp, choose blazium-games and Authenticate, or run claude mcp login blazium-games in a terminal. The login and elevate_session tools do not keep Claude Code signed in.

```sh
claude mcp add --transport http blazium-games https://mcp.blazium.games/developer
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Skip this registration if you enabled the full Blazium Games plugin.

**Blazium Engine** · Trust the shared project file when prompted. Copilot CLI can read the same entry. The local CLI writes `.mcp.json`.

```sh
blazium-cli skill mcp-setup --agent claude --scope project
```

Ask “Describe the current scene without editing it.”

[Anthropic reference](https://code.claude.com/docs/en/mcp) · Documented · Reviewed 2026-12-23. Configuration checked with Claude Code 2.1.348.

### Claude, Desktop and Cowork {/* #claude-app */}

Open Settings → Connectors, add a custom connector and paste the selected URL. Choose the recommended OAuth identity and connect.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Claude Desktop, Cowork and the web app use hosted connectors. Workspace policies and free account limits apply.

Cloud sessions cannot reach the editor on your computer. Choose a local client on the same computer as Blazium Engine.

[Anthropic reference](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) · Documented · Reviewed 2026-12-22.

### ChatGPT {/* #chatgpt */}

On the web, open workspace Apps settings. Create a custom MCP connection, supply the HTTPS URL, select OAuth and test privately before sharing.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Full custom MCP access requires an eligible Business, Enterprise or Edu workspace. Ask an administrator if the option is missing.

Cloud sessions cannot reach the editor on your computer. Choose a local client on the same computer as Blazium Engine.

[OpenAI reference](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) · Documented · Reviewed 2026-12-22.

### Codex CLI {/* #codex */}

Run the command, follow the browser sign-in and check the server in the MCP menu.

```sh
codex mcp add blazium-games --url https://mcp.blazium.games/developer
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

The local registration was saved. Its sign-in prompt was left unanswered.

**Blazium Engine** · Mark this project as trusted and start Codex with access to the private token. The local CLI writes `.codex/config.toml`.

```sh
blazium-cli skill mcp-setup --agent codex --scope project
```

Ask “Describe the current scene without editing it.”

[OpenAI reference](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) · Documented · Reviewed 2026-12-23. Configuration checked with Codex CLI 0.179.0.

### Cursor {/* #cursor */}

In Cursor Settings → Plugins, add blazium-games/games_skill and enable Blazium Games for both servers and the skills. For one server, open MCP settings and add only its URL.

[Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=blazium-games&config=eyJ1cmwiOiJodHRwczovL21jcC5ibGF6aXVtLmdhbWVzL2RldmVsb3BlciJ9)

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Choose a single install method to avoid duplicate tools.

**Blazium Engine** · Enable blazium in Cursor MCP settings and check the connection indicator. The local CLI writes `.cursor/mcp.json`.

```sh
blazium-cli skill mcp-setup --agent cursor --scope project
```

Ask “Describe the current scene without editing it.”

[Cursor reference](https://docs.grok.com/build/agents-window/mcp) · Documented · Reviewed 2026-12-23.

### VS Code with Copilot {/* #vscode */}

Open the Command Palette, choose MCP: Add Server, select HTTP and paste the URL. Start the server and approve sign-in.

[Add to VS Code](vscode:mcp/install?%7B%22name%22%3A%22blazium-games%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.blazium.games%2Fdeveloper%22%7D)

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Managed installations can restrict MCP and Copilot tools. Copilot sessions in VS Code are moving to the project .mcp.json file, and VS Code still forwards eligible .vscode/mcp.json servers to them.

**Blazium Engine** · Run MCP: List Servers, select blazium and start it in the trusted workspace. The local CLI writes `.vscode/mcp.json`.

```sh
blazium-cli skill mcp-setup --agent vscode --scope project
```

Ask “Describe the current scene without editing it.”

[Microsoft reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) · Documented · Reviewed 2026-12-23.

### GitHub Copilot CLI {/* #copilot */}

Run the command. In the Copilot CLI MCP list, select the new server and finish browser authentication.

```sh
copilot mcp add --transport http blazium-games https://mcp.blazium.games/developer
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

This setup applies to the local CLI. GitHub-hosted review runs use different credentials.

**Blazium Engine** · Start Copilot CLI in the project. Claude Code can share its project configuration. The local CLI writes `.mcp.json`.

```sh
blazium-cli skill mcp-setup --agent copilot --scope project
```

Ask “Describe the current scene without editing it.”

[GitHub reference](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers) · Documented · Reviewed 2026-12-23. Configuration checked with Copilot CLI 1.0.129.

### Copilot cloud agent and code review {/* #copilot-cloud */}

Repository administrators can configure allowed tools in Copilot MCP settings. Use a secret reference for a narrowly scoped developer key only if your organization permits it.

OAuth is unavailable in this environment. Keep keys out of repository files and avoid granting write access to untrusted changes.

Cloud sessions cannot reach the editor on your computer. Choose a local client on the same computer as Blazium Engine.

[GitHub reference](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers) · Documented · Reviewed 2026-12-22.

### Grok Build {/* #grok */}

Register the HTTP server, then sign in when Grok Build prompts. Check its local MCP list.

```sh
grok mcp add --transport http blazium-games https://mcp.blazium.games/developer
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Grok Build reads TOML and ignores .grok/mcp.json.

**Blazium Engine** · Grok reads the mcp_servers table in TOML. Reopen the project after setup. The local CLI writes `.grok/config.toml`.

```sh
blazium-cli skill mcp-setup --agent grok --scope project
```

Ask “Describe the current scene without editing it.”

[xAI reference](https://docs.grok.com/build/features/mcp-servers) · Documented · Reviewed 2026-12-23. Configuration checked with Grok 1.0.77.

### Grok chat {/* #grok-chat */}

In Connectors choose New Connector → Custom. Enter the MCP URL, authorize access and enable the connector in the conversation.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Availability depends on your account and workspace. Grok chat uses a separate connection from Grok Build.

Cloud sessions cannot reach the editor on your computer. Choose a local client on the same computer as Blazium Engine.

[xAI reference](https://docs.grok.com/grok/connectors) · Documented · Reviewed 2026-12-22.

### Antigravity {/* #antigravity */}

Register the URL in Antigravity CLI and complete browser sign-in. In the app or IDE use the same URL for a remote server.

```sh
agy mcp add --type http blazium-games https://mcp.blazium.games/developer
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

The CLI writes serverUrl. For skills, use the Agent Plugins package if your edition supports it.

**Blazium Engine** · Refresh the MCP list. Check both user and project settings for duplicate connections. The local CLI writes `.agents/mcp_config.json`.

```sh
blazium-cli skill mcp-setup --agent antigravity --scope project
```

Ask “Describe the current scene without editing it.”

[Google reference](https://antigravity.google/docs/mcp) · Documented · Reviewed 2026-12-23. Configuration checked with Antigravity CLI 1.6.2.

### OpenCode V2 {/* #opencode */}

In the V2 MCP configuration add blazium-games under mcp.servers with type remote and the selected URL. Authenticate through the client.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Check your major version before choosing a layout.

**Blazium Engine** · Use this profile only for nested mcp.servers entries. Choose V1 for older installations. The local CLI writes `opencode.jsonc`.

```sh
blazium-cli skill mcp-setup --agent opencode --scope project
```

Ask “Describe the current scene without editing it.”

[Anomaly reference](https://opencode.ai/docs/mcp-servers) · Documented · Reviewed 2026-12-23.

### OpenCode V1 {/* #opencode-v1 */}

Register the server and authorize access when OpenCode prompts.

```sh
opencode mcp add blazium-games --url https://mcp.blazium.games/developer
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Version 1 stores each server directly under mcp. Do not mix both layouts in one file.

**Blazium Engine** · Use this profile for the flat mcp layout. Check for an existing V2 profile before switching. The local CLI writes `opencode.jsonc`.

```sh
blazium-cli skill mcp-setup --agent opencode-v1 --scope project
```

Ask “Describe the current scene without editing it.”

[Anomaly reference](https://opencode.ai/docs/mcp-servers) · Documented · Reviewed 2026-12-22. Configuration checked with OpenCode 1.19.6.

### Devin Desktop and CLI {/* #devin */}

In Devin Desktop open local agent customizations. Add a remote Streamable HTTP server, set its URL and select Authenticate. The CLI can use the same local configuration.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Devin stores project settings in .devin and Windows user settings under %APPDATA%/devin.

**Blazium Engine** · Select a local agent in Devin Desktop. The legacy Windsurf identifier maps to Devin. The local CLI writes `.devin/mcp_config.json`.

```sh
blazium-cli skill mcp-setup --agent devin --scope project
```

Ask “Describe the current scene without editing it.”

[Cognition reference](https://docs.devin.ai/desktop/devin-local/customizations) · Documented · Reviewed 2026-12-23.

### Devin Cloud {/* #devin-cloud */}

Check your organization’s integrations for a custom remote MCP connection. If available, supply the HTTPS URL and complete the workspace authorization flow.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Check which identity the connection uses before sharing it. Your administrator manages availability.

Cloud sessions cannot reach the editor on your computer. Choose a local client on the same computer as Blazium Engine.

[Cognition reference](https://docs.devin.ai/) · Documented · Reviewed 2026-12-22.

### Goose {/* #goose */}

Open the extension settings. Add a Streamable HTTP extension, set its URI to the chosen URL, enable it and sign in.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Goose uses user-wide YAML. Choose a unique extension name.

**Blazium Engine** · Restart Goose and enable the blazium extension in your active profile. The local CLI writes `~/.config/goose/config.yaml or %APPDATA%/Block/goose/config/config.yaml on Windows`.

```sh
blazium-cli skill mcp-setup --agent goose --scope global
```

Ask “Describe the current scene without editing it.”

[Block reference](https://goose-docs.ai/docs/guides/config-files/) · Documented · Reviewed 2026-12-23.

### Cline CLI {/* #cline */}

Run in a trusted directory after reviewing the command. Sign in through the MCP server view.

```sh
cline mcp add blazium-games https://mcp.blazium.games/developer --transport http --yes
```

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

The confirmation flag accepts registration. The editor extension has separate settings.

**Blazium Engine** · The CLI stores its transport in user settings. Check your editor extension separately. The local CLI writes `~/.cline/data/settings/cline_mcp_settings.json`.

```sh
blazium-cli skill mcp-setup --agent cline --scope global
```

Ask “Describe the current scene without editing it.”

[Cline reference](https://docs.cline.bot/mcp/mcp-overview) · Documented · Reviewed 2026-12-23. Configuration checked with Cline CLI 3.0.77.

### Kiro {/* #kiro */}

In the MCP server manager add a remote server with the chosen URL. Enable it, authenticate and review allowed tools.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Avoid automatic approval for purchases or publication.

**Blazium Engine** · Reconnect in the Kiro MCP panel. Review each tool before enabling automatic approval. The local CLI writes `.kiro/settings/mcp.json`.

```sh
blazium-cli skill mcp-setup --agent kiro --scope project
```

Ask “Describe the current scene without editing it.”

[AWS reference](https://kiro.dev/docs/mcp/configuration/) · Documented · Reviewed 2026-12-23.

### Hermes Agent {/* #hermes */}

In the active profile add a server under mcp_servers. Set its URL, choose OAuth and follow the browser prompt.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Hermes uses a user-wide YAML file by default.

**Blazium Engine** · Restart the profile that uses the updated YAML file. The local CLI writes `~/.hermes/config.yaml`.

```sh
blazium-cli skill mcp-setup --agent hermes --scope global
```

Ask “Describe the current scene without editing it.”

[Nous Research reference](https://github.com/NousResearch/hermes-agent/blob/main/skills/autonomous-ai-agents/hermes-agent/references/native-mcp.md) · Documented · Reviewed 2026-12-23.

### OpenClaw {/* #openclaw */}

Under mcp.servers add a server with the chosen URL and Streamable HTTP transport. Authenticate if your client supports it.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Check remote authentication in your installed release before granting access.

**Blazium Engine** · This configuration also affects other projects in your user profile. The local CLI writes `~/.openclaw/openclaw.json`.

```sh
blazium-cli skill mcp-setup --agent openclaw --scope global
```

Ask “Describe the current scene without editing it.”

[OpenClaw reference](https://docs.openclaw.ai/tools/mcp) · Documented · Reviewed 2026-12-23.

### Gemini CLI {/* #gemini */}

In Gemini CLI settings add the server under mcpServers, using httpUrl for the endpoint. Sign in via the browser.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Eligible enterprise Code Assist access is required. Use Antigravity for personal setups.

**Blazium Engine** · Eligible enterprise Code Assist access is required. Use Antigravity for personal setups. The local CLI writes `.gemini/settings.json`.

```sh
blazium-cli skill mcp-setup --agent gemini --scope project
```

Ask “Describe the current scene without editing it.”

[Google reference](https://geminicli.com/docs/reference/configuration/) · Documented · Reviewed 2026-12-23.

### Zed {/* #zed */}

In the Agent panel add a context server with the selected HTTPS URL. Approve the authentication request.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Use context_servers for configuration and direct child folders of .agents/skills for skills.

**Blazium Engine** · Use context_servers for configuration and direct child folders of .agents/skills for skills. The local CLI writes `.zed/settings.json`.

```sh
blazium-cli skill mcp-setup --agent zed --scope project
```

Ask “Describe the current scene without editing it.”

[Zed Industries reference](https://zed.dev/docs/reference/all-settings#context-servers) · Documented · Reviewed 2026-12-23.

### Amp {/* #amp */}

In Amp settings add a remote server under amp.mcpServers with the chosen URL. Follow the sign-in prompt.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Keep the literal dot in the amp.mcpServers key.

**Blazium Engine** · Keep the literal dot in the amp.mcpServers key. The local CLI writes `.amp/settings.json`.

```sh
blazium-cli skill mcp-setup --agent amp --scope project
```

Ask “Describe the current scene without editing it.”

[Amp reference](https://ampcode.com/docs/customize/mcp) · Documented · Reviewed 2026-12-23.

### Roo Code {/* #roo */}

Choose streamable-http in the MCP settings, supply the URL and connect if your installed release supports OAuth.

Approve only the access you need in Blazium Games. Ask “Which server am I connected to? List its available tools without making changes.”

Check remote authentication support in your installed version.

**Blazium Engine** · Check remote authentication support in your installed version. The local CLI writes `.roo/mcp.json`.

```sh
blazium-cli skill mcp-setup --agent roo --scope project
```

Ask “Describe the current scene without editing it.”

[Roo Code reference](https://github.com/RooCodeInc/Roo-Code/blob/main/apps/docs/docs/features/mcp/using-mcp-in-roo.mdx) · Documented · Reviewed 2026-12-23.

### Muse {/* #muse */}

Check connector options in your account and use a documented client until the remote flow can be confirmed.

No confirmed install or sign-in path. Keep secrets out of prompts.

[Meta reference](https://dev.meta.ai/docs/muse-code/extending) · Unverified · Reviewed 2026-12-22.

### Aider {/* #aider */}

Choose a client with a documented MCP transport.

The published command options have no native MCP connection setting.

[Aider reference](https://aider.chat/docs/config/options.html) · Not supported · Reviewed 2026-12-22.

## Other clients

Choose Streamable HTTP, enter `https://mcp.blazium.games/developer` or `https://mcp.blazium.games/player` and sign in with OAuth. Check the server name and tools before allowing changes. If the client only accepts an API key, use a client with OAuth or a supported secret store.

## Included skills

The full [Blazium Games plugin](https://github.com/blazium-games/games_skill) includes both servers and all the skills below. Role packs contain only instructions. [Skills over MCP](./mcp/skills.md) work without a local plugin.

| Skill | Role packs |
| --- | --- |
| `blazium-games-get-started` | developer, player |
| `blazium-games-store-page` | developer |
| `blazium-games-deploy` | developer |
| `blazium-games-crash-reporting` | developer |
| `blazium-games-debug-crash` | developer |
| `blazium-games-analytics` | developer |
| `blazium-games-performance` | developer |
| `blazium-games-keys` | developer |
| `blazium-games-module` | developer |
| `blazium-games-plugin` | developer |
| `blazium-games-unity` | developer |
| `blazium-games-unreal` | developer |
| `blazium-games-phaser` | developer |
| `blazium-games-sdk` | developer |
| `blazium-games-web-sdk` | developer |
| `blazium-games-launcher` | player |
| `blazium-games-lobby-pack` | developer |
| `blazium-games-sapi` | developer |
| `blazium-games-player` | player |
| `blazium-games-purchases` | player |
| `blazium-games-payments-402` | developer, player |

## Requirements

Public tool lists need no account. For personal actions, sign in to Blazium Games. Publishing requires [developer mode](./developer-mode.md). The [Free plan](./plans.md) includes MCP access. Project quotas still apply. AI providers set their own subscriptions, model usage limits and workspace policies. Check the vendor link for your account before purchasing access.

## Privacy and safety

A connected client can read the information and request changes within its approved scope. Prefer one project and read-only tools. Review purchase limits on the player server and check each [approval](./mcp/approvals.md) before allowing spending, publication or deletion. Revoke access under [Settings → AI tools](https://blazium.games/settings/mcp), then remove the connection from the client. Signing out of the website alone leaves existing grants active.

The local editor can expose project files and running scenes to your agent. Review the AI provider’s data handling policy, restrict tools to those you need and disable the editor server after use.

## Troubleshooting

- **Only 50 tools appear.** Refresh discovery and check the client's tool limit. Older servers or a custom editor page size can require fetching every page with the next cursor.

- **No sign-in window opens.** Ensure the server is enabled. Select Authenticate in your client and allow the browser to return to it. Confirm that your server URL ends in `/developer` or `/player`.

- **A timeout appears.** Check whether sign-in is pending and review [service status](https://status.blazium.games). Reconnect and retry a read. Check activity before repeating a payment, deployment or other change.

- **The editor refuses access.** Check the local port and session token. Restart the client with the refreshed private environment.

- **The editor answers HTTP 401 with a correct token.** Some clients remove token variables before they start a local command. For Codex, Copilot CLI, Gemini CLI, Hermes, OpenClaw and Roo Code, update the Engine CLI, run the setup command again and restart the client. The new entry names the variables to pass on and holds no token.
