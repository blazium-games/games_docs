---
title: Crash reporting
sidebar_position: 5
description: Send crash reports, dumps, logs, and custom events from your game to Blazium Games.
---

# Crash reporting

Games send crashes to `https://api.blazium.online/api/v1/public/crashes`. Reports appear on your game's dashboard, through the MCP tools `list_game_crashes` and `get_crash`, and in a terminal or CI job through [`chauffeur crashes`](./cli/reference/crashes.md). Player-written bug tickets are separate: see [In-game bug reporter](./bug-reporter.md). Crash scopes do not list or update those tickets. For the unified consent flow (crashes, script errors, performance metrics, and usage), field inventory, and install-ID export/deletion across engines, see [Know how your game runs](./telemetry.md) and [Store privacy forms](./store-privacy-forms.md).

For frame time, memory and other measurements, see [Performance metrics](./metrics.md).

## What your game needs

A game identifies itself with two values. Neither is a secret, so both can ship inside the game. Players do not sign in and do not enter a code.

| Header | Value |
|--------|-------|
| `X-App-Id` | The app ID (game uid) |
| `X-Build-Id` | The build's `build_id`, or the `external_id` you registered for that target |

Copy both from your listing's **Edit -> Builds** tab. They are also in the upload response, `get_deploy_info` and `list_game_builds`. If you use an `external_id` such as a version or a commit, send the original `os`, `arch` and `channel` with each report, so the service can find the right build. The report is stored under that build's `build_id`.

A build that is not registered to that app is refused with `4030`. Every OS, arch and channel is its own build.

Ask the player before you send a report, and never put a secret in the game or in Project Settings.

## What each platform captures

| Platform | Crashes with a stack | Errors | How |
| --- | --- | --- | --- |
| Windows, Linux | Yes | Script errors | Blazium Engine, in export templates built with the crash reporter. See [Blazium Engine](#blazium-engine) |
| Browser player | No | Uncaught errors, rejected promises, aborts, out of memory and a lost graphics context | The page asks the player. See [Errors in the browser player](./script-errors.md#errors-in-the-browser-player) |
| macOS, Android, iOS | No | Script errors | Blazium Engine or the Godot plugin |
| Stock Godot | No | Script errors and unclean exits | The Godot plugin. See [Collect them with stock Godot](./script-errors.md#collect-them-with-stock-godot) |
| Unity, Unreal, other engines | Only what you send | Only what you send | [Custom reporter](#custom-reporter) or [Send errors](./script-errors.md#send-errors) |

The crash-free share needs crash capture. Build health returns `crash_capture` for each build: `full`, `errors` or `none`. For `errors` and `none` it has no `crash_free_rate`, unless the game reported a crash itself.

## Who sent a report

Each crash and bug ticket has an `origin`, so you can tell players from your own testing and servers. The service decides it.

| `origin` | Meaning |
|----------|---------|
| `player` | A build on the stable channel |
| `tester` | A build on any other channel, such as `beta` |
| `developer` | The editor or a debug build |
| `test` | A setup test. It creates no upload addresses, webhooks or notices, and has its own small daily allowance |
| `server` | Your own server, using a server key |

A game can mark its report with `"editor_test": true`, `"editor": true` or `"debug_build": true`. It cannot claim to be a server. App IDs and build IDs are public, so treat `player` and `tester` as a description, not as proof. The Crash reports and Bug reports pages can filter by origin, and so can `list_game_crashes` and `list_bug_tickets`.

## Send reports from your own server

A dedicated server uses a server key, so its reports are marked `server` and have their own limits. Create the key on **Edit -> Server keys** with **Send reports** ticked, or with `request_server_key` and `scopes: ["reports"]`. It is shown once. Keep it on the server: never put it in a build that players download.

| Route | Sends |
|-------|-------|
| `POST /api/v1/server/crashes` | The same body and answer as `/public/crashes` |
| `POST /api/v1/server/events` | The same body as `/public/events`. Funnels must list the key's role as a writer |
| `POST /api/v1/server/metrics` | The same body as [`/public/metrics`](./metrics.md) |
| `POST /api/v1/server/bugs` | A [bug ticket](./bug-reporter.md#file-a-report-without-signing-in) |

Send the key in `X-Server-Key` and the build in `X-Build-Id`. `X-App-Id` is optional and must match the key's game. A key can send 120 reports a minute. It cannot read reports.

A key made before this right existed, or a key for player-run servers, cannot send reports until the owner allows it on **Server keys**. Until then the answer is `4033`.

A server has no player install, so do not send `boot_ok` or `crash` launch events from it. Record your own steps as [funnels](./progress.md#funnels) instead.

### The older ingest secret

A backend that already sends `X-Ingest-Secret` keeps working. Use a server key for anything new.

## Official apps

For a crash in the [Blazium Editor](https://blazium.app/download), Blazium Hub or Blazium Games Launcher, open the standalone crash reporter. It lists the reports waiting on this computer.

1. Select a report. Leave attachments off unless you want to include the memory dump and any matching log. They may contain personal information.
2. Choose **View details** to read what will be sent.
3. Add an optional description and select **Send Report**.

If sending fails, the report stays on the computer. **Discard** deletes the local report and its attachments. Crash reporter 0.1.11 and earlier still ask for a code for these three apps. Update the app, or choose **Get report code** and follow the page.

## Blazium Engine

The exported game needs an export template that contains the crash reporter. The standard Blazium templates do not include it yet, so a game exported with them saves and sends nothing, even with every setting below filled in. Build your Windows or Linux template with `crash_reporter=yes` and choose it as the custom template in the export preset. To check an export, look for the `CrashReporter` singleton with `Engine.has_singleton("CrashReporter")`.

Set these in Project Settings under `application/crash_reporter/`:

| Setting | Value |
|---------|-------|
| `enabled` | `true` |
| `upload_mode` | `InEngine`, `Sidecar`, or `Both` |
| `endpoint` | `https://api.blazium.online/api/v1/public/crashes` |
| `app_id` | The game uid |
| `build_id` | The build UUID or registered external ID |
| `app_version` | The build version |
| `build_channel` | `stable`, `beta`, and so on |
| `require_user_consent` | `true` (recommended) |
| `privacy_policy_url` | Your privacy policy |

For the sidecar consent UI, place the [crash reporter](https://github.com/blazium-games/blazium_crash_reporter) binary next to the game executable. Use the latest release: version 0.1.12 and earlier can close as soon as they open. Nothing is uploaded until the player confirms. In CI, write `build_id` into the project before each export, so every exported build reports as itself.

## Custom reporter

Create the report from the game.

```http
POST https://api.blazium.online/api/v1/public/crashes
X-App-Id: <game uid>
X-Build-Id: <build_id>
Content-Type: application/json

{ "id": "<random id for this crash>", "has_dump": true, "has_log": true,
  "reads_upload_refusals": true, "app_name": "My Game", "app_version": "1.0.0",
  "engine_version": "4.8", "os": "windows", "arch": "x86_64",
  "user_message": "It froze on level 3", "anonymous": true, "metadata": {} }
```

Send `has_dump` and `has_log` for the files you hold. This route takes no files itself and refuses a form that carries one with `4150`, so do not delete a file until its upload finishes.

`id` is your own ID for the crash, 16 to 64 letters, digits, `-` or `_`. Sending the same `id` again returns the first report with `200` and `repeated: true`, plus an address for each file that has not arrived. Use it to retry without creating a second report.

The `201` response contains the report `id` and an `uploads` object with a `dump` and/or `log` entry:

| Field | Meaning |
|-------|---------|
| `url` | Single-use upload URL |
| `method` | `PUT` |
| `expires_at` | 24 hours after creation |
| `max_bytes` | 64 MB |
| `filename` | `dump.dmp` or `log.txt` |

Upload each file with `PUT` to its `url`, as the raw body or a multipart `file` part. Each game has a daily limit on upload URLs. Past it, a sender that set `reads_upload_refusals` gets the report stored with an empty `uploads` and `uploads_refused: "daily_file_limit"`: keep the files and send the same `id` again the next day. Any other sender gets `4290`, and nothing is stored.

| Code | Meaning |
|------|---------|
| `4001` | Invalid JSON body |
| `4000` | Missing or oversized `X-App-Id` or `X-Build-Id` |
| `4010` | The server key, ingest secret or report code you sent is not valid |
| `4033` | Crash reporting is off for this project, or the server key may not send reports |
| `4090` | That `id` is already used by another build's report, or the report code was already used |
| `4150` | The form carries a file. Send JSON, then upload each file (`415`) |
| `4030` | Unknown app id, or a `build_id` that does not belong to that app |
| `4130` | `metadata` has more than 64 keys (`413`) |
| `4290` | A limit was reached (`429`). Keep the report and try again later |

One network address can send a game 20 crash reports an hour and 100 a day. A game accepts 60 a minute and 5,000 a day. Common personal details, such as email addresses, tokens and home folder names, are removed from the text before it is stored.

## Custom events

```http
POST https://api.blazium.online/api/v1/public/events
X-App-Id: <game uid>
X-Build-Id: <build_id>
Content-Type: application/json

{ "events": [ { "event": "item_used", "anonymous": true, "install_id": "<32 lowercase hex characters>" } ] }
```

Send up to 100 events per request. Larger batches return `4130` (HTTP 413). The service accepts a valid batch with HTTP 202. One network address can send 300 requests a minute.

Ask players to opt in before generating a random 16-byte install ID. Encode it as 32 lowercase hexadecimal characters. Supply an explicit `anonymous` boolean. Keep the ID out of logs, URLs and custom properties. Use a separate random value for each game. Never use a hardware identifier. The service stores only a keyed hash specific to this game and privacy mode. Legacy anonymous `device_uid` values are discarded.

For typed gameplay events, built-in fields, sessions, persistent queues, retries, and consent across every SDK, see [Unified SDK event API](./analytics/sdk-event-api.md).

`item_used` is a built-in name. Register other names, with their fields, as [Custom events](./custom-events.md).

## Standard events

Six event names have fixed meanings. Send them from every build and the Builds tab shows a [launch health band](./listings.md#launch-health) for it. Launches of [signed-in players](#launches-that-count-for-the-store) also count for the band on your store page.

| Event | When | Fields |
|-------|------|--------|
| `session_start` | The game process started | |
| `boot_ok` | The first frame of the main menu or first scene rendered | `install_id` (required), `ms` since start (optional, 0 to 600000) |
| `first_input` | The player's first key, click or touch | `ms` since start (optional, 0 to 600000) |
| `session_end` | The game is closing normally | `seconds` played this session (required, whole number 0 to 86400) |
| `quit` | The player chose to quit | |
| `crash` | On the next launch after a confirmed native crash, with consent | `install_id` (required) |

If any standard event in a request has a missing or out-of-range field, the whole request is refused with `4158` and the message names the event's index. Other names are built in, registered as [Custom events](./custom-events.md), or steps of a [funnel](./progress.md#funnels). Unknown names are refused.

A `crash` before an installation's first `boot_ok` counts as a crash on boot. A build needs 20 counted installations within 30 days for a health band. Repeated launches from one install count once. We count up to five new installations per network address per game over 24 hours. The Builds tab shows **Limited sample** if a limit affected the result. Test with 20 isolated user folders across four test addresses in a local test service. An event from a sixth new installation on one address remains uncounted.

### Launches that count for the store

The app ID and build ID are public, so anyone can send launch events with them. Those events fill your own numbers on the Builds tab. They never change the band on your store page, your place in search, or the shelves your game is on.

A launch counts for the store when the player is signed in:

1. Ask for a [scoped token](./standalone-sign-in.md#the-http-calls) with the `events` audience.
2. Send it as `Authorization: Bearer <token>` with the events.
3. Set `anonymous` to `false`, and only do so if the player agreed to it.

The player must hold the game in their library, have a confirmed account that is at least a week old, and not work on the game. One player counts once, on however many devices they play. Up to five new players per network address count for a game each day. We store a keyed hash of the account for this game, not the account itself.

The reply has `verified: true` when the events count for the store. Otherwise the events are stored as usual and `verified` is `false`. Tokens last about ten minutes, so ask for a new one before you send a queue of older events.

### Blazium Engine settings

Enable `application/analytics/install_health` and `require_user_consent` only after your service supports install health. Call `Analytics.set_consent(true)` only when a player accepts. Use `Analytics.reset_install_id()` to clear the saved identity and queued analytics. Calling `Analytics.set_consent(false)` withdraws consent. The identifier lives in `user://analytics/install_id`.

With separate consent for native crash events, enable `application/analytics/record_crash_events` and configure the same app and build for Analytics and CrashReporter. Call `Analytics.flush()` at an appropriate point after startup. It sends a single crash event for the failed session under the original build. Script errors, freezes and manual dumps do not count as native crashes. Sharing a detailed report remains a separate choice.

### Example for a custom integration

Use this autoload if you send launch events directly. Call `start_after_consent()` only after the player agrees, and call `reset_install_id()` to clear the saved ID and stop reporting. Choose one integration to avoid duplicate events.

```gdscript
extends Node

const ENDPOINT := "https://api.blazium.online/api/v1/public/events"
const APP_ID := "<game uid>"
const BUILD_ID := "<build_id>"
const ID_PATH := "user://launch_install_id"

var _install_id := ""
var _started_ms := 0
var _input_sent := false

func start_after_consent() -> void:
	if not _install_id.is_empty():
		return
	_install_id = _load_install_id()
	if _install_id.is_empty():
		return
	_started_ms = Time.get_ticks_msec()
	_send("session_start")
	await get_tree().process_frame
	_send("boot_ok", {"ms": _elapsed_ms()})

func reset_install_id() -> void:
	_install_id = ""
	_input_sent = false
	if FileAccess.file_exists(ID_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(ID_PATH))

func _input(event: InputEvent) -> void:
	if _install_id.is_empty() or _input_sent:
		return
	if event is InputEventKey or event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventJoypadButton:
		_input_sent = true
		_send("first_input", {"ms": _elapsed_ms()})

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		_send("session_end", {"seconds": _session_seconds()})

func quit_game() -> void:
	_send("quit")
	_send("session_end", {"seconds": _session_seconds()})
	get_tree().quit()

func _elapsed_ms() -> int:
	return mini(Time.get_ticks_msec() - _started_ms, 600000)

func _session_seconds() -> int:
	return mini((Time.get_ticks_msec() - _started_ms) / 1000, 86400)

func _load_install_id() -> String:
	if FileAccess.file_exists(ID_PATH):
		var saved := FileAccess.get_file_as_string(ID_PATH).strip_edges()
		if saved.length() == 32 and saved.is_valid_hex_number(false) and saved != "0".repeat(32):
			return saved.to_lower()
	var uid := Crypto.new().generate_random_bytes(16).hex_encode()
	if uid.length() != 32:
		return ""
	var file := FileAccess.open(ID_PATH, FileAccess.WRITE)
	if file == null:
		return ""
	file.store_string(uid)
	file.close()
	return uid

func _send(name: String, fields := {}) -> void:
	if _install_id.is_empty():
		return
	var ev := {"event": name, "anonymous": true, "install_id": _install_id}
	ev.merge(fields)
	var http := HTTPRequest.new()
	add_child(http)
	http.request_completed.connect(func(_r, _c, _h, _b): http.queue_free())
	var err := http.request(ENDPOINT, ["Content-Type: application/json", "X-App-Id: " + APP_ID, "X-Build-Id: " + BUILD_ID],
		HTTPClient.METHOD_POST, JSON.stringify({"events": [ev]}))
	if err != OK:
		http.queue_free()
```

Set `APP_ID` and the registered `BUILD_ID` for each export (see [CI](./cli/ci.md#crash-reporter-ids)). This example stores the random ID in `user://launch_install_id`. Requests sent while the window closes may not finish. If your game needs a final session event, set `get_tree().auto_accept_quit = false` and quit after the request completes or times out.

## Symbols

Reports with a minidump are stackwalked with the Breakpad symbols uploaded for their build. Without symbols, stacks only show addresses. Upload them with `chauffeur symbols`; see [Symbols](./cli/symbols.md).

A report names what is still missing. `missing_modules` lists each file of the crashed thread without symbols, with the `debug_id` a matching upload must have. Symbols of official Blazium engine versions are used for every game, so you upload only your own files. When `engine_symbols` is `false`, this engine version has no official symbols, and an upload cannot name its lines. It is `null` when the engine version is not known.

## Crash webhooks

Webhook settings control notifications after Blazium Games accepts a report. They have no part in sending reports. `web_errors` in the same settings is a separate switch: it lets the browser player [ask players for error reports](./script-errors.md#errors-in-the-browser-player). A separate per-game setting can notify your own receiver. It is off until you turn it on from the listing's **Edit -> Webhooks** tab, or with `get_crash_reporter` and `set_crash_reporter`. `mcp:crash.read` returns the settings and delivery status. It never returns the signing key. With `mcp:crash.write`, you can also change the webhooks and refresh the key. Save a newly issued key securely when you receive it. The bug reporter uses a separate key.

You can store up to five `https` URLs. `http` is allowed only for `localhost`. A Discord webhook URL gets an embed and no file. Every other URL gets JSON. [Check the signature](#check-a-webhook-signature) before you trust it. `crash_id` is the idempotency key: a later delivery for the same crash can add a URL once that file exists.

```json
{
  "game_uid": "game uid",
  "game_name": "My Game",
  "crash_id": "report id",
  "build_id": "build uid",
  "app_version": "1.0.0",
  "os": "windows",
  "arch": "x86_64",
  "has_dump": true,
  "has_log": true,
  "has_stack": false,
  "expires": 1760000000,
  "dump_url": "https://api.blazium.online/api/v1/games/<game uid>/crashes/<crash id>/dump?Expires=1760000000&Signature=...",
  "log_url": "https://api.blazium.online/api/v1/games/<game uid>/crashes/<crash id>/log?Expires=1760000000&Signature=..."
}
```

A URL is included only for a file that is already stored. `dump_url`, `log_url`, and `stack_url` use the same signature as a private object: base64 HMAC-SHA1 of `GET\n\n\n{expires}\n/{path}`, with `path` like `games/<game uid>/crashes/<crash id>/log`. `GET` that URL to download the file. A bad or expired signature is rejected. If the file is not stored yet, the response is not found.

A report with no dump and no log is delivered as soon as it is accepted. A report with a dump is delivered once its stack is stored. A report with only a log is not delivered yet, so read those on the dashboard. Each URL is posted up to three times, and a 2xx stops the retries. Turning the setting off, or having no key or no webhooks, skips delivery. The report is still stored.

### Check a webhook signature

Every JSON delivery has the header `X-Blazium-Signature-256: t=<unix time>,v1=<hex>`. The value is HMAC-SHA256 of the time, a dot and the raw body, using the signing key. The body has no signature field. A Discord webhook is not signed. Bug report webhooks use the same header with the bug reporter's own key.

```js
import { createHmac, timingSafeEqual } from "node:crypto";

// rawBody is the request body exactly as it arrived, before JSON.parse.
export function isFromBlazium(header, rawBody, signingKey) {
  const match = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(header ?? "");
  if (!match || Math.abs(Date.now() / 1000 - Number(match[1])) > 300) return false;
  const expected = createHmac("sha256", signingKey).update(`${match[1]}.`).update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(match[2], "hex"));
}
```

An agent connected over MCP can watch `crash.created` (optionally for one `build_id`) from the [Events](./mcp/events.md) feed. It needs `mcp:crash.read` and sends no file URLs; read the crash with `get_crash`. A deploy key can read the same event with `chauffeur events tail --event crash.created`. These crash webhooks and their signing key are separate from event subscriptions.

## Crashes on the website

Open your game, then **Crashes and bugs**. The page has three views:

- **Problems** lists crash groups: reports with the same cause. Filter by status, build, system, time and sender, and sort by the newest report, the newest problem or the most reports.
- **Single reports** lists every report, newest first, with its files.
- **Builds** shows how many devices ran each build without a crash, how many reached the game, how many crashed on start, and the median session. It uses launch events from the last 30 days. A build with fewer than 20 devices shows "Not enough data".

Open a problem to read the stack of the crashed thread, the player's message, all its reports, and its history. When there is no readable stack, the page says why and what to do, for example the command that uploads missing symbols.

Lists, counts and dates of reports stop at your plan's history. The first date a problem was seen stays the real one.

### Status of a problem

| Status | Meaning |
|---|---|
| Open | Nobody has dealt with it yet. |
| Fixed | Fixed in a build you chose, or in the next version you release. |
| Came back | It was fixed, and a report arrived from a later release. |
| Ignored | Hidden from the open list until you open it, until a time, or until a number of new reports. Then it opens again by itself. |

Releases are ordered by when they were uploaded or promoted to a channel, not by version number. Reports from the fixed version or an older one do not bring a problem back.

The owner and accepted project managers can change the status, assign a problem to somebody on the team, and write a note. Every change is kept in the history.

## Reading crashes

With the MCP server connected, ask your agent to list recent crashes. It uses:

- `list_crash_groups` for reports grouped by cause, most recently seen first (up to 100 a page), with status and counts per build
- `get_crash_group` for one group with its history, and `update_crash_group` to set its status, assignee or note
- `compare_builds` for the crash groups that only the newer of two builds has
- `list_game_crashes` for recent reports
- `list_bug_tickets` for bug reports players filed, 50 a page (`next_page`), with a `crash_id` when they attached a dump or log
- `get_bug_ticket`, `request_bug_screenshot` (a link, not the image), and `get_bug_log` (one page; follow `next_offset`)
- `update_bug_ticket` to mark a player bug report `fixed`, `unidentified`, or `closed`, or reopen it with `open`
- `get_crash` for metadata, the player's message, and whether a stack exists
- `get_crash_stack` for the whole stackwalk, one page at a time (follow `next_offset`)
- `request_crash_download` with `kind` `stack`, `log`, or `dump` for a private link valid for 1 hour
- `request_symbol_download` for a private link to one Breakpad symbol file of a build (from `list_build_symbols`)

`list_game_crashes` takes `group`, `build_id`, `origin`, `since` and `limit` (1 to 100), and returns a `next` cursor for the following page.

Reports with a minidump are stackwalked on the server, and grouped by their top stack frames. Until then they are grouped by the crash message and OS, so the same crash in two versions is one group. A new report can take a few minutes to join a group.

In a [connected client](./connectors.md), the `blazium-games-debug-crash` skill runs this whole flow and maps the stack to your code.

## Pulling crashes with chauffeur

For automation, CI and offline debugging, [`chauffeur`](./cli/index.md) saves crash files with the game's [deploy key](./cli/authentication.md). It reads only that game's crashes, inside the plan's retention window, and cannot change or delete anything.

```bash
chauffeur crashes --since 24h                       # list the last day
chauffeur crashes groups                            # crash groups with counts
chauffeur crashes stack <crash-id>                  # print the stack trace
chauffeur crashes pull --since 24h --dir ./crashes  # dump, log, stack and metadata per crash
chauffeur builds symbols pull <build-id> --dir ./symbols
```

`crashes pull` writes `<id>-crash.json`, `<id>-dump.dmp`, `<id>-log.txt` and `<id>-stackwalk.txt` for each crash, plus an `index.json`. A file already in the directory is kept, so a scheduled job downloads only what is new. Downloads stream to disk, resume after a dropped connection and are checked before they replace anything. `builds symbols pull` saves a build's symbols as `<module>/<DEBUG_ID>/<module>.sym`, the layout `minidump_stackwalk` reads. The download links the service hands out last an hour, so a job that stalls longer asks for a new one.

A dump is a raw minidump and can hold memory from a player's machine. Keep pulled dumps private, and see [Privacy](./legal/privacy-policy.md) for what players are told. To wake a job when a crash arrives, use `chauffeur events tail --event crash.created`, or an MCP event subscription. The [CI recipes](./cli/ci.md) show a nightly pull. The commands are in the [Crashes reference](./cli/reference/crashes.md).
