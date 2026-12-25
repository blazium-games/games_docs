---
title: Remote config
sidebar_position: 41
description: "Reference for chauffeur config: pull, push, publish, roll back, and inspect version history for game remote configuration."
---

# Remote config

Read, push, publish, and roll back a game's remote configuration from CI or the command line using a project [deploy key](../authentication.md).

Files passed to `chauffeur config push` may be JSON or YAML containing either a top-level `settings` array or a bare array of setting objects.

## `chauffeur config`

**Needs.** A game [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`).

### `chauffeur config pull`

Pull current remote config settings (draft by default, or the published live snapshot with `--live`).

```bash
chauffeur config pull
chauffeur config pull --live --out remote-config.json
```

| Flag | Type | Default | Meaning |
|------|------|---------|---------|
| `--live` | bool | `false` | Pull the published live snapshot instead of the current draft |
| `--out`, `-o` | string | | Write pulled settings to a JSON or YAML file instead of stdout |

### `chauffeur config push`

Push remote config settings from a JSON or YAML file.

```bash
chauffeur config push --file remote-config.json --dry-run
chauffeur config push --file remote-config.json --publish --note "Winter event"
```

| Flag | Type | Default | Meaning |
|------|------|---------|---------|
| `--file`, `-f` | string | *(required)* | Path to a JSON or YAML remote config file |
| `--dry-run` | bool | `false` | Validate and preview changes without saving or publishing |
| `--publish` | bool | `false` | Publish the pushed settings immediately instead of saving only a draft |
| `--note` | string | | Optional note recorded in version history when publishing |

### `chauffeur config publish`

Publish the saved remote config draft to players.

```bash
chauffeur config publish --dry-run
chauffeur config publish --note "Release 1.2 tuning"
```

| Flag | Type | Default | Meaning |
|------|------|---------|---------|
| `--dry-run` | bool | `false` | Preview what publishing the current draft would change |
| `--note` | string | | Optional note recorded in version history |

### `chauffeur config rollback`

Roll back live remote config to the previous version in one step, or restore a specific historical version with `--version`.

```bash
chauffeur config rollback
chauffeur config rollback --version 2 --note "Revert holiday promo"
```

| Flag | Type | Default | Meaning |
|------|------|---------|---------|
| `--dry-run` | bool | `false` | Preview what rolling back would change without publishing |
| `--note` | string | | Optional note recorded in version history |
| `--version` | int | `0` | Specific historical version number to restore (defaults to the previous version) |

### `chauffeur config history`

List published remote config versions.

```bash
chauffeur config history
chauffeur config history --limit 10 --json
```

| Flag | Type | Default | Meaning |
|------|------|---------|---------|
| `--limit` | int | `20` | Maximum versions to return, 1 to 50 |
