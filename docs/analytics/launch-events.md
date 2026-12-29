---
title: Launch events
sidebar_position: 7
description: Send the launch events of your game, so each build gets a launch health rating.
---

# Launch events

Six event names say how a run of your game starts and stops: `session_start`, `boot_ok`, `first_input`, `session_end`, `quit` and `crash`. When you send them, the Builds tab shows whether each build [launches well](../listings.md#launch-health).

What each name means, its fields and which launches count for your store page are in [Standard events](../crash-reporting.md#standard-events).

They need an install ID, a random value for this game on this device. Create it only after the player agrees. See [Consent and children](./consent.md).

## Godot addon

The [Blazium Games addon](https://github.com/blazium-games/games_plugin) 1.3.0 can send these names:

```gdscript
blazium.record_standard_batch("", ["session_start", "boot_ok"])
```

The empty first value means "use the build ID from the project settings". `record_standard_events("")` sends one event, `session_start`, and not all of them.

In Blazium Engine newer than 0.9.83, leave this call out when `application/analytics/enabled` is on: the engine already sends both events, and `boot_ok` would arrive twice.

In its normal setting the addon sends no install ID, so these events are stored but do not give a build its rating. For the rating, use addon 1.7.1 or newer and set `anonymous_analytics` to `false` before you send events. The addon then makes a random install ID after the player accepts `usage`, and sends it whether or not the player is signed in. The ID then goes with all events that the player agreed to, not only with launches. Do not use [your own code](#your-own-code-in-godot) below at the same time.

## Browser game

`startSession` and `endSession` of the [Web SDK](../web-sdk.md) send `session_start` and `session_end`. `analytics()` is the small function of the [first sample](./first-event.md#browser-game).

```js
await analytics("startSession");
await analytics("track", { name: "boot_ok", fields: { ms: Math.round(performance.now()) } });
```

## Blazium Engine settings

The built-in `Analytics` object can send launch events too. Its launch health settings are not in Blazium Engine 0.9.83 or older. In those versions, use [your own code](#your-own-code-in-godot) below. It works in Blazium Engine too.

In a newer version, turn on `application/analytics/install_health` and `application/analytics/require_user_consent`. Call `Analytics.set_consent(true)` only when a player accepts. Use `Analytics.reset_install_id()` to clear the saved identity and queued analytics. Calling `Analytics.set_consent(false)` withdraws consent. The identifier lives in `user://analytics/install_id`.

With separate consent for native crash events, enable `application/analytics/record_crash_events` and configure the same app and build for Analytics and CrashReporter. Call `Analytics.flush()` at an appropriate point after startup. It sends a single crash event for the failed session under the original build. Script errors, freezes and manual dumps do not count as native crashes. Sharing a detailed report remains a separate choice.

## Your own code in Godot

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
var _open_requests := 0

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
	# Wait until the requests are done, but never keep the player longer than 2 seconds.
	var until := Time.get_ticks_msec() + 2000
	while _open_requests > 0 and Time.get_ticks_msec() < until:
		await get_tree().process_frame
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
	http.request_completed.connect(func(_r, _c, _h, _b):
		_open_requests -= 1
		http.queue_free())
	var err := http.request(ENDPOINT, ["Content-Type: application/json", "X-App-Id: " + APP_ID, "X-Build-Id: " + BUILD_ID],
		HTTPClient.METHOD_POST, JSON.stringify({"events": [ev]}))
	if err == OK:
		_open_requests += 1
	else:
		http.queue_free()
```

Set `APP_ID` and the registered `BUILD_ID` for each export (see [CI](../cli/ci.md#crash-reporter-ids)). This example stores the random ID in `user://launch_install_id`. Quit your game with `quit_game()`: it waits up to 2 seconds until the last events are sent. A request that starts while the player closes the window may not finish. To get those too, set `get_tree().auto_accept_quit = false` and call `quit_game()` when you receive `NOTIFICATION_WM_CLOSE_REQUEST`, instead of the `_notification` function above.

## Other engines

Send the same JSON as in [Send your first event](./first-event.md), with the launch event name and the install ID:

```json
{
  "events": [
    { "event": "session_start", "anonymous": true, "install_id": "<32 lowercase hex characters>" },
    { "event": "boot_ok", "anonymous": true, "install_id": "<32 lowercase hex characters>", "ms": 1800 }
  ]
}
```

### The install ID

- Ask the player first. Then make 16 random bytes and write them as 32 lowercase hexadecimal characters.
- Save the value in the game's own user folder and use it again on the next start. Use a new value for each game.
- Never use a hardware ID, and never put the value in a log, a URL or another field.
- Always send `anonymous` with it, `true` or `false`.

We store only a keyed hash of `install_id`. The hash is different for each game, and different for anonymous and signed-in events. An old `device_uid` value in an anonymous event is thrown away.
