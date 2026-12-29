---
title: Moving from GameAnalytics
sidebar_position: 10
description: Which Blazium Games event replaces each GameAnalytics call, what we do not have yet, and how to run both for a while.
---

# Moving from GameAnalytics

This page is for a game that already sends events to GameAnalytics. It compares their public documentation, as we read it on 24 December 2026, with what works on Blazium Games. Their product can change, so check [their documentation](https://docs.gameanalytics.com/) too.

## Which call becomes which

The names on the left are from their [Unity](https://docs.gameanalytics.com/event-tracking-and-integrations/sdks-and-collection-api/game-engine-sdks/unity/event-tracking) and [Godot](https://docs.gameanalytics.com/event-tracking-and-integrations/sdks-and-collection-api/game-engine-sdks/godot/event-tracking/) pages. The names on the right are in our [event list](./events.md).

| GameAnalytics | Blazium Games | What changes |
|---|---|---|
| Business event: `NewBusinessEvent`, `addBusinessEvent` | `purchase` | Amounts are in cents in both. `itemType` becomes `item_type`, `itemId` becomes `item_id` and `cartType` becomes `place`. We do not check receipts |
| Resource event, source | `currency_earned` | You do not set up currencies and item types first; see the [Economy report](./economy.md) |
| Resource event, sink | `currency_spent` | The same; misspelled currencies stay separate with a hint |
| Progression event with start, complete or fail | `level_start`, `level_complete`, `level_fail` | With one part, put it in `level`. With three parts, use `world`, `level` and `stage` |
| Design event: `NewDesignEvent`, `addDesignEvent` | A [custom event](../custom-events.md), or a built-in name such as `tutorial_step` or `ui_action` | Names have no `:`. `boss:dragon:killed` can become `boss_dragon_killed`. Register the name once. Put the value in a number field |
| Error event | `error_event` | The five severities are the same |
| Ad event: clicked, show | `ad_event` with `clicked` or `shown` | You send it yourself on every platform |
| Custom fields | Fields of the event | Register a number field to see its average, total and percentiles on the page |
| Custom dimensions | Global fields, with `set_global_fields` in Godot and `setGlobalFields` in a browser game | They are stored with each event, but results are not split by them |
| `startSession`, `endSession` | `start_session` and `end_session` in Godot, `startSession` and `endSession` in a browser game | |

A name on Blazium Games has at most 64 characters, and a game can register 200 names. If you use many design events, choose the ones you read.

## What we do not have yet

Their [overview](https://docs.gameanalytics.com/products-and-features/analytics-iq/overview/) lists these. We have no page for them today:

- checking the receipt of a purchase
- an SDK for Unreal on phones and macOS. You send events there with [an HTTP request](./first-event.md#unreal)

If you need one of these every week, keep GameAnalytics for it.

Retention and [cohort tables](../cohorts.md) are here. They need the daily player numbers, and the pages say so until these are worked out for your game. You can make your own charts and dashboards with [Explore](./explore.md). You can compare [groups of players](./player-groups.md), run [A/B tests](./ab-tests.md) and get a [weekly report](../analytics-alerts.md) by email or Discord.

## What you get here

- Every report is free, on every plan. The plan sets [how far back](../plans.md) you can read.
- [Ordered funnels](./funnels.md) follow players or sessions through up to 10 ordered steps with drop-off, time between steps, breakdowns, and side-by-side build comparison.
- Your events, crashes, builds, visits and downloads are in one place, by the same build.
- You can read the numbers through [an API](../custom-events.md#api) or from [an agent](./ask-an-agent.md).

## Run both for a while

1. Make one function in your game that all events go through. Let it call GameAnalytics and Blazium Games.
2. Register your own names on Blazium Games, and send the first events [as a test](./first-event.md).
3. Release a build with both. Keep them side by side for two to four weeks.
4. Compare the number of `level_complete` events for each day, not the number of players. The two services may count devices in different ways.
5. Expect small differences. We count days in UTC. Events of offline players arrive up to seven days late. A player who declined is in neither.
6. When you trust the numbers, remove the old call in the next build.

Ask your players only once, and use the answer for both services. See [Consent and children](./consent.md).

We cannot import old events. Export what you need from GameAnalytics before you close your account there.
