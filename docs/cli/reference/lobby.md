---
title: Scripted lobbies
sidebar_position: 7
description: "Reference for chauffeur lobby: publish a scripted lobby pack, read its status, turn the lobby on, and read analytics and the audit log."
---


# Scripted lobbies

`lobby` publishes the scripted lobby pack for the deploy key's game, turns the lobby on, chooses relay or scripted, and switches TURN. Lobby data, config and secrets are on [Lobby data](./lobby-data.md).

## `chauffeur lobby`

Publish and inspect scripted lobby packs.

`lobby publish`, `lobby list`, `lobby status` and `lobby set` manage the lobby's pack and settings. `lobby data`, `lobby config`, `lobby secret` and `lobby usage` are on the [Lobby data](./lobby-data.md) page. See [Multiplayer](../../multiplayer.md) and [Scripted Lobby scripting](../../scriptable/scripted-lobby-scripting.md).

### `chauffeur lobby publish`

Pack every .lua and .luau file and upload it for this game.

```bash
chauffeur lobby publish --dir <path> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text |  | Required. Directory of .lua and .luau files |
| `--type` | text |  | relay or scripted (optional) |

```bash
chauffeur lobby publish --dir lobby
chauffeur lobby publish --dir lobby --type scripted
```

**Output.** Prints `Published lobby pack <checksum>`. With `--json`: `{"ok": true, "checksum": "...", "data": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The folder holds a script written for another language (`.js`, `.ts`, `.py`, `.gd` and similar) or no `.lua` or `.luau` file (exit 1).

Every `.lua` and `.luau` file under `--dir` is zipped and uploaded. Hidden files and folders and symlinks are skipped. A publish fills `active_checksum` only when it is empty. A later pack stays stored until the owner sets `active_checksum`. `lobby status` shows the checksum and whether it matches the latest pack.

### `chauffeur lobby list`

List lobby packs stored for this game.

```bash
chauffeur lobby list [flags]
```

```bash
chauffeur lobby list
chauffeur lobby list --json
```

**Output.** Prints the packs stored for this game.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby status`

Show the pack the next lobby will load.

```bash
chauffeur lobby status [flags]
```

```bash
chauffeur lobby status
chauffeur lobby status --json
```

**Output.** Prints the pack the next lobby will load, the load result and the plan's lobby limits.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby set`

Turn the lobby on, choose relay or scripted, and switch TURN.

```bash
chauffeur lobby set [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--enabled` | text |  | true or false |
| `--ice` | text |  | true or false |
| `--type` | text |  | relay or scripted |

```bash
chauffeur lobby set --enabled true --type scripted
chauffeur lobby set --ice false
```

**Output.** Prints `lobby enabled <bool> type <type> ice <bool>`. With `--json`: the service's lobby settings object.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** None of `--enabled`, `--type` or `--ice` is passed, or a value is not valid (exit 1). `--enabled` and `--ice` take `true` or `false`; `--type` takes `relay` or `scripted`.

### `chauffeur lobby analytics`

Show how lobbies are used: opens, players, refusals at the plan's caps and TURN use.

```bash
chauffeur lobby analytics [flags]
```

```bash
chauffeur lobby analytics
chauffeur lobby analytics --json
```

**Output.** Prints lobbies opened, peaks, joins, requests turned away at the plan's caps, lobby data use and script use.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby audit`

Show every change made to lobby data, newest first.

```bash
chauffeur lobby audit [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--before` | text |  | The next_before of the previous page, to read older entries |
| `--limit` | number | `50` | Most entries to return, 1 to 200 |

```bash
chauffeur lobby audit --limit 20
chauffeur lobby audit --before <next_before>
```

**Output.** Prints every change to lobby data, newest first. A full page prints `next_before`; pass it to `--before` for older entries.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).
