---
title: Know how your game runs
sidebar_position: 4.9
description: Set up crash reports, script errors, performance metrics, usage and launch health, player consent, bug reports, and install-ID privacy controls across engines.
---

# Know how your game runs

Blazium Games gives your game one privacy-first telemetry and reporting flow tied to the exact build you upload. Each kind of data has its own player consent choice, clear retention rules, and per-game deletion and export support.

| Pillar | What it answers | Default when consent is required | Where to read it |
| --- | --- | --- | --- |
| **Crash reports** | Why did the native process crash or freeze? | Off until the player allows `crashes` | Listing **Crashes** tab, `list_crash_groups`, `list_game_crashes`, `chauffeur crashes` |
| **Script errors** | Which non-crashing script errors are players hitting? | Off until the player allows `errors` | Listing **Errors** tab, `list_script_errors`, or the [script errors API](./script-errors.md#read-the-errors) |
| **Performance metrics** | Where do frame times, rendering, memory, or network degrade? | Off until the player allows `performance` | Performance measurement windows per build and scene |
| **Usage & launch health** | Did the build boot, reach first input, and run crash-free? | Off until the player allows `usage` | Listing **Builds** health band, **Analytics** tab, `get_game_analytics` |
| **Player bug reports** | What went wrong in the player's own words, with an optional log and screenshot? | Sent only when the player submits a report | Listing **Bugs** tab, `list_bug_tickets`, `chauffeur bugs` |

For detailed transport formats, symbols, and webhook signatures, also see [Unified SDK event API](./analytics/sdk-event-api.md), [Crash reporting](./crash-reporting.md), [In-game bug reporter](./bug-reporter.md), [Download analytics](./download-analytics.md), and [Store privacy forms](./store-privacy-forms.md).

## Four independent consent choices

Players choose each telemetry category on its own:

1. **`crashes` (Crash reports):** native crash minidumps, crash metadata, sanitized logs, and freeze reports.
2. **`errors` (Script errors):** [script errors](./script-errors.md) that did not end the game: the place in the script and how often it failed.
3. **`performance` (Performance metrics):** aggregated frame time, rendering, memory, and network measurement windows.
4. **`usage` (Usage and launch health):** `session_start`, `boot_ok`, `first_input`, `session_end`, `quit`, confirmed native `crash` launch events, and registered custom events.

When `require_user_consent` is enabled (the default for new projects):

- **Nothing is queued, written, or sent before the player chooses.**
- **Choices persist across restarts** in the game's user folder (`user://telemetry_consent.json`).
- **Turning a category off takes effect immediately** and deletes its local unsent queue or stored reports on the player's device (for example, declining `usage` clears `events.jsonl`, `install_id`, and `pending_crash.json`; declining `crashes` removes stored local crash dumps and stops native crash capture; declining `errors` removes stored local script error reports).
- **The choice window can be opened again** from your settings menu at any time.

## Setup by engine

### Blazium Engine

Blazium Engine includes the `Analytics` and `CrashReporter` singletons plus the ready-made, themeable, translatable, gamepad- and phone-friendly `TelemetryConsentDialog` control.

#### 1. Project Settings

Configure your game's public IDs (never put secrets in Project Settings):

- `application/analytics/enabled = true`
- `application/analytics/require_user_consent = true` (default for new projects; existing projects that set `false` keep their setting and see an editor notice. A project that never set it gets `true` from version 0.9.125 on, see [After an update of Blazium Engine](./analytics/consent.md#after-an-update-of-blazium-engine))
- `application/analytics/endpoint = "https://api.blazium.online/api/v1/public/events"`
- `application/analytics/app_id = "<game uid>"`
- `application/analytics/build_id = "<build uid or registered external id>"`
- `application/analytics/install_health = true` (optional random per-game install ID for 30-day crash-free install rates)
- `application/analytics/record_crash_events = true` (optional confirmed native crash launch event)
- `application/crash_reporter/enabled = true`
- `application/crash_reporter/require_user_consent = true`
- `application/crash_reporter/endpoint = "https://api.blazium.online/api/v1/public/crashes"`
- `application/crash_reporter/privacy_policy_url = "https://blazium.games/privacy-policy"` (or your game's policy URL)

#### 2. Show the ready-made consent dialog on first run and in settings

```gdscript
extends Node

var _consent_dialog: TelemetryConsentDialog

func _ready() -> void:
	# Above everything else in the game, and as large as the screen.
	var layer := CanvasLayer.new()
	layer.layer = 100
	add_child(layer)
	_consent_dialog = TelemetryConsentDialog.new()
	_consent_dialog.hide()
	_consent_dialog.privacy_policy_url = "https://blazium.games/privacy-policy"
	_consent_dialog.choices_saved.connect(_on_consent_saved)
	layer.add_child(_consent_dialog)

	# First start: ask once before collecting anything.
	if not Analytics.has_consent_choice():
		_consent_dialog.open_dialog()

func _on_privacy_settings_pressed() -> void:
	# Reopen from your pause or settings menu with current choices pre-selected.
	_consent_dialog.open_for_settings()

func _on_consent_saved(choices: Dictionary) -> void:
	# choices has "crashes", "errors", "performance", and "usage" ("accepted" / "declined").
	if choices.get("usage") == "accepted":
		Analytics.flush()
```

#### 3. Set or read choices directly in code

```gdscript
# Update all four choices at once (persisted automatically to user://telemetry_consent.json).
Analytics.set_telemetry_consent({
	"crashes": true,
	"errors": true,
	"performance": false,
	"usage": true,
})

# Or toggle one category at a time.
Analytics.set_category_consent("usage", false) # Deletes local queue & install_id immediately.
Analytics.set_category_consent("crashes", false) # Stops crash capture & deletes local crash files.

# Legacy single-flag APIs remain compatible:
Analytics.set_consent(true) # Sets and persists "usage" consent.
CrashReporter.set_enabled(false) # Stops crash capture and persists "crashes" = declined.
```

For player-submitted bug tickets with an optional log and screenshot, call `BlaziumGames.report_bug(...)` (see [In-game bug reporter](./bug-reporter.md)).

### Godot (stock Godot with the Blazium Games addon)

1. Install the [Blazium Games Godot addon](./sdk.md) and configure your `game_uid` and build ID.
2. Turn on `blazium/analytics/require_user_consent` in Project Settings. Without it, events are sent before the player has chosen.
3. Call `set_consent(...)` on your `BlaziumGames` node with the player's choices, for example `{"crashes": true, "errors": true, "performance": false, "usage": true}`. The addon saves them. When `usage` is declined it deletes the events that wait on the device. See [Consent and children](./analytics/consent.md).
4. Send standard launch events with `record_standard_batch(build_id, events, anonymous)` and in-game bug reports with `report_bug(...)`.
5. For crash reports, add the [native extension](./crash-reporting.md#stock-godot). It reads the same `crashes` choice and sends nothing before a yes.

### Unity

1. Install `com.blazium.games` (see [Unity](./unity.md)).
2. Prompt for the four telemetry categories on first start and save the player's choices, for example in `PlayerPrefs`.
3. Add **Blazium > Analytics Session** to your first scene and pass the choices to `BlaziumAnalytics.SetConsent(crashes, errors, performance, usage)`. The package makes the random install ID, starts and ends the session, and deletes the ID when the player declines `usage`. See [Consent and children](./analytics/consent.md#ask-the-player-in-unity).
4. Only post crash reports to `POST https://api.blazium.online/api/v1/public/crashes` when `crashes` is accepted.
5. Call `BlaziumUser.ReportBug(...)` when the player chooses to file a bug report.

### Unreal Engine

1. Enable the `BlaziumGames` plugin (see [Engines](./engines.md)).
2. Present the four telemetry choices (`crashes`, `errors`, `performance`, `usage`) and store them in the game's user save directory before starting any telemetry.
3. Gate `FBlaziumApi::Get().RecordStandardEvents(...)` and `RecordEvent(...)` behind `usage` consent. Generate a random 16-byte lowercase hex install ID per game instead of any machine or hardware ID, and erase it on withdrawal.
4. Gate custom HTTP uploads to `POST https://api.blazium.online/api/v1/public/crashes` behind `crashes` consent.
5. Wire your pause menu's bug form to `FBlaziumApi::Get().ReportBug(...)`.

### Browser (Web / Phaser) and custom engines

- Browser games hosted on Blazium Games send launch events through the play-page bridge (`player.events`) and bug reports through the player's **Report a bug** tab (see [Browser player](./web-player.md) and [Web SDK](./web-sdk.md)).
- Custom engines post directly over HTTPS with `X-App-Id` and `X-Build-Id`:
  - `POST https://api.blazium.online/api/v1/public/crashes` (when `crashes` is accepted)
  - `POST https://api.blazium.online/api/v1/public/events` (when `usage` is accepted)
  - `POST https://api.blazium.online/api/v1/public/bugs` (when the player submits a bug report)

## Export or delete player telemetry by install ID

Players do not need a Blazium Games account to inspect or delete the telemetry rows stored for their installation. From your game's privacy settings screen, send the local 32-character lowercase hex `install_id` in a JSON POST body (never in the URL):

### Export stored telemetry rows

```http
POST https://api.blazium.online/api/v1/public/telemetry/export
X-App-Id: <game uid>
Content-Type: application/json

{ "install_id": "<32 lowercase hex characters>" }
```

The service computes both the anonymous and identified keyed hashes server-side, never stores or returns the raw `install_id` or its hashes, and returns all matching rows for that game, with its crash reports and play sessions.

### Delete stored telemetry rows

```http
POST https://api.blazium.online/api/v1/public/telemetry/delete
X-App-Id: <game uid>
Content-Type: application/json

{ "install_id": "<32 lowercase hex characters>" }
```

The service permanently deletes all matching rows across both anonymous and identified privacy modes for that game (`game_analytics_events`, and the play sessions in `game_sessions`) and clears any matching device identifier on `guest_merges`. Follow with `Analytics.reset_install_id()` locally so the device starts clean.

Crash reports that carry the installation stay, so that the number of reports of a problem does not change. They lose the installation, the play session, the country, the memory dump, the log and the picture. Games do not send the installation with a crash report yet, so for now this finds no reports. An answer with status `500` means that a file could not be deleted: send the same request again.

### When a player deletes the account

The reports that the player sent while signed in lose the account, the contact email and their files. The game keeps the report itself. If the account is restored, it does not get its reports back.

> **Aggregate totals:** Historical aggregate totals (such as 30-day build launch-health counts and daily event totals) carry no installation identifier and remain in place after an install reset or deletion.
>
> **Copies that you exported:** you are responsible for every [copy that you make](./analytics/exports.md). When a player asks for deletion, delete their events there too.

## School projects and child sessions

- **Server enforcement:** Blazium Games refuses telemetry intake (`403`, code `4033`) for every linked school class project, every paused class project, and every child or unconfirmed student session. Clients can also mark child sessions with `X-Child-Session: 1` or `"child_session": true` in request bodies.
- **Client enforcement:** In Blazium Engine, call `Analytics.set_restricted_session(true)` (or launch with `--school-project` / `BLAZIUM_SCHOOL_PROJECT=1` / `BLAZIUM_CHILD_SESSION=1`) to force all four telemetry categories off locally with zero disk writes and zero network traffic.

## Telemetry data field inventory

Every telemetry field collected by the engine and platform is verified by automated tests against the server models and engine payload builders.

| Category | Field | Why we collect it | Who sees it | Retention |
| --- | --- | --- | --- | --- |
| **Usage** | `app_id`, `build_id`, `app_version`, `build_channel`, `engine_version` | Tie events to the exact uploaded build and channel | Game developers and Blazium staff | Readable per plan (45 days Free, 1 year Grow, 5 years Scale); deleted on install/account erase or 5-year sweep |
| **Usage** | `event` (`session_start`, `boot_ok`, `first_input`, `session_end`, `quit`, `crash`, custom events) | Count launches, boot success, session duration, and funnels | Game developers and Blazium staff | Readable per plan; deleted on install/account erase or 5-year sweep |
| **Usage** | `install_id` (sent on opt-in; stored only as per-game keyed HMAC hash in `device_uid`) | Deduplicate crash-free installations over 30 days without hardware IDs | Never exposed raw or hashed; developers see aggregate totals only | Raw ID never stored; hashed rows deleted immediately on install-ID delete or 5-year sweep |
| **Usage** | `session_id` | Link events within a single run | Game developers and Blazium staff | Readable per plan; deleted on install/account erase or 5-year sweep |
| **Usage** | `event_id` (hashed into `delivery_key`) | Deduplicate retried offline uploads | Internal service metadata only | Raw ID never stored; row deleted on install/account erase or 5-year sweep |
| **Usage** | `anonymous`, `origin`, `origin_reason`, `sent_via`, `client_time`, `created_at` | Separate anonymous vs signed-in traffic and player vs developer/server traffic | Game developers and Blazium staff | Readable per plan; deleted on install/account erase or 5-year sweep |
| **Usage** | `os_name`, `arch`, `locale`, `display_server`, `screen_size`, `window_size`, `renderer`, `seconds`, `ms` | Diagnose platform compatibility, boot timing, and play length | Game developers and Blazium staff | Readable per plan; deleted on install/account erase or 5-year sweep |
| **Usage (aggregates)** | `build_healths` (`devices`, `boot_ok`, `crash_on_boot`, `crash_free_devices`, `median_session_s`, `band`, `limited`, `verified_players`, `public_band`) | Display 30-day launch health and crash-free share per build, and the store rating from signed-in players, which has no time limit | Game developers and store health badges (aggregates only) | Aggregate totals contain no install ID and remain in place |
| **Crashes** | `report_uid`, `app_id`, `build_id`, `app_name`, `app_version`, `engine_version`, `os`, `arch`, `timestamp`, `anonymous`, `origin` | Group crashes by build, version, and platform | Game developers and Blazium staff | Readable per plan (45 days Free, 1 year Grow, 5 years Scale); deleted on 5-year sweep |
| **Crashes** | `user_message`, `metadata` (`cpu`, `gpu`, `driver`, `locale`, `window_size`, `focused`, `scene`, `uptime_ms`, `breadcrumbs`, `tags`) | Give developers context to reproduce the crash | Game developers and Blazium staff | Readable per plan; deleted on 5-year sweep |
| **Crashes** | Optional minidump (`has_dump`) and redacted log tail (`has_log`), server stackwalk (`has_stack`, `analysis`) | Native stack symbolication and error context; tokens, keys, emails, and home paths are scrubbed from logs | Game developers and Blazium staff | Readable per plan; deleted on 5-year sweep |
| **Errors** | `kind` (`script_error`, `hang`), `scene`, `breadcrumbs`, `tags`, optional `scene_tree` and 144px `preview_jpeg` (separate preview consent) | Reproduce non-crashing script errors and freezes | Game developers and Blazium staff | Readable per plan; deleted on 5-year sweep |
| **Performance** | `fps`, `frame_time_ms`, `memory_bytes`, `gpu_family`, `gpu_driver` (only if the developer turned it on), `scene`, `network_rtt_ms` (aggregated windows: count, sum, min, max, histogram buckets) | Spot frame-rate drops, memory spikes, and rendering bottlenecks by build and scene | Game developers and Blazium staff (aggregates) | Readable per plan; deleted on 5-year sweep |
| **Bug reports** | `message`, `os`, `arch`, `client_version`, `build_id`, optional redacted `log`, optional `screenshot`, `reporter_user_id` (when signed in) | Let players report issues and receive fix notices | Game developers and Blazium staff | Closed or fixed tickets and attachments deleted 90 days later |
| **Downloads & Web plays** | `source`, `client`, `access`, `outcome`, `country` (IP never stored), `referrer_host`, `duration_seconds` | Show developers download and browser play trends | Game developers (aggregates only) | Readable per plan; `user_id` cleared on account deletion |
| **Website visits** | `session_uid`, `country`, `action`, `section`, `referrer` (plus `ip_address`, `browser`, fingerprint hashes only when analytics cookies accepted) | Measure store page traffic | Game developers (aggregates); IP staff-only | IP, user agent, and fingerprint erased after 1 year; aggregate counts kept |

For full legal terms, see the [Privacy Policy](./legal/privacy-policy.md).
