---
title: Explore and dashboards
sidebar_position: 6
description: Ask your own question about the numbers of your game, save the chart, and put charts on a dashboard for your team.
---

# Explore and dashboards

Both are on every plan, with no limit that you pay to raise. The plan only sets [how far back you can read](../plans.md).

## Ask a question

Open your game's **Analytics** page and choose **Explore**.

1. Choose up to three questions. They stand side by side, and each has its own number.
2. Choose the dates. Days are UTC.
3. Filter, for example by country or build, and split by up to two groups.
4. Choose a number, a line, bars, a table or a histogram.

Every chart has a table with the same numbers.

### Histograms

An average can hide that a few players play very much. A histogram shows how many players are in each range, with the middle value and the share of the top tenth.

| Histogram | What it counts |
|---|---|
| Playtime | The time each player played |
| Sessions | The sessions of each player |
| Earnings | What each buyer brought you, in US dollars |
| A field of an event | A number field that you [registered](../custom-events.md#fields), such as `score` |

A class project has no histograms, no cohorts and no public charts.

Players, retention, playtime and sessions come from the daily player numbers. Until these are worked out for your game, you see the reason instead of a chart.

### How many players send an event

**Share of players who sent it** is the part of all players with any event in that time who sent this one. **Times per player** is how often those players sent it.

## Save a chart

Choose **Save this chart** and give it a name. Take the last 7, 30 or another number of days, and the chart moves along with the calendar. Take fixed dates for something that is over, such as a launch week.

A saved chart keeps the question, not the numbers. It asks again each time you open it.

A chart is for you alone until you share it with the team. Everybody who may read the analytics of the game can open a shared chart. A person who leaves the team cannot open it any more, from that moment. Earnings stay hidden from everybody who may not see sales, also when the chart was made by the owner.

## Dashboards

Under **Dashboards** you find four ready-made ones: launch week, demo, multiplayer game, and free game with purchases. **Save a copy for yourself** gives you one that you can change.

Make your own with **New dashboard**. With **Change** you add charts, move them up or down, and choose half or the whole width. A dashboard for the team holds only charts that are shared with the team.

When two people change a dashboard at the same time, the second one is told and nothing is overwritten.

## Share one chart in public

:::note[Not turned on yet]
Public links are not turned on yet. Until then a saved chart does not offer one.
:::

Open a saved chart that is shared with the team and choose **Make a public link**. Everybody with the address can then see this one chart, without an account.

- It is off until you turn it on, and **Take the link back** ends it at once. A new link has another address.
- The address is random. Search engines are told not to list the page.
- A chart with earnings or other sales cannot have a public link. The page never shows anything about one player.

## Limits

These protect the service. They are the same on every plan.

| Limit | |
|---|---|
| Saved charts for each game | 200 |
| Dashboards for each game | 50 |
| Charts on one dashboard | 12 |
| Public links for each game | 20 |

## API

These routes need a developer login. Reading needs `mcp:analytics.read` and changing needs `mcp:analytics.write`. `mcp:read` and `mcp:write` cover them too.

| Route under `/api/v1/private/games/{game}/analytics` | Use |
|---|---|
| `POST /histogram` | A histogram |
| `GET /views`, `POST /views` | The saved charts, or save one |
| `GET`, `PUT`, `DELETE` `/views/{view_uid}` | Read, change or delete one |
| `GET /views/{view_uid}/result` | Its numbers now. Takes `from` and `to` |
| `POST`, `DELETE` `/views/{view_uid}/public-link` | Make the public link, or take it back. An agent can only take it back |
| `GET /dashboards`, `POST /dashboards` | The dashboards, or make one |
| `GET`, `PUT`, `DELETE` `/dashboards/{dashboard_uid}` | Read, change or delete one. `PUT` takes the `revision` that you read |

`GET /api/v1/public/charts/{code}` reads a public chart without a login.

An agent uses `list_saved_analytics`, `get_analytics_view`, `get_analytics_dashboard` and the other tools in the [MCP reference](../mcp/reference.md).
