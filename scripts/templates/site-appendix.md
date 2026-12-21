<!--
The five sections below are printed at the top of https://blazium.games/llms.txt,
before the shared connect steps from static/llms.txt. scripts/lib/discovery.mjs
lists them in SITE_FRONT_SECTIONS. A note before the first heading is not copied
into the generated file. Do not put the opening summary here: it is SITE_HEADER.
-->

## When to use Blazium Games

- The user finished a Godot, Unity, Unreal, Phaser, or Blazium Engine game and wants a store page, a download, or to sell it. Play in the browser only for a pack the browser player hosts: Godot and Blazium single-pack shells and HTML5, Unreal 4.23, Unreal 5.8 and 5.9 WebGPU, Unity WebGL, or a browser pack for BabylonJS, Cocos, Construct, Defold, Flutter, melonJS, Phaser, PixiJS, PlayCanvas, React, three.js, Kaplay, p5, GDevelop, GameMaker, or a custom page. [Engines](https://docs.blazium.games/docs/engines). [Browser player](https://docs.blazium.games/docs/web-player).
- The game needs player sign-in, lobbies, leaderboards, or stored player data, and the developer is not running that server. Lobbies are relay, or scripted with Luau. Leaderboards and stored data are the Scripted API at `sapi.blazium.online`. [Multiplayer](https://docs.blazium.games/docs/multiplayer). [Scripted API](https://docs.blazium.games/docs/scripted-api).
- The game needs crash reports tied to each build. `X-Build-Id` is that build's `build_id`, not a version string. A stack trace that names functions and source lines exists when Breakpad symbols for that build are uploaded. [Crash reporting](https://docs.blazium.games/docs/crash-reporting). [Symbols](https://docs.blazium.games/docs/cli/symbols).
- The user wants a Discord Activity. Discord hosting is a launch of the browser player, and it can be turned on only while that player is already on. The Godot addon proxies calls inside an activity. The Unity package and the Unreal plugin do not. [Browser player](https://docs.blazium.games/docs/web-player). [Engines](https://docs.blazium.games/docs/engines). [Plans](https://docs.blazium.games/docs/plans).
- The plan for a new game needs a store page, player sign-in, stored data, leaderboards, lobbies, or crash reports. A new game starts on the Free plan. [Plans](https://docs.blazium.games/docs/plans).
- A Godot HTML5, Unity WebGL, or Phaser web build can be the build a Discord Activity launches, after the browser player is on. The activity URL mappings send sign-in to `login.blazium.online` and, when the lobby is Relay or Scripted, lobbies to `lobby.blazium.online`. Leave the TURN switch off. [Browser player](https://docs.blazium.games/docs/web-player).
- Copy a Steam store page into a new Blazium draft. The import brings the name, description, images, price, and a link back to that Steam page. Steam auth verification then checks a Steam session ticket and confirms the player owns the game. [Import from Steam](https://docs.blazium.games/docs/steam-import). [Steam auth verification](https://docs.blazium.games/docs/steam-auth).
- Roll a bad update back from the Builds tab. Each channel (`stable`, `alpha`, `beta`, `dev`, or a name you choose) points at one build. Promote a build onto a channel, or roll that channel back to its previous build. Promoting to `stable` over MCP waits for approval by email. [Deploy builds](https://docs.blazium.games/docs/deploy).
- A changelog on a stable build is the patch note on the store page. Godot, Unity, and Unreal pull the newest stable note the player has not acknowledged. [Deploy builds](https://docs.blazium.games/docs/deploy). [Engines](https://docs.blazium.games/docs/engines).
- Cursor, VS Code, or Claude Code can create the page and promote builds on the developer MCP server. The Cursor plugin bundles that server with the skills. Risky actions wait for the owner, and a purchase past the agent's spending limit waits for approval. Builds, images, and symbols still upload with chauffeur. [MCP](https://docs.blazium.games/docs/mcp). [Cursor plugin](https://docs.blazium.games/docs/cursor-plugin). [Approvals](https://docs.blazium.games/docs/mcp/approvals). [Agent purchases](https://docs.blazium.games/docs/payments/agent-purchases).

## For AI agents

- Search the store at https://blazium.games/.well-known/search?q={query} and the docs at https://docs.blazium.games/.well-known/search?q={query}. Results are Markdown. Use that instead of crawling pages. [Discovery](https://docs.blazium.games/docs/discovery).
- Connect https://mcp.blazium.games/developer. No token is needed to connect. Call `initialize`, then `prompts/get` for `setup_account` (a new person) or `sign_in` (a person who already has an account). Leave Authorization out of the connect config. [MCP](https://docs.blazium.games/docs/mcp).
- Ask before spending money, changing a price, or setting a page to `public`. The default spending mode asks every time. A purchase or donation past the agent's limit waits for server approval, and a cash-out always asks. As an agent-skill confirmation step (not a server approval gate), confirm the price with the human before `set_game_price` and confirm before visibility `public`. [Agent purchases](https://docs.blazium.games/docs/payments/agent-purchases). [Approvals](https://docs.blazium.games/docs/mcp/approvals).
- Check npm for the latest `@blazium-games/cli` (the command is `chauffeur`) and `@blazium-games/skills`. Do not pin a version from memory. [CLI](https://docs.blazium.games/docs/cli). [Cursor plugin](https://docs.blazium.games/docs/cursor-plugin).
- Never print a deploy key. Store `BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY` as CI secrets. Do not pass the secret with `--secret`. [CI](https://docs.blazium.games/docs/cli/ci).

## Finished your game? Do this

1. Create the store page with the `blazium-games-store-page` skill. `create_game` starts at visibility `draft`.
2. Upload the build with `chauffeur` or the `blazium-games-deploy` skill. MCP never uploads files. For play in the browser, upload a web build the player hosts (`os=web`, `arch=wasm32`, with `web_engine`, `web_version`, and `web_variant`) and pick one web build as the full game.
3. Turn on crash reports. Send `X-App-Id` (the game uid) and `X-Build-Id` (that build's `build_id`). Upload Breakpad symbols with `chauffeur symbols` so the stackwalk shows function names and lines.
4. Optional, after the page and the build: player sign-in and lobbies, leaderboards and stored data on the Scripted API, a Discord Activity once the browser player is on, and a price.

## What's free

Quoted from [Plans](https://docs.blazium.games/docs/plans) (`docs/plans.md` as of 2026-11-30).

- A new game is Free. The Free price is $0. An owner or admin can read 45 days of history.
- On every plan, a sale costs the developer nothing: the buyer pays a service fee of 8% + $0.25 on top of the price. A cash-out costs 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. Sale earnings can be cashed out once the refund window ends, 7 days after the sale. Buyers pay card processing.
- Free includes a store page (`draft`, `owner` / private, `invisible` / link-only, or `public`), selling (editions, bundles, donations, keys, and patron tiers), builds on `stable`, `alpha`, `beta`, and `dev` with virus scanning and rollback, the browser player and Discord Activities, crash reports tied to each build, the in-game bug reporter when you turn it on, analytics and funnels, and MCP for Cursor, VS Code, and Claude Code, plus the CLI. Distribution on Free is the Blazium store, the web player, and BlaziumLauncher. Free also includes lobbies (relay, or scripted with Luau).
- Free lobby limits: 32 open lobbies per game, 4 players per lobby, 2 open lobbies per host, and 4 KiB of lobby data per lobby. STUN/TURN relay is not on Free.
- Until January 31, 2027, Grow is $10 per game per month for 3 months, or $278.40 per game per year. After that date the monthly Grow price is $29 per game. That offer is not the Free plan. Grow is otherwise $29 per game per month, and Scale is $99 per game per month.

## Guides

- [Guides](https://blazium.games/guides): Short how-to pages for selling an indie game, hosting a Godot or Unity web build, multiplayer without a server, Steam auth verification, in-game purchases, crash reporting, and revenue share.
- [Deploy and sell your game with an AI agent](https://blazium.games/guides/ai-agent-deploy-and-sell-your-game): Create the page, upload a build, and set a price with the developer MCP server and chauffeur.

## What Blazium Games is

Blazium Games is an indie game store and hosted backend for Godot, Unity, Unreal, Phaser, and Blazium Engine games. Developers publish and sell games, and a pack the browser player hosts can play in the browser. The same account gives crash reports, analytics, keys, and a Scripted API. Plan prices, including the launch offer, are in What's free above (`docs/plans.md` as of 2026-11-30). The platform is separate from the Blazium game engine at https://blazium.app.

## BlaziumLauncher

- [BlaziumLauncher](https://blazium.games/app): The desktop launcher installs, updates, and launches your library. It runs on Windows 10 and 11 (64-bit) and on Linux (x86_64, Debian package). macOS and phones are not supported. Guide: [desktop app](https://docs.blazium.games/docs/storefront/desktop-app).

## Skills for agents

- [skill.md](https://blazium.games/skill.md): One page that says which Blazium Games skill to load for which job: store pages, deploys, crash reporting, analytics, keys, engine bindings, the player server, purchases, and the Scripted API.
- [Agent skills index](https://blazium.games/.well-known/agent-skills/index.json): Each skill's name, description, URL, and a sha256 digest of the file served there. Each skill is at `https://blazium.games/.well-known/agent-skills/<name>/SKILL.md`.
- [Cursor plugin](https://docs.blazium.games/docs/cursor-plugin): The same skills with the hosted developer and player MCP servers, for Cursor. Install the skills with `npm install @blazium-games/skills`.

## MCP servers

Call initialize with no token. A new person follows the setup_account prompt: create_account, then confirm_account with the email code. An existing person follows the sign_in prompt: login, then confirm_account when a code is required. Those three tools need no bearer. confirm_account returns that server's first key once (bgames_mcp_ on the developer server, bgames_play_ on the player server) and does not return the website session. A later confirm does not rotate a key that already exists. Send accept_legal, and on the developer server accept_developer_terms, only when the human agrees or told you to handle their account, with on_behalf_of_user and agent_assumes_responsibility both true (otherwise error 4115). An account created this way keeps that delegation for its first key; later steps use accept_agreement, finish_account_setup and continue_account_setup, or the human approves each step by the emailed link or code. When a call returns approval_required you may approve it for the person with approve_request (on_behalf_of_user and agent_assumes_responsibility, both true) and retry with the same idempotency_key; the owner is emailed and a standing no still refuses. The developer server turns developer mode on. The player server leaves the account a player. An authenticator challenge, and setting up, replacing or turning off an authenticator, stay on the website; skip_authenticator records a skip only when the human asked. Website signup at https://blazium.games/signup and OAuth consent still work.

- [MCP server](https://mcp.blazium.games/developer): Remote Model Context Protocol server (streamable HTTP) for developers: creating and updating game pages; filling in listing taxonomy, images, and similar titles until the listing check passes; declaring dependencies, engine compatibility, and license; setting prices and donations; editions (standard, deluxe, beta access, bundles) with pay-the-difference upgrades; listing builds, promoting them to channels (stable, alpha, beta, dev, custom) and rolling back; build provenance and virus-scan status; per-build launch health; debug symbol listings (symbols are uploaded with the chauffeur CLI, not MCP); bundled store-asset license checks; mod compatibility against each game's current engine version; reading analytics and sales; payout setup and cash-out of earnings to the account's own Stripe payout account (the owner is emailed after each cash-out); crash reports, crash groups, and downloads of dumps, logs, and stack traces; player bug tickets and reviews (reply, mark fixed or closed); redeemable game key pools and gift links; and issuing deploy keys. Risky actions (key rotation, deleting a game, build, or deploy key, promoting to stable, adding an admin, creating over 100 game keys) wait for the owner's approval by email, or by one prompt in the client when it supports MCP protocol 2026-07-28 and elicitation. Always-ask actions (cash-out, payout address, key changes, add admin, delete game) never take an always yes. Tokens can be scoped to one project and to presets (store page, CI, crash triage, keys, money, read-only). Sign in with OAuth 2.1 + PKCE (no token needed) or send an MCP API key (`bgames_mcp_`) as `Authorization: Bearer`. Buying, wallet, and library are only on the player server. A developer token that purchases or tops up gets `4034`.
- [Player MCP server](https://mcp.blazium.games/player): Separate MCP server that acts for a player: `list_articles` and `get_article` read published blog posts (they do not post or delete comments); recommendations with cited reasons, curated shelves (featured, new, recently updated, made with Blazium, in development, browser playable, community, tools and assets, something for tonight, unheard of), catalog search, game details with build scan states and checksums, reviews, taste feedback, bug reports, friends and what they are playing, redeeming game keys and gift links, beta channels, install and launch hand-offs to the Blazium launcher (blazium:// links, clean builds only), account and email verification, wallet, top-ups, buying games and donating from the account balance within per-agent spending limits with human approval beyond them, library, and download links. The player server buys and tops up from the balance with player:buy. It has no payout tools. Earnings and cash-out are on the developer server, and a player has none. Agents never pay by card. Scopes `player:read`, `player:write`, `player:buy`; player keys start with `bgames_play_`.
- [MCP server card](https://mcp.blazium.games/.well-known/mcp/server-card.json): Machine-readable description of the developer server, its authentication, tools, prompts, resources, and deprecations.
- [Player MCP server card](https://mcp.blazium.games/.well-known/mcp/player-server-card.json): Machine-readable description of the player server.
- [MCP documentation](https://docs.blazium.games/docs/mcp): Setup for Cursor, VS Code, Claude Code, and other MCP clients, plus access scopes and OAuth details.
- [OAuth protected resource metadata](https://mcp.blazium.games/.well-known/oauth-protected-resource/developer): RFC 9728 discovery document for the developer MCP endpoint. `https://mcp.blazium.games/mcp` still reaches the same server.
- [Player OAuth protected resource metadata](https://mcp.blazium.games/.well-known/oauth-protected-resource/player): RFC 9728 discovery document for the player endpoint.
- [Player authorization server metadata](https://mcp.blazium.games/.well-known/oauth-authorization-server/player): RFC 8414 discovery document for the player endpoint.
- [Player MCP documentation](https://docs.blazium.games/docs/mcp/player): Player server scopes, keys, and tools.

## Public API

- [Catalog search API](https://api.blazium.online/api/v1/public/search): Public JSON search of listed games. Parameters q, asset_type, genres, tags, tone (comma-separated lists), session_bucket, net, players, os, arch, engine, engine_version, renderer, license, authorship (human, human_agent, agent_heavy), exclude_warnings (content warnings to leave out), ai_uses (art, audio, code, text, voice, runtime; matches any), sort, page, page_size (up to 50). Results include each game's authorship, generative-AI disclosure, content warnings, and launch-health band. Adult listings only appear for signed-in users who confirmed they are 18 or older and opted in. Only builds that passed the virus scan count as platforms.
- [Popular tags API](https://api.blazium.online/api/v1/public/tags/popular): Public JSON list of the most used tags, optional `prefix` and `limit`.
- [Shelves API](https://api.blazium.online/api/v1/public/shelves/featured): Public JSON shelves `featured`, `new`, `recently_updated`, `made_with_blazium`, `in_development`, `browser_playable`, `community`, `tools_and_assets`, `tonight` and `unheard_of`, with optional `os` and `limit` (1 to 24, default 12). Each game says whether it has a browser build (`has_browser_build`) or downloads (`has_downloads`); shelves without their own order rotate daily.
- [OpenAPI description](https://api.blazium.online/api/v1/public/openapi.json): OpenAPI 3.1 document for the public API (also as [YAML](https://api.blazium.online/api/v1/public/openapi.yaml)): health, catalog search, shelves, tags, articles, listings, reviews, press kits, file provenance, downloads, the editor asset library, crash and event ingest, and the build upload entry point.
- [Agent purchases](https://docs.blazium.games/docs/payments/agent-purchases): How agents quote, confirm with the human, and buy from the balance; limits and error codes.
- [chauffeur CLI](https://docs.blazium.games/docs/cli): The command-line uploader for builds, debug symbols, and store media, using the game's deploy key. All build and symbol uploads go through chauffeur or the upload API; the website does not accept them.

## Developer sites and listings

- Developer site llms.txt (`https://<developer>.blazium.games/llms.txt`): Each developer's indexable games, mods and tools, with links to their store pages.
- Listing llms.txt (`https://<developer>.blazium.games/<game>/llms.txt`): A plain-text summary of one listing: type, price, platforms, genres, tags, what players say, content warnings, generative-AI use, parent game, and links.
- Press kits (`https://<developer>.blazium.games/<game>/press`): Factsheet, description, screenshots, quotes, and contacts, with a downloadable zip.
- Mods and tools (`https://<developer>.blazium.games/<game>/mods` and `/tools`): Mods, plugins, tools, and utilities made for a game, from its developer and the community.
- [Sitemap](https://blazium.games/sitemap.xml): The platform's public pages, every published blog post, every indexable store page and developer site; each developer site has its own `/sitemap.xml`. Adult listings, drafts, and listings that opted out of indexing are left out.

## Plans, publishing, and education

- [Pricing](https://blazium.games/pricing): Free to start. As of `docs/plans.md` on 2026-11-30, Grow is $29 and Scale is $99 per game per month, and until January 31, 2027 Grow is $10 per game per month for 3 months or $278.40 per game per year (see What's free). Buyers pay a service fee of 8% + $0.25 on top of the price, and developers pay nothing per sale. A cash-out costs 8% + $0.25 on Free, 7% + $0.25 on Grow, and 6% + $0.25 on Scale. The page also has the quote form for the conversion add-on: Blazium converts your game and sets up hosting, crash reports, and distribution for a one-time fee starting at $24.99, and you keep ownership and your own store accounts. Plans: https://docs.blazium.games/docs/plans.
- [Publishing](https://blazium.games/publishing): Apply with your game. Blazium reviews every title and builds a launch plan around it. Blazium hosts the store page, launcher builds, and the browser player. Other stores stay as links on the page. Blazium does not submit the pack.
- [Education](https://blazium.games/education): Programs for schools and students who make and ship a game.

## Blog

- [Blog](https://blazium.games/blog): Published posts, newest first. Each post is at `/blog/{slug}`. A post's second-level headings have stable anchors, so `/blog/{slug}#section-name` links to one section. An anchor is the heading lowercased with everything except letters, digits, and spaces removed, and words joined by hyphens. A repeated heading gets `-2`, `-3`. Editing a heading changes its anchor.
- [Articles list](https://api.blazium.online/api/v1/public/articles): Public JSON, newest first. `limit` is 1 to 50 (default 20). Optional `q` matches the title or description. Each post has `title` (the whole headline), `title_line2` (its second line, when it has one), and `author`.
- [One post](https://api.blazium.online/api/v1/public/articles/what-is-blazium-games): That post's title, date, cover, author, and markdown body. Comments are `GET /api/v1/public/articles/{slug}/comments`.
- Player MCP: `list_articles` and `get_article` on `https://mcp.blazium.games/player`. Neither tool posts or deletes a comment.
- CLI: `chauffeur blog` lists posts newest first, and `chauffeur blog show <slug>` prints the title and markdown. Neither needs a deploy key.
- [RSS](https://cdn.blazium.online/articles/rss.xml): The same posts as a feed (`application/rss+xml`). Every page on blazium.games advertises it with a `<link rel="alternate" type="application/rss+xml">` tag.

## Documentation

- [Documentation](https://docs.blazium.games/): Guides for store pages, the MCP servers, deploying builds with the chauffeur CLI, crash reporting, and payments. Short map: https://docs.blazium.games/llms.txt. Full text: https://docs.blazium.games/llms-full.txt.
- [Editions](https://docs.blazium.games/docs/payments/selling): Selling several editions of a game (standard, deluxe, beta access, bundles); owners upgrade by paying the difference.
- [Payments](https://docs.blazium.games/docs/payments): Paid games and donations (the buyer pays a service fee of 8% + $0.25 on top; the developer gets the full price), buying, balance top-ups by card or x402 USDC, cash-outs from $25 through Stripe USD (weekdays from 8:00am to 5:00pm Pacific), PayPal (up to 14 business days), or Stripe Crypto and Direct Solana USDC (up to 45 business days). A cash-out waits 64 business hours before it is sent. The cash-out fee is 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. A USDC cash-out also takes the network estimate out of the amount sent. AI agents can set up payouts and cash out on the developer server, and refunds (a buyer asks from the library or at support@blazium.games for a purchase within 7 days and under 2 hours of play, staff accept or decline, and a refund goes to the account balance as credit that cannot be cashed out and is never sent back to a card; donations are not refundable).
- [Usernames](https://docs.blazium.games/docs/account-security): Names that match a platform address, a brand word, or a look-alike of one cannot be chosen at signup or when renaming; an existing account keeps signing in.

## Legal

- [Privacy Policy](https://blazium.games/privacy-policy): What is collected (including payment data), the 1-year analytics retention, and account deletion.
- [Terms of Service](https://blazium.games/terms-of-service): Terms for using Blazium Games, operated by Divine Games, Inc., including payments, fees, taxes, the account balance, cash-outs, refunds, agent purchases and payouts, developer terms, adult content ratings, generative-AI disclosure, player tags, and copyright (DMCA) notices, which are accepted only through the paid DMCA page, forwarded to the uploader, and reviewed by staff.
- [File a DMCA notice](https://blazium.games/dmca): The only way to send a copyright notice. The fee is $100 plus $100 for each uploader account the links belong to, and it is not refundable. Uploaders see notices about their content in Settings > Copyright notices and over the developer MCP server.
- [Permissions & Scopes](https://blazium.games/permissions): GitHub, X, and Discord sign-in and linking scopes, MCP scopes, agent spending limits, keys, and cookies.
- [GitHub API Disclosure](https://blazium.games/github-api-disclosure): What is read from GitHub and how it is used.
- [X API Disclosure](https://blazium.games/x-api-disclosure): What is read from X and how it is used.
- [Discord API Disclosure](https://blazium.games/discord-api-disclosure): What is read from Discord and how it is used.
- [Steam API Disclosure](https://blazium.games/steam-api-disclosure): What is read from Steam for linking, imports, and Steam auth verification.
- [Chat Rules](https://blazium.games/chat-rules): Anything legal is allowed in chat; nothing illegal and never any harm to children. Breaking the rules can lock an account out of chat, suspend it, or lead to harsher action. Chat is not logged. Players can connect any IRC client with a chat token from Settings > Chat.
- [Subprocessors](https://blazium.games/subprocessors): Third-party services that process data, including Stripe and Coinbase for payments.

## Support

- [Support](https://blazium.games/support): How to get help.
- [Report a bug](https://github.com/blazium-games/support/issues): Public issue tracker for bugs in the website, BlaziumLauncher, MCP servers, and chauffeur CLI.
- [support@blazium.games](mailto:support@blazium.games): Account, payment, refund, and security questions.
- [Service status](https://status.blazium.games): Current status, incidents, and scheduled maintenance.
- [Security contact](https://blazium.games/.well-known/security.txt): How to report a vulnerability (RFC 9116).

## Community

- [Discord](https://blazium.app/chat): Community chat.

## Contacts

- [GitHub Org](https://github.com/blazium-games): Blazium Games GitHub Organization.
- [X/Twitter Profile](https://x.com/BlaziumGames): Blazium Games X/Twitter Profile.
- [YouTube Channel](https://youtube.com/@blazium): Blazium Games YouTube Channel.
- [Blazium Games Team](https://blazium.app/meet-the-team): Blazium Games team.

## More by Blazium

- [Blazium (game engine)](https://blazium.app): Blazium game engine is a free, open-source, community-driven game engine based on Godot 4.4.1, designed for developing 2D and 3D games, cross-platform projects, and XR experiences. It offers power, flexibility, and compatibility with Godot assets while removing compatibility-breaking features.
- [Blazium Games](https://blazium.games): A place to publish and download games, applications, mods, and assets. Divine Games, Inc. operates it.
