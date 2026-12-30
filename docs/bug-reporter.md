---
title: In-game bug reporter
sidebar_position: 5.2
description: Let a game file a bug with a Blazium login or a Steam session, and deliver it to your webhooks.
---

# In-game bug reporter

The reporter is off until you turn it on for that game. A Blazium Engine game files an in-game report with `BlaziumGames.report_bug`. That singleton is not the Godot addon node, and it is not `Blazium.report_bug`, the short report the launcher uses. A licensed Blazium player can still file a ticket from the store with `report_bug`. The in-game route is only available when the reporter is on. For how bug reports fit alongside crashes, script errors, performance metrics, and player consent, see [Know how your game runs](./telemetry.md).

## Turn it on

Open **Edit → Webhooks → In-game bug reporter** on the listing. Turn on **Accept player reports**, check **Daily cap per player** and click **Save bug reporter**. Look for **Enabled** on the card.

To set this up with `set_bug_reporter`, use these fields:

- `enabled`
- `daily_cap`, from 1 to 10000, default 10. The store route and the in-game route share this cap, per game and per reporter.
- up to five `https` webhook URLs. A sixth is rejected. `http://127.0.0.1` is accepted only for a local receiver.

The first time the reporter is turned on, that game gets its own signing key. It is returned once, in the reply to that save, so copy it into your receiver then. Reading the settings later (`get_bug_reporter` or the tab) never returns it. **Refresh signing key** (`refresh_signing_key`) replaces only that game's key and returns the new key once. A signature from one game does not verify another game's webhook or screenshot.

`get_bug_reporter` needs `mcp:bugs.read`. `set_bug_reporter` and `update_bug_ticket` need `mcp:bugs.write`. `mcp:crash.read` does not cover these.

## File a report from the game

`POST /api/v1/games/{game_uid}/bugs` accepts a Blazium player JWT or a Steam session for that same game. The body is a multipart form, or JSON of up to 4 MiB without a screenshot:

| Field | Limit |
|---|---|
| `message` | required, 4000 characters |
| `client_version`, `os`, `arch`, `build_id` | optional. `build_id` is the fallback when `X-Build-Id` is absent |
| `session_id` | optional. The 32-character id of the game's analytics session. The ticket then lists the crashes and errors of the same session |
| `log` | The last 512 KiB are kept. The service redacts a SteamID64, `discord_id`, a bearer token, an API key, an email address, a session cookie, and the name of the player's home folder before the log is stored. The text is stored with the ticket and is not put in the webhook |
| `screenshot` | one PNG, JPEG, or WebP, up to 32 MiB, stored at the size the game sent |

Send `X-App-Id` and `X-Build-Id` with the report, the same headers crash ingest uses. `X-App-Id` is the game uid and must match the path. `X-Build-Id` is that game's build uid or its registered version. A build the service does not know does not refuse the report: the ticket is kept, and `unknown_build` shows you what the game sent. The signed webhook JSON and the Discord embed include `app_id` and `build_id` next to the version.

Over the daily cap returns code `4291`.

### Several reports of the same bug

Each report is its own ticket. The service does not group or merge tickets, so ten players who report the same bug make ten tickets. Close the extra ones yourself. [Crashes](./crash-reporting.md) are different: they are grouped by their stack.

### Send a report again

Send an `Idempotency-Key` header of 16 to 128 letters, digits, `.`, `_`, `:` or `-`, and use the same key when you try the same report again. The service keeps one ticket: the second answer is `200` with the same `bug_uid`. The key also works on the two routes below. A key in another form returns code `4055`.

When a file cannot be stored, the answer is `503` with code `5030` and no ticket is made, so the report can be sent again.

### The call in your engine

:::note
This section is for versions newer than Blazium Engine 0.9.83, Godot plugin 1.3.1, Unity package 2.3.2 and Unreal plugin 2.3.1. In those and older versions a picture that cannot be sent can be lost without a reason or stop the report, nothing is kept for later, and `BlaziumGames.report_bug` takes no build ID or picture and has no `bug_report_finished`. The Defold call needs the Defold extension 1.0.0.
:::

| Engine | Call | The outcome |
|---|---|---|
| Blazium Engine | `BlaziumGames.report_bug(message, client_version, os_name, arch, log_text, build_id, screenshot_path)` | Signal `bug_report_finished(result)` |
| Godot plugin | `report_bug(message, client_version, os_name, arch, log_text, screenshot_path, build_id)` | Signal `bug_reported(bug_uid)`, `bug_report_failed(message)` or `bug_report_saved(report_id)` |
| Unity | `BlaziumUser.ReportBug(message, clientVersion, osName, arch, logText, buildId, screenshotPath)` | The returned JSON. In a browser build, `BlaziumWebHost.HostReply` |
| Unreal | `FBlaziumApi::Get().ReportBug(Message, ClientVersion, OsName, Arch, LogText, BuildId, ScreenshotPath)` | The returned JSON. In a browser build, call it again with the same values until the answer is there |
| Defold | `blazium.games.report_bug({message = message, log = log, build_id = build_id, screenshot_path = screenshot_path})` | `blazium.games.bug_report_result()` |

An empty value leaves that part out. **The last two values are the other way round in the Godot plugin.** On the native library, `ReportInGameBug` sends every field and `ReportBug` sends the log without a build id or screenshot.

- **A picture that cannot be sent does not stop the report.** `screenshot_missing` in the answer has the reason. The Godot plugin has the signal `bug_report_incomplete(part, reason)`. In the browser a picture can be 2 MiB. A Blazium Engine game that the launcher started can send a picture from its own `user://` folder since 0.9.193. We have not tried this with the public launcher yet.
- **Without the launcher**, Blazium Engine, the Godot plugin and Defold send the report themselves: for the signed-in player, or as a guest with the game's app id and build id. A Unity or Unreal game does this when it [signs players in without the launcher](./standalone-sign-in.md), on Windows and Linux.
- **Defold on macOS and iOS** keeps the login on the device by default. For direct reports, pass the app ID and build ID to `configure_analytics` even for a signed-in player. See [macOS and iOS](https://github.com/blazium-games/games_defold/tree/v1.2.0#macos-and-ios).
- **Defold 1.2.0 with the launcher** can send a picture from the temporary folder. Its bug form may omit a picture saved elsewhere without showing you the reason. Games SDK 2.4.11 and Launcher 0.2.71 or newer reuse the launcher report ID when you retry the same message and build before delivery.
- **Without a connection**, the report can wait on the device. The [ready forms](#a-ready-form) do this by themselves. In Blazium Engine, [turn it on](#keep-a-report-without-a-connection-in-blazium-engine).

See [Engines](./engines.md).

### A ready form

These packages have a form that you open with one call. The player writes what happened, sees a picture of the game and decides what goes along.

| Engine | From version | Open the form |
|---|---|---|
| Blazium Engine | 0.9.193 | Add a `BlaziumBugReportForm` node and call `open()` on it. No addon is needed |
| Godot plugin | 1.5.0 | `BlaziumBugForm`, see its README |
| Unity | 2.10.0 | `bugForm.Open()` on the component **Blazium > Bug Report Form** |
| Unreal | 2.8.0 | `UBlaziumBugForm::OpenBugForm(this, Options)`, or **Open Bug Form** in Blueprints |
| Defold | 1.1.0 | The message `open_bug_form` to `/blazium_games/bug_form/bug_form.go` |

- The picture and the technical details are off until the player ticks them. Nothing is sent before the player presses **Send**.
- The technical details are the engine and its version, the operating system and its version, the time, the size of the game's window, the language, the last lines of the log, and text that your game adds. When your game adds a text, the checkbox also says "and a note from the game". Except in Defold, the name of the open scene goes along too.
- In Blazium Engine, Godot, Unity and Unreal the form leaves out what the engine writes into the log before the game starts, such as the graphics card. After that it removes names of the computer and the user, user folders, IDs, email and network addresses, and what looks like a token or a password. In Godot this starts with version 1.12.3. In Defold your game gives the log, and the form sends it as it is.
- This filter helps, but it cannot know every format. Do not write names of players, passwords or other personal data into the log or into the text that your game adds.
- The Godot plugin before 1.12.1 also sends the processor, the graphics card and how long the game has been running.
- After a failure the text stays, so the player can try again.
- You can change the texts, the colors and the font. The README of each package shows how. In Blazium Engine, use the text properties and `form_theme` of the node.

In Blazium Engine, the form pauses the game while it is open. Turn this off with `pause_game`. In a school or child session it sends a report only for a signed-in player.

- **Every report carries** the name of the operating system, the architecture, the version of the game and its build, even when the player ticks nothing. The number of the play session goes along when the player allowed usage data.
- **The outcome** is in the signal `finished(result)`. If the player closes the form while the report still waits for an earlier one, the report is not sent and `finished` does not come.
- **Not tested yet:** we have not sent a report from this form to the live service. Send one yourself before you publish your game.

Without a connection, these forms keep up to five reports for up to seven days, each with a picture of up to 2 MiB, and send them later. A report goes only with the account of the player who wrote it. In Unity and Unreal this works in a game that signs players in without the launcher. It does not work in the browser. In Blazium Engine this is off until you turn on `blazium_games/keep_unsent_bug_reports` in **Project Settings**. Leave it off in games for schools and children. `BlaziumGames.clear_saved_bug_reports()` deletes the reports that wait. In a running game, `Analytics.delete_my_data()` also deletes waiting reports starting with Blazium Engine 0.9.198. The native library clears its own reports when it runs without the launcher. Otherwise the game remembers the request until the next standalone start with the library.

### Keep a report without a connection in Blazium Engine

In Blazium Engine 0.9.193 and newer, `BlaziumGames.report_bug` can keep a report that finds no connection and send it later. This is off by default. To use it:

1. Turn on `blazium_games/keep_unsent_bug_reports` in **Project Settings**.
2. Tell the player that the report is kept and sent later. The signal `bug_report_finished(result)` says so with `saved`.
3. Offer a way to delete it, with `BlaziumGames.clear_saved_bug_reports()`.

```gdscript
func _ready():
	BlaziumGames.bug_report_finished.connect(_on_report_finished)

func _on_report_finished(result: Dictionary):
	if result.get("ok", false):
		$Status.text = "Thank you. Your report has arrived."
	elif result.get("saved", false):
		$Status.text = "There is no connection. Your report is kept on this device for up to seven days and sent later."
	else:
		$Status.text = "Your report could not be sent."
		print(result.get("not_saved_code", ""), " ", result.get("not_saved", ""))
```

- **When it is sent:** at the next start, after a sign-in, or after another report that arrived. It keeps its ID, so the service makes one ticket. It goes only with the account of the player who wrote it, or without an account if nobody was signed in.
- **Limits:** up to five reports for up to seven days, each with a picture of up to 2 MiB. The file holds no token and no play session.
- **When it is not kept:** `not_saved` has the reason and `not_saved_code` a short name for it, for example `too_many_saved` for a sixth report, `restricted` or `not_standalone`. Both are empty when the setting is off or the service refused the report.
- **What waits:** `BlaziumGames.saved_bug_report_count()` returns how many reports wait. The signal `saved_bug_report_finished(result)` tells when one of them got its answer. A report that the native library kept has no signal.
- **What deletes it:** `clear_saved_bug_reports()` and `BlaziumGames.delete_my_data()`. When a new version of your game turns the setting off, the reports that wait are deleted at the next start.
- **In a restricted session,** for example in a school, no report is kept, and one that already waits is not sent until the restriction ends. With the native library, Blazium Engine 0.9.198 and Games SDK library 2.4.16 or newer keep waiting reports on the device until the restriction ends. Blazium Engine 0.9.193 or an older library can still send them. Leave the setting off in games for schools and children.
- **Not in the browser,** and with the native library not in a game that the launcher started.

## File a report without signing in

`POST /api/v1/public/bugs` takes a report from a player who is not signed in. The player does not enter a code. Send `X-App-Id` and `X-Build-Id`, as for a [crash report](./crash-reporting.md#what-your-game-needs). The reporter must be on for the game. The body is JSON, or a multipart form with files:

| Field | Limit |
|---|---|
| `message` | required, 4000 characters |
| `client_version`, `os`, `arch`, `channel`, `session_id` | optional. Send `os`, `arch` and `channel` when `X-Build-Id` is an `external_id` |
| `log` | The last 512 KiB are kept, as text in JSON or as a file. Redacted as above |
| `screenshot` | one PNG, JPEG, or WebP, up to 2 MiB, only in a form |

A build id the service does not know is refused here. The ticket has no reporter account, so the player gets no notice when you close it. The report cannot carry a contact email. Each network address can file 10 a day for a game. These tickets have their own share of the game's allowance, 100 a day and 300 open at once, so a flood of them cannot stop signed-in players from reporting. Over a limit returns `4291` or `4290`.

A dedicated server sends the same body to `POST /api/v1/server/bugs` with a [server key](./crash-reporting.md#send-reports-from-your-own-server).

Every ticket has an [`origin`](./crash-reporting.md#who-sent-a-report): `player`, `tester`, `developer`, `test` or `server`.

## From the browser player

A player of the browser build can report a bug from the **Report a bug** tab in the player (see [Browser player](./web-player.md#report-a-bug-from-the-player)). The tab appears only when the reporter is on for the game. It uses the play session, so it needs no Blazium login: signed-in and anonymous players can both report.

The ticket goes through the same checks as an in-game report: the 4000-character message, the 512 KiB log, the per-game limits, the redaction of tokens and email addresses, and the webhooks. What differs:

- The ticket has `source` `web_player`, `os` `web`, the build, and the engine and browser the page reported. `play_session` identifies the play session.
- The build is the one the play session serves. A `build_id` from the game that the store does not know is kept as `unknown_build`.
- The log is the game's console output, with the page's tokens removed.
- The screenshot is capped at 2 MiB.
- An anonymous report has no reporter account. `contact_email` is set only if the player typed one, and only you and our staff can see it. You can reply to a signed-in reporter, or to that email.
- Anonymous reports are limited to 3 per network address per game per day, one per play session every 5 minutes, and the usual per-game limits still apply. A daily cap per reporter does not apply to them.

`list_bug_tickets`, `get_bug_ticket`, `get_bug_log`, and `chauffeur bugs` return these tickets with the extra fields.

## Webhooks

A new report is delivered to every URL. Each URL is posted up to three times with the same signed body, and a 2xx stops the retries. The settings response includes `last_delivery` for each URL: the time, the HTTP status or error, and whether it succeeded.

- A Discord webhook (`https://discord.com/api/webhooks/` or `https://discordapp.com/api/webhooks/`) gets an embed with the game, ticket id, version, and whether a log or screenshot exists. The file is not attached.
- Any other URL gets JSON. The header `X-Blazium-Signature-256` signs it; see [Check a webhook signature](./crash-reporting.md#check-a-webhook-signature). The body has a time-limited `screenshot_url` when there is an image.

The screenshot URL is signed the same way Spaces signs a private object: base64 HMAC-SHA1 over `GET\n\n\n{expires}\n/{path}`, carried as `Expires` and `Signature`. Your service checks that signature with this game's key and can download the image without a Blazium login. Refreshing the key invalidates older signatures for that game only.

## Notices

When a ticket is marked `fixed` or `unidentified`, the player who filed it can read it from `GET /api/v1/games/{game_uid}/bugs/notices` and acknowledge it with `POST .../notices/ack`. `fixed` means the bug was fixed. `unidentified` means the report could not be pinned down, and it does not say the bug was fixed. A `closed` ticket stays silent in the game. A stable build's changelog uses the same pull: `GET /api/v1/games/{game_uid}/patch/notices` and `POST .../patch/notices/ack`. See [Deploy builds](./deploy.md).

## On the website

Use a bug ticket when the game keeps running but something goes wrong. Look under [Crashes](./crash-reporting.md) if the game stopped unexpectedly. If a player reports a crash in their own words, check the linked session before deciding whether the two reports describe the same problem.

A developer triages tickets at `/edit/<game>/bugs` and sets `open`, `fixed`, `unidentified`, or `closed`. When a report names its play session, the ticket links to the crashes of that session. A player reads their own reports, including closed ones, at `/bugs`. The player cannot change status.

### Sort reports and take notes

Open a report with **Sort and take notes** to write down what your team decides:

| Field | What it is for |
| --- | --- |
| Severity | Low, medium, high or critical |
| Assigned to | The owner or a manager of the project |
| Tags | Up to 10 short words of your own |
| Repeats another report | The same bug, sent twice. The first report then shows how many others are like it |
| Crash, script error | The [crash group](./crash-reporting.md#status-of-a-problem) or [script error](./script-errors.md) behind the report |
| Note | Up to 4000 characters for your team |

The page keeps a history of who changed what. The list of reports has a filter for the severity.

When you mark a crash or script error as fixed, you can mark its linked open reports as fixed in the same step. The players who sent them get the usual notice. Reports that only repeat a linked report do not change.

Your team and Blazium staff see these fields, and in a class project its teachers too. The player does not see them, in the game, at `/bugs` or in their account export. They are deleted with the report.

## From MCP and chauffeur

`list_bug_tickets` returns 50 tickets a page. Follow `next_page`. `origin` filters by who sent them. `get_bug_ticket` reads one. `update_bug_ticket` changes the status, and also the severity, assignee, tags, note and links of a report. `request_bug_screenshot` returns a one-hour link, not the image. `get_bug_log` returns at most 16 KiB; call it again with `next_offset` until that field is absent.

An agent that should hear about new tickets can use the MCP [Events](./mcp/events.md) feed instead of a webhook: `bug.created` for the game, by poll, stream, or its own signed webhook. The event carries the ticket id and triage fields only, never the player's message. Hosts that support MCP Apps show the tickets in the bugs view, where a click sets the status.

`chauffeur bugs` lists the same tickets with the game's deploy key. `chauffeur bugs screenshot`, `chauffeur bugs log`, and `chauffeur bugs pull` save the files. The deploy key cannot change status. `chauffeur bugs pull --with-crash` also saves the dump, log and stack trace of the crash linked to a ticket; see [Pulling crashes with chauffeur](./crash-reporting.md#pulling-crashes-with-chauffeur).
