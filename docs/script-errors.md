---
title: Script errors
description: Count errors in your game's scripts that do not end the game, and see where they happen.
---

# Script errors

Most games keep running after a script fails. Script errors show you where that happens and how often. They are kept apart from [crash reports](./crash-reporting.md), so they never change your crash count or crash-free rate.

Ask the player first. The choice is called `errors` in the [consent dialog](./telemetry.md#four-independent-consent-choices).

## Collect them with Blazium Engine

:::note
This needs a Blazium Engine 4.8 build that lists `application/analytics/script_errors` in **Project Settings**. In other versions, [send them yourself](#send-errors).
:::

1. Turn on `application/analytics/enabled` and `application/analytics/script_errors`.
2. To get call stacks in release builds, also turn on `debug/settings/gdscript/always_track_call_stacks`.
3. Restart the game, and accept `errors` in the consent dialog.

The engine sends the type, the `res://` file, line, function, call stack and scene. It never sends the text of an error or the value of a variable, and no crash window opens.

An error in every frame is one entry with a count. The engine counts up to 100 different places in one run.

### What a release export reports

:::warning
An empty list does not mean that nothing failed. A release export made with the official templates reports fewer errors than a debug export.
:::

| | Release export | Debug export |
| --- | :---: | :---: |
| `push_error()` | Yes | Yes |
| Errors of the engine itself, such as a signal with the wrong number of arguments | Yes | Yes |
| Scripts that do not parse | Yes | Yes |
| A call on `null` or on a freed object | No | Yes |
| An index that does not exist, or a wrong argument | No | Yes |
| A failed `assert()` | No | Yes |

The engine leaves these checks out of release builds to run faster. Use a debug export for playtests to see them, and call `push_error()` where your own code finds a problem.

## Send errors

Send a `POST` to `https://api.blazium.online/api/v1/public/errors` with the same `X-App-Id` and `X-Build-Id` headers as [crash reports](./crash-reporting.md#what-your-game-needs).

```json
{
  "id": "0d9b1c5e7f3a42688c1de0f4a7b29356",
  "os": "windows",
  "arch": "x86_64",
  "channel": "stable",
  "engine_version": "4.8.0.stable",
  "errors": [
    {
      "type": "SCRIPT_ERROR",
      "file": "res://player.gd",
      "line": 42,
      "function": "_process",
      "stack": [{ "file": "res://player.gd", "line": 42, "function": "_process" }],
      "scene": "res://harbor.tscn",
      "count": 600,
      "first_in_run": true,
      "time": 1766534460
    }
  ]
}
```

- `id` is a new random 32-character lowercase hex value for each batch. Keep it when you send the batch again, and it counts once.
- An entry needs a `type`, and a `file`, `function` or `stack`. The newest call comes first in `stack`.
- Only paths that start with `res://` are kept.
- Add up the same error in your game and send its `count`, instead of one request for each.
- `first_in_run` is true the first time you send this error in one run of the game. It counts the runs with the error.
- `message` is optional. Send it only if the player agreed to share error texts. Emails, keys, IP addresses and home folder names in it are masked.

The answer is `202` when the batch was read. `rejected` lists refused entries by `index`, and `limited` is how many were left out by a limit. On `429` or `503`, wait and send the same batch again.

A dedicated server sends the same body to `/api/v1/server/errors` with its [server key](./crash-reporting.md#send-reports-from-your-own-server).

## How errors are grouped

Errors with the same type, and the same files and functions at the top of the stack, are one group. Line numbers and texts do not count, so a group stays the same when you edit the lines above it. Two different errors in one function can share a group.

## Read the errors

- **Website**: open your game's **Errors** page, next to **Crash reports**
- **MCP**: `list_script_errors`, see the [tool reference](./mcp/reference.md)
- **API with a developer login or MCP token** that has `mcp:crash.read`: `GET /api/v1/private/games/{game_id}/errors`
- **API with a deploy key**, for CI: `GET /api/v1/tool/errors`, which always reads the key's own game

Each group has its place, stack, count, number of runs, builds, and when it was first and last seen. The line and stack are from the newest report, and `build_id` tells you its build.

Filter with `build_id`, `os`, `origin`, `since` and `until`. Sort with `sort=last_seen`, `first_seen` or `count`. Counts are kept by day (UTC).

## Limits

| | Limit |
| --- | ---: |
| Entries in a batch | 50 |
| Size of a batch | 256 KiB |
| Batches a minute from one network address | 60 |
| Entries a day for a game | 20,000 |
| Active groups in a game | 2,000 |

One network address can send at most half of a game's daily entries, and open 100 new groups a day. Your plan sets how far back you can look, as for [metrics](./metrics.md#limits).
