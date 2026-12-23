---
sidebar_position: 1
---

# Introduction

This is the documentation for [Blazium Games](https://blazium.games). Blazium Games is a game publishing platform, with an infrastructure focus.

## The platform

Players browse the catalog, keep a library, and use [BlaziumLauncher](./storefront/desktop-app.md) on Windows or Linux. Friend messages and each game's chat are IRC on `irc.blazium.online`; see [Chat](./chat/index.md). Publishers host a profile and a page for each project, with a press kit and lists of mods and tools. Upload builds with `npm install -g @blazium-games/cli` (`chauffeur`).

The files crawlers and agents read — robots.txt, sitemaps, security.txt, the API catalog, and llms.txt — are listed in [Discovery files](./discovery.md).

## Start here

- **[MCP](./mcp/index.md)**: connect a compatible AI client so an AI agent can manage your store pages, builds, channels, analytics, crash reports, bug tickets, reviews, and game keys.
- **[Player MCP](./mcp/player.md)**: let an agent act for you as a player: recommendations, catalog search, reviews, bug reports, friends, and purchases within your spending limits.
- [Connectors](./connectors.md) explains client setup, hosted services and available skills.
- **[Deploy builds](./deploy.md)**: upload builds, symbols, and store images with the [chauffeur CLI](./cli/index.md), the API, or GitHub Actions.
- **[Crash reporting](./crash-reporting.md)**: send crashes and events from your game.
- **[In-game bug reporter](./bug-reporter.md)**: let players file a bug from the game, with a screenshot and a webhook.
- **[Payments](./payments/index.md)**: sell games or take donations, buy games, top up your balance, cash out, refunds, and agent purchases.
- **[Linked accounts and sign-in](./linked-accounts.md)**: link GitHub, X, or Discord, log in with them, and unlink them.
- **[Multiplayer](./multiplayer.md)**: sign-in, lobbies, and peer connections for a game, and how to publish a scripted lobby.
- **[Engines](./engines.md)**: Godot, Unity, and Unreal bindings for a game.
- **[Progress](./progress.md)**: achievements, stats, funnel events, and rich presence, and which of the client, game server, private server, or scripted lobby may write them.
- **[Anticheat](./anticheat.md)**: ask for anticheat on a game, what stays closed until an NDA and a contract are signed, and how a server and a client report.
- **[Graphical assets guidelines](./graphical_assets_guidelines.md)**: image sizes for your store page.
- **[Editor asset library](./editor-asset-library.md)**: paste one repository URL into Godot or Blazium so the AssetLib can list and install packages from Blazium Games.
- **[Alpha and beta](./storefront/alpha-beta.md)**: apply or join a listing stage, play with a preview seat, and how that differs from buying and from the release-channel beta.
- **[Anonymous downloads](./anonymous-downloads.md)**: let anyone download a free project without an account, and what that gives up.
- **[Download analytics](./download-analytics.md)**: where downloads come from, how players had access, and refused attempts.
- **[Public API reference](./api-reference.md)**: the OpenAPI description, authentication, error codes, and rate limits of the public API.
- **[Desktop app](./storefront/desktop-app.md)**: download BlaziumLauncher from [blazium.games/app](https://blazium.games/app). The page shows the version from the launcher catalog.
- **[Native SDK](./sdk.md)**: the Windows and Linux library a launcher game uses.
- **[Web SDK](./web-sdk.md)**: `window.Blazium` for a browser game. The play origin injects it.

## Teaching

Use [Schools and teaching](./schools.md) for class setup, private project review, student uploads and campus checks.

## Help

- Support: [blazium.games/support](https://blazium.games/support) or [support@blazium.games](mailto:support@blazium.games)
- Bug reports: [blazium-games/support](https://github.com/blazium-games/support/issues)
- Service status: [status.blazium.games](https://status.blazium.games)
- Privacy: [privacy@blazium.games](mailto:privacy@blazium.games)
- Community: [Discord](https://blazium.app/chat)
- Documentation and connector profiles: [blazium-games/games_docs](https://github.com/blazium-games/games_docs)
- Skills: [blazium-games/games_skill](https://github.com/blazium-games/games_skill) (`npm install @blazium-games/skills`)
- Launcher: [blazium-games/games_launcher](https://github.com/blazium-games/games_launcher)
- CLI: [blazium-games/games_cli](https://github.com/blazium-games/games_cli) (`npm install -g @blazium-games/cli`)
- Support tracker: [blazium-games/support](https://github.com/blazium-games/support)
