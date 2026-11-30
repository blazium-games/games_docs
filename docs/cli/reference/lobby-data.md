---
title: Lobby data, config and secrets
sidebar_position: 8
description: "Reference for chauffeur lobby data, config, secret and usage: read and change the stored data, remote config and write-only secrets of a scripted lobby."
---


# Lobby data, config and secrets

These commands manage the data a scripted lobby reads and writes. Every command here needs the game's [deploy key](../authentication.md). They take the [global flags](../index.md#global-flags).

## `chauffeur lobby data`

Read and change stored lobby data (separate from the Scripted API's data).

Lobby data is a separate store from `chauffeur sapi data`. It works on every plan; Grow and Scale raise the quota (see [Lobby limits](../../plans.md#lobby-limits)). The scope decides which flags apply: `global` takes none, `channel` takes `--channel`, `user` takes `--user`, and `lobby` takes `--lobby`.

### `chauffeur lobby data list`

List keys in a scope.

```bash
chauffeur lobby data list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--limit` | number | `50` | Most keys to return |
| `--lobby` | text |  | Lobby id for the lobby scope |
| `--prefix` | text |  | Only keys starting with this |
| `--scope` | text | `global` | global, channel, user or lobby |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur lobby data list --scope channel --channel stable --prefix season:
chauffeur lobby data list --limit 200 --json
```

**Output.** Prints the keys in the scope, up to `--limit`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby data get`

Print one stored value.

```bash
chauffeur lobby data get <key> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--lobby` | text |  | Lobby id for the lobby scope |
| `--scope` | text | `global` | global, channel, user or lobby |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur lobby data get best_time --scope user --user 5f1c2d3e-0000-4000-8000-000000000000
```

**Output.** Prints one value as indented JSON. With `--json`, the whole item (`key`, `value` and the rest) as one object.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** No value is stored under the key (exit 2, code 4040).

### `chauffeur lobby data set`

Store a value (plain text is stored as a string).

```bash
chauffeur lobby data set <key> <json value> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--lobby` | text |  | Lobby id for the lobby scope |
| `--scope` | text | `global` | global, channel, user or lobby |
| `--ttl` | number |  | Seconds until the value expires (0 keeps it) |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur lobby data set motd '"hello"' --scope global
chauffeur lobby data set cooldown 30 --scope user --user 5f1c2d3e-0000-4000-8000-000000000000 --ttl 3600
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

A value that is not valid JSON is stored as a string. Quote JSON strings for the shell: `'"hello"'`. `--ttl` is in seconds; `0` keeps the value.

### `chauffeur lobby data delete`

Delete one stored value.

```bash
chauffeur lobby data delete <key> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--lobby` | text |  | Lobby id for the lobby scope |
| `--scope` | text | `global` | global, channel, user or lobby |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur lobby data delete round --scope lobby --lobby lobby_123
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby data export`

Write every key in a scope as JSON (to --out or stdout).

```bash
chauffeur lobby data export [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for the channel scope |
| `--lobby` | text |  | Lobby id for the lobby scope |
| `--out` | text | `stdout` | File to write |
| `--prefix` | text |  | Only keys starting with this |
| `--scope` | text | `global` | global, channel, user or lobby |
| `--user` | text |  | User id for the user scope |

```bash
chauffeur lobby data export --scope global --out lobby-data.json
chauffeur lobby data export --scope channel --channel beta --prefix season:
```

**Output.** Writes every key in the scope as JSON, to `--out` or stdout.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby data reset`

Delete many stored values at once (use --dry-run to count first).

Deletes every key in a scope, or only the keys that start with --prefix. With --scope channel and no --channel it covers every channel; with --scope user and no --user it covers every player; --scope lobby needs --lobby. --dry-run only counts what would be removed. --confirm must be this game's id. The whole-game purge is not available here; use the dashboard or MCP.

```bash
chauffeur lobby data reset --scope global|channel|user|lobby --confirm <game id> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Only this release channel (channel scope) |
| `--confirm` | text |  | Required. This game's id |
| `--dry-run` | yes/no |  | Count what would be removed and change nothing |
| `--lobby` | text |  | The lobby to clear (lobby scope) |
| `--prefix` | text |  | Only keys starting with this |
| `--scope` | text |  | Required. global, channel, user or lobby |
| `--user` | text |  | Only this player (user scope) |

```bash
chauffeur lobby data reset --scope lobby --lobby lobby_123 --dry-run --confirm <game id>
chauffeur lobby data reset --scope global --prefix season: --confirm <game id>
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** `--scope` or `--confirm` is missing, `--confirm` is not this game's id, or `--scope lobby` has no `--lobby` (exit 1). A deploy key cannot delete all of a game's data; do that on the website or through MCP.

## `chauffeur lobby config`

Read and change lobby remote config values.

Remote config values are read by lobby scripts with `config.get`. A `--public` value can also be read by game clients.

### `chauffeur lobby config get`

List lobby config values.

```bash
chauffeur lobby config get [flags]
```

```bash
chauffeur lobby config get
chauffeur lobby config get --json
```

**Output.** Prints every config value and whether it is public.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby config set`

Set a lobby config value (plain text is stored as a string).

```bash
chauffeur lobby config set <name> <json value> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |
| `--public` | yes/no |  | Let game clients read this value |

```bash
chauffeur lobby config set motd '"Welcome"' --public
chauffeur lobby config set max_party 4 --channel beta
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

A value that is not valid JSON is stored as a string. With no `--channel` the value applies to every channel.

### `chauffeur lobby config delete`

Delete a lobby config value.

```bash
chauffeur lobby config delete <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |

```bash
chauffeur lobby config delete motd --channel beta
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

## `chauffeur lobby secret`

Store write-only secrets for lobby scripts.

Secrets are write-only: no command prints a value after it is stored. Scripts read them with `secrets.get`.

### `chauffeur lobby secret list`

List lobby secret names (values are never shown).

```bash
chauffeur lobby secret list [flags]
```

```bash
chauffeur lobby secret list
```

**Output.** Prints secret names only.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur lobby secret set`

Store a lobby secret; the value is read from stdin or --from-file.

```bash
chauffeur lobby secret set <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |
| `--from-file` | text |  | Read the value from this file instead of stdin |

```bash
printf '%s' "$SHOP_SECRET" | chauffeur lobby secret set shop_hook
chauffeur --secret-stdin lobby secret set shop_hook --from-file shop-secret.txt
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

The value is read from stdin unless `--from-file` is given. When the deploy secret also comes from stdin (`--secret-stdin`), pass the value with `--from-file`. A value is at most 16 KiB.

### `chauffeur lobby secret delete`

Delete a lobby secret.

```bash
chauffeur lobby secret delete <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |

```bash
chauffeur lobby secret delete shop_hook
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

## `chauffeur lobby usage`

Show stored lobby data against the plan's limits.

```bash
chauffeur lobby usage [flags]
```

```bash
chauffeur lobby usage
chauffeur lobby usage --json
```

**Output.** Prints stored lobby data against the plan's limits.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).
