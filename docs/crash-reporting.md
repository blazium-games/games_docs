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

### Connect a game in the Hub

Use these steps with versions of the Hub, Editor and templates that include project reporting. A new project starts with reporting off. Windows and Linux support the standalone crash reporter. Web supports analytics only.

1. Close the project in the Editor. In the Hub, choose **Connect Project to Blazium Games**, select the game and turn on **Set up reporting for this project**.
2. Select **Offer crash reports on desktop**, **Allow anonymous analytics after player consent**, or both. Enter the game's HTTPS privacy policy URL. Review the information and select **Connect Project**. Analytics needs a separate in-game choice before you call `Analytics.set_consent(true)`. Connecting does not enable installation tracking.
3. Reopen the project. Check the project version. If it was blank, the Hub uses `0.1.0`. Use a new version for each release, up to 32 characters. Leave the build ID blank so the export uses the current version.
4. In **Project > Export**, check the warnings about the linked game, templates and reporter. For desktop crashes, place `crash_reporter.exe` on Windows or `crash_reporter` on Linux beside the game. Export the project. The Editor writes a `.blazium-build.yml` file next to the executable. For a ZIP export, look inside the archive.
5. Register the generated manifest with [chauffeur build](./cli/reference/builds-and-files.md#chauffeur-build) using the deploy credentials for this game. For an export named `NightShift.exe`, run the following command from its directory.

```bash
chauffeur build --asset NightShift.exe.blazium-build.yml
```

The file uses the project version as the external ID. Registration returns a build UUID for the platform, architecture and channel. Keep deployment credentials out of the game and the exported files.

### Check the connection

In the Editor, open **Project > Tools > Send test report**. Select the desktop export preset and choose **Approve once on Blazium Games**. Sign in as the project owner with a verified email address. Confirm the game and the registered version, copy the single-use code, paste it into the Editor and select **Send test report**.

An HTTP 201 reply shows the receipt ID. Look for that ID in **Recent reports**. The entry says “Editor connectivity check.” This sends a test marker with the selected target. It does not crash the game, attach files, send notifications or enable player reports. For a rejected request, check that project intake is active and the platform, architecture, channel and release version match the registration. Request a fresh code after ten minutes or after a successful send.

### Let players report crashes

The project owner can turn on **Player crash reports** in the game's webhook settings. This switch is independent of webhook deliveries. If class project intake is paused, the owner first needs to resume it. Leave the switch off to test the connection without accepting player submissions.

A player with access to the game can review the proposed report, choose any attachments, and open the approval page from the reporter. Sign in with the verified account that owns the game. Check the recipient and build before authorizing one report. Copy the code back into the reporter, review the contents and choose **Send**. The reporter cannot use a game approval for another version, platform or project. The code expires after ten minutes and is consumed by one accepted report. Don't share it in a ticket or screenshot.

### From your own backend

If you run your own upload service, authenticate crash submissions with the game's `X-Ingest-Secret`. Keep that secret on your server. Never place it in the game, a downloadable reporter, a URL, or a public repository. Ask the player for consent and validate the submission before forwarding it.

Identify the release with two additional headers.

| Header | Value |
|--------|-------|
| `X-App-Id` | The game uid |
| `X-Build-Id` | The exact `build_id` or the registered `external_id` for that target |

Get the build UUID from the upload response or `list_game_builds`. If you registered a commit or version using `external_id`, include the original `os`, `arch` and `channel` with each report. The service resolves the target and stores its build UUID. Unknown builds are rejected for third-party games. Only official apps retain unmatched reports marked `unregistered`.

## Blazium Engine

For a custom server integration, set these in Project Settings under `application/crash_reporter/`:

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
| `4030` | Unknown app, build or target. Check the release registration for this platform and channel |
| `4033` | Check account access, verified email, project intake and the player reporting switch |
| `4130` | `metadata` has more than 64 keys (`413`) |
| `4290` | The game reached its daily crash report limit (`429`); try again tomorrow |

## Custom events

```http
POST https://api.blazium.online/api/v1/public/events
X-App-Id: <game uid>
X-Build-Id: <build_id>
Content-Type: application/json

{ "events": [ { "event": "item_used", "anonymous": true, "install_id": "<32 lowercase hex characters>" } ] }
```

Send up to 100 events per request. Larger batches return `4130` (HTTP 413). The service accepts a valid batch with HTTP 202.

Ask players to opt in before generating a random 16-byte install ID. Encode it as 32 lowercase hexadecimal characters. Supply an explicit `anonymous` boolean. Keep the ID out of logs, URLs and custom properties. Use a separate random value for each game. Never use a hardware identifier. The service stores only a keyed hash specific to this game and privacy mode. Legacy anonymous `device_uid` values are discarded.

## Standard events

Six event names have fixed meanings. Send them from every build and your listing gets a [launch health band](./listings.md#launch-health), and new games can appear on the [Unheard of shelf](./listings.md#shelves).

| Event | When | Fields |
|-------|------|--------|
| `session_start` | The game process started | |
| `boot_ok` | The first frame of the main menu or first scene rendered | `install_id` (required), `ms` since start (optional, 0 to 600000) |
| `first_input` | The player's first key, click or touch | `ms` since start (optional, 0 to 600000) |
| `session_end` | The game is closing normally | `seconds` played this session (required, whole number 0 to 86400) |
| `quit` | The player chose to quit | |
| `crash` | On the next launch after a confirmed native crash, with consent | `install_id` (required) |

If any standard event in a request has a missing or out-of-range field, the whole request is refused with `4158` and the message names the event's index. A custom name such as `level_complete` is a registered funnel, recorded by the signed-in client, a server key, or the scripted lobby. Unknown names are refused on that route. See [Progress](./progress.md).

A `crash` before an installation's first `boot_ok` counts as a crash on boot. A build needs 20 counted installations within 30 days for a health band. Repeated launches from one install count once. We count up to five new installations per network address per game over 24 hours. The Builds tab shows **Limited sample** if a limit affected the result. Test with 20 isolated user folders across four test addresses in a local test service. An event from a sixth new installation on one address remains uncounted.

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

## Crash webhooks

Webhook settings control notifications after Blazium Games accepts a report. They do not authorize uploads. For submission credentials, see [Game developers](#game-developers). A separate per-game setting can notify your own receiver. It is off until you turn it on from the listing's **Crash webhooks** tab, or with `get_crash_reporter` and `set_crash_reporter`. `mcp:crash.read` returns the settings and delivery status. It never returns the signing key. With `mcp:crash.write`, you can also change the webhooks and refresh the key. Save a newly issued key securely when you receive it. The bug reporter uses a separate key.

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
