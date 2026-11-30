---
title: Scripted API
sidebar_position: 9
description: "Reference for chauffeur sapi: create, test, publish, pull and activate Scripted API packs, and read their logs, usage, analytics and audit log."
---


# Scripted API

`sapi` authors and publishes [Scripted API](../../scripted-api.md) packs for the deploy key's game. The commands here take a pack from an empty folder to a live channel: `init` and `feature add` write starter scripts, `validate` and `test` check them locally, `dev` and `publish` upload them, `activate` and `pull` move packs between channels and folders, and `status`, `packs`, `logs`, `usage`, `analytics`, `audit` and `schedules` read what is running.

Stored data, config and secrets, and features have their own pages: [Scripted API data](./scripted-api-data.md), [config and secrets](./scripted-api-config-and-secrets.md) and [features](./scripted-api-features.md).

## `chauffeur sapi`

Publish and manage Scripted API logic for this game.

The Scripted API has to be turned on for the game by its owner first. A deploy key reads and changes what the owner has enabled, but it can never turn a feature on. Authoring guides are in [Scriptable Functionality](../../scriptable/index.md).

### `chauffeur sapi init`

Create a Scripted API pack with the shared helpers and the starter scripts you pick.

```bash
chauffeur sapi init --dir <path> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text |  | Required. Directory to create the pack in |
| `--features` | text | `hub` | Comma separated starter scripts to add: hub, daily, wheel, chests, quests, leaderboards, competitions, economy, lives, meta |
| `--force` | yes/no |  | Overwrite files that already exist |

```bash
chauffeur sapi init --dir sapi
chauffeur sapi init --dir sapi --features hub,daily,wheel
```

**Output.** Prints a `wrote` line for each file it created and a `kept` line for each file that was already there. With `--json`: `{"ok": true, "dir", "written", "skipped", "features"}`.

**Needs.** Nothing. It works offline.

**Fails when.** A name in `--features` is not a known feature, or is a capability that has no starter script, or a path in the pack leaves `--dir` through a symlink (exit 1). A file that already exists is kept, not an error; `--force` overwrites it.

Use `--features none` for the shared helpers only. A feature that needs another one also gets what it needs.

### `chauffeur sapi feature add`

Copy a feature's starter script and tests into the pack. The owner still has to turn the feature on.

```bash
chauffeur sapi feature add <feature>... [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory of the pack |
| `--force` | yes/no |  | Overwrite files that already exist |

```bash
chauffeur sapi feature add daily wheel --dir sapi
chauffeur sapi feature add quests --dir sapi --force
```

**Output.** Prints a `wrote` or `kept` line for each file, in the same format and with the same `--json` object as `sapi init`. Capability names are listed with a reminder to add them to the `uses` list of the scripts that need them.

**Needs.** Nothing. It works offline.

Scaffolding only adds files. Nothing runs until the game owner turns the feature on from the Scripted API page.

### `chauffeur sapi validate`

Check a pack against a plan's limits before publishing.

```bash
chauffeur sapi validate --dir <path> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--binary` | text |  | Path to the games_sapi binary (default: SAPI_BINARY, then PATH) |
| `--dir` | text |  | Required. Directory of .lua and .luau files |
| `--plan` | text | `free` | Plan limits to apply: free, premium or business |

```bash
chauffeur sapi validate --dir sapi
chauffeur sapi validate --dir sapi --plan business
```

**Output.** Without a binary: `ok: N Luau files, B bytes, within the <plan> plan`, and a note that the Luau was not compiled. With `--json`: `{"ok": true, "plan", "files", "bytes", "compiled"}`. With a binary, chauffeur runs it with `--validate` and shows its output.

**Needs.** Nothing for the size check. To also compile the Luau, a `games_sapi` binary you already have, from `--binary`, `SAPI_BINARY` or `PATH`. chauffeur downloads nothing.

**Fails when.** The folder has more files or bytes than the plan allows, `--plan` is not `free`, `premium` or `business`, or `--binary` (or `SAPI_BINARY`) names a file that is missing (exit 1).

### `chauffeur sapi test`

Run the pack's *.test.luau files with the local emulator.

```bash
chauffeur sapi test --dir <path> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--binary` | text |  | Path to the games_sapi binary (default: SAPI_BINARY, then PATH) |
| `--dir` | text |  | Required. Directory of .lua and .luau files |
| `--plan` | text | `free` | Plan limits to apply: free, premium or business |

```bash
chauffeur sapi test --dir sapi
chauffeur sapi test --dir sapi --binary ./games_sapi --plan premium
```

**Output.** Runs the pack's `*.test.luau` files with the binary and shows its output.

**Needs.** A `games_sapi` binary you already have, from `--binary`, `SAPI_BINARY` or `PATH`. chauffeur downloads nothing.

**Fails when.** No binary is found (exit 1).

### `chauffeur sapi dev`

Publish the pack and serve it on a channel of the live game.

Publish the pack and activate it on the named channel of the live game. This changes what that channel serves for players, so name a channel that is meant to run the pack (for example a beta channel). The deploy key must belong to the game.

```bash
chauffeur sapi dev --dir <path> --channel <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Required. Release channel of the live game to publish and serve the pack on |
| `--dir` | text |  | Required. Directory of .lua and .luau files |
| `--plan` | text | `free` | Plan limits to apply: free, premium or business |

```bash
chauffeur sapi dev --dir sapi --channel dev
chauffeur sapi dev --dir sapi --channel beta --plan premium
```

**Output.** Same as `sapi publish --activate`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** `--channel` or `--dir` is missing, the channel name is invalid, or the pack is over the plan's limits (exit 1, nothing sent).

It publishes the pack and serves it on the named channel, so players on that channel get it. Name a beta or dev channel. There is no local emulator; the game's own dev channel is the test environment.

### `chauffeur sapi publish`

Pack every .lua and .luau file and upload it as a Scripted API pack.

```bash
chauffeur sapi publish --dir <path> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--activate` | yes/no |  | Serve the pack on the channel once it validates |
| `--channel` | text |  | Required. Release channel the pack is for |
| `--dir` | text |  | Required. Directory of .lua and .luau files |

```bash
chauffeur sapi publish --dir sapi --channel stable
chauffeur sapi publish --dir sapi --channel beta --activate
```

**Output.** Prints `Published Scripted API pack <short checksum> for <channel> (N files)`, any diagnostics, and then one of: `Channel <name> now serves this pack`, `The pack did not validate, so it was not activated`, `Stored, but not checked: <reason>`, `Not activated` or the command to activate it. With `--json`: `{"ok": true, "checksum": "...", "data": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

Every `.lua` and `.luau` file under `--dir` is zipped and uploaded. Hidden files and folders and symlinks are skipped. Without `--activate` the pack is stored and the output shows the `sapi activate` command to serve it.

### `chauffeur sapi pull`

Download a stored pack (default: the one running on the channel) and unpack it for editing.

```bash
chauffeur sapi pull [checksum|active|latest] --dir <path> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text | `stable` | Release channel for active or latest |
| `--dir` | text |  | Required. Directory to unpack into |
| `--force` | yes/no |  | Overwrite files that differ from the pack |

```bash
chauffeur sapi pull --dir sapi
chauffeur sapi pull latest --dir sapi --channel beta
chauffeur sapi pull <checksum> --dir sapi --force
```

**Output.** Unpacks a stored pack into `--dir` and prints `Pulled pack <checksum> into <dir> (N files)`. With `--json`: `{"ok": true, "checksum", "dir", "files"}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

The argument is a 64-character checksum from `sapi packs`, `active` (the pack running on the channel) or `latest`; the default is `active`. A local file that differs from the pack is kept unless `--force` is given, and a path that would leave `--dir` through a symlink is refused.

### `chauffeur sapi status`

Show settings, active packs per channel and the plan's limits.

```bash
chauffeur sapi status [flags]
```

```bash
chauffeur sapi status
chauffeur sapi status --json
```

**Output.** Prints settings, the active pack per channel and the plan's limits.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi packs`

List stored Scripted API packs.

```bash
chauffeur sapi packs [flags]
```

```bash
chauffeur sapi packs
chauffeur sapi packs --json
```

**Output.** Prints the stored packs with their checksums.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi activate`

Serve a stored pack on a channel (pass "none" to stop the channel).

```bash
chauffeur sapi activate <checksum> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Required. Release channel to serve the pack on |

```bash
chauffeur sapi activate <checksum> --channel beta
chauffeur sapi activate none --channel beta
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

Pass `none` instead of a checksum to stop the channel serving a pack. To roll back, activate an older checksum from `sapi packs`.

### `chauffeur sapi logs`

Read recent script logs.

```bash
chauffeur sapi logs [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Only this channel |
| `--cursor` | text |  | Continue from the next_cursor a full page printed (older lines) |
| `--level` | text |  | debug, info, warn or error |
| `--limit` | number | `200` | Most lines to return |
| `--logic` | text |  | Only this logic |
| `--request-id` | text |  | Only lines for one request |
| `--since` | text |  | Only lines after this: a time (RFC 3339 or Unix ms) or how long ago (30m, 2h, 7d) |
| `--until` | text |  | Only lines up to this: a time (RFC 3339 or Unix ms) or how long ago (30m, 2h, 7d) |

```bash
chauffeur sapi logs --level error --since 2h
chauffeur sapi logs --logic daily_claim --channel beta --limit 50
chauffeur sapi logs --request-id req_123
```

**Output.** Prints stored script logs. A full page prints a `next_cursor`; pass it to `--cursor` for older lines.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

`--since` and `--until` take a time (RFC 3339 or Unix milliseconds) or how long ago (`30m`, `2h`, `7d`).

### `chauffeur sapi usage`

Show stored data against the plan's limits.

```bash
chauffeur sapi usage [flags]
```

```bash
chauffeur sapi usage
chauffeur sapi usage --json
```

**Output.** Prints stored data against the plan, and whether writes are blocked.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi analytics`

Show how the Scripted API is used: calls, errors, refusals and latency.

```bash
chauffeur sapi analytics [flags]
```

```bash
chauffeur sapi analytics
chauffeur sapi analytics --json
```

**Output.** Prints calls, errors, refusals and latency by logic and by day.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi audit`

Show every change made to the Scripted API, newest first.

```bash
chauffeur sapi audit [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--before` | text |  | The next_before of the previous page, to read older entries |
| `--limit` | number | `50` | Most entries to return, 1 to 200 |

```bash
chauffeur sapi audit --limit 20
chauffeur sapi audit --before <next_before>
```

**Output.** Prints every change made to the Scripted API, newest first. A full page prints `next_before`; pass it to `--before`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi schedules`

List scheduled logic and recent runs.

```bash
chauffeur sapi schedules [flags]
```

```bash
chauffeur sapi schedules
chauffeur sapi schedules --json
```

**Output.** Prints scheduled logic and recent runs.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi schedules run`

Run a scheduled logic now.

```bash
chauffeur sapi schedules run <logic> [flags]
```

```bash
chauffeur sapi schedules run daily_reset
```

**Output.** Runs the scheduled logic now and prints the result.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).
