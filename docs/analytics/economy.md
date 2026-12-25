---
title: Economy report
sidebar_position: 5
description: Track what players earn, spend, and hold for every in-game currency and item, spot balance shortages or exploits after a new build, and keep misspelled currencies separate.
---

# Economy report

The **Economy** page on a game's **Analytics** tab shows what players earn, spend, and hold in your game without registering custom event schemas first. It reads the four built-in economy events:

- `currency_earned`
- `currency_spent`
- `item_acquired`
- `item_used`

See the [event list](./events.md) for every required and optional field.

## What the report shows

- **Daily currency flow (UTC):** total earned, total spent, net difference (`earned - spent`), unique players who earned, and unique players who spent for each currency and day.
- **Average balance held:** when your game sends the optional `balance` field on `currency_earned` or `currency_spent`, the report calculates the average balance held overall, per day, per player tenure bucket, per level, and per build.
- **Top sources and top uses:** inflows and outflows grouped by `item_type` and `item_id`, plus acquired vs. used totals for `item_acquired` and `item_used`.
- **Names and pictures from reference data:** upload item, currency, and level metadata to `/api/v1/private/games/{game_id}/analytics/references` to display friendly names and icons instead of raw identifiers.
- **Split by days since first play and by level:** find which days of a player's lifecycle or which levels cause players to run out of currency (**Running out**) or hoard too much (**Piling up**). Level splits read `level` on the economy event or associate the event with the player's latest preceding `level_start`, `level_complete`, or `level_fail` event.
- **Exploit and balance shift warnings:** when a currency's net difference per day or per player shifts sharply after a new build ships, the report highlights a warning banner naming both builds and the change ratio so you can investigate exploits or broken rewards quickly.

## Misspelled currencies stay separate

Blazium Games never silently merges currency names. If a build sends `"gld"`, `"Gold"`, or `"gold_coins"` alongside `"gold"`, each spelling appears as its own row with a **spelling hint** pointing to the likely intended currency. Fix the typo in your next build without corrupting historical totals.

## Server events and player-reported numbers

- When your game sends economy events from a dedicated server or backend (using a server key with the `reports` scope), the report uses those **Server-verified** events by default and leaves out duplicate client events for that currency.
- When only client events exist, the report shows them clearly labeled **Reported by player game**. You can switch between `auto`, `server`, `player`, `web`, and `all` with the **Trust source** filter.
- **Never pay anything out from these numbers.** Economy analytics are informational telemetry for game balancing and exploit detection, not a financial ledger.

## Filters, plan history, and export

Every analytics report is available on every plan. Your plan sets how far back you can read: **45 days** on Free, **1 year** on Grow, and **5 years** on Scale. Requests that ask for earlier dates return the allowed range and note the first allowed day.

One report reads up to 250,000 events. When a period has more, the report counts the newest ones, says so on the page, and sets `truncated` in the API answer.

You can filter by date range (`from`, `to`, or `days`), `build`, `country`, `platform`, `currency`, `source`, and `origin` (developer and test runs are excluded by default). Click **Export CSV** on the page or send `Accept: text/csv` (or `format=csv`) to the API route to download a CSV copy.

## API, MCP, and Blazium Hub

- **Website:** open **Analytics → Economy** on your game (`/edit/{game_id}/analytics/economy`).
- **API:** `GET /api/v1/private/games/{game_id}/analytics/economy`
- **MCP:** call `get_economy_report` (covered by `mcp:analytics.read`).
- **Blazium Hub:** open **Dashboard → Analytics** to view currency totals, source labels, typo hints, and exploit warnings, with a link straight to the full web report.
