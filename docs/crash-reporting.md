---
title: Crash reporting
sidebar_position: 5
description: Send crash reports, dumps, logs, and custom events from your game to Blazium Games.
---

# Crash reporting

Games send crashes to `https://api.blazium.online/api/v1/public/crashes`. Reports appear on your game's dashboard, through the MCP tools `list_game_crashes` and `get_crash`, and in a terminal or CI job through [`chauffeur crashes`](./cli/reference/crashes.md). Player-written bug tickets are separate: see [In-game bug reporter](./bug-reporter.md). Crash scopes do not list or update those tickets.

## Official apps

For a crash in the [Blazium Editor](https://blazium.app/download), Blazium Hub or Blazium Games Launcher, open the standalone crash reporter. The reporter lists pending reports on this computer.

1. Select a report and review the app and build. Leave attachments off unless you want to include the memory dump and any matching log. They may contain personal information.
2. Choose **Get report code**. On `blazium.games`, sign in with a verified account, check the app and build match, and select **Authorize one report**. You can still cancel by closing the page.
3. Select **Copy report code**. Paste the code only into the crash reporter. Never share it in a ticket or screenshot.
4. Add an optional description and select **Send Report**. Authorization leaves your account ID out of the report. It does not remove personal information you include yourself.

A code works for one accepted report and expires after ten minutes. If it expires, get a new one. If the connection fails, the report remains available. **Discard** deletes the local report and its attachments.

## Game developers

Your backend must authenticate crash submissions with the game's `X-Ingest-Secret`. Keep that secret on your server. Never place it in the game, a downloadable reporter, a URL, or a public repository. Ask the player for consent and validate the submission before forwarding it. One-time codes are reserved for the three official apps.

Identify the release with two additional headers.

| Header | Value |
|--------|-------|
| `X-App-Id` | The game uid |
| `X-Build-Id` | The exact `build_id` or the registered `external_id` for that target |

Get the build UUID from the upload response or `list_game_builds`. If you registered a commit or version using `external_id`, include the original `os`, `arch` and `channel` with each report. The service resolves the target and stores its build UUID. Unknown builds are rejected for third-party games. Only official apps retain unmatched reports marked `unregistered`.

## Blazium Engine

Set these in Project Settings under `application/crash_reporter/`:

| Setting | Value |
|---------|-------|
| `enabled` | `true` |
| `upload_mode` | `InEngine`, `Sidecar`, or `Both` |
| `endpoint` | Your backend’s HTTPS endpoint for accepting reports |
| `app_id` | The game uid |
| `build_id` | The build UUID or registered external ID |
| `app_version` | The build version |
| `build_channel` | `stable`, `beta`, and so on |
| `require_user_consent` | `true` (recommended) |
| `privacy_policy_url` | Your privacy policy |

For the sidecar consent UI, place the [crash reporter](https://github.com/blazium-games/blazium_crash_reporter) binary next to the game executable. Nothing is uploaded until the player confirms. Never put secrets in Project Settings.

## Custom reporter

Create the report from your server.

```http
POST https://api.blazium.online/api/v1/public/crashes
X-App-Id: <game uid>
X-Build-Id: <build_id>
X-Ingest-Secret: <server-side ingest secret>
Content-Type: application/json

{ "has_dump": true, "has_log": true, "app_name": "My Game", "app_version": "1.0.0",
  "engine_version": "4.8", "os": "windows", "arch": "x86_64",
  "user_message": "It froze on level 3", "anonymous": true, "metadata": {} }
```

The `201` response contains the report `id` and an `uploads` object with a `dump` and/or `log` entry:

| Field | Meaning |
|-------|---------|
| `url` | Single-use upload URL |
| `method` | `PUT` |
| `expires_at` | 24 hours after creation |
| `max_bytes` | 64 MB |
| `filename` | `dump.dmp` or `log.txt` |

Upload each file with `PUT` to its `url`, as the raw body or a multipart `file` part. Each game has a daily limit on upload URLs. Past it, the report is still stored but `uploads` is empty.

| Code | Meaning |
|------|---------|
| `4001` | Invalid JSON body |
| `4000` | Missing or oversized `X-App-Id` or `X-Build-Id` |
| `4010` | Missing or incorrect ingest secret, or expired or invalid report code |
| `4090` | The report code has already been used |
| `4030` | Unknown app id, or a `build_id` that does not belong to that app |
| `4130` | `metadata` has more than 64 keys (`413`) |
| `4290` | The game reached its daily crash report limit (`429`); try again tomorrow |

## Custom events

```http
POST https://api.blazium.online/api/v1/public/events
X-App-Id: <game uid>
X-Build-Id: <build_id>
Content-Type: application/json

{ "events": [ { "event": "level_complete", "anonymous": true, "device_uid": "<random per install>" } ] }
```

Send up to 100 events per request; more returns `4130` (`413`). The response is `202`. Use a random per-install id, not a hardware identifier.

## Standard events

Six event names have fixed meanings. Send them from every build and your listing gets a [launch health band](./listings.md#launch-health), and new games can appear on the [Unheard of shelf](./listings.md#shelves).

| Event | When | Fields |
|-------|------|--------|
| `session_start` | The game process started | |
| `boot_ok` | The first frame of the main menu or first scene rendered | `device_uid` (required), `ms` since start (optional, 0 to 600000) |
| `first_input` | The player's first key, click or touch | `ms` since start (optional, 0 to 600000) |
| `session_end` | The game is closing normally | `seconds` played this session (required, whole number 0 to 86400) |
| `quit` | The player chose to quit | |
| `crash` | Sent by the crash reporter, or on the next launch after an unclean exit | `device_uid` (required) |

If any standard event in a request has a missing or out-of-range field, the whole request is refused with `4158` and the message names the event's index. A custom name such as `level_complete` is a registered funnel, recorded by the signed-in client, a server key, or the scripted lobby. Unknown names are refused on that route. See [Progress](./progress.md).

A `crash` before a device's first `boot_ok` counts as a crash on boot. Health counts devices, so send the same random `device_uid` from every event of one install.

A Blazium or Godot autoload can send them:

```gdscript
extends Node

const ENDPOINT := "https://api.blazium.online/api/v1/public/events"
const APP_ID := "<game uid>"
const BUILD_ID := "<build_id>"

var _device_uid := ""
var _started_ms := 0
var _input_sent := false

func _ready() -> void:
	_started_ms = Time.get_ticks_msec()
	_device_uid = _load_device_uid()
	_send("session_start")
	await get_tree().process_frame
	_send("boot_ok", {"ms": _elapsed_ms()})

func _input(event: InputEvent) -> void:
	if _input_sent or not (event is InputEventKey or event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventJoypadButton):
		return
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

func _load_device_uid() -> String:
	var path := "user://device_uid"
	if FileAccess.file_exists(path):
		return FileAccess.get_file_as_string(path).strip_edges()
	var uid := Crypto.new().generate_random_bytes(16).hex_encode()
	FileAccess.open(path, FileAccess.WRITE).store_string(uid)
	return uid

func _send(name: String, fields := {}) -> void:
	var ev := {"event": name, "anonymous": true, "device_uid": _device_uid}
	ev.merge(fields)
	var http := HTTPRequest.new()
	add_child(http)
	http.request_completed.connect(func(_r, _c, _h, _b): http.queue_free())
	http.request(ENDPOINT, ["Content-Type: application/json", "X-App-Id: " + APP_ID, "X-Build-Id: " + BUILD_ID],
		HTTPClient.METHOD_POST, JSON.stringify({"events": [ev]}))
```

Set `BUILD_ID` for each export (see [CI](./cli/ci.md#crash-reporter-ids)). Requests sent while the window is closing may not finish; set `get_tree().auto_accept_quit = false` and quit after the request completes if you need every `session_end`. Ask players for consent where your privacy policy requires it.

## Symbols

Reports with a minidump are stackwalked with the Breakpad symbols uploaded for their build. Without symbols, stacks only show addresses. Upload them with `chauffeur symbols`; see [Symbols](./cli/symbols.md).

## Crash webhooks

Crash ingest stays open and still needs no secret. A separate per-game setting can notify your own receiver. It is off until you turn it on from the listing's **Crash webhooks** tab, or with `get_crash_reporter` and `set_crash_reporter`. `mcp:crash.read` can read the setting and the signing key. `mcp:crash.write` can change the webhooks and refresh the key, and it also covers the read routes. This key is not the bug reporter key. Refreshing one does not break the other.

You can store up to five `https` URLs. `http` is allowed only for `localhost`. A Discord webhook URL gets an embed and no file. Every other URL gets JSON. The `signature` field is base64 HMAC-SHA1 of the JSON body before that field is added. `crash_id` is the idempotency key: a later delivery for the same crash can add a URL once that file exists.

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

A report with no dump and no log is delivered as soon as it is accepted. After a dump or log upload finishes, and again after the stack is stored, the same webhooks are called once more. Each URL is posted up to three times, and a 2xx stops the retries. Turning the setting off, or having no key or no webhooks, skips delivery. The report is still stored.

An agent connected over MCP can watch `crash.created` (optionally for one `build_id`) from the [Events](./mcp/events.md) feed. It needs `mcp:crash.read` and sends no file URLs; read the crash with `get_crash`. A deploy key can read the same event with `chauffeur events tail --event crash.created`. These crash webhooks and their signing key are separate from event subscriptions.

## Reading crashes

With the MCP server connected, ask your agent to list recent crashes. It uses:

- `list_crash_groups` for reports grouped by cause, most recently seen first (up to 100 groups), with counts per build
- `list_game_crashes` for recent reports
- `list_bug_tickets` for bug reports players filed, 50 a page (`next_page`), with a `crash_id` when they attached a dump or log
- `get_bug_ticket`, `request_bug_screenshot` (a link, not the image), and `get_bug_log` (one page; follow `next_offset`)
- `update_bug_ticket` to mark a player bug report `fixed`, `unidentified`, or `closed`, or reopen it with `open`
- `get_crash` for metadata, the player's message, and the stack excerpt
- `get_crash_stack` for the whole stackwalk, one page at a time (follow `next_offset`)
- `request_crash_download` with `kind` `stack`, `log`, or `dump` for a private link valid for 1 hour
- `request_symbol_download` for a private link to one Breakpad symbol file of a build (from `list_build_symbols`)

`list_game_crashes` takes `group`, `build_id`, `since` and `limit` (1 to 100), and returns a `next` cursor for the following page.

Reports with a minidump are stackwalked on the server, and grouped by their top stack frames. Until then they are grouped by the crash message, app version, and OS. A new report can take a few minutes to join a group.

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
