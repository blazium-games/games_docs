# Blazium Games docs

Documentation for the [Blazium Games platform](https://blazium.games), the connector directory and the Cursor plugin. See [Blazium Engine documentation](https://docs.blazium.app) for the editor.

## Install

Read the site at [docs.blazium.games](https://docs.blazium.games).

Choose a client in [Connectors](https://docs.blazium.games/docs/connectors). For Cursor, add `blazium-games/games_skill` from **Cursor Settings > Plugins**, then enable **Blazium Games**.

```bash
npm install @blazium-games/skills
```

The first time the agent uses a Blazium Games tool, your OAuth client opens a browser for the Blazium Games sign-in and consent page. No key is stored in the plugin.

## Platform

- Docs: [docs.blazium.games](https://docs.blazium.games) and the map [llms.txt](https://docs.blazium.games/llms.txt)
- Skills: `npm install @blazium-games/skills`, or [install a supported plugin](https://docs.blazium.games/docs/connectors). Index: [SKILL_TREE.md](https://github.com/blazium-games/games_skill/blob/master/SKILL_TREE.md)
- MCP: [developer server](https://docs.blazium.games/docs/mcp) at `https://mcp.blazium.games/developer` (`/mcp` still reaches it), and [player server](https://docs.blazium.games/docs/mcp/player) at `https://mcp.blazium.games/player`
- CLI: `npm install -g @blazium-games/cli` (`chauffeur`), guide at [docs.blazium.games/docs/cli](https://docs.blazium.games/docs/cli)
- Launcher: download BlaziumLauncher for Windows and Linux at [blazium.games/app](https://blazium.games/app). The page shows the version from the launcher catalog. Guide: [desktop app](https://docs.blazium.games/docs/storefront/desktop-app)
- Support: [blazium-games/support](https://github.com/blazium-games/support/issues). Status: [status.blazium.games](https://status.blazium.games)
- Plans: each game is [Free, Grow, or Scale](https://docs.blazium.games/docs/plans). Free reads 45 days of analytics, stats, crash reports, and bug reports. Grow is $29 per game per month and 1 year, and adds larger lobby limits, STUN/TURN, and achievement and stats settings. Scale is $99 per game per month and 5 years, includes Grow, and adds anticheat settings. Paid yearly, Grow is $278.40 and Scale is $950.40 per game. A sale costs the developer nothing on every plan: the buyer pays a service fee of 8% + $0.25 on top of the price. A cash-out costs 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. The $0.25 is one flat charge per cash-out, however many sales it covers. Sale earnings can be cashed out once the refund window ends, 7 days after the sale. Playtime does not release them sooner. Buyers pay card processing.

## This repo

This repository is the guide and the plugin source. It loads `./skills` and `mcp.json`. [games_skill](https://github.com/blazium-games/games_skill) is the versioned release that CI publishes to npm and to `https://cdn.blazium.app/games-skills/skills.json`.

[Connectors](https://docs.blazium.games/docs/connectors) covers hosted developer and player access and local editor setup.

The hosted [developer MCP server](https://docs.blazium.games/docs/mcp) is `https://mcp.blazium.games/developer`. `https://mcp.blazium.games/mcp` still reaches it. The [player server](https://docs.blazium.games/docs/mcp/player) is `https://mcp.blazium.games/player`. Both are listed in [mcp.json](mcp.json).

Skills, indexed in [SKILL_TREE.md](SKILL_TREE.md):

| Skill | What it does |
|-------|--------------|
| [blazium-games-get-started](skills/blazium-games-get-started/SKILL.md) | Connects the server, verifies the account, and routes to the right skill |
| [blazium-games-store-page](skills/blazium-games-store-page/SKILL.md) | Creates and edits store pages for games, tools, mods, and plugins, including an alpha or beta |
| [blazium-games-deploy](skills/blazium-games-deploy/SKILL.md) | Ships builds and symbols from CI or the chauffeur CLI |
| [blazium-games-crash-reporting](skills/blazium-games-crash-reporting/SKILL.md) | Sends crashes and events from a game |
| [blazium-games-debug-crash](skills/blazium-games-debug-crash/SKILL.md) | Triages crashes and maps them to your code |
| [blazium-games-analytics](skills/blazium-games-analytics/SKILL.md) | Summarizes store page traffic |
| [blazium-games-performance](skills/blazium-games-performance/SKILL.md) | Compares builds and finds slow scenes and hardware |
| [blazium-games-keys](skills/blazium-games-keys/SKILL.md) | Inspects and rotates MCP and deploy keys |
| [blazium-games-module](skills/blazium-games-module/SKILL.md) | Blazium engine login, lobby, and ICE |
| [blazium-games-plugin](skills/blazium-games-plugin/SKILL.md) | Godot addon, and the native extension for crash reports |
| [blazium-games-unity](skills/blazium-games-unity/SKILL.md) | Unity package `com.blazium.games` |
| [blazium-games-unreal](skills/blazium-games-unreal/SKILL.md) | Unreal plugin `BlaziumGames` |
| [blazium-games-phaser](skills/blazium-games-phaser/SKILL.md) | Phaser 3 and 4 game that plays in the web player |
| [blazium-games-launcher](skills/blazium-games-launcher/SKILL.md) | Download BlaziumLauncher for Windows and Linux |
| [blazium-games-sdk](skills/blazium-games-sdk/SKILL.md) | Native library for a launcher or standalone game |
| [blazium-games-web-sdk](skills/blazium-games-web-sdk/SKILL.md) | `window.Blazium` for a browser game |
| [blazium-games-lobby-pack](skills/blazium-games-lobby-pack/SKILL.md) | Publishes a Luau lobby pack |
| [blazium-games-sapi](skills/blazium-games-sapi/SKILL.md) | Writes, tests, and publishes Scripted API logic: stored data, leaderboards, and schedules |
| [blazium-games-player](skills/blazium-games-player/SKILL.md) | Acts as a player: recommendations, catalog search, reviews, bug reports, friends, and alpha or beta seats |
| [blazium-games-purchases](skills/blazium-games-purchases/SKILL.md) | Buys games and donates from the balance within spending limits |
| [blazium-games-payments-402](skills/blazium-games-payments-402/SKILL.md) | Pays HTTP 402 (MPP / x402 V2), manages Solana Payment Channels, configures crypto payouts (45 business days), and meters SAPI |

### Authentication

- **OAuth (default):** choose your whole account or a single project on the consent page, and a preset such as **CI**, **Crash triage**, or **Read-only**. The player server has its own consent with `player:read`, `player:write`, and `player:buy`.
- **API key:** for a pasted client config, create a key at [blazium.games/settings/mcp](https://blazium.games/settings/mcp). The agent does not set `Authorization`. It calls `elevate_session`. See [Access and keys](https://docs.blazium.games/docs/mcp/access-and-keys).

Never commit keys to a repository.

### Repository layout

| Path | Contents |
|------|----------|
| `.cursor-plugin/` | Plugin and marketplace manifests |
| `mcp.json` | MCP server config shipped with the plugin |
| `skills/` | Agent skills |
| `docs/`, `src/`, `static/` | Docusaurus documentation site |
| `scripts/check-plugin.mjs` | Validates manifests, skills, links, MCP coverage, and the version and tool counts in the docs |

### Editing the site

Pull requests for the docs and plugin are welcome. Report bugs in Blazium Games itself, including the MCP servers, at [blazium-games/support](https://github.com/blazium-games/support/issues).

You need Node.js 22 or newer.

```bash
npm ci
npm start                       # docs site at http://localhost:3000/
npm run build                   # production build; fails on broken links
node scripts/check-plugin.mjs   # plugin check (add --offline to skip the live server card)
```

The plugin check fetches the live [developer server card](https://mcp.blazium.games/.well-known/mcp/server-card.json) and [player server card](https://mcp.blazium.games/.well-known/mcp/player-server-card.json) and fails if any tool, prompt, or resource is missing from the skill references or the [MCP reference page](docs/mcp/reference.md) and [Player MCP page](docs/mcp/player.md). It also fails when the server version or tool counts written in `docs/mcp/*.md` differ from the live cards. These checks need network access; `--offline` skips them and still checks manifests, skills and links. The legacy cards it reads are still served at 1.32.1, with the tool list.

The site itself is static and makes no API calls, so `npm start` works offline.

Privacy requests: [privacy@blazium.games](mailto:privacy@blazium.games).

## License

Licensed under the MIT License — see [LICENSE](LICENSE).

## Connectors

Follow [the setup guide](https://docs.blazium.games/docs/connectors) for account requirements, local editor setup and privacy controls.

| Client | Hosted access | Engine CLI | Checked |
| --- | --- | --- | --- |
| [Claude Code](https://docs.blazium.games/docs/connectors#claude) | Documented | `claude` | 2026-12-23 |
| [Claude, Desktop and Cowork](https://docs.blazium.games/docs/connectors#claude-app) | Documented | — | 2026-12-22 |
| [ChatGPT](https://docs.blazium.games/docs/connectors#chatgpt) | Documented | — | 2026-12-22 |
| [Codex CLI](https://docs.blazium.games/docs/connectors#codex) | Documented | `codex` | 2026-12-23 |
| [Cursor](https://docs.blazium.games/docs/connectors#cursor) | Documented | `cursor` | 2026-12-23 |
| [VS Code with Copilot](https://docs.blazium.games/docs/connectors#vscode) | Documented | `vscode` | 2026-12-23 |
| [GitHub Copilot CLI](https://docs.blazium.games/docs/connectors#copilot) | Documented | `copilot` | 2026-12-23 |
| [Copilot cloud agent and code review](https://docs.blazium.games/docs/connectors#copilot-cloud) | Key only | — | 2026-12-22 |
| [Grok Build](https://docs.blazium.games/docs/connectors#grok) | Documented | `grok` | 2026-12-23 |
| [Grok chat](https://docs.blazium.games/docs/connectors#grok-chat) | Documented | — | 2026-12-22 |
| [Antigravity](https://docs.blazium.games/docs/connectors#antigravity) | Documented | `antigravity` | 2026-12-23 |
| [OpenCode V2](https://docs.blazium.games/docs/connectors#opencode) | Documented | `opencode` | 2026-12-23 |
| [OpenCode V1](https://docs.blazium.games/docs/connectors#opencode-v1) | Documented | `opencode-v1` | 2026-12-22 |
| [Devin Desktop and CLI](https://docs.blazium.games/docs/connectors#devin) | Documented | `devin` | 2026-12-23 |
| [Devin Cloud](https://docs.blazium.games/docs/connectors#devin-cloud) | Documented | — | 2026-12-22 |
| [Goose](https://docs.blazium.games/docs/connectors#goose) | Documented | `goose` | 2026-12-23 |
| [Cline CLI](https://docs.blazium.games/docs/connectors#cline) | Documented | `cline` | 2026-12-23 |
| [Kiro](https://docs.blazium.games/docs/connectors#kiro) | Documented | `kiro` | 2026-12-23 |
| [Hermes Agent](https://docs.blazium.games/docs/connectors#hermes) | Documented | `hermes` | 2026-12-23 |
| [OpenClaw](https://docs.blazium.games/docs/connectors#openclaw) | Documented | `openclaw` | 2026-12-23 |
| [Gemini CLI](https://docs.blazium.games/docs/connectors#gemini) | Documented | `gemini` | 2026-12-23 |
| [Zed](https://docs.blazium.games/docs/connectors#zed) | Documented | `zed` | 2026-12-23 |
| [Amp](https://docs.blazium.games/docs/connectors#amp) | Documented | `amp` | 2026-12-23 |
| [Roo Code](https://docs.blazium.games/docs/connectors#roo) | Documented | `roo` | 2026-12-23 |
| [Muse](https://docs.blazium.games/docs/connectors#muse) | Unverified | — | 2026-12-22 |
| [Aider](https://docs.blazium.games/docs/connectors#aider) | Not supported | — | 2026-12-22 |

Update `connectors.json` from vendor references at least every 90 days. Run `npm run connectors` to regenerate this table, the setup guide and the discovery section. See [the maintenance guide](scripts/connectors.md).
