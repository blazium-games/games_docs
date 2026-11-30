---
title: Scripted API
sidebar_position: 9
description: "Reference for chauffeur sapi: create, test, publish, pull and activate Scripted API packs, add custom endpoints and features, call a live endpoint, and read logs, usage, analytics and the audit log."
---


# Scripted API

`sapi` authors and publishes [Scripted API](../../scripted-api.md) packs for the deploy key's game. The commands here take a pack from an empty folder to a live channel: `init`, `feature add` and `logic add` write scripts (a feature's starter, or your own custom endpoint), `logics` lists them, `call` sends one request to a live endpoint, `validate` and `test` check them locally, `dev` and `publish` upload them, `activate` and `pull` move packs between channels and folders, and `status`, `packs`, `logs`, `usage`, `analytics`, `audit` and `schedules` read what is running.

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

### `chauffeur sapi logic`

Add custom endpoints to a Scripted API pack.

A custom endpoint is one of your own routes, as opposed to a feature that the owner switches on and off. `logic add` is the only subcommand.

#### `chauffeur sapi logic add`

Create a custom endpoint and its test in the pack.

A custom endpoint is a logic file of your own, such as `craft.luau`. It is a route at `/v1/{game_uid}/craft` that you write, as opposed to a feature such as `daily`, which the owner switches on and off. The Scripted API itself being enabled is all a custom endpoint needs. [Custom endpoints and features in one pack](../../scripted-api.md#custom-endpoints-and-features-in-one-pack) says which to use.

`logic add` writes `<name>.luau` and `<name>.test.luau` built on the shared router (so you can add actions), and copies the `lib/` helpers in if the pack has none. Nothing is uploaded: run `chauffeur sapi test`, then `chauffeur sapi publish`.

```bash
chauffeur sapi logic add <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--auth` | text | `user` | Who may call it: anonymous, user, service or signed |
| `--dir` | text | `.` | Directory of the pack |
| `--force` | yes/no |  | Overwrite files that already exist |
| `--methods` | text | `GET,POST` | Comma separated HTTP methods: GET, POST, PUT, PATCH, DELETE |
| `--schedule` | text |  | Make it a scheduled job: a five-field UTC cron expression such as "0 3 * * *" |

```bash
chauffeur sapi logic add craft --dir sapi
chauffeur sapi logic add webhook --auth signed --methods POST --dir sapi
chauffeur sapi logic add nightly_cleanup --schedule "0 3 * * *" --dir sapi
```

**Output.** Prints a `wrote` or `kept` line for each file, then the commands to run next. With `--json`: `{"ok": true, "dir", "logic", "auth", "methods", "schedule", "written", "skipped"}`.

**Needs.** Nothing. It works offline.

**Fails when.** The name is not 1-64 lowercase letters, digits, `_` or `-`, or is `lib` (exit 1). The name is a feature id such as `daily` or `wheel` (exit 1): the file of a feature is switched on and off by that feature, so use [`sapi feature add`](#chauffeur-sapi-feature-add). `--auth` is not one of the four values, a method is not an HTTP verb, or `--schedule` is not a five-field cron (exit 1). A file that already exists is kept; `--force` overwrites it.

An `--auth signed` endpoint reads its signing secret from `<name>_hook` (a `-` in the name becomes `_`): store it with `chauffeur sapi secret set <name>_hook`. A `--schedule` job gets auth `service` and method `POST`, and runs on the stable channel in UTC; run it by hand with [`sapi schedules run`](#chauffeur-sapi-schedules-run).

### `chauffeur sapi logics`

List the logic files of a pack: custom endpoints, features and schedules.

List the top-level logic files of a pack with their auth, methods and schedule, read from the manifest as text (nothing is run). A file named after a feature (daily, wheel, ...) is marked as that feature: it is switched on and off by the feature, not by the Scripted API as a whole.

```bash
chauffeur sapi logics [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory of the pack |

```bash
chauffeur sapi logics
chauffeur sapi logics --dir sapi --json
```

**Output.** Prints one line per file: name, kind (`custom`, `feature` or `scheduled`), auth, methods, schedule and whether a `.test.luau` exists. With `--json`: `{"ok": true, "dir", "logics": [{"name", "kind", "feature", "auth", "methods", "schedule", "description", "test", "file"}]}`.

**Needs.** Nothing. It works offline.

**Fails when.** `--dir` is not a readable directory (exit 1).

`validate`, `publish` and `dev` also print a note when a top-level file is named like a feature but is not that feature's starter: it is gated by the feature, so the owner has to turn the feature on for it to run.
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

### `chauffeur sapi call`

Call a live Scripted API endpoint as a game server.

Send one request to the game's live Scripted API as a game server (the service caller), for smoke tests and automation. The answer is printed; with --json it is one object with the status and the parsed body. A 4xx or 5xx answer exits 2, a network failure exits 3.

The server key is read from `BLAZIUM_SAPI_KEY` or, with `--sapi-key-stdin`, from the first line of stdin. It is never accepted as a flag value, never printed, and sent only to the Scripted API host. Redirects are not followed.

The game is the one that owns the deploy key; pass `--game <uid>` to skip that lookup and use no deploy key. The base URL is `https://sapi.blazium.online/v1`; `BLAZIUM_SAPI_URL` overrides it (https, or localhost for a local server).

Without `--method` the call is a GET, or a POST when it has a body. Use `--idempotency-key` on POSTs a retry might repeat.

```bash
chauffeur sapi call <logic>[/action][?query] [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--body` | text |  | JSON request body (up to 1 MiB) |
| `--body-file` | text |  | Read the JSON request body from this file |
| `--channel` | text |  | Release channel to call, such as beta (default stable) |
| `--game` | text |  | Game uid to call; skips the deploy-key lookup |
| `--idempotency-key` | text |  | Idempotency-Key header, so a retried POST runs once |
| `--method` | text |  | GET, POST, PUT, PATCH or DELETE (default GET, or POST with a body) |
| `--sapi-key-stdin` | yes/no |  | Read the server key from the first line of stdin |
| `--timeout` | duration | `30s` | How long to wait for the answer (1s to 5m) |
| `--user` | text |  | Act for this player id (X-Sapi-User); a service call otherwise |

```bash
chauffeur sapi call craft
chauffeur sapi call daily/status --user player-42 --channel beta
chauffeur sapi call craft/make --body '{"item":"sword"}' --idempotency-key craft-42-1 --json
printf '%s' "$KEY" | chauffeur sapi call craft --game 8d1f... --sapi-key-stdin
```

**Output.** Prints the answer body. With `--json`: `{"ok": true, "status": 200, "body": {...}}`. A 4xx or 5xx answer is an error carrying the logic's own error key and message.

**Needs.** A [game server key](../../scripted-api.md#who-can-call) (`BLAZIUM_SAPI_KEY`). The deploy key is only used to find the game, and not at all with `--game`. The key is checked for this game by the Scripted API, and the call counts as a real request in [analytics](#chauffeur-sapi-analytics) and quotas.

**Fails when.** The body is not valid JSON, is over 1 MiB, or is sent with GET or DELETE; the logic name, channel, user or idempotency key is malformed (exit 1). The server key is missing (exit 1). The endpoint answers with an error (exit 2) or does not answer (exit 3).