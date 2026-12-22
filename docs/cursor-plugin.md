---
title: Cursor plugin
sidebar_position: 3
description: Install the official Blazium Games plugin for Cursor. It bundles the developer and player MCP servers and the skills for publishing and playing.
---

# Cursor plugin

Blazium Games is a game publishing platform, with an infrastructure focus. The official Cursor plugin teaches an agent to do both. A token belongs to one server. It bundles:

- The hosted [Blazium Games MCP server](./mcp/index.md) at `https://mcp.blazium.games/developer` (`https://mcp.blazium.games/mcp` still reaches it), and the [player server](./mcp/player.md) at `https://mcp.blazium.games/player`. Both connect with OAuth, so no key is stored in the plugin.
- Skills that walk the agent through store pages, deploys, crash reporting, crash debugging, analytics, keys, playing, purchases, the Scripted API, lobbies, and the Godot, Unity, Unreal, and Blazium engine integrations.

The docs repo remains the guide and the plugin source: [github.com/blazium-games/games_docs](https://github.com/blazium-games/games_docs) (MIT). The versioned release is [github.com/blazium-games/games_skill](https://github.com/blazium-games/games_skill), published as `npm install @blazium-games/skills`.

## Install

1. Open **Cursor Settings > Plugins**.
2. Add `blazium-games/games_skill`.
3. Enable the **Blazium Games** plugin.
4. Ask the agent something like "Connect to Blazium Games and list my games". Cursor opens a browser for the Blazium Games sign-in and consent page the first time.

If you only want the MCP server without skills, use [Add to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=blazium-games&config=eyJ1cmwiOiJodHRwczovL21jcC5ibGF6aXVtLmdhbWVzL2RldmVsb3BlciJ9) instead.

## Skills

| Skill | What it does |
|-------|--------------|
| `blazium-games-get-started` | Connects the server, verifies the account, and routes to the right skill |
| `blazium-games-store-page` | Creates and edits store pages, including an alpha or beta |
| `blazium-games-deploy` | Ships builds from CI or the CLI. A web or phaser pack may name verified connect hosts and turned-on staff services, and the play session stays in the HttpOnly cookie ([Deploy builds](./deploy.md)) |
| `blazium-games-crash-reporting` | Wires crash reports and events into a game ([Crash reporting](./crash-reporting.md)) |
| `blazium-games-debug-crash` | Triages crashes and maps them to your code |
| `blazium-games-analytics` | Summarizes store page traffic |
| `blazium-games-keys` | Inspects and rotates MCP and deploy keys ([Access and keys](./mcp/access-and-keys.md)) |
| `blazium-games-player` | Acts for you as a player: recommendations, catalog search, reviews, bug reports, friends, and alpha or beta seats ([Player MCP](./mcp/player.md)) |
| `blazium-games-purchases` | Buys games and donates from your balance within your spending limits ([Agent purchases](./payments/agent-purchases.md)) |
| `blazium-games-sapi` | Writes, tests, publishes, and runs [Scripted API](./scripted-api.md) Luau logic, with stored data, schedules, secrets, and remote config |
| `blazium-games-lobby-pack` | Publishes a Luau lobby pack with chauffeur and checks it on the Scripted lobby tab ([Multiplayer](./multiplayer.md)) |
| `blazium-games-module` | Blazium engine games: login, scripted lobbies, and ICE through the games module |
| `blazium-games-plugin` | The Godot addon: login, lobby, ICE, bugs, ownership, progress, and item transfer |
| `blazium-games-unity` | The Unity package `com.blazium.games` ([Unity](./unity.md)) |
| `blazium-games-unreal` | The Unreal plugin `BlaziumGames`: login, lobby, bugs, progress, and the dedicated server |
| `blazium-games-phaser` | A Phaser 3 or 4 game that plays in the web player and is not downloaded. Verified connect hosts and turned-on staff services are allowed too. The play session stays in the HttpOnly cookie ([Phaser](./phaser.md)) |
| `blazium-games-launcher` | Download BlaziumLauncher for Windows and Linux ([Desktop app](./storefront/desktop-app.md)) |
| `blazium-games-sdk` | The native library a launcher game uses ([Native SDK](./sdk.md)) |
| `blazium-games-web-sdk` | `window.Blazium` on the play origin. A plain page is `web` / `"1"` / `custom`. Verified connect hosts and turned-on staff services are allowed too. The play session stays in the HttpOnly cookie ([Web SDK](./web-sdk.md)) |

You only need to sign in to the server you use. The player server asks for its own consent the first time a player skill calls it.

The skill index is [SKILL_TREE.md](https://github.com/blazium-games/games_docs/blob/master/SKILL_TREE.md).

## Using an API key instead of OAuth

For environments where a browser sign-in is not possible, override the server in your own `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "blazium-games": {
      "url": "https://mcp.blazium.games/developer",
      "headers": {
        "Authorization": "Bearer bgames_mcp_YOUR_KEY"
      }
    }
  }
}
```

Create the key at [blazium.games/settings/mcp](https://blazium.games/settings/mcp). Never commit it. That header is for a client config a person pastes. The agent does not set it. The agent calls `elevate_session`. Do not call the server with Python.

## Read-only use

Tick **Read-only access** on the consent page to let the agent read analytics, crashes, and builds without being able to change pages or rotate keys.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| The agent says the server needs authentication | Open Cursor Settings > MCP and reconnect `blazium-games` |
| `403` with code `4031` | The connection is read-only. Reconnect without **Read-only access** |
| `403` with code `4073` | The connection's preset doesn't cover that tool (for example **CI** can't edit the store page). Reconnect with a broader preset |
| `403` with code `4030` | The connection is bound to one project, and the tool is account-level or for another game. Reconnect and choose **Account** |
| A result with `approval_required` | The action waits for the account owner. Open the emailed link, then ask the agent to retry. Clients that support MCP `2026-07-28` and `elicitation` may show one prompt instead ([Approvals](./mcp/approvals.md)) |
| Skills do not appear | Check the plugin is enabled in Cursor Settings > Plugins |
