---
title: Game info
sidebar_position: 5
description: "Reference for chauffeur info and chauffeur builds list: check a deploy key, see what blocks a public listing, and list builds."
---


# Game info

`info` shows the game a deploy key belongs to and what still blocks a public listing, so it is the first command to run in a new CI job. `builds list` lists the game's builds with their files and symbol counts.

## `chauffeur info`

Show the game that owns the deploy key.

Show the game the deploy key belongs to: name, store URL, visibility, listing readiness (what still blocks a public listing), images, build count, channels, and the upload limits the service enforces.

Use it to check a key works before a CI run.

```bash
chauffeur info [flags]
```

```bash
chauffeur info
chauffeur info --json
```

**Output.** Prints the game, store URL, visibility, builds, channels, what still blocks a public listing, images and the upload limits. With `--json`: `{"ok": true, "info": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The deploy key is rejected (exit 2, code 4025).

## `chauffeur builds`

Inspect uploaded builds.

`builds` has one subcommand, `builds list`.

### `chauffeur builds list`

List builds with their files and symbol counts.

List the game's builds, newest first, with their files and how many symbol files each has. Filters are optional and combine.

```text
  --os       windows, macos, linux, android, ios, web, any
  --arch     x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm
  --channel  1-32 lowercase letters, digits, - or _ (stable, beta, ...)
```

```bash
chauffeur builds list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--arch` | text |  | Only this arch: x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm |
| `--channel` | text |  | Only this channel: 1-32 lowercase letters, digits, - or _ (stable, beta, ...) |
| `--os` | text |  | Only this OS: windows, macos, linux, android, ios, web, any |
| `--page` | number | `1` | Page number (1-10000) |
| `--page-size` | number | `20` | Builds per page (1-100) |
| `--version` | text |  | Only this version (exact match) |

```bash
chauffeur builds list
chauffeur builds list --os windows --channel beta
chauffeur builds list --version 1.2.0 --json
```

**Output.** Prints each build with its files and symbol count. With `--json`: `{"ok": true, "builds": [...], "page": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).
