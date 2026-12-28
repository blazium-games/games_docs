# Blazium Games Skill Tree

Blazium Games is a game publishing platform, with an infrastructure focus. A token belongs to one server: `blazium-games` (developer, `https://mcp.blazium.games/developer`, `/mcp` still reaches it, keys `bgames_mcp_`) publishes pages, builds, crashes, analytics, and keys. `blazium-games-player` (player, `https://mcp.blazium.games/player`, keys `bgames_play_`) finds, reviews, installs, and buys.

## Start Here

[Choose your AI client](https://docs.blazium.games/docs/connectors). Start with [blazium-games-get-started](skills/blazium-games-get-started/SKILL.md). It connects the right server, verifies the account, and routes to the skill that matches the goal.

## Skills

| Skill | Use it to | Key tools |
|-------|-----------|-----------|
| [blazium-games-get-started](skills/blazium-games-get-started/SKILL.md) | Connect, verify, and pick a workflow | `get_profile`, `get_setup` |
| [blazium-games-store-page](skills/blazium-games-store-page/SKILL.md) | Create or edit a store page (games, tools, mods, plugins), set a price or donations, fill the press kit, and run an alpha or beta | `create_game`, `update_game`, `set_game_price`, `set_press_kit`, `list_preview_applications` |
| [blazium-games-deploy](skills/blazium-games-deploy/SKILL.md) | Ship builds from CI or `npm install -g @blazium-games/cli`. A web or phaser pack may name verified connect hosts and turned-on staff services, and the play session stays in the HttpOnly cookie | `get_deploy_info`, `request_deploy_key`, `list_game_builds` |
| [blazium-games-crash-reporting](skills/blazium-games-crash-reporting/SKILL.md) | Send crashes and events from a game | `get_deploy_info`, `list_game_builds`, `get_game_build` |
| [blazium-games-debug-crash](skills/blazium-games-debug-crash/SKILL.md) | Triage and fix crashes, close bug tickets | `list_crash_groups`, `get_crash_group`, `get_crash`, `update_crash_group`, `list_script_errors`, `update_script_error`, `update_bug_ticket` |
| [blazium-games-analytics](skills/blazium-games-analytics/SKILL.md) | Summarize page traffic | `get_game_analytics` |
| [blazium-games-performance](skills/blazium-games-performance/SKILL.md) | Compare two builds, and find slow scenes and hardware | `compare_builds`, `find_performance_issues`, `query_metrics` |
| [blazium-games-keys](skills/blazium-games-keys/SKILL.md) | Inspect and rotate credentials, create redeemable game keys | `list_mcp_keys`, `request_mcp_key`, `request_deploy_key`, `grant_keys` |
| [blazium-games-module](skills/blazium-games-module/SKILL.md) | Private launcher host. Public engine games use `BlaziumGames` | engine module |
| [blazium-games-plugin](skills/blazium-games-plugin/SKILL.md) | Godot addon, and the native extension for crash reports | `games_plugin`, `games_godot` |
| [blazium-games-unity](skills/blazium-games-unity/SKILL.md) | Unity package `com.blazium.games` | `games_unity` |
| [blazium-games-unreal](skills/blazium-games-unreal/SKILL.md) | Unreal plugin `BlaziumGames` | `games_unreal` |
| [blazium-games-phaser](skills/blazium-games-phaser/SKILL.md) | Phaser 3 and 4 web player plugin. Verified connect hosts and turned-on staff services are allowed too. The play session stays in the HttpOnly cookie | `games_phaser` |
| [blazium-games-launcher](skills/blazium-games-launcher/SKILL.md) | Download BlaziumLauncher and hand over `blazium://` links | `https://blazium.games/app` |
| [blazium-games-sdk](skills/blazium-games-sdk/SKILL.md) | Native library, launcher mode or standalone. Blazium Engine loads it through `BlaziumGames` | `games_sdk` |
| [blazium-games-web-sdk](skills/blazium-games-web-sdk/SKILL.md) | Browser bridge `window.Blazium`. A plain page is `web` / `"1"` / `custom`. Verified connect hosts and turned-on staff services are allowed too. The play session stays in the HttpOnly cookie | `blazium-sdk.js` |
| [blazium-games-lobby-pack](skills/blazium-games-lobby-pack/SKILL.md) | Publish a Luau lobby pack | `chauffeur lobby publish` |
| [blazium-games-sapi](skills/blazium-games-sapi/SKILL.md) | Write, test, and publish Scripted API logic with stored data, leaderboards, and schedules | `chauffeur sapi publish`, `get_sapi`, `activate_sapi_pack` |
| [blazium-games-player](skills/blazium-games-player/SKILL.md) | Connect the player server, get recommendations, review games, report bugs, join an alpha or beta, check the library and spending limit | `recommend`, `search_catalog`, `write_review`, `get_library`, `apply_preview` |
| [blazium-games-purchases](skills/blazium-games-purchases/SKILL.md) | Buy, donate, top up, and download with the human's approval | `quote_purchase`, `purchase_game`, `get_wallet` |
| [blazium-games-payments-402](skills/blazium-games-payments-402/SKILL.md) | Pay over HTTP 402 (MPP/x402 V2), manage Solana Payment Channels, configure crypto payout rails (45 business days), and meter SAPI | `create_mpp_top_up`, `open_payment_channel`, `set_solana_payouts` |

## Typical paths

- **New game:** get-started, store-page, deploy, crash-reporting
- **Sell a game:** store-page (verify email, set a price), deploy
- **Buy a game:** player, purchases
- **Existing game, new build:** deploy, crash-reporting
- **Game logic without a server (scores, rewards, leaderboards):** sapi
- **Players report crashes:** debug-crash
- **Find something to play:** player
- **Leaked key:** keys

## References

- [Tools](skills/blazium-games-get-started/references/tools.md)
- [Resources](skills/blazium-games-get-started/references/resources.md)
- [Prompts](skills/blazium-games-get-started/references/prompts.md)
- [Authentication](skills/blazium-games-get-started/references/auth.md)
