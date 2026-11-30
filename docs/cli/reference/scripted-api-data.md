---
title: Scripted API data
sidebar_position: 10
description: "Reference for chauffeur sapi data: list, read, write, delete, export, import, copy and reset the data a Scripted API script stores."
---


# Scripted API data

`sapi data` reads and changes the data Scripted API scripts store. Data lives in a scope: `global`, `channel` or `user`. These commands need the game's [deploy key](../authentication.md). Lobby scripts use a separate store; see [Lobby data](./lobby-data.md).

## `chauffeur sapi data`

Read and change stored script data.

The scope decides which flags apply: `global` takes none, `channel` takes `--channel` (default `stable`), and `user` takes `--user`. A value that is not valid JSON is stored as a string, so quote JSON strings for the shell: `'"hello"'`.

### `chauffeur sapi data list`

List keys in a scope.

```bash
chauffeur sapi data list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--limit` | number | `50` | Most keys to return |
| `--prefix` | text |  | Only keys starting with this |
| `--scope` | text | `global` | global, channel or user |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur sapi data list --scope channel --channel stable --prefix season:
chauffeur sapi data list --limit 200 --json
```

**Output.** Prints the keys in the scope, up to `--limit`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi data get`

Print one stored value.

```bash
chauffeur sapi data get <key> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--scope` | text | `global` | global, channel or user |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur sapi data get best --scope user --user 5f1c2d3e-0000-4000-8000-000000000000
```

**Output.** Prints one value.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi data set`

Store a value (plain text is stored as a string).

```bash
chauffeur sapi data set <key> <json value> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--scope` | text | `global` | global, channel or user |
| `--ttl` | number |  | Seconds until the value expires (0 keeps it) |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur sapi data set motd '"hello"' --scope global
chauffeur sapi data set cooldown 30 --scope user --user 5f1c2d3e-0000-4000-8000-000000000000 --ttl 3600
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

`--ttl` is in seconds; `0` keeps the value.

### `chauffeur sapi data delete`

Delete one stored value.

```bash
chauffeur sapi data delete <key> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--scope` | text | `global` | global, channel or user |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur sapi data delete best --scope user --user 5f1c2d3e-0000-4000-8000-000000000000
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi data export`

Write every key in a scope as JSON (to --out or stdout).

```bash
chauffeur sapi data export [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--out` | text | `stdout` | File to write |
| `--prefix` | text |  | Only keys starting with this |
| `--scope` | text | `global` | global, channel or user |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur sapi data export --scope global --out data.json
chauffeur sapi data export --scope channel --channel beta --prefix season:
```

**Output.** Writes every key in the scope as JSON, to `--out` or stdout.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi data import`

Store every \{key, value\} in a JSON file made by export.

```bash
chauffeur sapi data import <file> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--scope` | text | `global` | global, channel or user |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur sapi data import data.json --scope global
chauffeur sapi data import data.json --scope channel --channel beta
```

**Output.** Stores every `{key, value}` in a file made by `export`. With `--json`: `{"ok": true, "stored": N}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi data copy`

Copy every key in one channel's data into another channel.

```bash
chauffeur sapi data copy --channel <from> --to <to> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Channel to copy from |
| `--prefix` | text |  | Only keys starting with this |
| `--to` | text |  | Channel to copy into |

```bash
chauffeur sapi data copy --channel stable --to beta
chauffeur sapi data copy --channel stable --to beta --prefix season:
```

**Output.** Copies every key in one channel into another. With `--json`: `{"ok": true, "copied": N}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi data reset`

Delete many stored values at once (use --dry-run to count first).

Deletes every key in a scope, or only the keys that start with --prefix. With --scope channel and no --channel it covers every channel; with --scope user and no --user it covers every player. --dry-run only counts what would be removed. --confirm must be this game's id. The whole-game purge is not available here; use the dashboard or MCP.

```bash
chauffeur sapi data reset --scope global|channel|user --confirm <game id> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Only this release channel (channel scope) |
| `--confirm` | text |  | Required. This game's id |
| `--dry-run` | yes/no |  | Count what would be removed and change nothing |
| `--prefix` | text |  | Only keys starting with this |
| `--scope` | text |  | Required. global, channel or user |
| `--user` | text |  | Only this player (user scope) |

```bash
chauffeur sapi data reset --scope channel --channel beta --dry-run --confirm <game id>
chauffeur sapi data reset --scope global --prefix season: --confirm <game id>
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** `--scope` or `--confirm` is missing, or `--confirm` is not this game's id. A deploy key cannot delete all of a game's data; do that on the website or through MCP.

`--dry-run` counts what would be removed and changes nothing; run it first. With `--scope channel` and no `--channel` it covers every channel; with `--scope user` and no `--user` it covers every player.
