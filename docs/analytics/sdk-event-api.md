---
slug: /analytics/sdk-event-api
title: Unified SDK event API
sidebar_label: SDK event API
sidebar_position: 8.04
description: One event API across Blazium Engine, Godot, Native C/C++, Unity, Unreal, Web, Phaser, and Defold SDKs covering typed events, sessions, delivery, retries, consent, and shared contract tests.
---

# Unified SDK event API

Every Blazium Games SDK shares one event contract: the same typed event calls, the same built-in fields, the same session and consent rules, and the same reliable delivery queue. Whether a game ships on Blazium Engine, Godot, Unity, Unreal, Defold, Phaser, C/C++, or plain JavaScript/TypeScript, a `level_complete` or `purchase` event produces the same wire payload and feeds the same reports.

:::note

This page is the plan that every SDK follows. Not every SDK has all of it yet, and some samples below use names that are not released. [What each SDK can do today](./index.md#what-each-sdk-can-do-today) and the samples in [Send your first event](./first-event.md) are for the released versions.

:::

Machine-readable specifications for code generators, SDK test suites, and CI:

- Schema and limits: [https://docs.blazium.games/schemas/sdk-event-api-v1.json](https://docs.blazium.games/schemas/sdk-event-api-v1.json)
- Shared contract test vectors: [https://docs.blazium.games/schemas/sdk-event-contract-vectors-v1.json](https://docs.blazium.games/schemas/sdk-event-contract-vectors-v1.json)

## Typed calls

Every SDK exposes the same twenty operations using each language's native naming style, native dictionaries or tables, and typed enums. Callers never assemble raw JSON strings in scripting languages.

| Canonical call | Emitted event | Required arguments | Optional arguments |
| --- | --- | --- | --- |
| `track` | `<name>` | `name` | `fields` |
| `level_start` | `level_start` | `level` | `fields` (`world`, `stage`, `score`, `attempt`, `seconds`, `reason`) |
| `level_complete` | `level_complete` | `level` | `fields` (`world`, `stage`, `score`, `attempt`, `seconds`, `reason`) |
| `level_fail` | `level_fail` | `level` | `fields` (`world`, `stage`, `score`, `attempt`, `seconds`, `reason`) |
| `currency_earned` | `currency_earned` | `currency`, `amount` (`> 0`) | `fields` (`item_type`, `item_id`, `balance`) |
| `currency_spent` | `currency_spent` | `currency`, `amount` (`> 0`) | `fields` (`item_type`, `item_id`, `balance`) |
| `item_acquired` | `item_acquired` | `item_id` | `fields` (`item_type`, `amount`, `source`) |
| `item_used` | `item_used` | `item_id` | `fields` (`item_type`, `amount`, `source`) |
| `purchase` | `purchase` | `currency` (ISO 4217), `amount_cents`, `item_id` | `fields` (`item_type`, `place`, `store`, `transaction_id`) |
| `ad` | `ad_event` | `action`, `ad_type` | `fields` (`network`, `placement`, `revenue`, `currency`, `reason`, `seconds`) |
| `error` | `error_event` | `severity`, `message` | `fields` (`where`) |
| `screen` | `ui_action` | `screen_name` | `fields` (emits `name: "screen_view"` and `screen: screen_name`) |
| `set_global_fields` | — | `fields` | — |
| `set_player_group` | — | `group`, `value` | — |
| `start_session` | `session_start` | — | — |
| `end_session` | `session_end` | — | — |
| `set_consent` | — | `choices` | — |
| `flush` | — | — | — |
| `reset_install_id` | — | — | — |
| `delete_my_data` | — | — | — |

### Idiomatic names by language

| Canonical | GDScript | C# | C flat API | Unreal (`FBlaziumApi`) | Defold (`blazium.games`) | Web (`analytics` action) |
| --- | --- | --- | --- | --- | --- | --- |
| `track` | `track(name, fields)` | `Track(name, fields)` | `BlaziumAPI_TrackEvent` | `TrackEvent` | `track` | `track` |
| `level_start` | `level_start(level, fields)` | `LevelStart(level, fields)` | `BlaziumAPI_LevelStart` | `LevelStart` | `level_start` | `levelStart` |
| `level_complete` | `level_complete(level, fields)` | `LevelComplete(level, fields)` | `BlaziumAPI_LevelComplete` | `LevelComplete` | `level_complete` | `levelComplete` |
| `level_fail` | `level_fail(level, fields)` | `LevelFail(level, fields)` | `BlaziumAPI_LevelFail` | `LevelFail` | `level_fail` | `levelFail` |
| `currency_earned` | `currency_earned(currency, amount, fields)` | `CurrencyEarned(currency, amount, fields)` | `BlaziumAPI_CurrencyEarned` | `CurrencyEarned` | `currency_earned` | `currencyEarned` |
| `currency_spent` | `currency_spent(currency, amount, fields)` | `CurrencySpent(currency, amount, fields)` | `BlaziumAPI_CurrencySpent` | `CurrencySpent` | `currency_spent` | `currencySpent` |
| `item_acquired` | `item_acquired(item_id, fields)` | `ItemAcquired(itemId, fields)` | `BlaziumAPI_ItemAcquired` | `ItemAcquired` | `item_acquired` | `itemAcquired` |
| `item_used` | `item_used(item_id, fields)` | `ItemUsed(itemId, fields)` | `BlaziumAPI_ItemUsed` | `ItemUsed` | `item_used` | `itemUsed` |
| `purchase` | `purchase(currency, amount_cents, item_id, fields)` | `Purchase(currency, amountCents, itemId, fields)` | `BlaziumAPI_Purchase` | `Purchase` | `purchase` | `purchase` |
| `ad` | `ad(action, ad_type, fields)` | `Ad(action, adType, fields)` | `BlaziumAPI_AdEvent` | `AdEvent` | `ad_event` | `adEvent` |
| `error` | `error(severity, message, fields)` | `Error(severity, message, fields)` | `BlaziumAPI_ErrorEvent` | `ErrorEvent` | `error_event` | `errorEvent` |
| `screen` | `screen(screen_name, fields)` | `Screen(screenName, fields)` | `BlaziumAPI_Screen` | `Screen` | `screen` | `screen` |
| `set_global_fields` | `set_global_fields(fields)` | `SetGlobalFields(fields)` | `BlaziumAPI_SetGlobalFields` | `SetGlobalFields` | `set_global_fields` | `setGlobalFields` |
| `set_player_group` | `set_player_group(group, value)` | `SetPlayerGroup(group, value)` | `BlaziumAPI_SetPlayerGroup` | `SetPlayerGroup` | `set_player_group` | `setPlayerGroup` |
| `start_session` | `start_session()` | `StartSession()` | `BlaziumAPI_StartSession` | `StartSession` | `start_session` | `startSession` |
| `end_session` | `end_session()` | `EndSession()` | `BlaziumAPI_EndSession` | `EndSession` | `end_session` | `endSession` |
| `set_consent` | `set_consent(choices)` | `SetConsent(choices)` | `BlaziumAPI_SetConsent` | `SetConsent` | `set_consent` | `setConsent` |
| `flush` | `flush()` | `Flush()` | `BlaziumAPI_FlushEvents` | `FlushEvents` | `flush` | `flush` |
| `reset_install_id` | `reset_install_id()` | `ResetInstallId()` | `BlaziumAPI_ResetInstallId` | `ResetInstallId` | `reset_install_id` | `resetInstallId` |
| `delete_my_data` | `delete_my_data()` | `DeleteMyData()` | `BlaziumAPI_DeleteMyData` | `DeleteMyData` | `delete_my_data` | `deleteMyData` |

### Global fields and player groups

- `set_global_fields(fields)` merges key-value pairs onto every subsequent event. Passing `null` or empty removes a key when updating, or replaces the map only through an explicit reset.
- **Event fields always win over global fields.** If both `set_global_fields` and an individual event call supply `score`, the event's own `score` is kept. Caller fields never overwrite reserved envelope fields (`event`, `event_id`, `session_id`, `client_time`, `anonymous`, `install_id`).
- `set_player_group(group, value)` attaches a named player segment value for filtering reports. Player groups stay off in school projects and child sessions.

## Built-in event fields

All built-in event names and custom schema names follow `^[a-z][a-z0-9_.-]{0,63}$`. Field types match the platform analytics types: `string`, `int`, `float`, `bool`, `enum`, `duration_ms`, and `currency_cents`.

Each event object holds at most **32 fields**, at most **nesting depth 2**, and at most **4 KiB (4,096 bytes)** of UTF-8 JSON. Serialized UTF-8 preserves non-Latin scripts, emoji, quotes, and backslashes without stripping or truncating characters. Decoded NUL bytes (`\u0000`) are rejected per row (`4158`); the literal six-character sequence `\u0000` inside text remains valid.

SDKs write built-in fields at the top level of each event object alongside the envelope fields. For compatibility with older clients, ingest accepts fields inside a nested `properties` object when top-level keys are absent, while new SDKs emit top-level fields consistently.

### Built-in game events

| Event | Required fields | Optional fields |
| --- | --- | --- |
| `level_start`, `level_complete`, `level_fail` | `level` (`string`) | `world` (`string`), `stage` (`string`), `score` (`float`), `attempt` (`int >= 1`), `seconds` (`int`, `0..86400`), `reason` (`string`) |
| `currency_earned`, `currency_spent` | `currency` (`string`), `amount` (`float > 0`) | `item_type` (`string`), `item_id` (`string`), `balance` (`float >= 0`) |
| `item_acquired`, `item_used` | `item_id` (`string`) | `item_type` (`string`), `amount` (`int >= 1`), `source` (`string`) |
| `match_start`, `match_end` | none | `mode` (`string`), `map` (`string`), `result` (`string`), `score` (`float`), `seconds` (`int`, `0..86400`), `players` (`int >= 1`) |
| `tutorial_step` | `step` (`int >= 0`) | `name` (`string`), `completed` (`bool`) |
| `ui_action` | `name` (`string`) | `screen` (`string`) |
| `purchase` | `currency` (3-letter ISO 4217 uppercase), `amount` (`currency_cents`, `int >= 0`), `item_id` (`string`) | `item_type` (`string`), `place` (`string`), `store` (`string`), `transaction_id` (`string`) |
| `ad_event` | `action` (`enum`), `ad_type` (`enum`) | `network` (`string`), `placement` (`string`), `revenue` (`float >= 0`), `currency` (ISO 4217), `reason` (`string`), `seconds` (`int`, `0..86400`) |
| `error_event` | `severity` (`enum`), `message` (`string`) | `where` (`string`) |

Validation rules that every SDK enforces locally before queuing:

- **Currency direction and sign:** `currency_earned` and `currency_spent` require `amount > 0`. Wrappers that accept a direction parameter must reject unknown directions as an error rather than defaulting to earned.
- **`purchase.amount`:** Always integer minor units (cents, e.g. `499` for `$4.99`) paired with an uppercase 3-letter ISO 4217 `currency` code (such as `"USD"`, `"EUR"`, or `"JPY"`).
- **`ad_event` enums:** `action` is one of `request`, `loaded`, `shown`, `clicked`, `reward_received`, `failed_show`. The service also accepts `reward` and `failed`, the names that the Godot plugin sends, and counts them as the same actions. `ad_type` is one of `video`, `rewarded_video`, `playable`, `interstitial`, `offer_wall`, `banner`, `app_open`.
- **`error_event` enums:** `severity` is one of `debug`, `info`, `warning`, `error`, `critical`. Use `error_event` for explicit game-reported diagnostics; unhandled script exceptions belong in crash and error reporting.
- **`screen(screen_name, fields)`:** Emits `ui_action` with `name: "screen_view"` and `screen: screen_name`, merging any extra optional fields.

### Launch health events

The six standard launch events drive [build launch health](../crash-reporting.md#standard-events) and session records:

| Event | Required fields | Optional fields |
| --- | --- | --- |
| `session_start` | none | `session_count` (`int >= 1`) |
| `boot_ok` | `install_id` (unless anonymous partial batch) | `ms` (`duration_ms`, `0..600000`) |
| `first_input` | none | `ms` (`duration_ms`, `0..600000`) |
| `session_end` | `seconds` (`int`, `0..86400`) | `total_playtime_seconds` (`int >= 0`), `ending` (`clean` or `recovered`) |
| `quit` | none | none |
| `crash` | `install_id` (unless anonymous partial batch) | none |

## Envelope fields on every event

Every SDK attaches these envelope fields to every queued event:

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `event` | `string` | Yes | Lowercase identifier (`^[a-z][a-z0-9_.-]{0,63}$`). |
| `event_id` | `string` | Yes | Fresh random 32-char lowercase hex (`^[0-9a-f]{32}$`), non-zero, distinct from `install_id` and `session_id`. Preserved unchanged across retries. |
| `session_id` | `string` | Yes | Random 32-char lowercase hex (`^[0-9a-f]{32}$`), non-zero, distinct from `install_id`, shared with crash and bug reports. |
| `client_time` | `int` | Yes | Whole Unix timestamp in seconds when the event occurred. Accepted within 7 days in the past and 5 minutes ahead, after the correction with [`sent_at`](#a-wrong-clock). |
| `anonymous` | `bool` | Yes | Always sent explicitly (`true` when no signed-in account is attached). |
| `install_id` | `string` | When consented | Random 32-char lowercase hex (`^[0-9a-f]{32}$`), non-zero, generated per game only after usage consent. Hashed server-side per game and privacy mode; never persisted raw. |
| `app_version` | `string` | Yes | Game release version string (max 64 chars). |
| `build_id` | `string` | Yes | Build UUID or registered external build ID matching `X-Build-Id` (max 64 chars). |
| `platform` | `string` | Yes | One of `windows`, `linux`, `macos`, `android`, `ios`, `web`, `console`. |
| `os`, `arch`, `channel` | `string` | When using external `build_id` | Normalized build dimensions (`windows`/`linux`/`macos`/`android`/`ios`/`web`, `x86_64`/`arm64`/`wasm32`, `stable`/`beta`/`alpha`). Must be consistent across all events in a batch. |
| `os_version` | `string` | Yes | OS or browser runtime version string (max 64 chars). |
| `sdk_name` | `string` | Yes | SDK identifier (e.g. `blazium-engine`, `godot-plugin`, `native-sdk`, `unity-sdk`, `unreal-sdk`, `web-sdk`, `phaser-sdk`, `defold-sdk`). |
| `sdk_version` | `string` | Yes | Semantic version of the SDK (max 32 chars). |
| `engine_version` | `string` | Yes | Engine name and version (max 64 chars). |
| `language` | `string` | Yes | BCP 47 locale tag (e.g. `en-US`, `ja-JP`, max 16 chars). |
| `config_version` | `string` | When active | Active remote configuration version string (omitted when unused). |
| `experiment_version` | `string` | When active | Active experiment assignment version string (omitted when unused). |

### Forbidden identifiers

SDKs **must never collect or send** device serial numbers, hardware UUIDs, advertising IDs (`IDFA`, `GAID`), MAC addresses, IMEI/IMSI values, or raw IP addresses. Never place `install_id` inside URLs, logs, or custom event properties; the service also scrubs any accidental occurrences inside nested properties.

## Sessions

Every run of a game produces one session with a single random 32-character lowercase hex `session_id`:

- **One ID across telemetry:** Analytics events, crash reports, and bug reports created during the same run carry the same `session_id`.
- **Automatic lifecycle:** When usage consent is granted (or not required), the SDK automatically emits `session_start` on boot and `session_end` on clean exit, without requiring manual game script calls. Manual `start_session()` and `end_session()` calls remain available for custom lifecycles.
- **30-minute pause threshold (mobile and web):** When a mobile app is backgrounded or a browser tab becomes hidden, the SDK flushes queued events and records the pause timestamp. Resuming after **30 minutes (1,800 seconds)** or longer closes the previous session with its pause timestamp (`session_end`) and starts a fresh `session_id` (`session_start`). Resuming under 30 minutes continues the same session.
- **Unclosed session recovery:** While a session is active, the SDK updates a small local session checkpoint (at most every 60 seconds and on pause). If the previous run ended without closing (power loss, OS kill, or crash), the next startup emits a recovery `session_end` using the previous `session_id`, `ending: "recovered"`, and the last saved checkpoint time before opening the new session.
- **Browser plays:** When hosted inside the Blazium [browser player](../web-player.md), the SDK adopts the play session's ID so the host page and the game produce one session instead of two.

## Device-side counters

When usage consent is active and local storage is available, each SDK maintains three compact device-local counters per install (cleared by `reset_install_id()` and `delete_my_data()`):

| Counter | Scope | Behavior |
| --- | --- | --- |
| `attempt` | Per `level` string | Starts at `1` on the first `level_start` for a level and increments on every subsequent `level_start` for that level. Attached automatically to `level_start`, `level_complete`, and `level_fail` unless explicitly supplied by the caller. |
| `total_playtime_seconds` | Per install | Cumulative active gameplay seconds across completed sessions. |
| `session_count` | Per install | 1-based sequential count of sessions started on this install. |

## Delivery, batching, persistence, and retries

SDK delivery is asynchronous and crash-resilient. **Sending must never stall a game frame, and game scripts or callbacks must never run on the network sending thread.** Dispatch callbacks and signals back onto the engine's main thread.

### Persistence and flush triggers

1. **Save first:** Every accepted event is written to the local persistent queue (disk file or IndexedDB on web) before any network request is attempted.
2. **Flush triggers:** The SDK sends queued events when any of these occurs:
   - Every **30 seconds** while events are queued.
   - As soon as **50 events** accumulate in the queue.
   - When the game is **paused or backgrounded** (or `pagehide` / `visibilitychange` to hidden in browsers).
   - When the game **quits** cleanly.
   - Immediately when `flush()` is called or **test mode** is enabled.
3. **Request bounds:** Each HTTP request carries at most **100 events** and at most **256 KiB (262,144 bytes)** of unpacked JSON. For browser unload paths (`fetch` with `keepalive: true` or `navigator.sendBeacon`), cap the unload payload at **64 KiB (65,536 bytes)**.

### Local queue limits and eviction priority

The on-disk queue holds at most **5 MiB (5,242,880 bytes)** and retains events for at most **7 days** (matching the server's `client_time` window). Events older than 7 days are pruned before sending.

When adding a new event would exceed 5 MiB, evict oldest events in strict priority order:

1. **Drop first (Tier 1):** Free-form `track()` custom events and `ui_action` / `screen` events.
2. **Drop second (Tier 2):** Built-in gameplay, economy, ad, and error events (`level_*`, `currency_*`, `item_*`, `match_*`, `tutorial_step`, `ad_event`, `error_event`).
3. **Drop last (Tier 3):** Session lifecycle and launch health events (`session_start`, `boot_ok`, `first_input`, `session_end`, `quit`, `crash`) and `purchase` events.

### A wrong clock

Some computers have a wrong date. Put `sent_at` in the batch, next to `partial`: the Unix time in whole seconds on the player's own clock when the request is sent. Set it again for each retry.

- When `sent_at` and the service's clock differ by more than 5 minutes, the service moves every `client_time` in the batch by that difference. The order of the events and the time between them stay the same.
- The limits for `client_time` are checked after that. An event that is still too old is refused with `4158`.
- Always send `sent_at`. Without it, or with a value that is not a number above 0, the service can only recognize a clock that runs ahead, because no event comes from the future. The newest event of the batch then gets the time of arrival, and the others keep their distance to it. This works up to one year ahead, and not for batches with `editor_test`. If only one event has a wrong time in the future, the others move back by the same amount too, unless that makes them older than 7 days. A clock that is more than 7 days behind is not recognized, and its events are refused.
- Do not correct the clock in the SDK as well. `client_time` and `sent_at` must come from the same clock.
- Keep the age of waiting events with a clock that cannot jump, so that a changed date does not delete them.

### Partial batches, idempotency, and retry behavior

Always set `"partial": true` on the batch envelope and assign a stable random `event_id` to every event when it is queued.

```json
{
  "os": "windows",
  "arch": "x86_64",
  "channel": "stable",
  "sent_at": 1798070412,
  "partial": true,
  "events": [
    {
      "event": "level_complete",
      "event_id": "000102030405060708090a0b0c0d0e0f",
      "session_id": "11223344556677889900aabbccddeeff",
      "client_time": 1798070400,
      "anonymous": true,
      "install_id": "a1b2c3d4e5f60718293a4b5c6d7e8f90",
      "level": "w1-3",
      "score": 120,
      "attempt": 2
    }
  ]
}
```

A successful response returns `202 Accepted`:

```json
{
  "ok": true,
  "count": 1,
  "inserted": 1,
  "build_id": "9f8e7d6c-5b4a-4321-8765-abcdef012345",
  "unregistered": false,
  "rejected": []
}
```

| Outcome | Required SDK behavior |
| --- | --- |
| `202 Accepted` | Remove accepted rows and **remove only the indices listed in `rejected[]`**. Surface a clear diagnostic warning naming each rejected event, code, and message. Never delete rows until a complete `202` reply is parsed. |
| `429 Too Many Requests` (`4290`) | **Keep the entire batch** with unchanged `event_id` values. Wait at least the `Retry-After` header duration (seconds or HTTP-date); if absent, apply exponential backoff with jitter. |
| `5xx` (`500`, `502`, `503`, `504`) or network/timeout error | **Keep the entire batch** on disk with unchanged `event_id` values. Retry using exponential backoff starting at 2 seconds, doubling per failure up to 300 seconds (5 minutes), plus 0–25% random jitter. On retry, the server deduplicates already-committed rows by `event_id` (`inserted: 0`). |
| `403` code `4030` | Unknown `X-App-Id` or `X-Build-Id` for that game. Log a configuration error and pause automatic retries for that misconfigured build rather than retrying until 7-day expiry. |
| `403` code `4033` | Reporting is paused or disabled for this project (for example, a paused school project). Stop sending for the rest of the session. |
| `413` code `4130` | If the batch has more than one event, split it in half and retry. If a single event exceeds 4 KiB, drop that event and emit a warning. |
| `400` (`4000`, `4001`, `4002`) | Malformed JSON, missing `X-App-Id`/`X-Build-Id`, or conflicting `os`/`arch`/`channel` values in one batch. Log the error and drop the malformed batch. |
| `401` (`4010`) | Invalid or revoked `X-Server-Key` on `/api/v1/server/events`, or expired player session on signed-in routes. Stop retrying until credentials refresh. |

## Consent and privacy

SDKs manage four independent consent choices and persist them in the game's user data directory (or local storage on web) so the game does not need to store them separately:

| Choice | Controls |
| --- | --- |
| `crashes` | Native crash reports, minidumps, and `crash` launch events. |
| `errors` | Script error reports and manual `error_event` entries. |
| `performance` | Frame rate, frame time, memory, and load timing metrics. |
| `usage` | Sessions, launch health, built-in gameplay events, custom events, and `install_id` generation. |

Consent rules enforced by every SDK:

1. **Nothing before a choice:** When `require_user_consent` is enabled and no choice is saved yet, the SDK writes **no queue files**, creates **no `install_id`**, and sends **no HTTP requests**.
2. **Saved between runs:** `set_consent(choices)` persists all four choices immediately (in `user://telemetry_consent.json` on Blazium Engine and Godot, or platform user storage on other engines) and emits a consent-changed notification. Calling `set_consent` with a single boolean maps to `usage` for backwards compatibility with older callers.
3. **Declining clears local data:** Setting `usage` to `false` empties the queued usage events, deletes the persisted `install_id`, clears local device counters, and halts usage uploads. Setting `crashes` to `false` clears stored crash markers and pending crash files.
4. **Reset and deletion:** `reset_install_id()` clears the queued usage events, resets local device counters, and replaces or removes the local `install_id`. `delete_my_data()` posts the local `install_id` to `POST https://api.blazium.online/api/v1/public/telemetry/delete` with `X-App-Id` and then clears all local telemetry state (see [Know how your game runs](../telemetry.md#export-or-delete-player-telemetry-by-install-id)).
5. **Schools and child sessions:** Telemetry stays disabled automatically for linked or paused school class projects and child sessions (`X-Child-Session: 1` / `"child_session": true`; see [Know how your game runs](../telemetry.md#school-projects-and-child-sessions)).

## Developer runs and test mode

SDKs automatically detect editor and debug runs and attach top-level batch flags that the ingest service classifies into separate `origin` buckets so studio testing never inflates player counts or build health:

| Top-level batch flag | Classified `origin` | `origin_reason` | When SDK sets it |
| --- | --- | --- | --- |
| `"editor": true` | `developer` | `editor` | Running inside the game engine editor. |
| `"debug_build": true` | `developer` | `debug_build` | Running a debug or development export. |
| `"editor_test": true` | `test` | `setup_test` | Running with SDK test mode enabled. |

In **test mode** (recommended on by default inside the editor):

- Batches carry `"editor_test": true`.
- Events flush immediately rather than waiting 30 seconds or 50 events.
- Every server response and every `rejected[]` row is logged clearly with the event name, error code, and suggested fix (such as registering an unknown custom event name or using a built-in event).

What each SDK does, from the version in the table:

| SDK | Test mode | What it needs |
| --- | --- | --- |
| Unity 2.4.0 | On in the editor, off in builds. The Console shows the answer. | `BlaziumTestMode.GameUid` and `BlaziumTestMode.BuildId` |
| Unreal 2.4.0 | On in the editor, off in packaged games. The Output Log shows the answer. | `TestGameUid` and `TestBuildId` under `[BlaziumGames]` in `Config/DefaultGame.ini` |
| Godot add-on 1.6.0 | On in the editor, off in exported games. The Output panel shows the answer. `test_events_in_editor = false` turns it off. | The game and build that analytics already uses |
| Web SDK 1.3.0 | Off until you call `window.Blazium.godotCall("analytics.configure", { editor_test: true })`. The browser console shows the answer. | The game and build that analytics already uses |

```
[Blazium test] level_1: accepted.
[Blazium test] level_complete: accepted, but level_complete has no field scroe. Did you mean score?
[Blazium test] boss_killed: refused. boss_killed is not registered. Register it at https://blazium.games/edit/<game_uid>/analytics/events, or use a built-in event such as level_complete.
```

### Check events without storing them

Add `"dry_run": true` to a batch for `POST /api/v1/public/events` to check it with the same rules and store nothing. It does not use the game's daily allowance. The answer is a `200` with one row in `results` for each event:

```json
{
  "ok": true,
  "dry_run": true,
  "count": 1,
  "build_id": "<build_id>",
  "unregistered": false,
  "results": [
    {
      "index": 0,
      "event": "level_complete",
      "ok": true,
      "warnings": [
        { "field": "scroe", "reason": "unknown field", "message": "level_complete has no field scroe. Did you mean score?" }
      ]
    }
  ]
}
```

`ok` at the top is `false` when any event would be refused. An accepted event can still have `warnings`. The answer to a stored batch with `"editor_test": true` has the same `results`.

A public client cannot set `"origin": "server"`. Only `/api/v1/server/events` with a valid server key produces `origin: "server"`.

## Routes and compression

### Choosing the right route

| Route | Headers | When to use |
| --- | --- | --- |
| `POST https://api.blazium.online/api/v1/public/events` | `X-App-Id`, `X-Build-Id` | **Default for every game SDK.** Launch health, sessions, built-in game events, registered custom events, and client-writable funnels without requiring player sign-in. Rate limit: 300 req/min per IP, 200,000 events/day per game. |
| `POST https://api.blazium.online/api/v1/server/events` | `X-Server-Key`, `X-Build-Id` (optional `X-App-Id`) | Dedicated servers and developer backends using a secret server key with the `reports` scope. May set `"origin": "player"` when relaying player telemetry. Rate limit: 120 req/min per key. Never ship a server key inside a game client. |
| `POST https://api.blazium.online/api/v1/private/player/progress` | `Authorization: Bearer <token>` | Signed-in player mutations only: achievements, integer stats, rich presence, or funnel steps that must verify the signed-in account. |
| `POST /blazium/progress/write` | Same-origin play cookie | Browser games inside the Blazium [web player](../web-player.md) writing signed-in progress or verified play-session launch batches (`launch_batch: true`, `partial: true`, `kind: "events"`). |

### Gzip compression

SDKs may compress batches larger than 1 KiB with `Content-Encoding: gzip` on `POST /api/v1/public/events` and `POST /api/v1/server/events`. Keep the **unpacked** JSON batch within the **256 KiB** SDK limit. The service enforces a hard **512 KiB (524,288 bytes)** unpacked body limit so compressed payloads cannot expand beyond the request ceiling.

### Error codes

| Code | HTTP | Meaning |
| --- | --- | --- |
| `4000` | 400 | Missing or oversized `X-App-Id` or `X-Build-Id` (>64 chars). |
| `4001` | 400 | Unreadable body or body larger than 512 KiB unpacked. |
| `4002` | 400 | Invalid JSON batch structure or conflicting `os`/`arch`/`channel` values in one batch. |
| `4003` | 503 (partial) / 400 | Transient storage error; retry with unchanged `event_id` values in partial mode. |
| `4010` | 401 | Missing, wrong, or revoked `X-Server-Key` on `/api/v1/server/events`. |
| `4030` | 403 | Unknown `X-App-Id`, unknown `X-Build-Id` for that game, or server key game mismatch. |
| `4033` | 403 | Reporting is paused for this project, or the server key lacks the `reports` scope. |
| `4050` | 405 | Method not allowed; send `POST`. |
| `4130` | 413 (or row-level in `202`) | More than 100 events in a batch, or an individual event exceeds 4,096 bytes. |
| `4158` | 400 (or row-level in `202`) | Invalid event name, disallowed writer, NUL byte, bad `install_id`/`session_id`/`event_id`, out-of-window `client_time`, missing/out-of-range field, >32 fields, or nesting depth >2. |
| `4290` | 429 | Per-IP rate limit or daily per-game event quota reached. Respect `Retry-After`. |
| `5000` / `5001` / `5030` | 500 / 503 | Transient service or schema lookup failure. Keep queued events and retry with backoff. |

## Language and SDK bindings

### Blazium Engine

The built-in `Analytics` singleton provides the full `snake_case` GDScript API (and matching `PascalCase` C# bindings) with native `Dictionary` arguments, typed enums, and main-thread signals (`event_refused(name, reason)`, `session_started`, `consent_changed`):

```gdscript
Analytics.set_consent({"crashes": true, "errors": true, "performance": true, "usage": true})
Analytics.set_global_fields({"difficulty": "hard"})
Analytics.level_start("w1-3", {"world": "forest"})
Analytics.level_complete("w1-3", {"world": "forest", "score": 120, "seconds": 48})
Analytics.currency_spent("gold", 250, {"item_type": "weapon", "item_id": "iron_sword", "balance": 750})
Analytics.purchase("USD", 499, "starter_pack", {"store": "blazium"})
```

- Requires an explicit `application/analytics/app_id` and build ID; never falls back to the project display name.
- Shares `session_id` directly with `CrashReporter` and bug reports.
- Persists consent, install ID, session checkpoint, and the 5 MiB disk queue under `user://analytics/`, sending from a background worker without stalling frames.
- Handles pause/resume lifecycle hooks on Android, iOS, and Web, and marks editor and debug builds automatically (`editor`, `debug_build`, `editor_test`).

### Godot plugin

<<<<<<< Updated upstream
The [games_plugin](https://github.com/blazium-games/games_plugin) addon targets stock Godot 4.1+ and exposes the same `snake_case` methods on the `BlaziumGames` node. Godot 4.1 and 4.2 need addon 1.13.0 or newer:
=======
The [games_plugin](https://github.com/blazium-games/games_plugin) addon works with stock Godot 4.1 and newer (4.1 and 4.2 need addon 1.13.0) and exposes the same `snake_case` methods on the `BlaziumGames` node:
>>>>>>> Stashed changes

```gdscript
blazium.set_consent({"crashes": true, "errors": true, "performance": true, "usage": true})
blazium.level_complete("w1-3", {"score": 120, "seconds": 48})
blazium.item_used("health_potion", "potion", 1)
```

- When running inside Blazium Engine with the native `Analytics` singleton available, the plugin delegates to `Analytics` so events and sessions are never sent twice.
- Sends gameplay and launch events to `POST /api/v1/public/events` using `X-App-Id` and the exported `X-Build-Id` (read from `.blazium-build.yml` or Project Settings) without requiring player sign-in.
- Keeps older method names (`record_event`, `queue_event`, `flush_events`, `record_standard_events`) working as deprecated wrappers, while routing queued events through the persistent disk queue with stable `event_id` values and `partial: true`.
- Uses `/api/v1/private/player/progress` only for signed-in achievements, stats, presence, or explicit player-attributed calls.

### Native SDK, Unity, and Unreal

The native C/C++ library ([Native SDK](../sdk.md)), Unity package ([Unity](../unity.md)), and Unreal plugin ([Engines](../engines.md#unreal)) share the same queue, retry engine, and session lifecycle whether or not [BlaziumLauncher](../storefront/desktop-app.md) is installed:

- **Native C/C++ (`blazium_api_flat.h`):** Appends `BlaziumAPI_TrackEvent(name, fields_json)`, the typed event exports (`BlaziumAPI_LevelStart`, `BlaziumAPI_LevelComplete`, `BlaziumAPI_LevelFail`, `BlaziumAPI_CurrencyEarned`, `BlaziumAPI_CurrencySpent`, `BlaziumAPI_ItemAcquired`, `BlaziumAPI_ItemUsed`, `BlaziumAPI_Purchase`, `BlaziumAPI_AdEvent`, `BlaziumAPI_ErrorEvent`, `BlaziumAPI_Screen`), `BlaziumAPI_SetGlobalFields`, `BlaziumAPI_SetPlayerGroup`, `BlaziumAPI_StartSession`, `BlaziumAPI_EndSession`, `BlaziumAPI_SetConsent`, `BlaziumAPI_FlushEvents`, `BlaziumAPI_ResetInstallId`, and `BlaziumAPI_DeleteMyData` at the end of the flat export table while keeping `BlaziumAPI_RecordEvent` and `BlaziumAPI_RecordStandardEvents` intact.
- **No static default device IDs:** Never send placeholder IDs such as `"sdk"`, `"launcher"`, or `"unity"`. Generate a random 32-char lowercase hex `install_id` per game after usage consent.
- **Launcher and standalone parity:** Standalone games without BlaziumLauncher send directly to `POST /api/v1/public/events` with `X-App-Id` and `X-Build-Id`. With the launcher running, the launcher sends under the game's own app ID and build ID and preserves the queue if the game closes.
- **Unity (`BlaziumAnalytics`):** Exposes `PascalCase` methods that take the extra fields as a JSON object. The `BlaziumAnalyticsSession` component handles start, pause and quit. On Android, iOS, tvOS and macOS, where there is no native library, the package itself sends the events from 2.6.0.

```csharp
BlaziumAnalytics.SetConsent(crashes: true, errors: true, performance: true, usage: true);
BlaziumAnalytics.LevelComplete("w1-3", "{\"score\":120,\"seconds\":48}");
BlaziumAnalytics.Purchase("USD", 499, "starter_pack");
```

- **Unreal (`FBlaziumApi` and Blueprints):** Exposes `PascalCase` C++ methods and Blueprint nodes under `Blazium|Analytics` with automatic lifecycle hooks and browser WebGPU compatibility.

### Web SDK, Phaser, and Defold

Browser and lightweight runtime bindings follow the same API while adapting to browser unload and storage constraints:

- **Web SDK (`window.Blazium.godotCall`):** Use the [analytics helper](./first-event.md#browser-game) with a method name and one object (`track`, `levelStart`, `levelComplete`, `levelFail`, `currencyEarned`, `currencySpent`, `itemAcquired`, `itemUsed`, `purchase`, `ad`, `error`, `screen`, `setGlobalFields`, `setPlayerGroup`, `startSession`, `endSession`, `setConsent`, `flush`, `resetInstallId`, `deleteMyData`).

```js
// After the player has agreed to analytics
await analytics("setConsent", { analytics: true });
await analytics("levelComplete", { level: "w1-3", score: 120, seconds: 48 });
await analytics("screen", { screen: "inventory" });
```

- **Browser persistence and unload delivery:** Queues events in IndexedDB (capped at 5 MiB / 7 days). On `visibilitychange` (`hidden`) and `pagehide`, flushes up to **64 KiB** using `fetch(..., { keepalive: true })` or `navigator.sendBeacon` so an event recorded right before closing the tab is still delivered.
- **Storage-blocked frames:** When a third-party iframe blocks IndexedDB and `localStorage`, send events anonymously (`anonymous: true`, no `install_id`, no disk queue) without throwing errors.
- **Signed-out and embedded plays:** Send directly to `POST /api/v1/public/events` with `X-App-Id` and `X-Build-Id` when playing signed out or embedded; share the play session ID when hosted on `https://<game_uid>.play.blazium.online`.
- **Phaser ([games_phaser](https://github.com/blazium-games/games_phaser)):** Wraps the typed `camelCase` calls with automatic request/event IDs and scene transition helpers (`screen`).
- **Defold (`blazium.games`):** Add the [native extension](../engines.md#defold) to a standard Defold project. Pass event fields as a Lua table. Set `player_accepted_analytics` to the player's choice. Leave it `nil` until they answer.

```lua
blazium.games.configure_analytics({
    app_id = "GAME_UID",
    build_id = "BUILD_UID",
    require_consent = true
})
if type(player_accepted_analytics) == "boolean" then
    blazium.games.set_consent(player_accepted_analytics)
end

-- When the player finishes the level
if player_accepted_analytics == true then
    blazium.games.level_complete({ level = "w1-3", score = 120, seconds = 48 })
    blazium.games.currency_earned({ currency = "gold", amount = 100, balance = 850 })
end
```

## Shared contract tests

Every SDK runs the shared JSON contract vectors in [sdk-event-contract-vectors-v1.json](https://docs.blazium.games/schemas/sdk-event-contract-vectors-v1.json) in CI against a mock HTTP responder or a local test instance of the real ingest handlers. Each vector specifies:

- `preconditions`: consent state, global fields, device counters, runtime flags (`is_editor`, `is_debug_build`, `test_mode`), and network/storage conditions.
- `input`: the SDK call (or sequence of calls) and arguments.
- `expected_request`: exact HTTP method, path, headers, and JSON body (or `null` when zero requests must be sent).
- `mock_response`: exact HTTP status, headers (such as `Retry-After`), and JSON body returned by the service.
- `expected_sdk_outcome`: remaining queue count, preserved `event_id` checks, dropped rejected indices, retry delay bounds, and developer warnings.

The shared vector suite covers:

- Typed calls (`level_complete` with global-field precedence and `attempt` counter, `purchase` in integer cents, `currency_spent` and invalid non-positive amounts, `ad_event`, `error_event`, `screen` -> `ui_action`).
- UTF-8 and escaping (CJK, Cyrillic, Arabic, emoji, escaped quotes and backslashes, literal `\u0000` text vs decoded NUL byte rejection).
- Payload bounds (4 KiB per-event rejection with `4130` alongside valid siblings, 100-event and 256 KiB batch limits).
- Validation in `partial: true` mode (empty event names, wrong field types, out-of-window `client_time`, unregistered custom event names).
- Retry and deduplication (unchanged `event_id` returning `inserted: 0`, `429` honoring `Retry-After`, `500`/`503` exponential backoff without dropping rows, `403` `4030` pausing a misconfigured build, `403` `4033` stopping a paused project).
- Consent enforcement (zero disk writes and zero network traffic before choice, queue clearing and `install_id` deletion on decline).
- Session recovery after an unclean exit, developer origin markers (`editor`, `debug_build`, `editor_test`), offline restart persistence with 5 MiB priority eviction, and `Content-Encoding: gzip` unpacked bounds.
