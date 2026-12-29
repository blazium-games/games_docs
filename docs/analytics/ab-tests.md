---
title: A/B tests
sidebar_position: 8
description: Give players different versions of a remote config setting and see which one works better.
---

# A/B tests

An A/B test gives players different versions of a [remote config](./remote-config.md) setting at random and shows which version works better. A harder first boss, for example, may keep more or fewer players until the next day.

Open your game's **Analytics** page and choose **A/B tests**. Tests are on every [plan](../plans.md).

## Make a test

1. Choose **New test** and say what you want to improve:

   | Goal | What is compared |
   |---|---|
   | Players who send an event | The share of players |
   | Players who come back after 1 day or 7 days | The share of players |
   | Play time, sessions, times an event is sent | The average for each player |
   | Sum of an event's number | The average for each player |

2. Add two to five versions. One is the normal version. The others change up to 25 settings each.
3. Choose how many of your players take part, and if you like, only some builds, platforms, countries or languages, or one [group of players](./player-groups.md#give-a-group-other-settings).
4. Look at the number of players you need. A small difference needs many players.
5. Start the test. A player keeps the same version until the test ends.

Up to five tests of a game can run at the same time.

## Who takes part

Only players who agreed to usage events. Everybody else always gets the normal version: players who said no or were not asked, class projects, and child sessions. If a player says no later, the game goes back to the normal version and forgets the test. See [consent and children](./consent.md).

The web SDK, the Godot addon, the Unity package from version 2.9.0 and the Unreal plugin from version 2.7.0 do this for you, and name the test in each event. In your own client, send `experiments` from the config answer along with your events, as an object with the test and the version.

## Read the result

For each version you see how many players had it, the goal, the difference from the normal version, and how certain that is.

- **Not enough players yet** means that it is too early to tell. Do not stop a test because one version leads on the first day.
- If the versions got very different numbers of players than planned, the page warns you. Do not trust the result then, and look for the cause first.
- Players who had two versions, for example after a new installation, are left out.

**Pick winner** ends the test and makes that version the normal setting for everybody. It is a new version of your remote config, so you can go back.

## When a version goes wrong

Every ten minutes the running tests are checked. A version whose players send many more crash or script error events than those with the normal version is stopped by itself, and its players go back to the normal version. This counts the events `crash` and `script_error` that your game sends. Crash reports count only when they name the test, and the ones from the engine do not do that yet, so keep an eye on your [crash reports](../crash-reporting.md) as well.

## Prices

A test that changes a price or anything else about payments is refused, unless the owner of the game allows it for that test and says why. An agent cannot allow it.

## Ask an agent

`list_experiments`, `get_experiment_results`, `create_experiment` and `promote_experiment_winner` of the [developer MCP server](../mcp/reference.md) do the same. Creating a test and choosing a winner show a preview first.
