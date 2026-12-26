---
title: Ask an agent
sidebar_position: 9
description: Questions you can ask an AI agent about the analytics of your game, with example answers and the tools it uses.
---

# Ask an agent

An AI agent can read your game's analytics through our MCP server. You ask in plain words and it looks up the numbers.

[Connect your agent](../mcp/index.md) to `https://mcp.blazium.games/developer` first. It needs the scope `mcp:analytics.read`, or `mcp:read`, which covers more.

## Did the new build make the game harder?

> Compare level starts, completes and fails of builds 1.0.0 and 1.1.0 of my game.

The agent calls `get_event_results`. This is part of a real answer, from a test game we filled with made-up events:

```json
{
  "complete": true,
  "events": [
    { "name": "level_start", "count": 40,
      "builds": [ { "build_id": "a057c9b1-…", "count": 25 }, { "build_id": "1978802c-…", "count": 15 } ] },
    { "name": "level_complete", "count": 27,
      "builds": [ { "build_id": "a057c9b1-…", "count": 20 }, { "build_id": "1978802c-…", "count": 7 } ] },
    { "name": "level_fail", "count": 13,
      "builds": [ { "build_id": "a057c9b1-…", "count": 5 }, { "build_id": "1978802c-…", "count": 8 } ] }
  ]
}
```

It matches the build IDs to versions with `list_game_builds`, and can then tell you:

> In 1.0.0, 20 of 25 level starts ended in a finish (80%). In 1.1.0 it was 7 of 15 (47%), and there were 8 fails. The new build looks harder, but 15 starts are few. Check again when you have more.

Ask for the counts behind each percentage. A share of 15 tries can change a lot by chance.

## How long is a match?

> What are the average and the middle length of a match in the last 30 days, by build?

The agent calls `get_event_results` with `event_name` set to `match_end`. You get average, p50, p90 and the others for each number field. This works only when you [registered the field](../custom-events.md#fields) `seconds`. If you did not, the agent can register it with `set_event_definition` when its key may change analytics.

## Does the new build crash more?

> Is build 1.1.0 worse than 1.0.0?

The agent calls `compare_builds`. The answer has the launch health of both builds, performance numbers and the crashes that only the second build has. It needs [launch events](./launch-events.md) and crash reports from your game.

## How is my store page doing?

> How many people visited my page in the last 30 days, and how many downloaded the game?

The agent calls `query_analytics` for the days you name. It can split the answer by country or source and compare it with the period before. [Your plan](../plans.md) sets how far back it goes. `get_game_analytics` gives a summary of the last 30 days.

Visits and downloads are separate totals. An agent that says "3% of visitors downloaded it" is guessing. See [Store page](./numbers.md#store-page).

## Which level do players quit?

> Which level has the biggest drop-off, and did build 1.2.0 make it easier than 1.1.0?

The agent calls `get_level_report` (with `build` and `compare_build` for side-by-side comparison). It returns each level in progression order, highlights the levels with the largest player drop-off, and shows win share, average attempts to win, time to win, and score spread from `level_start`, `level_complete`, and `level_fail`. See [Level report](./levels.md).

## How did last week go?

> How many players did I have last week, compared with the week before, and in Germany?

The agent calls `query_analytics` with the number, the dates, `group_by` and `compare_to`.

## Do players come back?

> Compare day 1 and day 7 retention on Windows and Linux.

The agent calls `query_retention`. Player numbers are worked out once a day. A player is one install, or one account when the game sends no install ID. A share needs at least 20 players, and day 7 needs seven full days after the first visit.

## Check what the agent tells you

- `complete: false` means the number could not be worked out. It does not mean 0.
- `sales_visible: false` means you or the key may not see purchases and earnings. They are null, and that does not mean 0. Sales are for the owner and the managers of the project, and the key needs `mcp:read` or `mcp:money`.
- Days are UTC, and today is not over yet.
- Your own runs and tests are left out unless you ask for them.
- Ask "which tool and which filters did you use?" when a number looks odd.

What each number means is in [What each number means](./numbers.md). All tools are in the [MCP reference](../mcp/reference.md).
