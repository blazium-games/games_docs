---
title: Free, Grow, and Scale
sidebar_position: 2.95
description: Per-game plans, the fees, and how long an owner or admin can read analytics, crashes, funnels, and bug reports.
---

# Free, Grow, and Scale

:::tip Scriptable Functionality
See [Scriptable Functionality](./scriptable/index.md) for how scriptable APIs and scripted lobbies scale across Free, Grow, and Scale, plus third-party and internal call limits.
:::

Each game or application has its own plan. A new game is Free. The public store page does not show the plan. Only the owner and an accepted admin can see it, on the project's Plan page. Either of them can start, upgrade, downgrade, or cancel it.

The card is charged to the person who subscribes, monthly or annually, through Stripe. The service fee on game purchases is not added to a plan. On every plan, a sale costs the developer nothing: the buyer pays a service fee of 8% + $0.25 on top of the price. A cash-out costs 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. The $0.25 is one flat charge per cash-out, however many sales it covers. Sale earnings can be cashed out once the refund window ends, 7 days after the sale. Playtime does not release them sooner. Buyers pay card processing.

Blazium is the marketplace. The buyer pays Blazium. On top of the price, the buyer pays a service fee of 8% + $0.25. The whole price is the creator's earnings, and the creator pays a fee only when cashing out. A Grow or Scale subscription is charged to the subscriber and is not transferred to an Express account. A project cannot charge money until its owner has finished Stripe payout setup. A price of 0 stays allowed.

| Plan | Price | History an owner or admin can read |
|---|---|---|
| Free | $0 | 45 days |
| Grow | $29 per game per month | 1 year |
| Scale | $99 per game per month | 5 years |

Paying yearly is 20% off twelve months: $278.40 per game for Grow and $950.40 per game for Scale. Every plan has the same analytics reports. The plan only sets how far back they go.

Grow includes everything Free includes. Scale includes everything Grow includes. The window covers analytics events, including funnel series and owner stats, crash report list and detail, and bug ticket list and detail. Funnel, achievement, and stat definitions stay. The bug intake caps stay. A Free game can still receive new crashes and bug reports. Developer tools that call these private routes see the same cutoff, and so do `chauffeur crashes` and `chauffeur bugs`.

Analytics, crash and bug rows are kept until they are 5 years old, so a later upgrade can read them again. A daily job then deletes analytics events, crash reports, and bug tickets older than 5 years. [Performance metrics](./metrics.md#limits) have the same history on each plan, but days outside it are deleted.

## School coverage and billing

Eligible projects [linked to a school class](./schools.md#check-school-coverage) can receive Grow or Scale for a limited period. Look for **Provided by your school until** on **Plan**. The deadline is in UTC. School coverage counts toward the school's project limit. It gives you the higher of the school and paid plans. Scale anticheat access still requires a signed NDA and contract.

- With school coverage alone there is no subscription or automatic renewal. You cannot start a checkout for a level the school already covers.
- If the game already has a paid subscription, the project owner receives a notice. The existing subscription keeps its renewal terms. Compare the plans before choosing **Cancel at the end of this period**. A school grant leaves your cash-out rate unchanged.
- School administrators receive reminders 60, 30 and 7 days before coverage ends when the grant spans those dates. At expiry the project uses its remaining paid plan or returns to Free. Open lobbies stay open. Free shows the latest 45 days of history. Earlier records remain stored.
- A project that a student takes over completely leaves its class. The school plan no longer covers it, and it is on Free from that moment. Nothing is deleted at that moment.

## What each plan adds

Free includes a store page (`draft`, `owner` / private, `invisible` / link-only, or `public`), selling (editions, bundles, donations, keys, and patron tiers), builds on `stable`, `alpha`, `beta`, and `dev` with virus scanning and rollback, the browser player and Discord Activities, crash reports tied to each build, the in-game bug reporter when you turn it on, analytics and funnels, and MCP for [compatible clients](./connectors.md), plus the CLI. Free publishes to the Blazium store, the web player, BlaziumLauncher, and the [platforms that are free](#publishing-to-other-platforms). Free also includes lobbies (relay, or scripted with Luau, with a small lobby data quota), with the limits in [Lobby limits](#lobby-limits) below.

Grow adds larger lobby limits (the [lobby data store](./multiplayer.md#lobby-data) and calls between lobby scripts and the Scripted API are on every plan, with bigger quotas), STUN/TURN relay, achievement and stats settings, more than one sign-in app per game, and 1 year of analytics, crash, and bug history. Grow also includes [publishing to other platforms](#publishing-to-other-platforms). Each store still gets the info and permissions it requires.

### Publishing to other platforms

| Platform | Plan |
|---|---|
| Blazium store, web player, and launcher | Free |
| Steam, Itch.io, Epic, Google Play, and Apple App Store | Free, for now |
| Discord Activities | Free |
| Every other platform, such as Telegram Mini Apps, YouTube Playables, TikTok, Douyin, WeChat, CrazyGames, Reddit, Newgrounds, Poki, Meta, GameDistribution, Yandex, Game Jolt, and Windows Store | Grow and up |

Publishing to a Grow platform is refused on Free with code `4068` and a message such as `Publishing to CrazyGames requires the Grow plan`. This covers a build's platforms, `export_targets`, and mini-game `web_pack`, the platform switches of the browser player, and a new or rotated host file URL.

On Free, every Grow platform is off, also one the game set up before:

- The Telegram Mini App does not start, and a host file URL answers `402` with code `4068`.
- New builds for that platform are refused, and the store page does not list it.
- The setup is saved. It works again when the game is on Grow or Scale, with the same host file URL.
- You can turn a platform or a URL off on Free. Turning it on, or getting a new URL, needs Grow.

In the browser player settings, a platform with `plan_required` and `in_use` both true is set up and off. A build whose saved URL is off has `host_fetch_paused`. A game that is already published on another company's site stays there, because Blazium does not control it.

A school plan counts as its plan. Links to your page on another store and Steam sign-in are on every plan.

Scale adds anticheat settings for that game. Anticheat is by request. Free and Grow do not include anticheat settings. This page does not sell anticheat and does not set a license price. Scale history is 5 years.

One sign-in application is included on Free. Another one needs Grow ($29/mo per game); Scale includes it.

A game may name outbound connect hosts the browser player may call: 1 on Free, 5 on Grow, and 10 on Scale. A staff-published service does not use one of those slots. Web and Phaser packs use the same verified hosts.

## Analytics definitions

The definitions of your analytics events and the lookup lists they refer to share one storage limit for each game:

| Plan | Storage |
|---|---|
| Free | 5 MiB |
| Grow | 50 MiB |
| Scale | 500 MiB |

A save that would go over the limit is refused. What is already stored stays. The events that players send do not count toward this limit.

## Lobby limits

Every plan has lobbies. The limits grow with the plan so a game that is succeeding has room to keep growing:

| Plan | Open lobbies per game | Players per lobby | Open lobbies per host | Lobby data per lobby | STUN/TURN relay |
|---|---|---|---|---|---|
| Free | 32 | 4 | 2 | 4 KiB | No |
| Grow | 128 | 16 | 4 | 16 KiB | Yes |
| Scale | 1,024 | 32 | 8 | 64 KiB | Yes |

Each number is its own limit. Players per lobby is the size of one lobby, not a total for the game: every open lobby has its own places. On Free, that is up to 4 players in each lobby and up to 32 open lobbies, so 4 × 32 = 128 players in lobbies at the same time. Relay and scripted lobbies count together.

A request to open a lobby over a limit is refused, and the message names the limit and the plan that raises it, if there is one. A player who joins a lobby that has no free place is told it is full. A downgrade never closes a lobby that is already open. Keys per lobby follow the data limits in the [Scripted API](./scripted-api.md) and lobby data store. The Lobby tab on your game's edit page shows your limits and how close the game is to them, and `chauffeur lobby analytics` or the `get_lobby_analytics` MCP tool shows how many lobbies were turned away at a limit.

## Scriptable call limits

Both Scripted API logic (`api.http`, `webhook.send`, `items.list`, `api.call`, `lobby.*`) and scripted lobby callbacks (`system.http_request`, `sapi.call`, `sapi.read`) share these per-plan third-party and internal call allowances:

| Limit | Free | Grow | Scale |
|---|---|---|---|
| Third-party calls per request / callback | 2 | 4 | 8 |
| Third-party calls per hour | 120 | 5,000 | 50,000 |
| Third-party HTTP timeout | 3 s | 5 s | 8 s |
| Third-party HTTP max response body | 64 KiB | 256 KiB | 1 MiB |
| Internal calls (`api.call`, `lobby.*`, `sapi.call`, `sapi.read`) per request / callback* | 16 | 64 | 256 |
| Internal calls per hour* | 20,000 | 500,000 | 5,000,000 |

\* Internal calls are counted separately from third-party outbound calls. A call over an allowance fails with `over_plan_limit` (per request or callback) or `rate_limited` (per hour). See [Scripted API reference → Limits](./scripted-api-reference.md#limits) and [Scriptable Functionality](./scriptable/index.md) for storage, CPU, memory, and pack limits.

## Conversion add-on

We can do the move for you. We convert your game to Blazium and set up hosting, crash reports, and distribution. You keep ownership and your own store accounts. It is a one-time fee, starting at $24.99. To ask for one, use the quote form on the Pricing page, then confirm your email address. We reply with your quote.

## Changes and failed renewals

An upgrade, including monthly to annual, charges the new price immediately and does not credit unused time. A downgrade, annual to monthly, or a cancel to Free takes effect at the end of the period already paid. Until then the higher plan stays in force.

A failed renewal is retried every 48 hours. The third failure emails the payer and the owner. Fifteen days after the original due time, the game becomes Free and the subscription is canceled. A successful retry before that clears the failure and keeps the paid plan.
