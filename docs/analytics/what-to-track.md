---
title: What to track
sidebar_position: 4
description: A short list of events for a puzzle game, a shooter, a multiplayer game and a demo, and the question each one answers.
---

# What to track

Start with a question, then pick the event that answers it. Five events that you read every week are better than fifty that nobody opens.

Names in the tables are from the [event list](./events.md) and need no setup, unless the table says "register it". You register a name once, on the [Custom events](../custom-events.md) page.

## A puzzle game

| Question | Event | When to send it |
|---|---|---|
| Where do players get stuck? | `level_start`, `level_complete`, `level_fail` | At the start and end of each try |
| Do players finish the tutorial? | `tutorial_step` | At each step |
| Do players need hints? | `item_used` with `item_id` set to `hint` | When a hint is used |

Read it like this: divide `level_complete` by `level_start`. When the share drops in a new build, look at what you changed. To see it for one level, [count that level on its own](#count-each-level-on-its-own).

## A shooter

| Question | Event | When to send it |
|---|---|---|
| Do players finish a round, or leave in the middle? | `match_start`, `match_end` | Once for each round |
| How long is a round? | `match_end` with `seconds` | At the end. [Register the field](../custom-events.md#fields) `seconds` to see the average |
| Which weapons are used? | One registered name for each weapon, such as `weapon_rifle` | Once in a round, with the number of shots as a field |

Do not send an event for every shot or hit. Count them in your game and send one total at the end of the round. A game can send 200,000 events a day.

## A multiplayer game

| Question | Event | When to send it |
|---|---|---|
| How many matches are played? | `match_end` [from your server](./from-your-server.md) | Once for each match |
| Do matches fill up? | `match_end` with `players` | [Register the field](../custom-events.md#fields) `players` to see the average |
| How long do players wait? | `queue_done`, with the field `wait_ms`. Register it | When a player gets into a match |
| Do players leave early? | `match_left`. Register it | When a player quits a running match |

Send the result of a match from the server and not from each player. Otherwise a match with eight players counts eight times.

If you use our lobbies and sign-in, you already get their numbers on the Analytics page. You do not need events for them.

## A demo

| Question | Event | When to send it |
|---|---|---|
| Does the demo start on players' computers? | [Launch events](./launch-events.md) | At the start |
| How far do players get? | One registered name for each point, such as `demo_level_1_done` and `demo_level_2_done` | When a player reaches the point |
| Do players finish it? | `demo_finished`. Register it | On the last screen |
| Do players go to the store page? | `ui_action` with `name` set to `open_store_page` | When a player presses the button |

Visits, downloads and purchases of your store page are [counted for you](../download-analytics.md).

## Count each level on its own

Results show each event name by day and by build. They do not split one name by a text field, such as `level`. When you need a count for each level, give each level its own name, such as `level_1_done` and `level_2_done`, and register the names.

A game can register 200 names, so use this for the points you will look at and not for everything.

## Names and fields that stay useful

- Use one name for one thing, and keep it the same in every build. `level_complete` in one build and `levelDone` in the next cannot be compared.
- Names use lowercase letters, digits, `_`, `.` and `-`.
- Put a number in a field, and not in the name. `score: 1200` can be averaged.
- Never put a name, an email address, a chat message or anything else about a person in an event.
- Send your own test runs with [the test setting](./first-event.md#1-send-the-event), so they stay out of the numbers of your players.
