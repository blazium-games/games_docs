---
slug: /progress
title: Progress, allowed events, and presence
sidebar_label: Progress
sidebar_position: 8
description: Achievements, integer stats, allowed events (legacy funnels list), rich presence, and who is allowed to write them.
---

# Progress, allowed events, and presence

Each achievement, stat, and allowed event (formerly called a funnel event) names the writers that may change it. A call is refused when the caller's role is not in that list. An empty writer list refuses every write. A new definition defaults to `client`.

| Writer | Who it is |
|---|---|
| `client` | The logged-in player, through the SDK, the Godot plugin, or the engine host. Can only write that player. |
| `game_server` | The studio's official dedicated server, using a game server key. May name any player who owns the game. |
| `private_server` | A community server, using a key with that role. Same ownership check, and only definitions that list this role. |
| `scripted_lobby` | The published Luau pack running on the lobby host, for a player seated in that lobby. |
| `scripted_api` | The game's [Scripted API](./scripted-api.md) logic, through `progress.unlock`, `progress.stat`, and `progress.event`, for the player the logic names. |

Removing `client` stops a modified client from granting the stat. The game server key is not the deploy key and not an anticheat key. The secret is returned once. A key acts for the game only while **Act for the game** is ticked on **Edit -> Server keys**. **Send reports** is a separate right, for [crashes, events and bug reports from your server](./crash-reporting.md#send-reports-from-your-own-server).

`GET /api/v1/server/progress?user_uid=` uses the same key (`X-Server-Key` or `Bearer bgs_…`). The player must own the game. The body matches the player read: `achievements` (`slug`, `name`, `unlocked_at`) and `stats` (`slug`, `name`, `value`). A missing player and a player who does not own the game are refused the same way as a write. This read has its own limit, separate from the 120 writes a minute. The SDK method is `BlaziumAPI_ServerProgressRead(server_key, user_uid)`. The Godot plugin method is `server_progress(server_key, user_uid)`.

## Steam

On the **Progress** tab of a game or application, **Pull from Steam** copies published achievement names and integer stats into these lists. Steam auth verification has to be on, with an app id and a stored Web API key. **Push to Steam** and **Two-way sync** stay unavailable, because Steam publishes achievement and stat definitions only on the Steamworks site. Float and average-rate stats are skipped. A definition that exists only here stays, and player unlocks and stat values are not removed. Funnels and presence are not on Steam's list.

The same copy runs when **Achievements and integer stats** is ticked on a Steam import or resync. See [Import from Steam](./steam-import.md).

## Ownership

`GET /api/v1/private/games/{id}/ownership` answers the signed-in session.

- `owned`, `alpha_access`, and `beta_access` match the license. Each access flag is that channel only.
- `owns_edition` is true when `?edition=` is a SKU slug or kind the player owns, or a lower edition in the existing upgrade order.
- `?listing=` answers a second listing used as DLC. There is no separate DLC relation.

The SDK method is `BlaziumUser()->Ownership(edition, listing)`. The Godot plugin method is `ownership(edition, listing_uid)`.

## Achievements and stats

An achievement unlocks once. A stat is an integer with op `set`, `add`, or `max`. A game can have 100 achievements and 50 stats.

The store page lists the definitions. The library shows that player's unlocks and stat values. A game reads the same rows with `GET /api/v1/private/player/progress?game_id=`. The Godot plugin method is `progress()`. The SDK method is `BlaziumAPI_Progress()`. Unity and Unreal call `Progress()` on the user binding. The answer has `achievements` (`slug`, `name`, `unlocked_at`) and `stats` (`slug`, `name`, `value`).

## Funnels

**Allowed events and writers (legacy name: funnels).** This list sets which custom event names and writers are accepted by the progress routes — available on **every plan** (including Free). To follow players through multi-step ordered conversion funnels, see [Ordered funnels](./analytics/funnels.md). A name starts with a letter and has 1 to 64 lowercase letters, digits and `_`. A game can have 50 of them. The names of launch events and connection events are taken. Legacy routes (`/games/{id}/funnels`), `progress.yml`'s `funnels:` key, and the `get_funnels` / `set_funnels` MCP tools stay working unchanged.

`session_start`, `session_end`, `boot_ok`, `first_input`, `quit`, and `crash` stay on `POST /api/v1/public/events` with `X-App-Id` and `X-Build-Id`. `RecordStandardEvents` in the native SDK, Unity, and Unreal sends `session_start` only. A browser build of Unity or Unreal sends it through the play page instead, without a player or device id. They describe a player's install, and `boot_ok` needs an install ID, so a dedicated server records its own steps as allowed events instead.

A signed-in client, a server key or the scripted lobby can also record events on the progress routes. There, every name must be an allowed event, and other names are refused. `POST /api/v1/public/events` takes more: [built-in events](./analytics/events.md) such as `level_complete` need no setup, and names you registered as [custom events](./custom-events.md) work too. In a browser build, Unity and Unreal can add fields: `RecordEvent("level_complete", "{\"score\":1200}")`. `get_game_analytics` adds an `events` block for allowed events: count, unique devices, and totals by day and build. Pass `build` to limit it. `complete` is `false`, with a `reason`, when the totals could not be worked out. To give an event fields and see their results, register it as a [custom event](./custom-events.md). Visitor and download numbers stay as they are. For built-in game events, typed SDK calls, sessions, and delivery rules on `POST /api/v1/public/events`, see [Unified SDK event API](./analytics/sdk-event-api.md).

## Rich presence

Friends see a status of at most 40 characters beside the game name, and the lobby id the lobby API already returns. It is hidden when activity sharing is off. `presence_writers` defaults to `client`.

A single-player game sets its own status with `set_presence(status)` on the Godot plugin and `BlaziumAPI_SetPresence` on the SDK. Unity and Unreal call `SetPresence`. That call is allowed only when `presence_writers` includes `client`. It does not send a lobby signature.

A scripted lobby does not write presence. `lobby:set_presence(user, status)` notifies that player's connection. The lobby host signs that notice. The launcher, the engine host, or the Godot plugin applies it only when the signature is present and `presence_writers` includes `scripted_lobby`. A client cannot claim the scripted lobby writer by itself.

The Godot plugin also writes as an official server with `server_unlock_achievement`, `server_set_stat`, and `server_record_event`, and reads one owner with `server_progress(server_key, user_uid)`, using the same server key as the SDK. Those calls do not set presence.

## Scripted lobby

The pack calls these on `lobby`. The host performs them. The user must be seated in that lobby.

- `unlock_achievement(user, slug)`
- `set_stat(user, slug, value)`
- `record_event(user, name, fields)`
- `analytics(name)` reads count, unique devices, and the daily totals for one event that lists `scripted_lobby`. An optional build filter uses the same shape. It does not return visitor or download analytics.
- `set_presence(user, status)` only notifies that player.

## MCP and the progress file

These developer tools replace a whole list. Set calls need `mcp:catalog.write`.

`get_achievements`, `set_achievements`, `get_stats`, `set_stats`, `get_funnels`, `set_funnels`, `get_presence_writers`, `set_presence_writers`, `list_server_keys`, `request_server_key`, `revoke_server_key`.

`chauffeur` reads and replaces the same lists. `progress show` uses the deploy key. `progress apply` needs a [developer login](./cli/authentication.md#developer-login), because a deploy key cannot change these lists. A section that is present replaces that list. A section that is absent is left as it is. Server keys stay on MCP and the private API.

```bash
chauffeur progress show
export BLAZIUM_BEARER_TOKEN=...   # an API key with mcp:catalog.write, or a login token
chauffeur progress apply --game <game_uid> --file progress.yml
```

```yaml
spec: progress
achievements:
  - slug: first_win
    name: First win
    writers: [client, game_server]
stats:
  - slug: score
    name: Score
    op: max
    writers: [client]
funnels:
  - name: level_complete
    writers: [client, scripted_lobby]
presence_writers: [client, scripted_lobby]
```
