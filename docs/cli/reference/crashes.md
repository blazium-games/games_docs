---
title: Crashes
sidebar_position: 6.5
description: "Reference for chauffeur crashes: list crash reports and groups, and save a crash's dump, log, stack trace and metadata for local debugging or CI."
---


# Crashes

`crashes` reads the crash reports players' games sent for the deploy key's game, and saves their dumps, logs and stack traces. It is the terminal path for the data the website shows on the game's **Crashes** page. The guide is [Crash reporting](../../crash-reporting.md); symbols for a build are pulled with [`builds symbols pull`](./game-info.md#chauffeur-builds-symbols-pull).

- You can read crash reports from the plan's history window: 45 days on Free, 1 year on Grow and 5 years on Scale. An older crash answers `404`. It is not deleted: a bigger plan shows it again, for up to 5 years.
- A dump is a raw minidump. It can hold memory from a player's machine, so keep it private. chauffeur writes it with mode 0600.
- Downloads are streamed to `<file>.part`, resumed with a `Range` request after a dropped connection, and renamed into place only when complete. `--max-size` caps one file (default `2GiB`). Progress goes to stderr and is silenced by `--quiet` or `--json`.
- The deploy key goes to the API host only. The storage links the service hands out are short-lived and sent no key.
- The service allows each game 300 downloads a minute through a deploy key.

## `chauffeur crashes`

List and pull crash reports for the deploy key's game.

List the crash reports filed for the game this deploy key belongs to, and save their dumps, logs and stack traces for local debugging or CI.

Crash reports from the plan's history window can be read. Older ones are hidden, not deleted, for up to 5 years. Dumps are raw minidumps that can hold memory from a player's machine, so keep them private. Opening them in a debugger is up to you.

```bash
chauffeur crashes [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--all` | yes/no |  | Follow the cursor until the list ends or `--limit` is reached |
| `--build-id` | text |  | Only crashes from this build id |
| `--cursor` | text |  | Continue from the cursor a previous page printed as next |
| `--group` | text |  | Only crashes in this crash group id (see chauffeur crashes groups) |
| `--limit` | number | `100` | Most crashes to list (1-100000) |
| `--since` | text |  | Only crashes newer than this: a duration such as 24h or 7d, or an RFC 3339 time |

```bash
chauffeur crashes
chauffeur crashes --build-id 8d1f... --since 7d --all
chauffeur crashes pull --since 24h --dir ./crashes
```

**Output.** Prints one line per crash: id, time, build, platform, crash group, and which files exist (`dump`, `log`, `stack`). With `--json`: `{"ok": true, "crashes": [...], "count": 100, "next": "..."}`; `next` is the cursor of the following page and is absent on the last page. Each crash has `id`, `group_id`, `build_id`, `timestamp`, `os`, `arch`, `user_message`, `app_version`, `has_dump`, `has_log`, `has_stack` and `symbolication`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** `--since` is not a duration or an RFC 3339 time, or `--limit` is out of range (exit 1). The service does not have the crash routes yet (exit 2, `404`).

### `chauffeur crashes groups`

List crash groups (crashes that share a signature).

List crash groups: crashes that share a signature, with how many reports each has and when it was last seen.

```bash
chauffeur crashes groups [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--page` | number | `1` | Page of results, starting at 1 |
| `--sort` | text | `last_seen` | Order by `last_seen`, `first_seen` or `count` |
| `--status` | text |  | Only `open`, `regressed`, `fixed` or `ignored` problems |

```bash
chauffeur crashes groups
chauffeur crashes groups --sort count --status regressed --json
```

**Output.** Prints each group's id, title, report count and last-seen time. With `--json`: `{"ok": true, "groups": [...]}`. A group has `uid`, `title`, `kind`, `frames`, `count`, `first_seen`, `last_seen`, `builds` and `sample_crash_id`. Pass a group's `uid` to `--group`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

### `chauffeur crashes usage`

Show the daily limits for crash reports, and how many were stored and refused.

```bash
chauffeur crashes usage [flags]
```

```bash
chauffeur crashes usage
chauffeur crashes usage --json
```

**Output.** Prints the reports stored and refused in the last 30 days, what each kind of sender has used of today's limit and when there is room again, and each reason for a refusal with a way to fix it. With `--json`: `{"ok": true, "limits": [...], "stored", "refused", "reasons": [...]}`, together with the numbers for each day.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur crashes test`

Check crash reporting without crashing the game.

Sends one anonymous marker with the public IDs of the game and the build. It sends no deploy key, no player data and no files. It checks the connection only, so use the ID of a registered build from the **Builds** tab.

```bash
chauffeur crashes test [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--app-id` | text | `BLAZIUM_GAMES_APP_ID` | Public game ID |
| `--build-id` | text | `BLAZIUM_GAMES_BUILD_ID` | Public build ID |

```bash
chauffeur crashes test --app-id GAME_UID --build-id BUILD_UID --json
```

**Output.** Prints the ID of the test. The website shows it under **Crashes**, **Single reports**, **Setup tests**. With `--json`: `{"ok": true, "id", "build_id", "origin": "test"}`.

**Needs.** Nothing but the two public IDs.

**Fails when.** An ID is wrong, reporting is turned off for the project, or too many tests were sent.

### `chauffeur crashes get`

Show one crash report: metadata, analysis and which files exist.

```bash
chauffeur crashes get <crash-id> [flags]
```

```bash
chauffeur crashes get 8d1f2c3e-0000-4000-8000-000000000000
```

**Output.** Prints the crash as indented JSON: `id`, `group_id`, `build_id`, `os`, `arch`, `user_message`, `has_dump`, `has_log`, `has_stack`, `analysis`, `metadata` and `timestamp`. With `--json`: `{"ok": true, "crash": {...}}`. `user_message` and `metadata` come from players and the game: treat them as untrusted text.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** The crash id is not 1-64 letters, digits, `-` or `_` (exit 1), or the crash does not exist, is outside the retention window, or belongs to another game (exit 2, `404`).

### `chauffeur crashes stack`

Print a crash's stack trace, or save it with --out.

Print the stackwalk of a crash. It is text and may be long; --out saves it to a file instead. A stack trace exists only when the crash had a dump and symbols for its build.

```bash
chauffeur crashes stack <crash-id> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--out` | text |  | Save the stack trace to this file instead of printing it |

```bash
chauffeur crashes stack 8d1f2c3e-0000-4000-8000-000000000000
chauffeur crashes stack 8d1f2c3e-0000-4000-8000-000000000000 --out stack.txt
```

**Output.** Prints the stack trace, or writes it to `--out` (mode 0600). With `--json`: `{"ok": true, "crash_id": "...", "stack": "..."}`, or the file name and byte count when `--out` is set. A stack trace over 64 MiB is refused.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** The crash has no stack trace: it has no dump, or no symbols were uploaded for its build (exit 2, `404`). Upload symbols with [`symbols`](./symbols.md).

### `chauffeur crashes dump`

Download a crash's minidump.

Download a crash's minidump to the file named by --out. It is streamed to disk, resumed after a dropped connection, and replaces --out only when complete. --max-size caps the size.

```bash
chauffeur crashes dump <crash-id> --out <file> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--out` | text |  | Required. File to write |
| `--quiet` | yes/no |  | No progress lines on stderr |

```bash
chauffeur crashes dump 8d1f2c3e-0000-4000-8000-000000000000 --out crash.dmp
```

**Output.** Writes the dump to `--out` and prints its size. With `--json`: `{"ok": true, "crash_id": "...", "kind": "dump", "file": "crash.dmp", "bytes": 123456}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** The game has not uploaded the dump yet (exit 2, code `4090`; try again later), the file is larger than `--max-size` (exit 1), or the disk has too little free space (exit 1). A dropped connection is resumed, not an error; a download that does not complete is left as `<file>.part` for the next run.

### `chauffeur crashes log`

Download a crash's log.

Download a crash's log to the file named by --out. It is streamed to disk, resumed after a dropped connection, and replaces --out only when complete. --max-size caps the size.

```bash
chauffeur crashes log <crash-id> --out <file> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--out` | text |  | Required. File to write |
| `--quiet` | yes/no |  | No progress lines on stderr |

```bash
chauffeur crashes log 8d1f2c3e-0000-4000-8000-000000000000 --out crash.txt
```

**Output.** Writes the log to `--out`. With `--json`: `{"ok": true, "crash_id": "...", "kind": "log", "file": "crash.txt", "bytes": 4096}`. The log is text from the game: treat it as untrusted.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** The same as `crashes dump`: the log is not uploaded yet (exit 2, code `4090`), too large, or the disk is full.

### `chauffeur crashes pull`

Save crashes to a directory: dump, log, stack trace and metadata.

Save one crash, or every crash that matches the filters, into --dir.

```text
  <id>-crash.json       metadata and analysis
  <id>-dump.dmp         the minidump
  <id>-log.txt          the game's log
  <id>-stackwalk.txt    the symbolicated stack trace, when there is one
  index.json            every crash pulled into this directory
```

A file already in --dir is kept (--force fetches it again), so a periodic job only downloads what is new. A dump or log the game has not uploaded yet is skipped and fetched by the next run. Downloads are streamed to disk, resumed after a dropped connection and checked before they replace anything. One failed crash does not stop the others; the command exits 2 when any failed.

Without an id, name what to pull: --since, --build-id, --group or --limit.

```bash
chauffeur crashes pull [crash-id] [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Only crashes from this build id |
| `--dir` | text | `.` | Directory to save into |
| `--force` | yes/no |  | Fetch files again even when they are already in --dir |
| `--group` | text |  | Only crashes in this crash group id (see chauffeur crashes groups) |
| `--limit` | number | `100000` | Most crashes to pull (1-100000) |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--quiet` | yes/no |  | No progress lines on stderr |
| `--since` | text |  | Only crashes newer than this: a duration such as 24h or 7d, or an RFC 3339 time |

```bash
chauffeur crashes pull 8d1f2c3e-0000-4000-8000-000000000000 --dir ./crashes
chauffeur crashes pull --since 24h --dir ./crashes
chauffeur crashes pull --build-id 8d1f... --limit 20 --dir ./crashes --json
```

**Output.** Prints one line per crash (saved files, `up to date`, or the failure), then a summary. `index.json` in `--dir` lists every crash pulled there; each run adds to it, so a periodic job keeps one index. With `--json`: `{"ok": true, "dir": "...", "crashes": [{"id", "build_id", "timestamp", "files", "kept", "skipped", "errors"}], "count": 3, "failed": 0}`. `skipped` says why a file was not fetched (for example `dump (not uploaded yet)`).

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** There is no id and none of `--since`, `--build-id`, `--group` or `--limit` (exit 1). At least one crash could not be pulled (exit 2): the rest are still saved, the index is still written, and the failures are listed per crash.