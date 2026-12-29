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

From Blazium Engine 0.9.155 on, the list covers GDScript, Luau and C#. A C# exception has no line number when the export has no debug symbols. In such an export, an exception in a C# class that is not a node does not appear under its own file. In 0.9.149 and older, an error in a Luau script or an exception in C# is missing, or shows the GDScript line that called the code. Use the log for those, or [send them yourself](#send-errors).

:::note Waiting in Luau
`wait()`, `await()` and `wait_signal()` work in the methods of a Luau script from Blazium Engine 0.9.155 on. In 0.9.149 and older, `wait()` stops the method with the error `attempt to yield across metamethod/C-call boundary`. For these versions, use a `Timer` node and connect its `timeout` signal to a method.
:::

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

## Collect them with stock Godot

Use the [Godot plugin](https://github.com/blazium-games/games_plugin) 1.4.0 or newer, and turn on `blazium/errors/report` in **Project Settings**. It is off by default.

- **Script errors** need Godot 4.5 or newer. Debug exports report every script error. Release exports report `push_error()` and errors the engine prints while a script runs, because the engine leaves out the other checks there. Turn on `debug/settings/gdscript/always_track_call_stacks` for release exports.
- **Unclean exits** work in every supported version. A run that crashed, was ended from outside or lost power is one `UNCLEAN_EXIT` at the next start, with its last scene and build. There is no stack. For the stack of a native crash, add the [native extension](./crash-reporting.md#stock-godot).
- Script errors follow the `errors` choice of the player, and unclean exits follow `crashes`. The text of an error is sent only after the player accepted `errors` with `set_consent()`.

## Unity

Use the [Unity package](https://github.com/blazium-games/games_unity) 2.7.0 or newer. It reports C# exceptions that nothing in your game caught. It is off by default.

```csharp
BlaziumAnalytics.Configure("<game_uid>", "<build_id>");
BlaziumErrors.Enable();
// after you asked the player
BlaziumAnalytics.SetConsent(crashes: false, errors: true, performance: false, usage: false);
```

- Nothing is kept or sent before the player accepts `errors`. The text of the exception is part of the report.
- On Windows and Linux call `SetConsent` at each start.
- File and line are only there in builds that have them, such as development builds. Other builds send the names of the functions.
- Keep a **Blazium > Analytics Session** or a `BlaziumTick` in the scene, or nothing is sent.
- It does not work in the editor or in browser games, and it does not catch native crashes.

### Check a Unity build

Use a private development build with a registered build ID. Add these methods to a component in a test scene and wire each to its own button. Separate methods make the errors easy to distinguish even when the dashboard groups similar messages.

```csharp
public void CheckDeclined() { throw new System.Exception("Reporting check A"); }
public void CheckAccepted() { throw new System.Exception("Reporting check B"); }
```

1. Decline error reporting in the build. Press the button for `CheckDeclined`. Check that **Errors** has no entry for that method.
2. Restart, accept error reporting and press the button for `CheckAccepted`. Keep the game running so the sender can finish.
3. Open the game's **Errors** page. Look for `CheckAccepted` in the stack. The first method should still be absent. The crash count should stay the same.

Remove both buttons and methods before publishing. Keep personal data out of exception messages.

## Errors in the browser player

Turn on **Ask browser players for error reports** on the listing's **Edit -> Webhooks** tab, or set `web_errors` with `set_crash_reporter`. It is off by default and does not depend on the crash webhooks. It covers every engine and needs no code. While it is off, the page neither asks nor sends.

1. A game fails in the browser. The page counts the place in the code and keeps it in memory.
2. A small box asks the player whether error reports may be sent. It does not take the focus from the game, and it can show exactly what would be sent.
3. After a yes, the page sends the counts through the play session. After a no it stops recording. The player can save the choice for this game.

| Type | Meaning |
| --- | --- |
| `uncaught_error` | An error that no code handled |
| `unhandled_rejection` | A promise that failed without a handler |
| `SCRIPT_ERROR` | A script error that a Godot or Blazium game printed |
| `abort` | The WebAssembly code stopped |
| `out_of_memory` | The browser gave the game no more memory |
| `webgl_context_lost` | The graphics context went away and did not return within three seconds |
| `start_failed` | The game could not load |

A report has the type, file path, line, function, stack, count and error text. The play token, emails, IP addresses and home folder names are removed. It has no player, browser or console output.

A game can turn the reports off with `window.Blazium.godotCall("analytics.setConsent", { analytics: true, errors: false })`. `window.Blazium.godotCall("analytics.setConsent", { analytics: false })` and `window.Blazium.godotCall("analytics.deleteMyData", {})` do it too. A game cannot turn them on, because the page asks the player itself. Class playtests and supervised child accounts are never asked.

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
- Only paths that start with `res://` are kept. A web address becomes a `res://` path without its host and query.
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

Filter with `status`, `build_id`, `scene`, `os`, `origin`, `since` and `until`. `scene` is a path such as `res://levels/harbor.tscn`, or the name of a scene file such as `harbor`. Only the scene of the newest report of a place is known. Sort with `sort=last_seen`, `first_seen` or `count`. Counts are kept by day (UTC).

## Work through the errors

Open an error on the **Errors** page to give it a status, an assignee and a note. It works as it does for [crash groups](./crash-reporting.md#status-of-a-problem), and the page keeps a history of who changed what.

| Status | What happens next |
| --- | --- |
| Open | Every new error starts here |
| Fixed | Choose the version with the fix, or leave it to your next release. When a later release has the error, it becomes **Came back** |
| Ignored | It is left out of the open errors until you open it, until a date, or for a number of new errors. Then it is open again |

Counts go on in every status. Errors from a developer or a test do not change a status by themselves.

- **MCP**: `get_script_error` reads one error with its history, and `update_script_error` changes it
- **API**: `GET` and `PUT /api/v1/private/games/{game_id}/errors/{error_uid}`. A change needs `mcp:crash.write` and the `revision` you read. If somebody changed the error since, the answer is `409`

## Limits

| | Limit |
| --- | ---: |
| Entries in a batch | 50 |
| Size of a batch | 256 KiB |
| Batches a minute from one network address | 60 |
| Entries a day for a game | 20,000 |
| Active groups in a game | 2,000 |

One network address can send at most half of a game's daily entries, and open 100 new groups a day. Your plan sets how far back you can look, as for [metrics](./metrics.md#limits).
