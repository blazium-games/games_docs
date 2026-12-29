---
title: Reference
sidebar_position: 4
description: Every tool, prompt, and resource exposed by the Blazium Games developer MCP server.
---

# Reference

This page covers the developer server at `https://mcp.blazium.games/developer`. `https://mcp.blazium.games/mcp` still reaches that server. The player server is on [Player MCP](./player.md).

`uid` accepts a game uid or its vanity name. "Account only" means a project-bound token is refused with `4030`. "Write" means the token needs `mcp:write` or the narrower write scope for that tool's group (see [Scopes](#scopes)). Buying, wallet, and library are only on the [player server](./player.md). A developer token that purchases or tops up gets `4034`.

## Publishing approval

When `update_game` changes an existing listing to `public`, or a call sets or moves a scheduled release, expect `approval_required` with action `make_public`. The same action covers a change to `invisible` (Link only) for a project linked to a school class with link approval enabled. Each decision covers only the requested visibility. This applies to the owner's agent too. When `agent_can_approve` is false, wait for the project owner. After approval, repeat the original call with the same target, exact release time and idempotency key. A pending request does not publish the page. See [publishing a page](./approvals.md#publishing-a-page).

## Tools

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_profile` | none | Current user. Account only |
| `list_mcp_activity` | optional `game`, `tool`, `status`, `request_id`, `since`, `until`, `limit`, `cursor` | Tool calls this account's agents made over MCP, newest first, with outcome, timing, request id, and arguments with secrets removed. Kept 30 days |
| `list_games` | none | Games you own or administer, and pending admin invites |
| `get_game` | `uid` | One game's settings |
| `get_lobby` | `uid` | Lobby settings and published packs: enabled, relay or scripted, TURN, the active checksum, and pack history |
| `set_lobby` | `uid` (required), `enabled`, `lobby_type` (`relay` or `scripted`), `ice_enabled` | Only the fields you pass change. Write |
| `create_game` | `name` and `idempotency_key` (required), `tagline`, `description`, `visibility`, `asset_type`, `vanity_name`, `adult`, `indexable`, `parent` | New store page. Tools, mods and plugins need a `parent` before they can go public. Needs [developer mode](../developer-mode.md) (`4105`). Account only, write |
| `update_game` | `uid` (required), `name`, `tagline`, `description`, `visibility`, `status`, `preview_auto_join`, `sell_alpha`, `sell_beta`, `alpha_price_cents`, `beta_price_cents`, `alpha_access_only`, `beta_access_only`, `alpha_for_buyers`, `beta_for_buyers`, `alpha_credit_paid`, `beta_credit_paid`, `alpha_applications`, `beta_applications`, `alpha_auto_join`, `beta_auto_join`, `asset_type`, `adult`, `indexable`, `parent` | Update a page; only the fields you pass change. Setting `public` fails with `4225` until the listing check passes. An empty `parent` object clears the parent. `status` `alpha` or `beta` is the listing stage, not a release channel. Each channel has sell access, allow applications, and join without approval. Selling off and applications off is invite only. `alpha_access_only` or `beta_access_only` `true` sells that access without the full game; a change affects later purchases only and applies to all editions of that channel. `alpha_for_buyers` or `beta_for_buyers` `true` lets people who paid for the game in without applying; while access is sold, only those who paid at least its price, and it does nothing while selling and applications are both off. `alpha_credit_paid` or `beta_credit_paid` `true` subtracts what people paid for the game from the price of the access, at least 50 cents remain. All are off by default. Write |
| `list_preview_applications` | `uid`, optional `before` | Applicants for an alpha or beta, newest first. Username and seat, never an email. `pending` counts everyone waiting. `next_before` is the next page |
| `decide_preview_application` | `uid`, `user_uid`, `username` (invite), `action` (`accept`, `decline`, `remove`, `grant`, or `invite`), optional `idempotency_key` | Accept grants a preview seat. Decline and remove revoke it. `invite` grants a seat by username. `grant` gives that person ownership and waits for the account owner. A seat does not unlock the other sold channel. Write |
| `grant_preview_ownership` | `uid`, `confirm` (must be true), optional `idempotency_key` | Gives ownership to every current preview holder. Skips people who already own the game. Waits for the account owner. Write |
| `get_game_analytics` | `uid`, optional `build` | Store page views and visitors, the 30-day `downloads` and `plays` blocks, the store funnel, sign-ins and connections, registered funnel events, stable build health, and Scripted API and lobby use. The periods are fixed: 30 days, or the [plan's history](../plans.md). Days are UTC. `build` limits only the registered events. `truncated` marks a block that hit its row limit. `failed_blocks` names each of `events`, `sapi` and `lobby` that could not be loaded. Their numbers are unknown, even where they read 0. Purchases and earnings are only for the owner and the managers, and a key needs `mcp:read` or `mcp:money`. For others they are null, `sales_visible` is false and `sales_hidden_reason` says why. See [Download analytics](../download-analytics.md) and [Progress](../progress.md) |
| `query_analytics` | `uid`, `metrics`, optional `more_games`, `from`, `to`, `step`, `group_by`, `filters`, `segment`, `compare_to`, `sort`, `limit`, `next` | Numbers over dates you choose: players (active, new, returning, retention, playtime), store visits, downloads, browser plays, sales and custom events. Split them by up to two fields, filter them and compare them with another period. `to` is the first day that is not counted. An answer has at most 200 rows. When there are more, it has `next`: send it back with the same arguments to read on. `notes` says what to tell the person, such as rows left out, too few players, or days the [plan's history](../plans.md) does not show. A value of `null` is not known, and is not 0. Player numbers are `null`, with a `reason`, until the daily player numbers are worked out. Sales need the owner or a manager of the game. A key needs `mcp:read` or `mcp:analytics.read` |
| `query_retention` | `uid`, optional `days` (1, 3, 7, 14, 30), `rolling`, `cohort` (`total`, `day`, `week`, `month`), `from`, `to`, `group_by`, `filters`, `segment`, `compare_to`, `next` | How many new players came back 1, 3, 7, 14 or 30 days after their first day. With `rolling` a later day counts too. With fewer than 20 players there is no share, and `notes` says so |
| `query_cohorts` | `uid`, optional `from`, `to`, `group_by`, `column`, `last_column`, `value`, `event`, `start_event`, `return_event`, `view`, `filters`, `segment`, `limit`, `offset` | A table that follows players from their start. It has no rows, and a `reason`, until the daily player numbers are worked out. A row is a group: `group_by` is `day`, `week` (default) or `month` of the start, `first_build`, `country`, `platform` or `source` (where the game ran, `player` or `web`). A column is a day or week since the start (`column`, up to day 60 or week 52). `value` is `retention`, `sessions`, `playtime`, `revenue` or `event`, the last four for each player of the group. `view` is `each` or `added_up`. A cell without a value says why: `not_happened`, `too_few_players` for fewer than 20, or `too_few_active` for sessions, playtime or events of fewer than 5 of them. Every plan has it, for the groups inside the [plan's history](../plans.md). Revenue needs the owner or a manager of the game. See [Cohort tables](../cohorts.md) |
| `list_analytics_metrics` | | The numbers `query_analytics` can answer, with their meaning, unit and the fields that split them |
| `list_analytics_dimensions` | `uid`, optional `name`, `source`, `event`, `search`, `from`, `to`, `limit`, `offset` | The fields that split or filter the numbers of a game, with the fields of its own events. With `name` it lists the values of that field in a period, most used first, such as countries, builds or event names |
| `get_analytics_coverage` | `uid` | The first and last day of each source, the last whole day, and how far back the plan shows |
| `compare_games` | optional `from`, `to`, `limit`, `offset` | All your games side by side: players, new players, day 1 and day 7 retention, playtime, earnings and the share of installs without a crash, each with the period before and the change. Without dates it covers the last 20 whole days. `to` is the first day that is not counted. `players_of_several_games` counts signed-in players of more than one game, and only from 20. A value of `null` has a `reason` and is not 0. Player numbers are `null` until the daily player numbers are worked out. Each game shows as many days as its own [plan](../plans.md) keeps. Class projects are left out. Earnings need the owner or a manager, and a key with `mcp:read`, or `mcp:analytics.read` with `mcp:money` |
| `get_account_analytics` | optional `offset` | Store numbers of all your games together, and per game. The periods are fixed, as in `get_game_analytics`. It leaves out games you may not use over MCP |
| `get_analytics_alerts` | `uid` | The [alerts about player numbers](../analytics-alerts.md): your own, the built-in ones, which are open, the last starts and ends, and whether the weekly report is on |
| `set_analytics_alerts` | `uid`, optional `rules`, `no_events`, `retention_drop`, `refused_events`, `email_owner` | Change the alerts. `rules` is the whole list, and an alert that is left out is removed |
| `set_weekly_report` | `uid`, `email` or `discord` | Turn the weekly report on or off, by email to you or on the game's Discord addresses |
| `get_web_player` | `uid` | Browser player settings: enabled, full build, demo build, size, embed, Discord, Telegram, connect hosts, and share links. An unverified host includes its stable TXT value. Free allows 1, Grow 5, and Scale 10. Web and Phaser packs use the verified hosts. `saas_services` turns on staff-published hosts, which do not use a slot |
| `add_connect_host` | `uid`, `host`, optional `wildcard` | Saves an outbound hostname and returns `id`, `txt_name`, `token`, and `state`. `token` is a stable hash of the account and the domain. It does not expire, and a later list shows it again. Covered by `mcp:build.write` |
| `verify_connect_host` | `uid`, `host_id` | Checks the TXT record. A missing or wrong record leaves the host and returns the reason. Verify can wait for DNS. Covered by `mcp:build.write` |
| `remove_connect_host` | `uid`, `host_id` | Removes one hostname. The developer can add it again. Covered by `mcp:build.write` |
| `set_web_player` | `uid`, optional `enabled`, `full_build_id`, `demo_build_id`, `width`, `height`, `fullscreen`, `mobile`, `click_to_play`, `hide_branding`, `start_fullscreen`, `embed_enabled`, `embed_domains`, `embed_game`, `saas_services`, `discord_enabled`, `application_id`, `public_key`, `telegram_enabled`, `telegram_bot_id`, `reddit_enabled`, `reddit_app_name`, `youtube_enabled`, `tiktok_enabled`, `tiktok_client_key`, `douyin_enabled`, `douyin_app_id`, `wechat_enabled`, `wechat_app_id`, `offer_build_id`, `for_sale`, `price_cents`, `is_demo`, `embed_supported`, `platforms`, `share_build_id`, `share_enabled` | Pair `share_build_id` with `share_enabled`. An empty string clears `full_build_id`, `demo_build_id` or `embed_domains`. To replace a build offer, send `offer_build_id`, `for_sale`, `price_cents`, `is_demo`, `embed_supported` and `platforms` together. Include false, zero and empty values explicitly. Upload `designations`, `for_sale`, `price_cents`, `is_demo`, `embed_supported`, `web_pack`, and `export_targets` with the build file. Store shelves `steam`, `gog`, `epic`, and `itch` can be priced. A launch host or an embeddable build cannot. An embedded game cannot be sold. The price is not a separate checkout. Instagram is not a launch. Some platforms need [Grow](../plans.md#publishing-to-other-platforms), and `platforms` in `get_web_player` says which ones this game can start. Covered by `mcp:build.write`. `connect_domains` is up to 8 https hostnames. Connect hosts are verified hostnames. Free allows 1, Grow 5, and Scale 10. Web and Phaser packs use them too. `saas_services` turns on staff-published hosts, which do not use a slot |
| `set_host_fetch` | `uid`, `build_id`, `enabled`, optional `rotate` | Turns on, turns off, or rotates the file URL a host uses to download one web build. TikTok, Douyin, WeChat, YouTube, Reddit, Newgrounds, CrazyGames, Poki, Meta, and GameDistribution can have one. Discord, Telegram, Steam, GOG, Epic, and itch do not. The old address fails after it is turned off or rotated. The URL needs [Grow](../plans.md#publishing-to-other-platforms). On Free a saved URL is off (`host_fetch_paused`) and works again after an upgrade. The player server does not return this URL |
| `get_achievements` | `uid` | Achievement definitions and their writers |
| `set_achievements` | `uid`, `achievements` | Replaces the achievement list. Covered by `mcp:catalog.write` |
| `get_stats` | `uid` | Integer stats, their op, and their writers |
| `set_stats` | `uid`, `stats` | Replaces the stat list. Covered by `mcp:catalog.write` |
| `get_funnels` | `uid` | Legacy name for the game's allowed custom events and their writers (see [Progress](../progress.md#funnels)) |
| `set_funnels` | `uid`, `funnels` | Legacy name for replacing the game's allowed custom events list (works on every plan including Free). Covered by `mcp:catalog.write` |
| `list_funnels` | `uid` | Lists built-in (`builtin:first_session`, `builtin:store_to_play`) and saved multi-step [ordered funnels](../analytics/funnels.md), plus allowed events and plan history window. Covered by `mcp:analytics.read` |
| `query_funnel` | `uid`, `funnel_uid` or `steps`, optional `order_mode`, `window_seconds`, `count_unit`, `from`, `to`, `origin`, `build`, `country`, `platform`, `first_build`, `segment`, `breakdown`, `compare_builds` | Runs a saved, built-in, or ad-hoc ordered funnel query. Returns per-step counts, numerator and denominator for every conversion and drop-off rate, median/avg time between steps, breakdowns, and side-by-side build comparison. Covered by `mcp:analytics.read` |
| `create_funnel` | `uid`, `name`, `steps` (2 to 10), optional `description`, `order_mode`, `window_seconds`, `count_unit` | Saves a custom ordered conversion funnel (no limit on saved funnels; available on every plan). Covered by `mcp:analytics.write` |
| `delete_funnel` | `uid`, `funnel_uid`, `confirm` | Deletes a saved custom funnel definition (stored events stay). Covered by `mcp:analytics.write` |
| `get_event_definitions` | `uid` | [Custom events](../custom-events.md), their fields, and the last ten versions of the list |
| `set_event_definition` | `uid`, `event_name`, `fields`, optional `description`, `enabled`, `warn_only`, `aggregations` | Adds or changes one custom event. Covered by `mcp:analytics.write` |
| `set_event_definitions` | `uid`, `definitions`, optional `confirm_remove` | Replaces the whole list. If that would remove an event that `confirm_remove` does not name, nothing changes and the names are returned. Covered by `mcp:analytics.write` |
| `restore_event_definitions` | `uid`, `version_uid`, optional `confirm` | Says what an earlier version would change. With `confirm` it goes back to that version. Covered by `mcp:analytics.write` |
| `get_event_results` | `uid`, optional `event_name`, `days`, `build`, `origin` | Counts by day and build, and events that did not fit. With `event_name` also the numbers of each field. `complete: false` means the numbers could not be worked out |
| `list_event_schemas` | `uid` | Custom event schemas alongside Blazium's built-in event catalog (`builtin_events`), allowed field types, aggregations, and metadata storage usage. Covered by `mcp:analytics.read` |
| `list_event_references` | `uid`, optional `entity_type` | Registered reference entities (items, levels, enemies, characters) with names, categories, image URLs, attributes, and storage usage. Covered by `mcp:analytics.read` |
| `upsert_event_schema` | `uid`, `event_name`, `fields`, optional `description`, `enabled`, `warn_only`, `aggregations`, `confirm` | Safely adds or updates one custom event schema without touching others. Leave `confirm` false first for a dry-run preview; pass `confirm: true` to save. Covered by `mcp:analytics.write` |
| `delete_event_schema` | `uid`, `event_name`, optional `confirm` | Safely removes one custom event schema without touching others. Leave `confirm` false first for a dry-run preview; pass `confirm: true` to delete. Covered by `mcp:analytics.write` |
| `set_event_references` | `uid`, `references`, optional `dry_run` | Upserts up to 500 reference entities with human-readable names, categories, optional public https `image_url`, and attributes. Pass `dry_run: true` to preview bytes first. Covered by `mcp:analytics.write` |
| `list_recent_events` | `uid`, optional `event`, `build`, `platform`, `session`, `origin`, `test_only`, `own_first`, `sent_via`, `from`, `to`, `limit`, `before` | Newest stored analytics events, filterable by event name, build, session, or developer/test runs (`test_only` or `own_first`). Follow `next` via `before`. Covered by `mcp:analytics.read` |
| `get_event_refusals` | `uid`, optional `days`, `build`, `origin`, `kind` | Refused analytics events and telemetry batches with counts, reasons, closest-name typo suggestions, and fixes. Covered by `mcp:analytics.read` |
| `validate_events` | `uid`, `events`, optional `build_id`, `writer`, `partial` | Dry-run validates 1 to 100 sample events against built-in specs, custom schemas, funnel writers, and references without saving anything or counting refusals. Covered by `mcp:analytics.read` |
| `check_analytics_setup` | `uid` | Checks `app_id`, registered builds, last event, last session, last test run, SDK/engine versions, recent refusals, and `missing_steps`. Covered by `mcp:analytics.read` |
| `get_level_report` | `uid`, optional `from`, `to`, `days`, `build`, `compare_build`, `country`, `platform`, `world`, `origin` | Per-level progression report from `level_start`, `level_complete` and `level_fail`: started, completed, failed, stopped, win share (percentages hidden below 20 players), average attempts to win (SDK or computed server-side), time to win, score spread, largest drop-off highlights, reference names/images, and side-by-side two-build comparison (`mcp:analytics.read`) |
| `get_ad_report` | `uid`, optional `from`, `to`, `days`, `build`, `country`, `platform`, `network`, `ad_type`, `placement`, `origin`, `source` | Ad report from `ad_event` across desktop, web, and mobile (school projects, paused classes, and child accounts are refused and excluded): impressions, impressions per player and per session, fill share (`loaded / request`), click share / CTR (`clicked / shown`), reward share (`reward / shown` for rewarded ads), failures by reason, breakdowns by network, format (`ad_type`), placement, and platform (percentages hidden below 20 players while exact numerators and denominators remain), and separate game-reported estimated ad revenue (`estimated: true`, never mixed into confirmed store totals). Covered by `mcp:analytics.read` |
| `query_analytics_histogram` | `uid`, `of` (`playtime`, `sessions`, `earnings` or `event_field`), optional `event`, `field`, `from`, `to`, `filters`, `segment` (for `playtime` and `sessions`) | How a number is spread over players, buyers or events, with the average, the middle value and the share of the top tenth. Earnings need the owner or a manager |
| `list_player_groups` | `uid` | The [groups of players](../analytics/player-groups.md) of a game: the ready-made ones and the saved ones, with rules, size and the time they were worked out. Send the uid of one as `segment` to `query_analytics`, `query_analytics_histogram`, `query_funnel`, `query_retention`, `query_cohorts` or `set_analytics_view`. A group under 20 players has no size and cannot be used. Without access to the sales, a group with a rule on spending has only its name |
| `set_player_group` | `uid`, optional `group_uid`, `name`, `rules` | Saves a group by 1 to 10 rules, or changes one with `group_uid`. A rule on spending needs access to the sales. There is no rule on age, school or health. Covered by `mcp:analytics.write` |
| `delete_player_group` | `uid`, `group_uid`, `confirm` | Deletes a saved group for everybody. Ask the person first. Covered by `mcp:analytics.write` |
| `start_analytics_export` | `uid`, optional `from`, `to`, `format`, `event`, `build_id`, `origin` | Makes a [file of the events](../analytics/exports.md) of a game. The events never appear in the answer. Covered by `mcp:analytics.write` |
| `get_analytics_export_status` | `uid`, `export_uid` | The state and size of an export, and once it is done a private download link that works for 15 minutes |
| `list_analytics_exports` | `uid` | The latest exports of a game, and a warning when old events will soon be deleted |
| `list_experiments` | `uid`, optional `status` | The [A/B tests](../analytics/ab-tests.md) of a game with goal, versions and state |
| `get_experiment_results` | `uid`, `experiment_uid` | Players and goal for each version, the difference from the normal version with its certainty, and how many players are still missing |
| `create_experiment` | `uid`, `name`, `goal_metric`, `variants`, and optional limits and dates | Saves a test, and starts it with `start_now`. Send `dry_run: true` first, then `confirm: true`. A test on prices is refused. Covered by `mcp:analytics.write` |
| `promote_experiment_winner` | `uid`, `experiment_uid`, `winning_variant`, optional `note` | Ends a test and makes a version the normal setting for everybody. Send `dry_run: true` first, then `confirm: true`. Covered by `mcp:analytics.write` |
| `list_saved_analytics` | `uid` | The [saved charts and dashboards](../analytics/explore.md) you may see, and the four ready-made dashboards |
| `get_analytics_view` | `uid`, `view_uid`, optional `from`, `to` | The numbers of a saved chart now. At most 200 rows. `notes` says what to tell the person |
| `get_analytics_dashboard` | `uid`, `dashboard_uid` | The charts of a dashboard in their order, with size and question, and its `revision` |
| `set_analytics_view` | `uid`, optional `view_uid`, `name`, `chart`, `shared`, `metrics` or `histogram`, `days` or `from` and `to`, `step`, `group_by`, `filters`, `segment`, `compare_to`, `limit` | Saves a chart, or changes one with `view_uid`. What is left out stays, but `metrics` or `histogram` replaces the whole question. Covered by `mcp:analytics.write` |
| `set_analytics_dashboard` | `uid`, `name`, `shared`, `items`, optional `dashboard_uid` with `revision` | Makes a dashboard, or replaces the name, charts and order of one. An old `revision` is refused. Covered by `mcp:analytics.write` |
| `delete_analytics_view` | `uid`, `view_uid`, `confirm` | Deletes a saved chart, also from every dashboard, and ends its public link. Covered by `mcp:analytics.write` |
| `delete_analytics_dashboard` | `uid`, `dashboard_uid`, `confirm` | Deletes a dashboard. Its charts stay saved. Covered by `mcp:analytics.write` |
| `revoke_analytics_public_link` | `uid`, `view_uid` | Takes back the public link of a chart. A person makes one on the website. Covered by `mcp:analytics.write` |
| `get_economy_report` | `uid`, optional `from`, `to`, `days`, `build`, `country`, `platform`, `currency`, `source`, `origin` | Virtual economy report from `currency_earned`, `currency_spent`, `item_acquired`, and `item_used`: daily earned/spent/net/balance, top sources & uses joined with reference data, splits by days since first play and level, build exploit warnings, and separate rows with spelling hints for misspelled currencies. Covered by `mcp:analytics.read`. Informational only: never use for payouts |
| `get_presence_writers` | `uid` | Who may set the short presence status |
| `get_presence` | none | This account's presence. A developer token can call this route |
| `set_presence_writers` | `uid`, `writers` | Replaces that list. Covered by `mcp:catalog.write` |
| `list_server_keys` | `uid` | Game server key names, prefixes, roles, scopes and last use. No secrets |
| `request_server_key` | `uid`, `role` (`game_server` or `private_server`), optional `name`, `scopes` (`game`, `reports`) | Returns the secret once. `reports` lets a server send crashes, events and bug reports. Without `scopes` the key gets `game` only. The owner changes an existing key on the website |
| `revoke_server_key` | `uid`, `key_id` | Revokes one game server key |
| `list_items` | `uid`, optional `cursor` | One page of item definitions. `next` is the cursor for the following page. Covered by `mcp:read` |
| `create_item` | `uid`, `itemdef_id`, `name`, `platform_type`, optional stats and sockets | Creates a definition. `unique` is only set here. Covered by `mcp:catalog.write` |
| `update_item` | `uid`, `itemdef_id` and the fields to change | Edits a definition. `unique` cannot change. Covered by `mcp:catalog.write` |
| `give_items` | `uid`, `itemdef_id`, `quantity`, `request_id`, `recipients` | Gives one item to handles or emails. Covered by `mcp:catalog.write` |
| `list_item_sets` | `uid`, optional `cursor` | One page of named sets. Bonuses are stored, not applied |
| `upsert_item_set` | `uid`, `name`, optional `set_uid`, `pieces`, `bonus` | Covered by `mcp:catalog.write` |
| `sync_item_schema` | `uid`, `mode` (`sync`, `overwrite`, or `addon`) | Updates Steam item definitions. Does not move player items. Covered by `mcp:steam.manage` |
| `set_inventory_flags` | `uid`, `confirm`, optional `inventory`, `transfer` | Turns a switch on. Neither switch can be turned off. Covered by `mcp:steam.manage` |
| `list_mint_keys` | `uid`, optional `cursor` | One page of names and prefixes. Covered by `mcp:keys.manage` |
| `request_mint_key` | `uid`, `name` | Returns the 128-character secret once. It can mint, set stats, socket, unsocket, and use items. A player token cannot |
| `rename_mint_key` | `uid`, `key_id`, `name` | Covered by `mcp:keys.manage` |
| `revoke_mint_key` | `uid`, `key_id` | Covered by `mcp:keys.manage` |
| `list_game_crashes` | `uid`, optional `group`, `build_id`, `origin`, `since`, `code`, `same_install_as`, `scene`, `country`, `limit`, `next` | Crash reports, newest first, up to 100 a page. Filter by crash group (from `list_crash_groups`), build id, or an RFC 3339 time, and follow `next` for the following page. `chauffeur crashes pull` saves reports, dumps and logs for automation |
| `get_crash` | `uid`, `crash_id` | One crash report including stack excerpt |
| `get_crash_stack` | `uid`, `crash_id`, optional `offset` | One page (at most 16 KiB) of the crash's symbolicated stackwalk as text. Call again with `next_offset` until it is absent. An error when the crash has no stackwalk yet (`has_stack` in `get_crash`). `chauffeur crashes stack` writes the whole file. Covered by `mcp:crash.read` |
| `request_crash_download` | `uid`, `crash_id`, `kind` | Private download URL for `dump`, `log`, or `stack`, valid for 1 hour. Covered by `mcp:crash.read` |
| `request_symbol_download` | `uid`, `build_id`, `symbol_uid` | Private download URL for one Breakpad symbol file of a build (`symbol_uid` from `list_build_symbols`), valid for 1 hour. `chauffeur builds symbols pull` downloads every file of a build |
| `request_build_file_download` | `uid`, `build_id`, `file_uid` | Short-lived private download URL for one scanned file of a build you manage (`file_uid` from `list_game_builds`), valid for 5 minutes. Web builds are not downloaded, and a file that is still being scanned or was rejected answers an error. `chauffeur builds files pull` downloads every file of a build |
| `get_crash_reporter` | `uid` | Reads crash webhooks (enabled, webhook URLs, last delivery status) and `web_errors`, which says whether the browser player [asks players for error reports](../script-errors.md#errors-in-the-browser-player). The signing key is never returned (refresh it with `set_crash_reporter`). The key is not the bug reporter key. Covered by `mcp:crash.read` |
| `set_crash_reporter` | `uid`, optional `enabled`, `web_errors`, `webhooks`, `redact_fields`, `refresh_signing_key` | Turns crash webhooks on, replaces up to five https URLs, turns error reports of browser players on or off (`web_errors`), names up to 50 [fields to remove](../crash-reporting.md#what-was-removed-from-a-report) from every new crash report (`redact_fields` replaces the list), or refreshes the signing key. A refresh returns only the new key. Covered by `mcp:crash.write` |
| `list_mcp_keys` | none | Account key prefixes only. Account only |
| `get_setup` | none | Account, games, public URLs, latest `build_id`. No secrets. Account only |
| `get_deploy_info` | `uid` | Upload, crash, and page URLs, and the build list. get_deploy_info lists the short code only. It does not include the access token or the secret |
| `list_game_builds` | `uid` | Builds. `build_id` is the build UID for CI and crash reporters (`X-Build-Id`), not a version string |
| `delete_build` | `uid`, `build_id` | Deletes one build. A public game must keep a clean build. The owner approves this. Write |
| `add_game_admin` | `uid`, `invite`, optional `idempotency_key` | Invites an admin. Only the owner can invite, and the owner approves this. Write |
| `remove_game_admin` | `uid`, `admin_id` | Removes an admin. Only the owner can remove one. Write |
| `delete_game` | `uid`, optional `idempotency_key` | Website only: refused with `4083` over MCP (the tool stays registered). The owner deletes a game on the website. Write |
| `get_game_build` | `uid`, `build_id` | One build, its files, and crash reporter headers |
| `request_mcp_key` | `idempotency_key` (optional) | New account key. **Revokes all previous account keys.** Needs the human's approval. Account only, write |
| `request_deploy_key` | `uid`, `idempotency_key` (optional) | Creating a new deploy key replaces the previous one. Uploads that used the old key stop working. Returns both values once, after the project owner approves. The access token can be copied later from the Deploy keys tab. The secret cannot. Write |

### Scripted API

See [Scripted API](../scripted-api.md). MCP never uploads a pack; `chauffeur sapi publish` does, with the game's deploy key. A pack can hold custom endpoints (any top-level file that is not named like a feature; scaffold one with `chauffeur sapi logic add`) next to features (files named after a feature id, switched on by the owner). Never name a custom file after a feature id: `get_sapi_features` lists them. See [Custom endpoints and features in one pack](../scripted-api.md#custom-endpoints-and-features-in-one-pack).

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_sapi` | `uid` | Enabled, anonymous calls, allowed origins, active pack per channel, plan limits, base URL, packs, and the publish command |
| `set_sapi` | `uid`, optional `enabled`, `anonymous_enabled`, `allowed_origins` | Only the fields you pass change. Turning it on waits for the owner's approval. Covered by `mcp:catalog.write` |
| `list_sapi_packs` | `uid` | Checksum, channel, size, publisher, the channels each serves, and its logic list |
| `activate_sapi_pack` | `uid`, `checksum`, optional `channel` | Serves a stored pack on a channel (default `stable`). An empty checksum stops the channel. Also how you roll back. Waits for the owner's approval. Covered by `mcp:catalog.write` |
| `get_sapi_logs` | `uid`, optional `logic`, `channel`, `level`, `request_id`, `since`, `until`, `cursor`, `limit` | Stored script logs, oldest first, at most 1000 lines a page. `since` and `until` take RFC 3339 or Unix milliseconds. When a page is full the reply has `next_cursor`; pass it as `cursor` for the older lines. Secret values are scrubbed |
| `get_sapi_analytics` | `uid` | Calls, errors, refusals (storage, rate, run budget, feature off) and latency per day and per logic. `complete: false` means the numbers could not be loaded, and `reason` says why |
| `get_sapi_audit` | `uid`, optional `limit`, `before` | Every change to the Scripted API (packs, settings, features, data, config, secrets, staff stops) with who made it, newest first. Follow `next_before` for older entries |
| `get_sapi_usage` | `uid` | Stored data, keys, players and leaderboard entries against the plan, plus the outbound and internal call allowances. `read_only` is true while writes are blocked. The internal allowances only log for now |
| `get_sapi_data` | `uid`, optional `scope`, `channel`, `user`, `prefix`, `after`, `limit` | One page of keys and values in a scope (`global`, `channel` or `user`), at most 200. Follow `next` |
| `set_sapi_data` | `uid`, `key`, `value`, optional `scope`, `channel`, `user`, `ttl` | Writes one value. Obeys the plan's write limits. Covered by `mcp:catalog.write` |
| `delete_sapi_data` | `uid`, `key`, optional `scope`, `channel`, `user` | Deletes one key. Deleting all of a game's data is done on the website. Covered by `mcp:catalog.write` |
| `reset_sapi_data` | `uid`, `scope`, optional `channel`, `user`, `prefix`, `dry_run`, `confirm` | Deletes many keys at once: a scope, one channel, one player, or the keys under a prefix. `scope` is required, and so is `dry_run` or `confirm`. A dry run counts keys and bytes and changes nothing. A real reset needs `confirm` and waits for the owner's approval. The whole-game purge is done on the website. Covered by `mcp:catalog.write` |
| `get_sapi_config` | `uid` | Remote config values per channel, and whether each is public |
| `set_sapi_config` | `uid`, `name`, optional `channel`, `value`, `public`, `delete` | Sets or deletes one value for a channel, or for every channel when `channel` is empty. Covered by `mcp:catalog.write` |
| `list_sapi_secrets` | `uid` | Secret names per channel. Values are never returned |
| `set_sapi_secret` | `uid`, `name`, optional `channel`, `value`, `delete` | Stores or deletes one write-only secret. No tool returns the value. Deleting waits for the owner's approval. Covered by `mcp:keys.manage` |
| `list_sapi_schedules` | `uid` | Scheduled logic, its cron and channel, and recent runs |
| `get_sapi_pack_files` | `uid`, optional `checksum` (64 characters, `active` or `latest`), `channel` | The files of a stored pack with sizes and which are tests. Read-only |
| `get_sapi_file` | `uid`, `path`, optional `checksum`, `channel` | The source of one file in a stored pack, so you can inspect the live scripts. Edit locally with `chauffeur sapi pull`, then `chauffeur sapi publish` |
| `get_sapi_features` | `uid` | Each [feature and capability](../scripted-api-features.md): enabled or not, what it needs, its plan, whether it is sensitive, and the link where the owner turns one on |
| `get_sapi_feature_history` | `uid` | Who turned features on or off, and from where (dashboard, CLI, MCP, staff or migration) |
| `enable_sapi_feature` | `uid`, `feature`, `with_dependencies` | Turns one feature on for a game you own. Needs feature management on (`manage_sapi_features`). A feature that needs others is refused unless `with_dependencies` is true. A sensitive feature (economy, items, inbox, lobby) returns `approval_required`: approve it with `approve_request`, then retry with the same `idempotency_key`. The owner is emailed. Owner only: an admin or a deploy key cannot |
| `disable_sapi_feature` | `uid`, `feature`, optional `cascade` | Turns one feature off. Refused while an enabled feature needs it, unless `cascade` is true. Covered by `mcp:catalog.write` |

### Remote config

Remote config builds on Scripted API public config so games can change typed settings without shipping a new build. Clients fetch evaluated values without signing in via `GET /api/v1/public/config` (with `ETag` / `If-None-Match` caching), and analytics events can attach the active `config_version`.

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_remote_config` | `uid`, optional `include_history`, `limit` (1-50, default 20) | Reads the game's remote config draft, live snapshot, version metadata, and optionally recent published versions |
| `set_remote_config` | `uid`, `settings`, optional `dry_run`, `confirm`, `publish`, `note` | Validates and updates the remote config draft (typed `string`, `number`, `bool`, or `json` settings, rules targeting `builds`, `platforms`, `countries`, `languages`, `new_player`, `rollout_percent`, or `segment_id`, and UTC schedules). Run with `dry_run=true` first to preview the diff, then pass `dry_run=false` and `confirm=true` to save (and optionally `publish=true`). Values that look like API keys, tokens, or passwords are refused. Covered by `mcp:catalog.write` |
| `publish_remote_config` | `uid`, optional `dry_run`, `confirm`, `note` | Publishes the saved remote config draft into a new live version for players. Run with `dry_run=true` first, then pass `dry_run=false` and `confirm=true` to publish. Covered by `mcp:catalog.write` |
| `rollback_remote_config` | `uid`, optional `target_version`, `dry_run`, `confirm`, `note` | Rolls back live remote config in one step to the previous version (`target_version` omitted or `0`) or a chosen historical version. Run with `dry_run=true` first, then pass `dry_run=false` and `confirm=true` to roll back. Covered by `mcp:catalog.write` |

### Lobby data

See [Lobby data](../multiplayer.md#lobby-data). It is a separate store from the Scripted API's data, with the same shape. It works on every plan; Grow and Scale raise the quota.

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_lobby_data` | `uid`, optional `scope` (`global`, `channel`, `user`, `lobby`), `channel`, `user`, `lobby`, `prefix`, `after`, `limit` | One page of keys and values, at most 200. Follow `next` |
| `set_lobby_data` | `uid`, `key`, `value`, optional `scope`, `channel`, `user`, `lobby`, `ttl` | Writes one value within the plan's limits. Covered by `mcp:catalog.write` |
| `delete_lobby_data` | `uid`, `key`, optional `scope`, `channel`, `user`, `lobby` | Deletes one key. Covered by `mcp:catalog.write` |
| `reset_lobby_data` | `uid`, `scope`, optional `channel`, `user`, `lobby`, `prefix`, `dry_run`, `confirm` | Deletes many keys. A dry run counts and changes nothing. A real reset needs `confirm` and waits for the owner's approval. Covered by `mcp:catalog.write` |
| `get_lobby_config`, `set_lobby_config` | `uid`, and for set `name`, `channel`, `value`, `public`, `delete` | Lobby remote config. Covered by `mcp:catalog.write` |
| `list_lobby_secrets`, `set_lobby_secret` | `uid`, and for set `name`, `channel`, `value`, `delete` | Write-only secrets for lobby scripts. Deleting waits for the owner's approval. Covered by `mcp:keys.manage` |
| `get_lobby_usage` | `uid` | Lobby data against the plan, with the plan's lobby limits and script call allowances |
| `get_lobby_analytics` | `uid` | Lobbies opened and closed, peaks, joins, requests turned away at a plan cap, lobby data use and TURN use over the plan's history window. `complete: false` means the numbers could not be loaded, and `reason` says why |
| `get_lobby_audit` | `uid`, optional `limit`, `before` | Every change to lobby data with who made it, newest first. Follow `next_before` for older entries. Secret values are never recorded |

### Releases and trust

Every build file belongs to a channel: `stable` (the default), `alpha`, `beta`, `dev`, or your own lowercase name. Each channel points at one build. A clean upload (one whose files passed the virus scan) moves `alpha`, `beta`, `dev`, and custom channels forward on its own. `stable` waits until you call `promote_build`. `rollback_channel` moves a channel by hand. Players see the clean build each channel points at, plus anything uploaded after the last move. `dev` is only visible to the game's owner and admins, and `alpha`/`beta` channels are only visible to players who joined that channel.

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_channels` | `uid` | Each app's channels with their build, expiry, beta subscriber count, and the last 50 promote, rollback, and upload events |
| `promote_build` | `uid`, `channel`, `build_id`, `expires_in_hours` (0-2160), `idempotency_key` | Points a channel of the build's app at a build whose files passed the virus scan. `expires_in_hours` hides the channel from players after that. Promoting to `stable` needs the human's approval. Write |
| `rollback_channel` | `uid`, `channel`, `app` | Moves one app's channel back to the build it pointed at before. Nothing is deleted. `app` is needed when other apps are on this channel: `main` for the main app, or the app id from `list_channels`. Rolling back `stable` needs the human's approval. Write |
| `list_crash_groups` | `uid`, optional `search`, `assignee`, `status`, `build_id`, `os`, `origin`, `scene`, `country`, `since`, `until`, `sort`, `page`, `limit` | Crash groups, most recently seen first, up to 100 a page (`next_page`), with `status`, `first_seen`, `last_seen`, counts per build, and a `sample_crash_id` for `get_crash`. `sort` is `last_seen`, `first_seen`, `count` or `installs` |
| `get_crash_group` | `uid`, `group` | One crash group with its frames, counts per build, assignee, note, `history` and `revision`. Covered by `mcp:crash.read` |
| `list_crash_installs` | `uid`, `group`, optional `build_id`, `since`, `page`, `limit` | The [installations](../crash-reporting.md#crashes-on-the-website) that a crash group affects, newest first. Covered by `mcp:crash.read` |
| `get_crash_overview` | `uid`, optional `days`, `build_id`, `os`, `scene`, `origin` | Crashes of the last 7, 14 or 30 days against the days before, with the largest, new and returned groups. Covered by `mcp:crash.read` |
| `get_crash_setup` | `uid` | Which parts of crash reporting have worked, each with the last time, and what was refused in the last week. Covered by `mcp:crash.read` |
| `get_crash_usage` | `uid` | Reports and files of the last 24 hours against the daily limits, and refused reports with the reason. Covered by `mcp:crash.read` |
| `list_play_sessions` | `uid`, optional `ending`, `build_id`, `version`, `platform`, `origin`, `since`, `until`, `sort`, `page`, `limit` | The runs of the game, how each ended, and the share without a crash. Empty until the game [sends play sessions](../crash-reporting.md#play-sessions). Covered by `mcp:crash.read` |
| `get_play_session` | `uid`, `session` | One run with its events, crashes and bug reports in order. `session` is the `session_id` of a crash that has `session_recorded`. Covered by `mcp:crash.read`. The events also need `mcp:analytics.read` and the bug reports `mcp:bugs.read`; `hidden` names what was left out |
| `update_crash_group` | `uid`, `group`, `revision`, and at least one of `status`, `assignee`, `note` | `status` is `open`, `fixed` (optional `fixed_build_id`) or `ignored` (optional `ignored_until` or `ignore_events`). A `revision` that is out of date answers `409`. The change is kept in the group's history with the agent's name. Covered by `mcp:crash.write`. With `fixed`, `fix_bugs` also marks the linked open bug tickets as fixed. That part needs `mcp:bugs.write` too: without it the tickets stay as they are, and the answer says so in `bugs_unchanged` |
| `list_script_errors` | `uid`, optional `status`, `build_id`, `os`, `origin`, `since`, `until`, `sort`, `page`, `limit` | [Script errors](../script-errors.md) that did not end the game, [grouped](../script-errors.md#how-errors-are-grouped) by type, files and functions, with file, line, stack, `count`, `runs` and counts per build. They are not part of any crash number. Release exports [leave some errors out](../script-errors.md#what-a-release-export-reports). Covered by `mcp:crash.read` |
| `get_script_error` | `uid`, `error` | One script error with its stack, counts per build and system, status, assignee, note, `history` and `revision`. Covered by `mcp:crash.read` |
| `update_script_error` | `uid`, `error`, `revision`, and at least one of `status`, `assignee`, `note` | The same fields and rules as `update_crash_group`, for one script error. Covered by `mcp:crash.write`. With `fixed`, `fix_bugs` also marks the linked open bug tickets as fixed. That part needs `mcp:bugs.write` too: without it the tickets stay as they are, and the answer says so in `bugs_unchanged` |
| `get_build_provenance` | `uid`, `file_uid` | Uploader, how it was uploaded (`deploy_key` with an 8-character `key_ref`, or `website`), upload time, checksum, and scan history. Never returns a secret |

Crash groups use the top stack frames once a minidump has been stackwalked, and the crash message and OS before that. A new report can take a few minutes to join a group.

### Classes

A teacher's AI tool can read their classes. These tools only read, and `mcp:read` covers them. They need a connection for the whole account. A key for one project does not work.

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_classes` | none | Whether the account is a verified teacher, its schools, and its classes with `ai_rule`. `classes_with_ai_off` counts the classes that block AI tools |
| `get_class_status` | `class` | Each project by team: last upload, channels, virus scan, crashes, open bugs. Each milestone with `on_time`, `late` or `missing` per team. Needs the class setting **Allowed** |
| `get_class_reports` | `class` | Open crash groups of the last 30 days and open bug tickets, up to five of each per project. `details: false` means that you do not manage that project and get the numbers only. Needs the class setting **Diagnose only** or **Allowed** |

The class lead chooses the setting on the website, and the school can set a stricter limit. The replies use team names. They have no names or email addresses of students, but the text of a bug report can contain what its writer typed. No tool can release marks, add or remove people, or change teacher status or school access.

### Performance

These tools read the performance metrics a game sends. All need `mcp:analytics.read`, which `mcp:read` covers. Below 20 devices or 50 windows an answer says `not_enough_data` or `enough_data: false`, and the number is not a result.

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_metrics` | `uid` | Each metric's name, type, unit, last time seen and windows in the last 7 days, and up to 50 values each of scene, GPU family and custom attributes |
| `query_metrics` | `uid`, `metric`, optional `statistic`, `step` (`day` or `hour`), `group_by`, `build`, `next`, and filters | One metric over time, for up to 20 groups. At most 100 points come back. Pass `next` with the same arguments for later points |
| `compare_builds` | `uid`, `build_a`, `build_b` (a build id or a version), optional `metrics` (up to 6), `statistic`, and filters | [Launch health](../listings.md#launch-health), each metric, and the crash groups with reports only from `build_b`. Health also needs `mcp:read`, and crash groups need `mcp:crash.read`. A part the key may not read is named in `unavailable` |
| `find_performance_issues` | `uid`, `metric`, optional `statistic`, `worst` (`highest` or `lowest`), `build`, and filters | The five worst scenes and GPU families with enough data, and the ten worst single windows of the last 7 days with the crashes of the same session |

The filters are `scene`, `os`, `gpu_family`, `origin`, `attributes`, `from` and `to`. The `investigate_slow_build` prompt runs the comparison and then looks for the worst scene and hardware. The comparison includes script errors that are only in the newer build, and the share of sessions without a crash.

### Build health, symbols and bundle check

MCP never uploads files. Symbols and builds are uploaded with the [chauffeur CLI](../cli/index.md) and the game's deploy key. Store images are uploaded with chauffeur or on the game's edit page on the website. These tools read and delete them.

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_build_health` | `uid` | The last 50 builds with `devices`, `crash_free_rate` (the share of devices without a crash), `boot_ok`, `crash_on_boot`, `median_session_seconds` and `band` over the last 30 days, and `verified_players` and `public_band` with no time limit, plus the listing's public band and what each band means. These count devices. `sessions`, `crash_free_sessions` and `crash_free_session_rate` count finished sessions of the last 30 days instead, of players who agreed to a session record. The rate needs 20 sessions. Only the public band affects the store. See [Launch health](../listings.md#launch-health) |
| `list_build_symbols` | `uid`, `build_id` | Breakpad symbol files for a build: `module_name`, `debug_id`, `os`, `arch`, `size`, `checksum`, and the `chauffeur symbols` command to upload more |
| `delete_build_symbols` | `uid`, `build_id`, `symbol_uid` (optional) | Deletes one symbol file, or all of the build's symbol files when `symbol_uid` is empty. Write (`mcp:build.write`) |
| `upload_symbols_info` | `uid`, `build_id` | The exact `chauffeur symbols` command for the build, its limits, and a link to [Symbols](../cli/symbols.md). Uploads nothing |
| `bundle_check` | `uid`, `build_id` | Informational. Compares the files inside the build's zip with asset packs sold on the store and reports each match as `owned`, `licensed`, `attribution` (cc-by, credit needed) or `unlicensed`, with sample paths |
| `mod_compat` | `uid` (a mod), `game` (optional) | Compares the mod's [engine compatibility](#dependencies-compatibility-and-license) with the engine version of each supported game's current builds, per channel and platform: `compatible`, `incompatible` or `unknown`. The versions of the parent game that the mod names in `set_mod_settings` are checked too. `reason` is `engine` or `game_version` ([details](../listings.md#works-with)) |

### Editions

A game can sell up to 8 editions. When it has any active edition, its listed price is the cheapest one with the full game and `set_game_price` can't change it (`4164`). Owners upgrade by paying the difference, at least 50 cents. Access without the full game does not lower the price of the game, and a more expensive edition does not include alpha or beta access. What someone paid lowers the price of that access only with `alpha_credit_paid` or `beta_credit_paid`; a free copy never does. See [Selling](../payments/selling.md#editions).

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_skus` | `uid` | Editions with `slug`, `name`, `kind`, `price_cents`, `active`, `sort_order`, `access_only` (`true` when the full game is not included) and, for bundles, `bundle_asset_uids` |
| `upsert_sku` | `uid`, `sku_uid` (to replace), `slug`, `name`, `description`, `kind`, `price_cents` (99-50000), `bundle_asset_uids`, `active`, `access_only`, `sort_order` (0-100) | `kind` is `standard`, `deluxe`, `alpha_access` (also grants the alpha channel), `beta_access` (also grants the beta channel) or `bundle` (also grants 1 to 10 of your other listings). One kind does not include the other channel. Both include the full game unless `access_only` is `true`. Left out when you replace an edition, it stays as it is. Without `sku_uid` it creates one. Write (`mcp:money`) |
| `delete_sku` | `uid`, `sku_uid` | Retires an edition. Owners keep it; nobody can buy it any more. Write (`mcp:money`) |

### Player feedback

Players review games they own and file bug tickets from the [player server](./player.md) or the store page.

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_reviews` | `uid`, `unreplied`, `page` | Reviews, newest first, with the summary: `count`, `enjoyed`, `quality_avg`, `quality_counts` (1 to 5), and `would_play_with_friends`. `unreplied` lists only reviews without a reply |
| `get_review_reporter` | `uid` | Reads new-review webhooks: enabled, webhook URLs, and last delivery status. The signing key is never returned. The key is not the sale, crash, or bug reporter key. Covered by `mcp:write` or `mcp:catalog.write` |
| `set_review_reporter` | `uid`, optional `enabled`, `webhooks`, `refresh_signing_key` | Turns new-review webhooks on, replaces up to five https URLs, or refreshes the signing key. A refresh returns only the new key. Covered by `mcp:catalog.write` |
| `reply_to_review` | `uid`, `review_uid`, `text` | Public reply shown under the review on the store page (up to 2000 characters). Empty text removes it. Write |
| `list_bug_tickets` | `uid`, `status` (`open`, `fixed`, `unidentified`, `closed`), `origin`, `severity`, `assignee`, `tag`, `crash_group`, `script_error`, `duplicate_of`, `page` | 50 tickets a page, newest first, with counts by status. `none` finds tickets without a severity or assignee. Follow `next_page` until it is absent. `has_screenshot` and `has_log` say which files exist. A dump or log also has a `crash_id` for `get_crash` and `request_crash_download` |
| `get_bug_ticket` | `uid`, `bug_uid` | One ticket, including `has_screenshot` and `has_log`. When `triage` is true, it also has the notes of the team, the `revision` and the `history` |
| `request_bug_screenshot` | `uid`, `bug_uid` | A one-hour `url` for the screenshot. The tool returns the link, not the image |
| `get_bug_log` | `uid`, `bug_uid`, `offset` | One page of the log, at most 16 KiB. Call again with `next_offset` until it is absent |
| `update_bug_ticket` | `uid`, `bug_uid`, `status` (`open`, `fixed`, `unidentified`, or `closed`), `severity`, `assignee`, `tags`, `note`, `duplicate_of`, `crash_group`, `script_error`, `revision` | Sets the status or what the team writes down. Everything but the status needs the `revision` from `get_bug_ticket`, and the answer is 409 when somebody else was faster. Covered by `mcp:bugs.write`. Fixed and unidentified can show an in-game notice. Closed stays silent in the game. |
| `get_bug_reporter` | `uid` | Reads the in-game reporter: enabled, daily cap, webhooks, and last delivery status. The signing key is never returned (refresh it with `set_bug_reporter`). Covered by `mcp:bugs.read` |
| `set_bug_reporter` | `uid`, optional `enabled`, `daily_cap`, `webhooks`, `refresh_signing_key` | Turns the reporter on, sets the cap (1–10000), replaces up to five webhook URLs, or refreshes the signing key. A refresh returns only the new key. Covered by `mcp:bugs.write` |
| `get_steam_auth` | `uid` | Reads whether Steam auth is on, the app id, and whether the Web API key and ticket secret are stored, plus who set each and when. Never returns those secrets. Covered by `mcp:steam.manage` |
| `set_steam_auth` | `uid`, optional `enabled`, `confirm`, `app_id`, `web_api_key`, `ticket_secret` | Writes the app id and the two secrets, and turns auth on when all three are stored. `enabled: false` deletes both secrets only when `confirm` is true. Covered by `mcp:steam.manage` |
| `unlink_steam` | `uid`, `confirm` | Unlinks the game from Steam. `confirm` only after the human agrees. Covered by `mcp:steam.manage` |
| `rotate_steam_key` | `uid`, `confirm` | Replaces the Steam Web API key. The new key is returned once. `confirm` only after the human agrees. Covered by `mcp:steam.manage` |
| `resync_steam` | `uid`, `confirm`, optional `groups`, `web_api_key` | Imports the chosen Steam groups again. `confirm` only after the human agrees. Covered by `mcp:steam.manage` |
| `import_steam` | `app_id`, `web_api_key`, optional `uid`, `groups`, `enable_auth`, `ticket_secret`, `auto_license`, `on_behalf_of_user`, `agent_assumes_responsibility` | Imports a Steam store page into a new draft or an existing listing. Price, press, and images are skipped unless named in `groups`. Both delegation flags must be true. Needs developer mode |
| `set_anonymous_downloads` | `uid`, `enabled`, `confirm_no_license` | Turns the switch on or off. When on, signed-out visitors can download the files and play the full web build and the web demo, with no license. Turning it on needs `confirm_no_license` after the human agrees. Needs `mcp:write`. A missing confirm is `4109`. A paid game or an edition is `4113`. A price while it is on is `4114` |
Only the game's owner and admins can read bug tickets and download their attachments.

### Events

The same feed as the `events/*` methods (see [Events](./events.md)), for agents and views that only call tools. They answer only while events are turned on.

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_event_subscriptions` | optional `uid` | This account's webhook subscriptions: event, game, callback host, agent, last delivery, and whether delivery is active. Never returns a callback URL or a secret |
| `list_game_events` | `uid`, optional `event` (`analytics.first_event`, `bug.created`, `crash.created`, `sale.completed`, `refund.created`, `review.created`, `application.created`, `build.scanned`; default `bug.created`), `cursor` | The `events/poll` answer for one game. The first call starts from now; pass the returned `cursor` next time |
| `revoke_event_subscription` | `sub_id` | Stops one subscription at once. `events/subscribe` makes a new one |

### Copyright notices

Paid copyright (DMCA) notices that name the account's content. Notices appear only once the claimant has paid. See [Copyright (DMCA) notices](../storefront/dmca.md#if-a-notice-names-your-content).

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_copyright_notices` | none | Notices about the account's content: `uid`, `reference`, `status` (`open`, `accepted`, `rejected`, `resolved`, `closed`), claimant, company, filing and decision dates, and how many of the account's links each names. `open` counts notices still under review |
| `get_copyright_notice` | `uid` (from `list_copyright_notices`) | One notice: the claimant's name, company and email, the work described, the statements and signature, the account's links it names and whether those listings were disabled, staff messages, the decision, and `reply_to`. Read only; the human replies to staff by email at `reply_to` with the reference in the subject |

### Dependencies, compatibility and license

These show on the store page as **Uses / Used by**, **License** and **Works with**, and players filter [`search_catalog`](./player.md) by them.

| Tool | Inputs | Notes |
|------|--------|-------|
| `declare_dependency` | `uid`, `target_uid`, `kind` (`uses`, `supports`, or `made_with`), `remove` | Links your listing to another public listing: it uses that asset pack or plugin, it's a mod or plugin that supports that game or tool, or it was made with that tool. Up to 50 links. `remove` drops one. Write |
| `list_dependents` | `uid` | What a public listing uses (`uses`) and which public listings declared a link to it (`used_by`), with its `license_kind` and `compat` |
| `declare_engine_compat` | `uid`, `compat` (up to 10 of `engine`, `min_version`, `max_version`, `renderer`, `platform`) | Replaces the list; an empty list clears it. Either version may be empty to leave that end open, and a `max_version` of `4.3` covers `4.3.x`. Write |
| `declare_license` | `uid`, `license_kind` | `cc0`, `cc-by`, `cc-by-sa`, `paid`, `source-available`, or `proprietary`; empty clears it. Write |

### Tools, mods and press

A tool, mod or plugin names the game it is for with `parent` on `create_game` or `update_game`: `{"game": "uid-or-vanity"}` for a game or application on Blazium Games, or `{"external_name": "...", "external_url": "https://..."}` for one that isn't. The parent's store page lists it under **Tools and utilities** or **Mods and plugins**. See [Listings and search](../listings.md#parent-games-tools-mods-and-plugins).

| Tool | Inputs | Notes |
|------|--------|-------|
| `set_mod_settings` | `uid`, `install_path`, `loader`, `instructions`, `game_min_version`, `game_max_version` | Mods and plugins only (`4234` otherwise). `install_path` is relative to the game folder (for example `mods/my-mod`), `loader` a lowercase slug such as `bepinex`, `instructions` markdown up to 8000 characters. `game_min_version` and `game_max_version` are the versions of the parent game it was made for, such as `1.2` and `1.4`. A field you leave out stays, and an empty text clears it. Write |
| `get_press_kit` | `uid` | The press kit behind the listing's `/press` page and `press.zip` |
| `set_press_kit` | `uid`, `release_date`, `website_url`, `wiki_url`, `press_email`, `trailer_url`, `history`, `features`, `awards`, `links`, `quotes`, `credits` | Fields you leave out stay as they are. A list you send replaces that whole list, so read it with `get_press_kit` first. The website, wiki and trailer links also show on the store page. Links must be https. Up to 20 features, awards, links and quotes, 50 credits. See [Press kit](../press-kit.md). Write |
| `hide_community_tag` | `uid`, `tag`, `show` | Hides a player-suggested tag from the store page, or shows it again with `show`. Without `tag` it lists every suggestion with its vote count. See [Community tags](../listings.md#community-tags). Write |
| `get_store_links` | `uid` | The listing's links to its pages on other stores, shown as **Also on**, and every supported store with its allowed hosts |
| `set_store_links` | `uid`, `store_links` (`platform`, `url`) | Replaces every store link; stores you leave out are removed and an empty list clears them, so read them with `get_store_links` first. One per store: `steam`, `gog`, `epic`, `itch`, `humble`, `microsoft`, `playstation`, `nintendo`, `apple`, `google_play`, or `gamejolt`, each an https link on that store's own site (`4238` otherwise). See [Other stores](../listings.md#other-stores). Write |

### Game chat

Each game has an IRC channel on `irc.blazium.online`. The owner and accepted admins moderate it. See [Chat for publishers](../chat/for-publishers.md).

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_game_chat` | `uid` | The channel name (`irc_channel`), whether guests may join (`chat_guests`), and who is banned or muted with when each mute ends |
| `set_chat_guests` | `uid`, `guests` | Lets people without a license join the channel. Guests can read but can't talk until they own the game. Write |
| `ban_chat_user` | `uid`, `username` | Bans a user from the channel until unbanned and removes them right away. The owner, admins, and `blazium` can't be banned. Write |
| `unban_chat_user` | `uid`, `username` | Lifts a ban. Write |
| `suspend_chat_user` | `uid`, `username`, `minutes` (1-43200) | Mutes a user for up to 30 days; they can still read. Write |
| `unsuspend_chat_user` | `uid`, `username` | Lifts a mute. Write |

### Game keys

Keys give a game to someone for free, for press, bundles, or giveaways. Each code works once and adds the game to the redeemer's library (a license with source `key`). Players redeem at [blazium.games/redeem](https://blazium.games/redeem) or with `redeem_key` on the player server. Pools can also be managed on the **Game keys** tab of the project page.

| Tool | Inputs | Notes |
|------|--------|-------|
| `create_key_pool` | `uid`, `name`, `campaign` | A named pool, such as Press or a bundle. Up to 50 per game. Write |
| `grant_keys` | `uid`, `pool`, `n` (1 to 5000), `campaign`, `idempotency_key` | Creates `n` codes. They come back once, as a `csv_url` that can be downloaded one time within an hour; the codes are stored hashed and can't be shown again. More than 100 at once needs the owner's approval (see below). Write |
| `create_gift_link` | `uid`, `pool`, `note` | A single-use `https://blazium.games/redeem/...` link for one person, shown once. Write |
| `list_key_pools` | `uid` | Pools with `size`, `redeemed`, `unredeemed`, and `gift_links` |

### Approvals for risky actions

Over MCP, rotating an account or deploy key, deleting a deploy key, creating more than 100 game keys at once, adding a project admin, promoting to `stable`, turning the Scripted API on, activating or stopping a Scripted API pack, deleting a Scripted API secret, and deleting a game or build wait for the account owner, even with full access. The call returns HTTP 202 with `approval_required: true`, code `4214`, `email_sent`, and an `approval` object whose `uid` you pass as `approval_id` and whose `confirm_url` the owner can open. The owner also gets an email with the link and a 6-digit code. Once `get_approval` says `approved` (or after `confirm_approval` with the code), repeat the call with the same `idempotency_key`; without one, the same agent repeating the same action reuses the pending approval. An agent that acts for the owner can approve it itself with `approve_request` (see [Approvals](./approvals.md#your-agent-approves-for-you)), and the owner is emailed. Each approval works once. The owner has 30 minutes to decide and the call has to be repeated within 30 minutes of that; for deploy keys each is 6 hours. `expires_in_seconds` is the time left to decide, and `retry_within_seconds` the time there is after the approval. Project tokens can't use `get_approval` or `confirm_approval` (`4030`), so approve those from the email. On the website the owner doesn't need an approval for these. A project admin does for some of them (see [When the owner has to approve](../storefront/team-and-keys.md#when-the-owner-has-to-approve)).

When the client negotiated MCP protocol `2026-07-28` or later and advertises the `elicitation` capability, the call returns an input-required result instead: one prompt with `yes`, `no`, `always_yes`, and `always_no`. The answer is posted back with the retry. Always-ask actions (cash-out, payout address, key changes, add admin, delete game, project sign-in apps) never show the prompt and never take an always yes. A standing deny refuses the call with `4213`. See [Approvals](./approvals.md).

### Scopes

`mcp:write` covers every developer tool except anticheat. `mcp:read` covers the reads, except `get_review_reporter` and anticheat. `list_items` is an `mcp:read` catalog GET. OAuth consent can grant narrower scopes instead:

| Scope | Covers |
|-------|--------|
| `mcp:catalog.write` | Game pages, taxonomy, similar titles, lobby settings, Scripted API settings, packs, data and config, remote config, achievements, stats, funnels, presence writers, dependencies, engine compatibility, license kind, media, review replies, new-review webhooks, mod settings, press kits, community tags |
| `mcp:build.write` | Builds, channels, deploy info, scan status, symbols, bundle check |
| `mcp:crash.read` | Crash reports, crash groups, crash analysis and crash webhook settings. The signing key is never returned by a read. |
| `mcp:crash.write` | Changing the status, assignee and note of a crash group, changing crash webhooks, and refreshing the signing key. Also covers the crash read routes |
| `mcp:bugs.read` | Listing bug tickets and reading the in-game bug reporter |
| `mcp:bugs.write` | Updating bug tickets and changing the in-game bug reporter. Also covers the read routes |
| `mcp:steam.manage` | Reading and changing Steam auth settings. The Web API key and ticket secret can be set and are never returned |
| `mcp:analytics.read` | Visitor analytics and events |
| `mcp:analytics.write` | Changing custom event definitions and funnels. Also covers the read routes |
| `mcp:keys.manage` | Deploy keys, MCP keys, game server keys, Scripted API secrets, MCP access for admins, and project admins |
| `mcp:money` | Pricing, editions, sales, sale and refund webhooks, game keys and gift links, wallet, purchases, library, downloads |
| `mcp:anticheat` | Anticheat for one game. Not included in `mcp:read`, `mcp:write`, or **Full access**. See [Anticheat](#anticheat). |

Every developer token can read the profile, account, and game pages. A write scope also reads its own group; the crash and analytics scopes also cover their actions. A call outside the token's scopes returns `4073`, or `4031` if the token has no write scope at all. The consent page offers presets: **Store page** (`mcp:read mcp:catalog.write`), **CI** (`mcp:read mcp:build.write`), **Crash triage** (`mcp:crash.read mcp:analytics.read`), **Bugs** (`mcp:bugs.read mcp:bugs.write`), **Steam** (`mcp:steam.manage`), **Keys** (`mcp:read mcp:keys.manage`), **Money** (`mcp:read mcp:money`), **Anticheat** (`mcp:anticheat`), **Read-only** (`mcp:read`), and **Full access**. `mcp:write` covers the bug and Steam scopes. It does not cover anticheat.

### Anticheat

These tools are on the developer server only. Each one needs `mcp:anticheat`. They do nothing for a game until staff have recorded a signed NDA and a signed contract, except `request_anticheat` and a status read. The player server does not have them. What each profile checks is described in [Anticheat](../anticheat.md), without the decision rules.

| Tool | Inputs | Notes |
|------|--------|-------|
| `request_anticheat` | `uid`, contact email, `confirm` | Owner only. `confirm` must be true. Sends the request. A staff member writes to that email. |
| `get_anticheat` | `uid` | Before both signatures, the request status only. After that, the profile and its settings. |
| `update_anticheat` | `uid`, `profile` (`generic`, `platformer`, or `fps`), and the settings for that profile | A setting from the other profile is rejected. Shutting admins out is owner-only. |
| `list_anticheat_keys` | `uid` | The server key ID, name, prefix and revocation time. The secret stays hidden. |
| `create_anticheat_key` | `uid`, name, `confirm` | `confirm` must be true. The secret is returned once, for the dedicated server. |
| `rotate_anticheat_key` | `uid`, key id, `confirm` | `confirm` must be true. The new secret is returned once. |
| `revoke_anticheat_key` | `uid`, key id, `confirm` | `confirm` must be true. |
| `list_anticheat_events` | `uid`, optional origin | Reports for that game. Origin is the client or a server key's name. |
| `list_anticheat_bans`, `ban_anticheat_player`, `unban_anticheat_player` | `uid`, plus `player_id` for ban and unban | Bans last until lifted. Only ban accepts an optional `reason`. Use `minutes` only with mutes. |
| `list_anticheat_mutes`, `mute_anticheat_player`, `unmute_anticheat_player` | `uid`, plus `player_id` for mute and unmute | Only mute accepts `reason` and `minutes`. Set 1 to 525600 whole minutes, or omit the duration or use zero for an indefinite mute. |
| `list_anticheat_notes`, `add_anticheat_note` | `uid`, plus `body` and optional `player_id` for adding a note | A note can contain up to 4000 bytes. |
| `enqueue_anticheat_action` | `uid`, `key_id`, `action`, `confirm`, optional `player_id` | Choose a current numeric `keys[].id` from `list_anticheat_keys` for this game. Use the exact action name, such as `Warn`. Set `confirm` to true only when the user has confirmed. |
| `list_anticheat_audit` | `uid` | Who changed settings, keys, or actions |

### Listings

See [Listings and search](../listings.md) for the allowed values and the listing check.

| Tool | Inputs | Notes |
|------|--------|-------|
| `validate_listing` | `uid` | Listing check: `ready`, `errors` (block going public), `warnings`, `passes`, plus the current taxonomy and allowed values |
| `schedule_release` | `uid` (required), `release_at` | Sets when the page goes public by itself: a time with an offset, such as `2027-01-15T17:00:00Z`, up to one year ahead. An empty string cancels, and leaving it out reads the current one. The listing check runs again at that time. See [Schedule a release](../listings.md#schedule-a-release). Write |
| `game_setup_walkthrough` | `uid` | Read-only. Ordered setup steps, the `validate_listing` checks that still fail, field limits, and `next_tool`. It does not change the game and does not return secrets |
| `update_game_taxonomy` | `uid` (required), `genres`, `tags`, `tone`, `inputs`, `content_warnings`, `engines`, `session_bucket`, `net`, `players_min`, `players_max`, `authorship`, `authorship_credit`, `ai_uses`, `ai_use_note` | Only the fields you pass change. `authorship` is the [made-with label](../listings.md#made-with) (`human`, `human_agent`, `agent_heavy`, or empty to clear) and `authorship_credit` an optional credit line up to 120 characters. `ai_uses` is the [generative AI disclosure](../content-rules.md#generative-ai-disclosure) (`art`, `audio`, `code`, `text`, `voice`, `runtime`; an empty list means none). Write |
| `set_similar_games` | `uid`, `games` (up to 10 uids or vanity names) | Replaces the similar titles; an empty list clears them. Write |
| `set_media` | `uid`, `kind` (`cover`, `thumbnail`, or `gallery`) | Returns the matching [`chauffeur media`](../cli/media.md) commands and the image limits (PNG, JPEG, GIF, or WebP, sniffed from the file). Wide images need width/height between 1.70 and 1.85. Thumbnail 1280x720 recommended, 960x540 to 1920x1080, 5 MB. Cover 1024x576 recommended, 1024x576 to 2048x1152, 8 MB. Screenshot 1920x1080 recommended, 1280x720 to 2048x1152, 10 MB. Avatar 256x256 to 512x512, square (0.95 to 1.05), 2 MB, on the account settings page. MCP never uploads images; use chauffeur or the website. Write |
| `scan_status` | `uid` | Scan state and history of every build file, plus files removed in the last 30 days because their scan failed |
| `list_oauth_apps` | `uid` | Sign-in applications, the plan, and whether another one can be created. Never returns a secret. One application is included on Free. Another one needs Grow ($29/mo per game); Scale includes it. `mcp:read` |
| `create_oauth_app` | `uid`, `name`, `redirects`, `email` | Creates a sign-in application. The secret is shown once. Ask the human for the name, redirect URLs, and email choice. `mcp:write` |
| `update_oauth_app` | `uid`, `app_id`, optional `name`, `redirects`, `email` | Changes the name, redirect URLs, or email flag. `mcp:write` |
| `rotate_oauth_app_secret` | `uid`, `app_id` | Replaces the secret. The old one stops working. The new secret is shown once. `mcp:write` |
| `delete_oauth_app` | `uid`, `app_id` | Deletes the application. Players can no longer sign in with it. `mcp:write` |

### Advertising tools

Public ad delivery and card payments are off. Listing a tool does not turn them on.

- `get_game_ads` Read advertising settings, available formats, floors in US cents per thousand views and test mode for one game. Requires `mcp:write`. Class projects, education and games for children cannot use advertising.
- `list_ad_placements` Read the game's advertising placements, formats and minimum prices. Requires `mcp:write`. Class projects, education and games for children cannot use advertising.
- `update_game_ads` Change only the supplied game advertising settings. Only the owner can change them. Marking a game as made for children turns off ads. Only the website can remove this designation. Requires `mcp:write`. Class projects, education and games for children cannot use advertising.
- `upsert_ad_placement` Create or replace one advertising placement. The game owner sets the formats, minimum price and enabled state. Requires `mcp:write`. Class projects, education and games for children cannot use advertising.
- `set_game_ads_kill_switch` The game owner can stop all ads within a minute with `killed=true`. Set false to lift the stop without enabling disabled placements. Requires `mcp:write`. Class projects, education and games for children cannot use advertising.
- `get_game_ad_revenue` Read daily impressions, clicks and earnings in US cents for the last 1 to 365 days. The default is 30. Requires `mcp:write`. Class projects, education and games for children cannot use advertising.
- `list_ad_accounts` List the caller's advertising accounts, balances, categories, platforms and price limits. Requires a separate account-wide `mcp:ads` grant.
- `list_ad_campaigns` List campaigns and their status for an advertising account. Requires a separate account-wide `mcp:ads` grant.
- `get_ad_campaign` Read the settings and status of one advertising campaign. Requires a separate account-wide `mcp:ads` grant.
- `get_ad_campaign_report` Read impressions, clicks and spending in US cents for one campaign over the last 1 to 365 days. The default is 30. Requires a separate account-wide `mcp:ads` grant.
- `create_ad_campaign` Create a draft without reserving funds or submitting it. Use the advertiser site for media files. Money is in US cents. Requires a separate account-wide `mcp:ads` grant.
- `update_ad_campaign` Replace a draft or rejected ad, including its budget. No funds are reserved. The account owner approves each request on Blazium Games. Retry with the same `idempotency_key` only after approval. Requires a separate account-wide `mcp:ads` grant.
- `submit_ad_campaign` Submit a draft for staff review and reserve its budget. This does not approve the ad. The account owner approves each request on Blazium Games. Retry with the same `idempotency_key` only after approval. Requires a separate account-wide `mcp:ads` grant.
- `resume_ad_campaign` Resume a paused advertising campaign within its approved budget. The account owner approves each request on Blazium Games. Retry with the same `idempotency_key` only after approval. Requires a separate account-wide `mcp:ads` grant.
- `pause_ad_campaign` Pause a running advertising campaign. Requires a separate account-wide `mcp:ads` grant.
- `end_ad_campaign` Permanently end an advertising campaign. Confirm the campaign with the caller first. Requires a separate account-wide `mcp:ads` grant.

### Account and payments

Amounts are integer US cents. See [Payments](../payments/index.md) for the rules behind these tools.

Buying, wallet, and library are only on the [player server](./player.md), where the library tool is `get_library`. A developer token that purchases or tops up gets `4034`. Seller, payout, and patron tools stay here. `pledge` is on this server too: `developer`, `tier_uid`, `method` (`wallet` or `card`), and `idempotency_key`.

| Tool | Inputs | Notes |
|------|--------|-------|
| `get_account` | none | Email verification, timezone, balances, what the account may do, and the website sign-in steps still open: `legal_acceptance_required` (with `legal_changes`), `setup_required`, `authenticator` (`on`, `skipped`, or `not_chosen`), and `gate` (empty when none). With the human's delegation call `continue_account_setup`; otherwise send the human to blazium.games/account/finish for an open step. Authenticator setup, replacement and turn-off stay on the website. Account only |
| `create_account` | `email`, optional `password`, `username`, `timezone`, `accept_legal`, `accept_developer_terms`, `on_behalf_of_user`, `agent_assumes_responsibility` | Creates an account. Continue or Generate only when password is omitted. Enter a timezone or Use this machine when timezone is omitted. Send `accept_legal` and `accept_developer_terms` only when the human agrees or told you to handle their account, with both flags true (otherwise `4115`). The new account keeps that delegation for its first key |
| `login` | `email`, optional `password`, `code` | The person types the password. Generate is not offered. The connection is elevated only when sign-in succeeds. `otp_required` means call `confirm_account`. `totp_required` means send the authenticator or recovery code as `code` |
| `confirm_account` | `email`, `code` | Exchanges the email code, elevates this connection, and returns this server's first `bgames_mcp_` key once. A later call does not rotate an existing key |
| `elevate_session` | `key` | Signs this connection in with a saved `bgames_mcp_` key. No Authorization header |
| `enable_developer_mode` | `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | Turns developer mode on for the human once the Developer Terms are accepted (`accept_agreement` with slug `developer-terms`). Developer server only. Turn it off with `disable_developer_mode`. Needs the human's delegation or a one-time approval. Account only, write |
| `list_agreements` | none | Each agreement the account can accept with its `slug`, `version`, `sha256`, summary, link and `owed`, plus `next_gate`, `agent_can_clear`, `needs_approval`, `denied` and `human_only`. Account only, read |
| `accept_agreement` | `agreements` (each `slug`, `version`, `sha256`), `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | Accepts the Terms of Service, Privacy Policy and, on the developer server, the Developer Terms for the human. Empty `agreements` accepts everything owed. A changed text is refused with the current one, and changed documents are accepted together. Without a standing allow it returns `approval_required`: the human approves by the emailed link or code, then retry with the same `idempotency_key`. Both flags are required (`4115`). Account only, write |
| `finish_account_setup` | `username`, optional `password`, `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | Finishes setup with the username the human chose. When the account has no password, the human sets it on the website finish page, which opens as a URL prompt in clients that support it. Account only, write |
| `continue_account_setup` | `skip_authenticator`, `enable_developer_mode`, `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | Clears every step the human delegated, in order (agreements, optional authenticator skip, optional developer mode) and stops at the first step that needs the human, with a link. Call it again after the human acts. Account only, write |
| `request_email_code` | none | Emails a verification code to the account owner. Account only, write |
| `verify_email` | `code` | Verifies the email with the code the human received. Account only, write |
| `set_timezone` | `timezone` | Replaces the saved timezone with the human's IANA name. Call it when `get_account` timezone is empty or the human asks to change it. Do not send the machine's timezone. Unknown names return `4085`. Account only, write |
| `get_security_status` | none | Whether an authenticator app protects the account: `state` (`on`, `skipped`, or `not_chosen`), `enabled_at`, `skipped_at`, `recovery_codes_left`, and `email_code_alternative`. Enroll, replace, and turn-off stay on the website. Account only, read |
| `skip_authenticator` | `on_behalf_of_user`, `agent_assumes_responsibility`, optional `idempotency_key` | Records that the human chose not to set up an authenticator. Both delegation flags must be true, and only when the human asked. Later sign-in uses `confirm_account` with the email code. Account only |
| `set_game_price` | `uid`, `price_cents` (0 or 99-50000), `donations_enabled` | Owners and game admins. A new paid price, donations, a paid edition, or a paid patron tier is refused until the listing owner finishes payout setup. A price of 0 and turning donations off stay allowed. Write |
| `list_game_sales` | `uid` | Sales, donations, refunds, and seller earnings |
| `get_sale_reporter` | `uid` | Reads sale and refund webhooks: enabled, webhook URLs, and last delivery status. The signing key is never returned. The key is not the review, crash, or bug reporter key. Covered by `mcp:money` |
| `set_sale_reporter` | `uid`, optional `enabled`, `webhooks`, `refresh_signing_key` | Turns sale and refund webhooks on, replaces up to five https URLs, or refreshes the signing key. A refresh returns only the new key. Covered by `mcp:money` |
| `start_payout_setup` | none | Returns the Earnings page at blazium.games/dashboard/earnings. The human opens Stripe-hosted onboarding from Set up payouts with Stripe. Identity, tax, and bank details are entered on Stripe only after that. Needs a verified email. US accounts only. Account only, money write |
| `get_payout_dashboard_link` | none | Returns the same Earnings page. The human opens the Express dashboard from there. Account only, money write |
| `cash_out` | `amount_cents` (at least 2500), optional `method` (only the account's default cash-out method; any other method gets `4083`) | Cashes out available earnings to the account's default payout method. An agent can't choose another source, and `4096` means a payout hold (48 business hours after any payout change) or a pending cash-out is in the way. Sale earnings can be cashed out once that sale's refund window ends, 7 days after the sale. Playtime does not release them sooner. PayPal can take up to 14 business days and crypto payouts (`stripe_crypto`, `solana`, legacy `crypto`) up to **45 business days**, and the result carries `method`, `due_by`, and any `network_fee_cents`. Every agent cash-out returns `approval_required` and waits for the owner (retry with the same `idempotency_key`). The owner is emailed after each one. The fee is 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. The $0.25 is one flat charge per cash-out, however many sales it covers. Stripe USD payouts are processed on weekdays from 8:00am to 5:00pm Pacific. `4095` no ready payout method, `4021` not enough available earnings, `4057` below the minimum. Account only, money write |
| `get_payout_methods` | none | Reads how the account collects money across all payout rails: Stripe USD (`payouts_ready`), Stripe Crypto (`stripe_crypto`: enabled, chain, address, `onboarding_state`, address lock), Direct Solana USDC (`solana`: enabled, address, address lock), PayPal (enabled, masked email), legacy crypto, the default method, `can_charge`, 45-business-day settlement notices, the payout hold (`payout_hold_until`, `payout_hold_business_hours`, `payout_changed_at`, `payout_agent_label`, `payout_agent_set_at`), and per method `agent_can_set` and `set_by_agent`. Any one ready method satisfies the payment requirement. Account only, read |
| `set_paypal_payouts` | `enabled`, `email` | Saves the PayPal email once. A PayPal cash-out can take up to 14 business days. Over MCP an agent can save this method once, when nothing is saved for it yet, and the owner approves it; changing or clearing a saved value is refused with `4083` (website only). Any set or change of payout information holds every cash-out for 48 business hours (`4096`) and emails the account owner. Account only, money write |
| `set_solana_payouts` | `enabled`, `address` | Turns direct Solana USDC payouts on (off by default) and saves the Solana wallet address. Cash-outs settle in up to 45 business days. Over MCP an agent can save this method once, when nothing is saved for it yet, and the owner approves it; changing or clearing a saved value is refused with `4083` (website only). Any set or change of payout information holds every cash-out for 48 business hours (`4096`) and emails the account owner. Account only, money write |
| `set_stripe_crypto_payouts` | `enabled`, optional `chain`, `address` | **Not available at the moment:** turning it on answers `5032`. Turns Stripe Crypto (Global Payouts / Connect USDC) payouts on and saves the target chain (`solana`, `base`, `tempo`, `ethereum`, `polygon`, `arbitrum`, `optimism`, `avalanche`, `stellar`) and destination address, or returns the onboarding state/link. Settlement is up to 45 business days. Over MCP an agent can save this method once, when nothing is saved for it yet, and the owner approves it; changing or clearing a saved value is refused with `4083` (website only). Any set or change of payout information holds every cash-out for 48 business hours (`4096`) and emails the account owner. Account only, money write |
| `set_crypto_payouts` | `enabled`, `chain` (`base` or `solana`), `address` | Legacy USDC preference toggle (off by default). Settlement is up to 45 business days. Over MCP an agent can save this method once, when nothing is saved for it yet, and the owner approves it; changing or clearing a saved value is refused with `4083` (website only). Any set or change of payout information holds every cash-out for 48 business hours (`4096`) and emails the account owner. Account only, money write |
| `get_patron_status` | `developer` (optional) | Read-only memberships for the caller: tier, billing, status, period end, whether the 12 hour check is open, and license ids. No card data |
| `pledge` | `developer`, `tier_uid`, `method` (`wallet` or `card`), `idempotency_key` | Join a patron tier from the wallet or by card. Not MPP or x402 |
| `list_patrons` | `page` (optional) | Developer only. Usernames, tiers, status, and since |
| `get_patron` | `username` | Developer only. One patron's tier, status, and since |
| `list_tiers` | none | Developer only. Tiers and proposed game links |
| `create_tier` | `name`, `rank`, `price_cents`, `billing`, optional `unlock`, `until` | Developer only. Rank, billing, and unlock stay fixed after create |
| `update_tier` | `uid`, optional `name`, `price_cents`, `active` | Developer only. A new price applies to new pledges. `active` hides or shows the tier |
| `delete_tier` | `uid` | Developer only. Refused while a membership is pending or active |
| `list_posts` | `page` (optional) | Developer only. Drafts and published posts, with `tier_uids` |
| `create_post` | `title`, `body`, `status`, `visibility`, `tier_uids` | Developer only. `visibility` is `public` or `tiers` |
| `update_post` | `uid` plus the create fields | Developer only |
| `delete_post` | `uid` | Developer only. The public page then 404s |
| `get_approval` | `approval_id` | State of a purchase approval: `pending`, `approved`, `denied`, `expired`, or `used`. Account only |
| `confirm_approval` | `approval_id`, `code` | Approves with the 6-digit code the human read from their email. Account only, write |
| `approve_request` | `approval_id`, `on_behalf_of_user`, `agent_assumes_responsibility` | Approves a waiting owner action for the person you act for, then you retry the original call with the same `idempotency_key`. Both flags must be true or the call is refused with `4115`. Account only, write. See [Approvals](./approvals.md#your-agent-approves-for-you) |
| `list_approvals` | `status` | Your waiting and finished approvals, newest first, with `decided_by` (`owner`, `agent` or `staff`) and what the agent stated. Account only |
| `manage_sapi_features` | `uid`, `dry_run` | Turns on Scripted API feature management for a game that still runs every feature. What it already uses stays on; `dry_run` lists it. Needs `mcp:catalog.write`. Owner only |
| `disable_developer_mode` | `on_behalf_of_user`, `agent_assumes_responsibility` | Turns developer mode off for the account holder. Refused while the account owns or helps run a project, or has active memberships |

Payout setup and cash-out need `mcp:write` or `mcp:money` and an account-level token; project tokens can't use them. They are developer tools. The player server does not list them. See [Agent payouts](../payments/wallet-and-cash-out.md#agent-payouts).

### Sales and review webhooks

`get_sale_reporter` and `set_sale_reporter` use `mcp:money`. `get_review_reporter` and `set_review_reporter` need `mcp:write` or `mcp:catalog.write`, because the webhook URLs are credentials. Each list stores up to five URLs and its own signing key. Refreshing one key does not change the others. A Discord webhook URL receives an embed and no file. Any other https URL receives JSON. `http` is allowed only for localhost. The `signature` is base64 HMAC-SHA1 of the JSON body before that field is added, using that list's key. Each URL is posted up to three times with the same signed body. A 2xx stops the retries. One URL failing does not skip the others, and a failed delivery does not fail the sale, refund, or review. The settings response includes `last_delivery` for each URL.

These game webhooks are set by the developer and send the full notice. An agent that only needs to know something happened can watch `sale.completed`, `refund.created` or `review.created` on the [Events](./events.md) feed instead: those events carry ids and amounts, never the review text, and their subscriptions use Standard Webhooks signatures and their own per-subscription secret, not these keys.

A paid purchase or donation, after it commits. `purchase_uid` is the idempotency key. `kind` is `purchase` or `donation`. `service_fee_cents` is what the buyer paid on top of the price. `sale_fee_cents` is what came out of the price, which is 0 for new sales. `buyer` is the username only.

```json
{"event":"sale","game_uid":"gme_1","game_name":"Example","purchase_uid":"pur_1","kind":"purchase","price_cents":1000,"sale_fee_cents":0,"service_fee_cents":105,"seller_net_cents":1000,"currency":"usd","buyer":"ada","signature":""}
```

A full refund uses the same event name with `partial` false. A partial Stripe refund sets `partial` true and `refunded_cents` to the amount refunded so far. Top-up refunds are not sent. The staff name is not included. `reason` is omitted when empty.

```json
{"event":"refund","game_uid":"gme_1","game_name":"Example","purchase_uid":"pur_1","kind":"purchase","partial":false,"refunded_cents":1000,"currency":"usd","buyer":"ada","reason":"changed mind","signature":""}
```

A new review only. An edit or a delete does not send.

```json
{"event":"review","game_uid":"gme_1","game_name":"Example","review_uid":"rv_1","enjoyed":true,"quality":4,"would_play_with_friends":true,"text":"Worth it","buyer":"ada","signature":""}
```

Field values:

- `visibility`: `draft` (you and admins), `owner` (only you), `invisible` (anyone with the link), or `public`
- `asset_type`: `game`, `application`, `tool`, `mod`, `plugin`, `game_asset`, `dev_asset`, `rom`, `screensaver`, or `live_wallpaper`
- `adult`: marks 18+ content. See [Content rules](../content-rules.md#adult-content)
- `indexable`: `false` keeps the store page out of search engines. See [SEO and indexing](../seo-and-indexing.md)

## Prompts

| Prompt | Arguments | Purpose |
|--------|-----------|---------|
| `setup_account` | none | Create an account, confirm the email code, and save the first key. A later connection calls `elevate_session`. Do not set Authorization |
| `sign_in` | none | Sign in with a typed password and, when a code is required, confirm it. The connection is logged in only after sign-in succeeds |
| `draft_game_page` | `pitch` | Draft a name, tagline, and description from a short pitch |
| `improve_game_copy` | `description` | Rewrite an existing description, keeping the facts |
| `analytics_summary` | `uid` | Summarize the last 30 days of views, visitors, downloads and purchases |
| `investigate_slow_build` | `uid`, `build_b`, optional `build_a` | Find out whether a build is slower or crashes more than another one, and where |
| `bootstrap_game` | `pitch`, `uid` (optional) | Create or update the store page and rotate deploy keys so an agent can ship a build |
| `setup_oauth_app` | `uid` | Call `list_oauth_apps`, then create one sign-in application. If the owner must approve, the action is not done and no secret was issued. The person opens `confirm_url`. Call `get_approval`, then retry with the same `idempotency_key` |
| `review_oauth_apps` | `uid` | Report each sign-in application. Do not create, rotate, or delete on its own |
| `instrument_game` | `uid`, optional `engine` | Read the game project, propose a concise privacy-safe event plan (confirming before any personal or free-text fields), register schemas with dry runs, validate samples, add tracking code, and verify test events arrive |
| `watch_game_events` | `uid`, optional `events` and `delivery` (`poll`, `stream`, or `webhook`) | Choose events for a game and a delivery mode, then set it up. See [Events](./events.md) |

## Resources

| URI | Contents |
|-----|----------|
| `blazium-games://me` | Authenticated user. Account only |
| `blazium-games://games` | Games list |
| `blazium-games://games/{uid}` | One game page |
| `blazium-games://games/{uid}/analytics` | The same answer as `get_game_analytics` |
| `blazium-games://games/{uid}/crashes` | Crash reports |
| `blazium-games://games/{uid}/deploy` | Non-secret deploy endpoints and the short code of each deploy key |
| `blazium-games://games/{uid}/builds` | Builds and crash reporter `build_id` values |
| `ui://blazium-games/account.html` | Account status, with links to finish sign-in on the website |
| `ui://blazium-games/approval.html` | Approval status, confirm link, and the emailed code |
| `ui://blazium-games/dev-game.html` | Store pages you can edit |
| `ui://blazium-games/analytics.html` | Analytics: number tiles, daily line charts and tables |
| `ui://blazium-games/sales.html` | Sales, and a price form that saves when you click |
| `ui://blazium-games/crashes.html` | Crash reports and a private download link |
| `ui://blazium-games/performance.html` | Performance: two builds side by side, the worst scenes and moments, and one metric over time |
| `ui://blazium-games/bugs.html` | Bug tickets, with buttons to mark one fixed, unidentified, closed, or open, and the log |
| `ui://blazium-games/builds.html` | Builds, virus scans, build health, and the browser player choice |
| `ui://blazium-games/reviews.html` | Player reviews and a public reply that saves when you click |
| `ui://blazium-games/events.html` | Webhook subscriptions with a revoke button, and a game's events since the page opened |

A host that supports [MCP Apps](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) (`2026-01-26`) renders these `ui://` resources (`text/html;profile=mcp-app`) beside the tool result. You confirm a price change, a bug status, a review reply, or a revoke in the view. Other hosts keep the text result. Key-issuing tools, payout setup, and cash-out stay text-only. Buying views are on the player server.

The `skill://{+path}` template reads the files of the skills listed by `skills/list`, starting with `skill://<name>/SKILL.md`. See [Skills over MCP](./skills.md).

Template `{uid}` values must be a uid or vanity name made of letters, digits, `-` and `_`. Anything else, including dots or slashes, returns an error instead of calling the API.

## Protocol details

Both servers speak MCP `2026-07-28` and the earlier versions listed on the [server card](./oauth.md#server-cards-and-the-ai-catalog).

- **Tool metadata.** Every tool has a `title`, the four annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) and an icon. A destructive tool always has a human in the loop: an owner [approval](./approvals.md), a `confirm` field the agent sets only after the person agrees, or a change the person can undo. `tools/list` is sorted by name, and a signed-in token lists only the tools its scopes allow.
- **Output schemas.** `list_games`, `get_game`, `get_game_analytics`, `list_game_crashes`, `get_crash`, `list_bug_tickets`, `list_game_builds` (and `get_wallet` and `get_library` on the player server) declare an `outputSchema`. The schemas name no required fields, because an `approval_required` answer has a different shape.
- **Completions.** `completion/complete` suggests your games (vanity name and uid) for `uid`, `game_uid` and `like_uid` in prompts and resource templates, and skill paths for `skill://`.
- **`Game-Uid` header.** The game uid input of every game tool carries `x-mcp-header: Game-Uid`, so a `2026-07-28` client sends `Mcp-Param-Game-Uid` on `tools/call`. A header that does not match the body is refused. Calls naming one game are capped at 4 times the per-key limit across all keys.
- **Cache hints.** Lists and reads carry `ttlMs` and `cacheScope`. `ui://` pages, skills, prompts and templates are `public` for an hour. `tools/list` and `resources/list` are `private` for 10 minutes after sign-in. `blazium-games://` reads are `private` for 30 seconds.
- **Prompts for the person.** The server asks the person only through multi round-trip `inputRequests` on a tool result, never through a separate `elicitation/create`. Owner approvals, payout setup, the account finish page and password settings open as URL prompts when the client declares URL elicitation, and as a link otherwise.
- **Not offered.** Resource subscriptions (`resources.subscribe` is `false`; use [Events](./events.md)) and the Tasks extension (long waits use `approval_required` with a retry, `scan_status`, and the `build.scanned` event).

## Errors

Tool errors return `API <status>: <body>`. Some low codes (`4040`, `4050`–`4056`, `4090`–`4093`) are reused by different routes, so read the message along with the code.

| Code | Meaning |
|------|---------|
| `4010` | Not authenticated |
| `4030` | Not allowed: the game isn't yours, or a project token called an account-level tool or another game |
| `4031` | Token is read-only |
| `4032` | Token mixes developer (`mcp:*`) and player (`player:*`) scopes, or linking accounts, which needs a website session |
| `4033` | Two different sentences use this code. "Player routes need a player token" means a developer token called a player-only route. "You do not have permission to access this game" means the game is not this account's. Read the message |
| `4006` | Build not found |
| `4096` | The account email is not verified, or a payout hold (48 business hours after any payout change) or a pending cash-out blocks the call |
| `4085` | `set_timezone` got a name that isn't an IANA timezone |
| `4020` | Not enough balance; top up first |
| `4221` | No billing address for tax; top up by card once or buy on the website |
| `4023` | Buy the game before downloading it |
| `4094` | The total changed since the quote; confirm again with the human |
| `4099` | The file is still being scanned, or the build has no clean file to promote |
| `4212` | This token can't make purchases (project token, or a player token without `player:buy`) |
| `4213` | A standing choice on this agent denies the action (HTTP 403). See [Approvals](./approvals.md) |
| `4214` | Waiting for the human's approval (HTTP 202, returned as a normal result) |
| `4215` | The human denied the request |
| `4216` | Wrong or expired approval code |
| `4095` | The idempotency key belongs to a different purchase, or payout setup isn't finished (payout tools) |
| `4097` | The approval was already used |
| `4098` | The approval was already decided or expired |
| `4083` | Website only (for example account settings, approval links, or key management). It does not apply to `set_anonymous_downloads`. Over MCP it also covers changing a saved payout destination, the default cash-out method, the payout currency, and deleting a game |
| `4109` | Anonymous downloads were turned on without `confirm_no_license` |
| `4113` | Anonymous downloads are only available on a free listing |
| `4114` | A price or an edition was set while anonymous downloads are on |
| `4115` | An agent acting for the account holder must send `on_behalf_of_user` and `agent_assumes_responsibility`, both true |
| `4277` | The edition no longer includes the full game, or now does (HTTP 409). `data.access_only` is the current value. Show the new offer and ask again before you pay |
| `4276` | The release time is missing its offset, in the past or more than a year ahead, or the page is already public |
| `4071` | A taxonomy value isn't allowed; `validate_listing` lists the allowed values |
| `4072` | A similar title isn't a public game, or is this game |
| `4225` | The listing check failed, so the page can't go public (HTTP 422, report in `data.lint`) |
| `4073` | The token's scopes don't cover this tool |
| `4074` | The file isn't on a channel you can see (for example a beta build when you haven't joined the beta) |
| `4075` | The channel has no earlier build to roll back to |
| `4294` | Several apps are on this channel, so the rollback needs `app`. Nothing moved. `data.apps` lists each app with its version (HTTP 422) |
| `4226` | Invalid channel name or `expires_in_hours` out of range (HTTP 422) |
| `4034` | Buying and top-ups are only on the player server; a developer token gets this code |
| `4076` | Reviews and bug reports need a copy of the game (bought, or downloaded if it's free) |
| `4077` | You can't review your own game |
| `4227` | Invalid review: `enjoyed` missing, `quality` outside 1 to 5, or text too long (HTTP 422) |
| `4291` | Too many bug reports today (10 per player per day, HTTP 429) |
| `4078` | Already friends, or the friend request was already sent (HTTP 409) |
| `4228` | You can't send a friend request to yourself (HTTP 422) |
| `4292` | Too many friend requests today (20 per day, HTTP 429) |
| `4229` | Invalid dependency: unknown kind, a non-public target, a link to itself, or more than 50 links (HTTP 422) |
| `4230` | Invalid engine compatibility: engine or renderer not a slug, a version without numbers, or `min_version` above `max_version` (HTTP 422) |
| `4231` | Unknown license kind (HTTP 422) |
| `4232` | Invalid key pool request: missing name, more than 50 pools, `n` outside 1 to 5000, or a pool over 100,000 keys (HTTP 422) |
| `4233` | Invalid parent: not a game or application, the listing itself, a type that can't have a parent, or an external parent without a name and https link (HTTP 422) |
| `4234` | Invalid mod settings: not a mod or plugin, an absolute or `..` install path, a loader that isn't a slug, or instructions too long (HTTP 422) |
| `4235` | Invalid press kit: a link that isn't https, a bad email or date, or too many items (HTTP 422) |
| `4236` | Invalid tag, or the player already suggested 5 tags for this game (HTTP 422) |
| `4237` | Play the game for at least an hour before suggesting tags (HTTP 403, `play_seconds` and `needed_seconds` in `data`) |
| `4238` | Invalid store link: an unknown store, a link that isn't https on that store's own site, or a second link for the same store (HTTP 422) |
| `4104` | Adult listing: the viewer hasn't turned on adult content (HTTP 403; signed-out viewers get `4004`) |
| `4105` | Developer mode is off on this account (HTTP 403) |
| `4042` | That key or gift link isn't valid (HTTP 404) |
| `4079` | That key was already redeemed (HTTP 409) |
| `4084` | The player already has this game; the key stays unused (HTTP 409) |
| `4103` | The key CSV was already downloaded or has expired (HTTP 410) |
| `4034` | Also: only the project owner can add admins or remove other admins |
| `4040` | Not found (game, build file, crash, crash group, bug ticket, review, approval, purchase, top-up, key, or user; the message says which) |
| `4043` | Key pool or key export not found |
| `4050` | `price_cents` must be 0 or between 99 and 50000 |
| `4051` | Donations are only available on free games |
| `4052` | Donation `amount_cents` must be between 100 and 50000 |
| `4053` | `kind` must be `purchase` or `donation` |
| `4054` | Only the balance can pay here; card payments go through the store page |
| `4055` | `idempotency_key` is required (up to 100 characters) |
| `4056` | Top-up amount out of range |
| `4080` | The project owner turned off MCP access for admins |
| `4086` | The class setting blocks AI tools for this project, or lets them only read crash groups, stack traces, bug tickets and logs |
| `4081` | Agent spending limits and MCP access settings can only be changed on the website |
| `4082` | Agents pay from the balance, not by card; or only the owner can change MCP access for admins |
| `4090` | Already done: you already own the game, or the crash has no dump, log, or stackwalk to download |
| `4091` | You can't buy your own game |
| `4092` | The game is free |
| `4093` | The game doesn't accept donations |
| `4100` | The top-up expired; create a new one |
| `4130` | Too many crash metadata keys (64) or analytics events in one request (HTTP 413) |
| `4290` | Too many requests, crash reports for the day, analysis requests, or redeem attempts (HTTP 429) |
| `4155` | Invalid edition: slug, name, kind, price, bundle listings or order (HTTP 422) |
| `4156` | The game already has 8 editions (HTTP 422) |
| `4157` | The player already owns this edition or a higher one (HTTP 409) |
| `4158` | A standard analytics event is missing a field or has one out of range (see [Crash reporting](../crash-reporting.md#standard-events)) |
| `4164` | The price comes from the game's editions; change them with `upsert_sku` instead of `set_game_price` (HTTP 409) |
| `4165` | This game sells beta access as an edition; buy it to join the beta (HTTP 402, editions in `data.skus`) |
| `5030` | A download URL couldn't be signed; try again |
| `5031` | Email codes aren't configured on the server |
| `5032` | Payments, or a sign-in provider, aren't configured on the server |
| `5033` | HTTP 402 (`MPP` / `x402`) top-ups or facilitators aren't configured on the server |

## More tools

These tools are listed with the descriptions the live server publishes. Inputs are in each tool's schema, which your client reads when it connects.

### Account, sign-in and privacy

| Tool | What it does |
|------|--------------|
| `open_account_finish` | Returns the website page for the steps an agent can't do: a password the human types, setting up, replacing or turning off an authenticator, payouts, payment details and linking sign-in accounts. With the human's delegation the agent accepts agreements and finishes setup itself with `continue_account_setup`. When the human asks to skip the authenticator, call `skip_authenticator`. |
| `open_password_settings` | Returns the website page where the human changes the password. Never ask the human for the new password in the chat. |
| `start_email_change` | Email a confirmation code for a new address. The human enters that code on the website. This tool does not confirm the change. |
| `sign_out` | Sign this connection out. A connection signed in with `login` loses its own key. A saved key stays valid. |
| `sign_out_everywhere` | Sign every session of this account out. Agent keys are not listed here; revoke those separately. |
| `list_connections` | Sign-in accounts linked to this user. Passwords and access tokens are not returned. |
| `start_connection` | Start linking GitHub, Discord, X, or Steam. Give the returned URL to the human. The human finishes it in the browser. |
| `unlink_connection` | Unlink a sign-in account. Keep a password or another link so the account can still sign in. |
| `set_profile_visibility` | Who can see this account's profile: public, private, or hidden. |
| `set_presence` | Set presence to online, playing, or offline. Playing requires a game you own. |
| `set_presence_sharing` | Turn activity sharing on or off. Friends stop seeing live play when it is off. |
| `get_game_display_name` | The display name this account uses inside one game. |
| `set_game_display_name` | Set the display name this account uses inside one game. |
| `unfriend` | Remove a friend, or cancel an outgoing request, by username. |
| `list_mcp_activity` | List the tool calls this account's agents made over MCP, newest first: tool, outcome (`ok`, `error`, `approval`, `denied`), error code, duration, API requests made, `request_id`, client, and the arguments with secrets removed. Results are never stored. Kept 30 days. Filters: `game`, `tool`, `status`, `request_id`, `since`, `until`, `limit`, `cursor`. A token bound to one project must pass `game`. |
| `export_account` | Download this account's portable copy: profile, purchases, licenses, wallet ledger, cash-outs, reviews, friendships, agent key prefixes, patron memberships, your MCP call log, and the API requests your agents made. Secrets are not included. |

### MCP activity log

Every tool call an agent makes on either server is recorded once its token is checked. A row has the tool, the server (developer or player), the outcome, the error code and text, the duration, how many API requests it made, the `request_id`, the client name, a one-line summary, and the arguments after redaction. Passwords, codes, keys, tokens, webhook URLs, and email addresses are blanked, text you typed is kept only as a length, and the whole argument text is cut at a fixed size. **Results are never stored.**

Read it with `list_mcp_activity`, on **Settings, AI tools** (with a download), or, for one game, on the game's **MCP** tab. Rows are kept 30 days, at most the newest 5,000 per account, and are deleted with the account. When something fails, give support the `request_id` from the error or from this list: it joins the call to the API requests behind it, and our staff can read the same rows to find the fault.

`initialize`, `tools/list`, and failed sign-ins are counted but not recorded.

### Standing choices

| Tool | What it does |
|------|--------------|
| `list_standing_choices` | Lists every standing allow or deny for this account, with its key, action, and game. Spend limit and developer mode stay on the website. |
| `set_standing_choice` | Stores an allow or a deny for one action on this agent. Always-ask actions (cash-out, payout address, key changes, add admin, delete game, project sign-in apps) and the delegation actions `accept_agreement` and `complete_account_steps` cannot be stored as allow by an agent. Always no wins. See [Approvals](./approvals.md). |
| `revoke_standing_choice` | Removes one standing choice by `uid`. |

### Wallet, purchases and patrons

| Tool | What it does |
|------|--------------|
| `buy_post` | Buy one patron post. Requires confirm_total_cents (the post price plus the 8% + $0.25 service fee and tax) and a unique idempotency_key. Past the spending limit it returns approval_required. |
| `cancel_membership` | Stop renewing a patron membership. Access lasts until the period already paid for ends. |
| `cancel_cash_out` | Cancel a cash-out that has not been sent and return it to the available balance. Waits for the account owner's approval. |
| `set_payout_currency` | Website only: refused with `4083` over MCP (the tool stays registered). The owner chooses usd or usdc on the Earnings page. |
| `request_refund` | Ask for a refund of one purchase (`purchase_uid`). Not listed unless Blazium staff turned MCP refunds on for the account; otherwise refused with `4084`, because a refund is a human action on the Library page. The owner approves each request. |
| `get_refund_request` | Where a refund stands: the purchase, its refund window and the staff request. Same listing rule and `4084` as `request_refund`. |
| `list_spare_copies` | Spare copies this account can send or redeem. |
| `send_spare_copy` | Give a spare copy to another account. Waits for the account owner's approval. |
| `redeem_spare_copy` | Redeem a spare copy onto this account. |
| `get_my_inventory` | Items in this account's inventory. |
| `list_market` | Public item market for a game. |

### Reports and comments

| Tool | What it does |
|------|--------------|
| `report_cheater` | Send a cheater report for a game this account plays. The report is filed as the signed-in player. |
| `report_game` | Report a game page. owner is the page's account username or uid. |
| `report_player` | Report a player profile. The signed-in account is the reporter. |
| `list_my_bug_reports` | Bug reports this account filed. |
| `list_article_comments` | Comments on a blog article. |
| `write_article_comment` | Comment on a blog article. kind is suggestion, critique, question, or praise. |
| `delete_article_comment` | Delete one of this account's article comments. |

### Updates, changelogs and the asset library

| Tool | What it does |
|------|--------------|
| `check_update` | Builds this account should have for a game, on the channel they follow. Compare file_uid and checksum with what is installed. |
| `get_patch_notices` | Patch notices this account has not acknowledged for a game. |
| `ack_patch_notices` | Mark patch notices as seen. |
| `list_changelog` | Public changelog for a game. owner is the developer's username or uid. |
| `list_asset_library` | Search the public asset library the editor uses. |
| `get_asset_library_item` | One asset-library item, including its download when the caller may have it. |

### Game settings and imports

| Tool | What it does |
|------|--------------|
| `open_web_player_poster` | Poster images are uploaded on the website, not through MCP. Returns the page where the human uploads one. |
| `delete_web_player_poster` | Remove the browser-player poster from a game. |
| `get_sign_in_providers` | Which providers a game accepts for player sign-in. |
| `set_sign_in_providers` | Replace the providers a game accepts for player sign-in: github, x, discord, steam, email. Also sets the web origins and return URIs that players outside the launcher may use. Send only the lists to change. Waits for the account owner's approval. |
| `get_sign_in_funnel` | How many player sign-ins were opened, needed a step on the website, and finished for a game, per day and per sign-in method. Counts only, for the last days (1 to 90, default 30). |

### Admin invites and key revocation

| Tool | What it does |
|------|--------------|
| `accept_invite` | Accept a game admin invite. This asks the account owner first. Turning on developer mode still finishes on the website. |
| `decline_invite` | Decline a game admin invite, or withdraw one you sent. |
| `revoke_gift_link` | Revoke a gift link that has not been redeemed. Waits for the account owner's approval. |
| `revoke_key_code` | Revoke one unused key code. A redeemed code keeps its license. Waits for the account owner's approval. |
| `revoke_key_pool` | Revoke unused codes in a pool, or one campaign. Redeemed codes keep their licenses. Waits for the account owner's approval. |

### Copyright notices

| Tool | What it does |
|------|--------------|
| `file_dmca_claim` | Files a copyright (DMCA) claim. The filing fee is not refundable. Asks the account owner first, and payment finishes on the checkout page the response returns. |
| `file_counter_notice` | Records a written statement on an open copyright notice that names this account, and emails it to the claimant. It does not restore content or start a waiting period. |
