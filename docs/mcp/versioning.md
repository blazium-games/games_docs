---
title: Versioning
sidebar_position: 6
description: How Blazium Games MCP servers and the public API change, and how much notice you get before anything is removed.
---

# Versioning

Both MCP servers report their version in `serverInfo.version` and on their server cards. The public API is under `/api/v1`.

## What can change without notice

- New tools, prompts, resources, and API routes
- New optional inputs
- New fields in results and API responses
- New error codes for new situations

Write clients that ignore fields they don't know.

## What needs 30 days' notice

- Removing or renaming a tool, resource, route, input, or result field
- Making an optional input required
- Changing what an existing field or error code means

## Scheduled removals

- **1.31.0:** the current cards at `/developer/server-card` and `/player/server-card` are the ones to read. The legacy cards `/.well-known/mcp/server-card.json`, `/.well-known/mcp/player-server-card.json` and `/.well-known/mcp.json` are still served at 1.33.0 and still list tools, prompts and resources. They carry `_meta["games.blazium/legacy"]`.

## Recent additions

Developer server 1.55.0, crashes and play sessions:

- `list_play_sessions` lists the runs of a game and how each ended. `get_play_session` shows one run in order. Both are empty until the game sends [play sessions](../crash-reporting.md#play-sessions).
- `get_crash_overview` compares the crashes of the last 7, 14 or 30 days with the days before. `get_crash_setup` says which parts of crash reporting have worked.
- `list_crash_installs` lists the installations that a crash group affects, and `get_crash_usage` says how much of the daily limits a game has used and why reports were refused.
- `list_game_crashes` takes `code` (the support code a player sent), `same_install_as`, `scene` and `country`. `list_crash_groups` takes `scene`, `country`, `search`, `assignee` and `sort` `installs`, and has the reports of each of the last 14 days in `days`.
- `get_crash` says in `stack_state` how far the stack is.
Developer server 1.53.0, funnels and histograms of a player group:

- `query_funnel` and `query_analytics_histogram` take `segment`, the uid of a [player group](../analytics/player-groups.md). So does a histogram that `set_analytics_view` saves. A histogram takes a group only for playtime and sessions.

Developer server 1.52.0, script errors:

- New tools `get_script_error` and `update_script_error` read and change one [script error](../script-errors.md#work-through-the-errors). `list_script_errors` takes `status`, and its answer has the number of errors for each status.

Developer server 1.50.0, exports and A/B tests:

- `start_analytics_export`, `get_analytics_export_status` and `list_analytics_exports` make a [file of the events](../analytics/exports.md) of a game. The events never appear in chat.
- `list_experiments`, `get_experiment_results`, `create_experiment` and `promote_experiment_winner` run [A/B tests](../analytics/ab-tests.md) on remote config settings. The last two need a `dry_run=true` preview first.
- Player groups, alerts and the weekly report are turned on.

Developer server 1.49.0, alerts:

- `get_analytics_alerts` and `set_analytics_alerts` manage [alerts about player numbers](../analytics-alerts.md), and `set_weekly_report` turns the weekly report on or off.
- `list_game_events` takes the names of the [alert events](./events.md).

Developer server 1.48.0, more analytics questions:

- `query_cohorts` follows players from their start, for example the new players of two builds, and shows for each later day or week who came back, or the sessions, playtime, revenue or one event for each player.
- `compare_games` puts all your games side by side, with the change since the period before.
- `query_analytics_histogram` shows how a number is spread. `list_saved_analytics`, `get_analytics_view` and `get_analytics_dashboard` read [saved charts and dashboards](../analytics/explore.md). `set_analytics_view`, `set_analytics_dashboard`, `delete_analytics_view`, `delete_analytics_dashboard` and `revoke_analytics_public_link` change them (`mcp:analytics.write`).
- `list_player_groups`, `set_player_group` and `delete_player_group`, and the parameter `segment` of `query_analytics`, `query_retention`, `query_cohorts` and `set_analytics_view`, are for [player groups](../analytics/player-groups.md).

Developer server 1.47.0, classes:

- New read tools `list_classes`, `get_class_status` and `get_class_reports` for [teachers](./reference.md#classes).

Developer server 1.46.0, ad report:

- New read tool `get_ad_report` (`mcp:analytics.read`) reads `GET /api/v1/private/games/{game_id}/analytics/ads`, returning `ad_event` impressions, impressions per player and per session, fill share, click share (CTR), reward share, failure reasons, daily trends, breakdowns by network, format (`ad_type`), placement, and platform across desktop, web, and mobile (school projects, paused classes, and child accounts are refused and excluded), and game-reported estimated ad revenue kept separate from confirmed Blazium store revenue.

Developer server 1.44.0, remote config:

- New read tool `get_remote_config` reads a game's remote config draft, live snapshot, version metadata, and optional version history (`include_history`, `limit`).
- New write tools `set_remote_config`, `publish_remote_config`, and `rollback_remote_config` manage typed settings (`string`, `number`, `bool`, `json`), targeting rules (`builds`, `platforms`, `countries`, `languages`, `new_player`, `rollout_percent`, `segment_id`), UTC schedules, and one-step rollback, all covered by `mcp:catalog.write`. Each write requires a `dry_run=true` preview before applying with `dry_run=false` and `confirm=true`, and refuses values that look like API keys, tokens, or passwords.

Developer server 1.42.0, script errors:

- New tool `list_script_errors` lists [script errors](../script-errors.md) that did not end the game. They are not part of any crash number.
- `get_crash_reporter` returns `web_errors`, and `set_crash_reporter` takes it. It lets the browser player ask players for error reports, and is off by default.
- `percentiles_estimated` in `get_sapi_analytics` says when `p50_ms` and `p95_ms` are estimates.

Developer server 1.40.0, analytics setup and event testing:

- New read tools `list_event_schemas` (custom definitions plus Blazium's built-in event catalog), `list_event_references`, `list_recent_events`, `get_event_refusals`, `validate_events` (dry-run validation that saves nothing), and `check_analytics_setup` (app id, builds, last session, SDK version, and `missing_steps`), all covered by `mcp:analytics.read` and `mcp:read`.
- New write tools `upsert_event_schema` and `delete_event_schema` (each changes one definition safely with a `confirm: false` dry-run preview first) and `set_event_references` (upserts up to 500 item/level references with names and optional https pictures), covered by `mcp:analytics.write`.
- New prompt `instrument_game` guides an agent through inspecting a game project, asking confirmation before any personal or free-text fields, registering schemas, validating sample events, adding tracking code, and verifying test events arrive.
- New developer event `analytics.first_event` fires once per build when that build sends its first analytics event.

Developer server 1.36.0, analytics questions:

- `query_analytics` answers questions about any period: split by up to two fields, filtered, and compared with another period. It covers players, retention, playtime, store visits, downloads, browser plays, sales and custom events. Player numbers are `null`, with a `reason`, until the daily player numbers are worked out.
- `query_retention` says how many new players came back after 1, 3, 7, 14 or 30 days.
- `list_analytics_metrics` and `list_analytics_dimensions` list the numbers, fields and values to use in a question. `get_analytics_coverage` says which days have numbers.
- `get_account_analytics` adds up the store numbers of all your games.
- `failed_blocks` in `get_game_analytics`, and `complete` in `get_sapi_analytics` and `get_lobby_analytics`, say when numbers could not be loaded. Do not read those numbers as 0.
- `get_game_build` and `set_host_fetch` return `host_fetch_paused` for a host file URL that is saved and off on the Free plan. `plan_required` with `in_use` in the browser player settings now means set up and off.
- `public_band` and `verified_players` in `get_build_health` have no time limit any more. Each version needs 20 signed-in players who hold the game.

Developer server 1.35.0, crashes and performance:

- New tools `get_crash_group` and `update_crash_group` read and change one crash group. `list_crash_groups` takes filters, `sort` and `page`.
- New tools `list_metrics`, `query_metrics`, `compare_builds` and `find_performance_issues` read performance metrics. See [Performance](./reference.md#performance). The `investigate_slow_build` prompt uses them.
- `get_build_health`, `list_crash_groups` and `get_crash_group` declare an `outputSchema`.

Developer server 1.34.0, custom events:

- `get_event_definitions`, `set_event_definition`, `set_event_definitions`, `restore_event_definitions` and `get_event_results` manage [custom events](../custom-events.md) and read their results.
- New scope `mcp:analytics.write`. `mcp:write` covers it too.
- The `events` block of `get_game_analytics` counts every event. `truncated` is gone from it. `complete` and `reason` say when the totals could not be worked out.

Developer and player servers 1.33.0, buyer service fee:

- `quote_purchase` returns `service_fee_cents`, the 8% + $0.25 the buyer pays on top of the price, and `total_cents` includes it. `buy_post` expects the same total in `confirm_total_cents`.
- `list_game_sales` returns `service_fee_cents`. `sale_fee_cents` is what came out of the price, which is 0 for new sales, so `seller_net_cents` equals the price.

Developer and player servers 1.33.0, sign-in fixes:

- An expired or revoked token gets `401` with `error="invalid_token"` instead of an anonymous connection, so clients sign in again. `-32051` means the sign-in could not be checked and was kept.
- `login` accepts the authenticator or recovery `code` with the `email` and `password` in one call, and keeps working when the client opens a new connection. See [Sign in with an authenticator](./index.md#sign-in-with-an-authenticator).
- A generated password is never shown or returned.

Developer server 1.33.0, alpha and beta applicants:

- New event `application.created`. `list_preview_applications` returns `pending`, the number of people waiting.

Developer server 1.33.0:

- New tool `schedule_release` sets the date and time a listing goes public by itself, cancels it, or reads it. See [Schedule a release](../listings.md#schedule-a-release).
- `update_game_taxonomy` accepts `ai_use_note`, up to 500 characters on what AI was used for.
- `set_press_kit` accepts `wiki_url`. Its description now says what it already did: fields you leave out stay as they are.
- The cards list 281 developer tools and 112 player tools.

Developer server 1.32.1:

- Security tightening, applied immediately: over MCP (API keys, OAuth tokens and deploy keys) an agent can save a payout destination only the first time for each method (set_paypal_payouts, set_solana_payouts, set_stripe_crypto_payouts, set_crypto_payouts). Changing or clearing a saved destination, the default cash-out method and the payout currency are website only and answer 4083. cash_out always uses the account's default method, and cancel_cash_out still works. delete_game is website only and answers 4083.
- Any set or change of payout information, from the website, an agent, staff, or a Stripe event, holds every cash-out for 48 business hours (4096) and emails the account owner. get_payout_methods returns payout_hold_until, payout_changed_at, the saving agent's name, agent_can_set, and set_by_agent per method. get_wallet is the player balance and does not return payout fields. The old 24-business-hour address lock is replaced by this hold.
- delete_game and set_payout_currency stay registered. The cards include the alpha and beta preview tools. See [Payout hold](../payments/wallet-and-cash-out.md#payout-hold).

Developer and player servers 1.32:

- The live cards listed 274 developer and 110 player-server tools.
- An agent that acts for the account holder can approve owner actions in band: `approve_request` (with `on_behalf_of_user` and `agent_assumes_responsibility`, both true, or `4115`) and `list_approvals` on both servers. The owner is emailed afterwards, a standing no (`4213`) still refuses, and an approval works once. New developer tools `manage_sapi_features` and `disable_developer_mode`. `enable_sapi_feature` and the other dashboard-only owner steps (anonymous downloads, destructive data resets, adult listings, Steam import, key rotation, cash-outs and a player's spend over the limit) no longer need the website. Stripe-hosted onboarding, authenticator codes, passwords, linked sign-in accounts and file uploads stay with the person. See [Your agent approves for you](./approvals.md#your-agent-approves-for-you).
- New developer payout tools `set_solana_payouts` and `set_stripe_crypto_payouts` separate direct Solana USDC and Stripe Crypto (Global Payouts / Connect) from Stripe USD (`stripe`), PayPal, and legacy `crypto`. All crypto payout rails settle in up to **45 business days** with a 24-business-hour address lock (replaced by the 48-business-hour payout hold in 1.32.1).
- New player HTTP `402` and Solana Payment Channel tools: `create_mpp_top_up`, `pay_with_mpp`, `open_payment_channel`, `list_payment_channels`, `get_payment_channel`, `submit_channel_voucher`, and `close_payment_channel`. `purchase_game`, `donate_to_game`, and `buy_post` accept direct HTTP `402` (`method: "mpp" | "x402"`). `pledge` is `wallet` or `card`, not MPP or x402. `pay_with_mpp` takes `amount_cents`, `authorization`, `payment_signature`, and `idempotency_key`. `open_payment_channel` takes `channel_pda`, `payer_pubkey`, `deposit_atomic`, `open_tx_sig`, `salt`, and optionally `close_after_hours` and `asset_uid`. The service selects the mint and verifies the deposit. Older callers may omit `mint` and `escrow_ata`. `close_payment_channel` takes `channel_uid` only. `skip_authenticator` requires `on_behalf_of_user` and `agent_assumes_responsibility`. `set_channel` is `stable`, `alpha`, or `beta`.

Developer server 1.31:

- At 1.31 the cards listed 270 developer and 108 player-server tools.
- New developer tools `get_crash_stack`, `request_symbol_download` and `request_build_file_download`. `list_game_crashes` takes `group`, `build_id`, `since`, `limit` and `next`. See [Crash reporting](../crash-reporting.md#reading-crashes).
- A game's deploy key can read the `crash.created` event, and download crashes, symbols and build files with `chauffeur crashes`, `chauffeur builds symbols pull` and `chauffeur builds files pull`. See [Pulling crashes with chauffeur](../crash-reporting.md#pulling-crashes-with-chauffeur).
- `chauffeur sapi logic add`, `sapi logics` and `sapi call` for custom Scripted API endpoints. See [Custom endpoints and features in one pack](../scripted-api.md#custom-endpoints-and-features-in-one-pack).

Developer and player servers 1.30:

- The live cards listed 265 tools on the developer server and 101 on the player server.
- [Server cards](./oauth.md#server-cards-and-the-ai-catalog) (SEP-2127) at `/developer/server-card` and `/player/server-card`, and an AI Catalog at `/.well-known/ai-catalog.json` on both hosts.
- [Skills over MCP](./skills.md): `skills/list`, `skills/get`, `skill://` reads and `resources/directory/read`, with no sign-in.
- [Events](./events.md): `events/list`, `events/poll`, `events/stream`, `events/subscribe` and `events/unsubscribe`, advertised while events are turned on. New developer tools `list_event_subscriptions`, `list_game_events` and `revoke_event_subscription`, and the `watch_game_events` prompt. Subscriptions are listed and revoked on **Settings, MCP** and the game's MCP tab.
- New developer views (MCP Apps `2026-01-26`): bugs, builds, reviews and events. `list_bug_tickets`, `get_bug_ticket`, `get_bug_log`, `update_bug_ticket`, `list_game_builds`, `get_game_build`, `scan_status`, `get_build_health`, `get_web_player`, `list_reviews` and `reply_to_review` now carry a `ui://` view.
- Every tool has a `title`, all four annotations and an icon; nine read tools declare an `outputSchema`; `completion/complete` suggests games and skill paths; game tools mark their uid with `x-mcp-header: Game-Uid`; lists and reads carry cache hints. See [Protocol details](./reference.md#protocol-details).
- Owner approvals, payout setup, the account finish page and password settings open as URL prompts in clients that support URL elicitation. An approval link is used once.
- `finish_account_setup` on an account with no password no longer asks for it in a form. The human sets it on the website finish page.

Developer and player servers 1.29:

- At 1.29 the cards listed 262 developer and 101 player-server tools.
- Doc correction (2026-11-30): the tools listed under 1.20 below are registered as `delete_build` and `import_steam` (not `delete_game_build` and `import_steam_game`), and as `unfriend`, `get_my_inventory` and `list_market` on the player server. `get_account_analytics`, `set_adult_content`, `get_inventory`, `list_listings`, `create_listing`, `cancel_listing` and `remove_friend` are not registered on either server. Adult content is set per listing with `adult` on `create_game` and `update_game`. Both servers also have `set_presence`.
- An agent can accept agreements and finish account setup for the person it acts for. New tools: `list_agreements`, `accept_agreement`, `finish_account_setup` and `continue_account_setup` (and `enable_developer_mode` on the developer server). Each takes `on_behalf_of_user` and `agent_assumes_responsibility`, both true, or the call is refused with `4115`. The person grants it once on the website, with OAuth consent or by creating the account through the agent; otherwise each step returns `approval_required`. New standing-choice actions `accept_agreement` and `complete_account_steps` can only be granted by the person. Security factors, payouts, payment details and linked accounts stay human-only. See [Agents acting for you](../account-security.md#agents-acting-for-you).

Developer and player servers 1.28:

- At 1.28 the cards listed 257 developer and 97 player-server tools.
- Payouts and earnings are developer-only. The player server no longer lists `start_payout_setup`, `get_payout_dashboard_link`, `cash_out`, `cancel_cash_out` or `set_payout_currency`, and a player token that calls a payout route gets `4034`. The payout tools return the Earnings page (`/dashboard/earnings`).
- New developer tools `get_payout_methods`, `set_paypal_payouts` (up to 14 business days) and `set_crypto_payouts` (off by default; crypto arrival SLA updated in 1.32 to up to 45 business days). A saved PayPal email or crypto address satisfies the payment requirement. `cash_out` takes an optional `method` and returns `method` and `due_by`.
- Refunds are a human action. `request_refund` no longer only explains where to ask. It and the new `get_refund_request` are listed only for an account Blazium staff turned MCP refunds on for, and every other account gets `4084`. When on, the owner approves each request.

Developer and player servers 1.27:

- At 1.27 the cards listed 253 developer and 101 player-server tools.
- `list_mcp_activity` is on both servers. It lists the tool calls your agents made, with the outcome, timing, `request_id`, and arguments with secrets removed. The same rows are on **Settings, AI tools** and in the account export. See the [MCP activity log](./reference.md#mcp-activity-log).
- Shelf, search, and game-page results add `web_play_requires` and `has_browser_demo`. A web build can be marked the demo with `chauffeur addfiles --demo`.
- A bug filed from the browser player has `source` `web_player` and can carry `contact_email`, `engine`, and `browser`. See [In-game bug reporter](../bug-reporter.md#from-the-browser-player).

Developer and player servers 1.26:

- At 1.26 the cards listed 252 developer and 100 player-server tools.
- On the developer server, `get_sapi_analytics`, `get_sapi_audit`, `get_lobby_analytics`, and `get_lobby_audit` read how the [Scripted API](../scripted-api.md) and lobby data are used and every change made to them. `get_sapi_usage` and `get_lobby_usage` now include the lobby limits of the game's plan.
- Approval prompts and standing choices are live: see [Approvals](./approvals.md). `list_standing_choices`, `set_standing_choice`, and `revoke_standing_choice` are on both servers, and `set_standing_choice` refuses an allow for an always-ask action.

Developer and player servers 1.25:

- On the developer server, the Scripted API feature tools: `get_sapi_features`, `get_sapi_feature_history`, `enable_sapi_feature` (returns the dashboard link for the owner), `disable_sapi_feature`, `get_sapi_pack_files`, and `get_sapi_file`. The lobby data tools `get_lobby_data`, `set_lobby_data`, `delete_lobby_data`, `reset_lobby_data`, `get_lobby_config`, `set_lobby_config`, `list_lobby_secrets`, `set_lobby_secret`, and `get_lobby_usage` arrived with them. See [Scripted API features](../scripted-api-features.md).

Developer and player servers 1.24:

- [Scripted API](../scripted-api.md) tools: `get_sapi`, `set_sapi`, `list_sapi_packs`, `activate_sapi_pack`, `get_sapi_logs`, `get_sapi_usage`, `get_sapi_data`, `set_sapi_data`, `delete_sapi_data`, `reset_sapi_data`, `get_sapi_config`, `set_sapi_config`, `list_sapi_secrets`, `set_sapi_secret`, and `list_sapi_schedules`. Turning the Scripted API on, activating a pack, deleting a secret, and a real reset_sapi_data wait for the owner's approval. get_sapi_logs also takes until and cursor. The player tool list was unchanged.
- `get_sign_in_funnel` reads the per-game sign-in funnel by day and method.
- Progress writers accept `scripted_api`.

Developer and player servers 1.23:

- At 1.23 the developer server had 217 tools and the player server 100.
- `set_host_fetch` turns on, turns off, or rotates the file URL a host uses to download one web build. The player server does not return that URL.
- `skip_authenticator` records that the human chose not to set up an authenticator. Call it only when the human asked.
- `set_anonymous_downloads` turns the switch on after the human agrees (`confirm_no_license`). The switch covers file downloads, the full web build, and the web demo. `4083` no longer applies to this tool. It needs `mcp:write`.

Developer server 1.22:

- `list_oauth_apps`, `create_oauth_app`, `update_oauth_app`, `rotate_oauth_app_secret`, and `delete_oauth_app`. Prompts `setup_oauth_app` and `review_oauth_apps`. One sign-in application is included on Free. Another one needs Grow ($29/mo per game); Scale includes it. The player tool list was unchanged
- `game_setup_walkthrough` adds an optional `player_sign_in` step. It does not change `ready` or `next_tool`

Developer server 1.21:

- `get_bug_ticket`, `request_bug_screenshot`, and `get_bug_log`. `list_bug_tickets` takes `page` and returns `next_page`. The screenshot tool returns a link. The log tool returns one page. The player tool list was unchanged. The developer server then listed 208 tools
- `game_setup_walkthrough` is read-only. It returns the ordered setup steps, the `validate_listing` checks that still fail, the field limits, and `next_tool`. It does not change the game and does not return secrets

Developer and player servers 1.20:

- No token is required to connect. Call `initialize`, then `prompts/get` for `setup_account` or `sign_in`. The prompt list, tool list, and resource list are readable with no token. A call that needs an account names that prompt, or `elevate_session` when a key already exists. Do not set Authorization and do not call the server with Python. The connection becomes logged in only after sign-in succeeds. `confirm_account` returns that server's first key once and does not rotate a key that already exists. A later connection calls `elevate_session`
- `enable_developer_mode` turns developer mode on for an existing account after the human agrees. Turning it off stays on the website
- Developer tools: `delete_game_build`, `add_game_admin`, `remove_game_admin`, `delete_game`, `get_account_analytics`, `unlink_steam`, `rotate_steam_key`, `resync_steam`, `set_anonymous_downloads`, `import_steam_game`, and `set_adult_content`. Unlink, rotate, resync, anonymous downloads, Steam import, and adult content run only when the tool sends the human's confirm
- Player tools: `get_inventory`, `list_listings`, `create_listing`, `cancel_listing`, `remove_friend`, `get_presence`, and `set_presence_sharing`
- Builds, images, and symbol files stay on the chauffeur CLI. MCP never uploads files

Developer and player servers 1.18:

- Game chat on the player server: `get_chat_connection` (a 10-minute SASL PLAIN sign-in), `get_chat_token_status`, and `request_chat_token` and `revoke_chat_token` (both need `confirm`; the new token is returned once). See [Player tools](./player.md#chat)
- Game chat moderation on the developer server: `get_game_chat`, `set_chat_guests`, `ban_chat_user`, `unban_chat_user`, `suspend_chat_user`, and `unsuspend_chat_user`. See [Game chat](./reference.md#game-chat)

Developer server 1.17:

- New read-only developer tools: `list_copyright_notices` and `get_copyright_notice`, for paid copyright (DMCA) notices that name the account's content. See [Copyright notices](./reference.md#copyright-notices)
- The player server reports 1.17.0 too, with no tool changes

Developer and player servers 1.16:

- Interactive views (MCP Apps). Tools a person should see carry `_meta.ui.resourceUri` (and the older `_meta["ui/resourceUri"]`) pointing at a `ui://blazium-games/…` resource served as `text/html;profile=mcp-app`, and both servers advertise the `io.modelcontextprotocol/ui` extension. See [Player tools](./player.md#interactive-views) and the [reference](./reference.md)
- A purchase, donation, key redeem, friend request, or price change runs only when the human clicks in the view. Key-issuing tools, x402 signing, payout setup, and cash-out stay text-only
- The `checkout`, `wallet`, and `library` views are on the player server. Buying is only there
- The servers no longer advertise the `logging` capability. No tools were added or removed

Developer and player servers 1.15:

- New tools on both servers: `start_payout_setup` and `get_payout_dashboard_link` (Stripe links for the human) and `cash_out` (`amount_cents`). Agents with `player:buy`, `mcp:write`, or `mcp:money` can set up payouts and cash out to the account's own Stripe payout account without approval; the owner is emailed after each agent cash-out. `4083` no longer applies to payouts
- `get_wallet` now returns `payouts` (`connected`, `payouts_ready`), `cash_outs`, and `rules.payout_arrival` to agents (it was worded as up to 72 business hours then; payouts are now processed on weekdays from 8:00am to 5:00pm Pacific)
- Donations are no longer refundable, and purchase results show `refundable_until` as null for donations
- This 1.15 note is history. It was superseded: payout tools left the player server in 1.28.0, every agent cash-out waits for the owner's approval, and the 1.32.1 rules refuse a payout change an agent is not allowed to make (`4083`).

Developer and player servers 1.14:

- New developer tools: `get_store_links` and `set_store_links` for the listing's pages on other stores such as Steam, GOG, or Epic Games Store (`4238` for a link on the wrong site). `get_game_details` returns them as `store_links`
- `search_catalog`: several values in one filter match any of them (comma-separate `asset_type`, `session_bucket`, `net`, `os`, and `authorship`), and `exclude_types`, `exclude_genres`, `exclude_tone`, `exclude_tags`, and `exclude_ai_uses` leave listings out. `sort` defaults to best match
- `os` on `search_catalog` and `get_shelf` accepts `ios`
- `get_shelf` takes eight more shelves (`featured`, `new`, `recently_updated`, `made_with_blazium`, `in_development`, `browser_playable`, `community`, `tools_and_assets`) and a `limit` (1-24). Shelf and search results add `has_browser_build` and `has_downloads`

Developer and player servers 1.13:

- New tools: `set_timezone` (sets the human's IANA timezone; `4085` for an unknown name) and `get_security_status` (authenticator on, skipped, or not chosen, and recovery codes left)
- `get_account` returns `legal_acceptance_required`, `legal_changes`, `setup_required`, `authenticator`, and `gate`. Agents send the human to the website to finish those steps (see [Account security](../account-security.md#for-agents-mcp))
- `set_media` returns a structured `limits` object for the slot it was asked about (thumbnail, cover, or screenshots with `max_images`)
- Signing in to approve an agent uses its own `__Host-BG_MCP` cookie on mcp.blazium.games, signed by the MCP server

Developer server 1.12:

- Tools, mods and plugins: `asset_type` gains `tool` and `plugin`; `create_game` and `update_game` accept `parent`, `adult` and `indexable`, and `update_game` accepts `asset_type`
- `update_game_taxonomy` accepts `ai_uses`
- New tools: `set_mod_settings`, `get_press_kit`, `set_press_kit`, and `hide_community_tag`
- Signing in and creating developer, project or deploy keys need [developer mode](../developer-mode.md) on the account (`4105`)

Player server 1.12: `suggest_tag`, `list_game_addons`, and `exclude_warnings` and `ai_uses` on `search_catalog`. Adult listings stay out of search and recommendations unless the player opted in.

Developer server 1.11:

- Editions: `list_skus`, `upsert_sku`, and `delete_sku`. `set_game_price` returns `4164` while a listing has editions
- Builds: `get_build_health`, `list_build_symbols`, `delete_build_symbols`, `upload_symbols_info`, `bundle_check`, and `mod_compat`
- `update_game_taxonomy` accepts `authorship` and `authorship_credit`
- `set_media` returns the `chauffeur media` commands to upload local files (it no longer accepts `url`)

Player server: `get_shelf`, `sku` on `quote_purchase` and `purchase_game`, and `authorship` on `search_catalog`.
