---
title: Alerts and weekly report
sidebar_position: 2.96
description: Get one message when a player number of your game changes and one when it is back, and a weekly report by email or Discord.
---

# Alerts and weekly report

:::note[Not turned on yet]
Alerts and the weekly report are not turned on yet. Until then the page is not in the row of your analytics, nothing is sent, and the routes and tools answer that this is not available yet.
:::

Open your game's **Analytics** page and choose **Alerts** to set them. Every plan has all alerts and the weekly report. A plan only decides [how far back](./plans.md) your numbers go. School projects have neither.

## Built-in alerts

These need no setup. You can turn each one off on the page.

| Alert | It starts when | It ends when |
|---|---|---|
| No events for a day | A game with at least 20 players a week, and events on each of 7 days, sends none for a whole UTC day | An event arrives |
| Fewer new players come back on a new build | Day 1 retention of the newest build is at least 30% lower than that of the build before it on the same system. Both need 50 new players in the last 14 days, and the difference has to be larger than chance explains | Most of the difference is gone, or there is a newer build |
| Many events are refused | At least 100 events of players were refused in a day, and they are a fifth of all events or more. The game had at least 20 players in the last week | The next day has few refusals |

## Your own alerts

Choose a number, a condition and a value:

- **is above** and **is below** compare with a fixed value. For players, downloads and plays, **is below** takes 20 or more.
- **rises by** and **falls by** compare with the same weekday one week before, in percent. So a normal weekend does not start an alert. While the alert is open it compares with the last such weekday before it started.
- **Smallest number of players** is how many players have to be behind the number. It is at least 20, so that an alert is never about a few people.

A change of the same weekday ends when half of it is gone. After 28 days it counts as the new normal and ends too. A game can have 25 alerts. Sales numbers cannot have one, because an alert also reaches people who may not see your sales.

## When a message comes

Each complete UTC day is checked once, a few hours after it ended. You get one message when an alert starts and one when it ends, not one for each day in between.

The daily player numbers of a day have to be worked out first. Until then no alert about players starts or ends.

Messages go to:

- the [webhooks and Discord addresses of the crash reporter](./crash-reporting.md);
- agents, as the MCP event [`analytics.alert`](./mcp/events.md);
- the owner, by email, only after the owner or a manager turned the emails on.

The quiet hours and message limits of the game's [crash and build alerts](./crash-reporting.md#crash-and-build-alerts) count here too. An alert that falls into them comes later.

## Weekly report

The report comes on Monday after 08:00 UTC and covers Monday to Sunday: players, new players, sessions, how many new players came back after 1 and 7 days, the share of installations without a crash, revenue, the best and the worst change against the week before, and new builds.

It is off until you turn it on:

- **By email.** Everybody who may read the reports of a game chooses for themselves. Only the owner and the managers see the revenue. Each email has a link that stops the report without signing in. The link does nothing else.
- **On Discord.** The owner or a manager turns it on. It goes to the Discord addresses of the crash reporter, and never has the revenue.

Numbers of fewer than 20 players are not written. The share that came back the next day is about the new players until Saturday, because those of Sunday can only come back on Monday. When the player numbers of the week are not worked out, the report waits one day, and then says so. It does not show 0.

## For agents

[`get_analytics_alerts`, `set_analytics_alerts` and `set_weekly_report`](./mcp/reference.md) do the same over MCP.
