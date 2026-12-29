---
title: Player groups
sidebar_position: 7
description: Save a group of players by what they did, use it as a filter on your reports, and see why small groups stay hidden.
---

# Player groups

Save who you mean once, such as "played two hours and finished three matches", and use that group as a filter on **Players**, **Retention**, **Cohorts**, **Events**, **Funnels** and **Explore**.

Open your game's **Analytics** page and choose **Player groups**. The link in the row at the top appears when the daily player numbers of your game are worked out. Until then no group has players. Groups are on every [plan](../plans.md), with no limit that you pay to raise. The plan only decides how many days the rules look at.

## Ready-made groups

| Group | Who is in it |
|---|---|
| Active in the last 7 days | Played in the last 7 whole days |
| New this week | Had their first day in the last 7 whole days |
| Came back after 14 days | Played in the last 7 days, after a break of 14 days or more |
| Stopped playing | Played before, but not in the last 14 days |
| Paying | Bought something in the time that your plan shows |

## Make your own

Give it a name and up to 10 rules. A player is in the group when all rules fit.

| Rule | What it looks at |
|---|---|
| Time played, sessions, days played | What the player added up to |
| Days since the first or the last day played | Counted back from the last whole day |
| Break before coming back | The longest break that ended with playing again |
| An event | Did it, did not do it, or how many times. See [custom events](../custom-events.md) |
| Money spent | Purchases, before fees and later refunds |
| Country, platform, where the game ran | On the last day the player played |
| First build | The build of the player's first day |

Most counting rules can look at the last days only, for example the last 30.

There is no rule on where a player heard about your game, because that is not stored for single players. There is never a rule on age, school or health. The name of an event cannot be about them either, so a group with the event `age_gate` is refused. We cannot recognize every such name. Do not use an event about these things in a group.

A rule on spending, or on an event that carries an amount of money, needs access to the sales of the game. Others see the name of such a group, but not its rules or its size, and they cannot use it as a filter.

## When a group is worked out

Once the daily player numbers of your game are worked out, a group is worked out when you save it, and then once a day. The page shows its size, the last day it covers and the time.

A report uses the players who are in the group **now**, also for the days before they joined it. "Active in the last 7 days" in a report about last month shows what today's active players did last month.

A report, the retention page and a cohort table count the same players for the same group and dates.

## Why something is hidden

A small group can say something about one person. So:

- A group with fewer than 20 players has no size and cannot be used.
- A number about a group is hidden when fewer than 20 of its players are behind it, or when it would show what fewer than 20 other players did. That can be one day, one country or one cell of a table. It is never shown as 0.
- Two groups that differ by only 1 to 19 players could be subtracted to find those few. The newer one is hidden. The same holds for a group that leaves out only 1 to 19 players of the whole game, alone or together with an older group.
- A question takes one group. Groups cannot be combined, and a chart about a group cannot have a [public link](./explore.md#share-one-chart-in-public).

You do not get a list of the players in a group, in the page, in a CSV or in the API.

## Give a group other settings

A rule of [remote config](./remote-config.md) and an [A/B test](./ab-tests.md) can be for one group. Choose it under **Group of players** in the editor. Everybody who is not in the group gets the normal value.

A player only counts as a member when all of this is true:

- The player is signed in to Blazium Games in your game and agreed to usage events.
- The player confirmed to us that they are 18 or older. Not many players have done that yet, so expect to reach fewer players than the size of the group says.
- It is not a [class project](../schools.md), and the account is not a child's or a school's.
- The group has 20 players or more, and it is not hidden for another reason above.

A group with a rule on spending cannot be used, and a group cannot decide a price.

This works in browser games with the [web SDK](../web-sdk.md), and in games with one of these versions or newer:

| Package | Version | How the player signs in |
|---|---|---|
| Godot addon | 1.11.0 | In the game, or on the page of a browser game |
| Unity package | 2.11.0 | In the game, on the page of a browser game, or through the launcher |
| Unreal plugin | 2.9.0 | In the game, on the page of a browser game, or through the launcher |

On Windows and Linux, the Unity package and the Unreal plugin use version 2.4.10 or newer of the [native library](../sdk.md), which they include. A sign-in through the launcher also needs an up-to-date launcher. With an older version of either, the player gets the normal value. Games that sign in through the engine's own `BlaziumGames` also get the normal value for now.

The value of a group is never saved on the device. It ends when the player signs out or says no to usage events. Without network the game uses the last normal values, or your fallback. Your game sees the value, so it can tell that this player is in the group. Do not use that to find out who somebody is.

A [class project](../schools.md) has no groups.

A player who deletes their account leaves every group at once. Deleting a game deletes its groups.

## What a group cannot filter

Store page visits, downloads, plays from the browser player and sales are not kept for each player of the game, so they cannot follow a group. Purchases that belong to a player are kept with that player, so a rule and a cohort table can use them. For the same reason the funnel **Store to first play** has no group. A funnel of one group cannot compare two builds at the same time.

A histogram of playtime or sessions can follow a group. Ranges with too few players of the group are joined into wider ones. A histogram of earnings or of an event field cannot follow one yet.

## Limits

These protect the service. They are the same on every plan.

| Limit | |
|---|---|
| Saved groups for each game, next to the ready-made ones | 30 |
| Rules in one group | 10 |
| Values in one rule, such as countries | 50 |

## API

Reading needs `mcp:analytics.read` and changing needs `mcp:analytics.write`. `mcp:read` and `mcp:write` cover them too. Groups with a rule on spending need a key that can read sales.

| Route under `/api/v1/private/games/{game}/analytics` | Use |
|---|---|
| `GET /segments` | The groups, and the fields that a rule can use |
| `POST /segments` | Save a group with `name` and `rules` |
| `GET`, `PUT`, `DELETE` `/segments/{segment_uid}` | Read, change or delete one |

```bash
curl https://api.blazium.online/api/v1/private/games/<game_uid>/analytics/segments \
  -H "Authorization: Bearer $BLAZIUM_BEARER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Regulars", "rules": [
        {"field": "playtime", "at_least": 7200, "days": 30},
        {"field": "event", "event": "match_end", "at_least": 3}
      ]}'
```

Time is in seconds and money in US cents. "Did not do an event" is `at_most` 0.

Send the `uid` of a group as `segment` to `POST /api/v1/private/analytics/query` or `POST /api/v1/private/analytics/cohorts`, and to `/analytics/funnels/query` or `/analytics/histogram` of one game. The answer names the group, its size and its day. A hidden number is `null` and has `hidden` with `too_few_players` or `too_close`. `hidden_groups` counts the rows of the whole game that are left out because too few players of the group are in them, or none.

An agent uses `list_player_groups`, `set_player_group` and `delete_player_group`, and the parameter `segment` of `query_analytics`, `query_analytics_histogram`, `query_funnel`, `query_retention` and `query_cohorts`. See the [MCP reference](../mcp/reference.md).
