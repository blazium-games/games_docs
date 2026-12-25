---
title: Cohort tables
sidebar_position: 2.95
description: Follow groups of players from the day, week or build they started with, and compare how many came back, how long they played and what they spent.
---

# Cohort tables

A cohort is a group of players who started together, for example in the same week or on the same build. A cohort table has one row for each group and one column for each day or week since the start, so you can compare the groups at the same age.

Open **Analytics**, then **Cohorts**, on your project. The table needs the daily player numbers, and the link appears once they are worked out for your game. Every [plan](./plans.md) has this report. The plan decides how far back the groups go: 45 days on Free, one year on Grow and five years on Scale. Older groups are not shown, and the page says so.

## Did the new build keep players better?

1. Set **Group players by** to **First build**, and **Show** to **Came back**.
2. Choose dates that hold the first days of both builds.
3. Compare the two rows in the same column, for example **Day 7**.

| First build | Players | Day 0 | Day 1 | Day 7 |
|---|---|---|---|---|
| 1.2 | 50 | 100% | 40% | 10% |
| 1.3 | 35 | 100% | 34.3% | 30%* |

Here fewer players of 1.3 came back on the next day, but more were still there after a week. Look at **Players** too: a small difference between small groups can be chance.

## What you can choose

| Choice | Options |
|---|---|
| Groups | Day, week or month of the start, first build, country, platform, or where the game ran (launcher or exported game, or browser). The last three are those of the day of the start |
| Columns | Days since the start, up to day 60, or weeks, up to week 52 |
| Values | Came back, or sessions, time played, revenue or one of your [events](./custom-events.md), each for one player on average |
| Start | A player's first day in the game, or the first time of one event |
| Came back | Any session, or only days with one event |
| View | Each day or week alone, or added up since the start |

Added up, **Came back** is the share of players who were back at least once after their first day.

Revenue is what players paid since their start, before fees and later refunds. Only the owner and the managers of the project see it.

## Empty and hidden cells

- An empty cell is a day or week that has not happened yet. It is not 0.
- `*` marks a cell for which not every player of the group is old enough. It counts only those who are, so a new group does not look worse than it is.
- **Too few** means that fewer than 20 players can be counted. The number is hidden, because it could be about one person. The size of the group is always shown. Sessions, time played and events are also hidden when only 1 to 4 players make up the number, or were added to it since the last number shown in the added up view.

A player is one install, or one signed-in account when the game sends no install id. Players without either, and players who deleted their account, cannot be followed and are not in the table. Days are UTC, and a table ends with the last whole day.

## CSV, API and MCP

**CSV** saves the table with the same rows and columns. An empty field has its reason in `note`.

The [API](./api-reference.md) returns the same table:

```bash
curl https://api.blazium.online/api/v1/private/analytics/cohorts \
  -H "Authorization: Bearer $BLAZIUM_BEARER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"game": "<game_uid>", "group_by": "first_build", "value": "retention", "from": "2026-12-01", "last_column": 7}'
```

The key needs `mcp:read` or `mcp:analytics.read`, and `mcp:read` for `revenue`. A cell has a `value`, the number of `players` it counts, and a `state`: `ok`, `not_happened`, `too_few_players` or `too_few_active`. Send `Accept: text/csv` for the CSV. The OpenAPI description lists every field.

An agent asks for it with the MCP tool [`query_cohorts`](./mcp/reference.md).
