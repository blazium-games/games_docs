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
| `--code` | text |  | Only the crash with this support code, such as 3F9A-01BC, or this crash id |
| `--country` | text |  | Only crashes from this country, such as DE |
| `--cursor` | text |  | Continue from the cursor a previous page printed as next |
| `--group` | text |  | Only crashes in this crash group id (see chauffeur crashes groups) |
| `--limit` | number | `100` | Most crashes to list (1-100000) |
| `--same-install-as` | text |  | Only crashes from the installation that sent this crash id |
| `--scene` | text |  | Only crashes in this scene |
| `--since` | text |  | Only crashes newer than this: a duration such as 24h or 7d, or an RFC 3339 time |

```bash
chauffeur crashes
chauffeur crashes --build-id 8d1f... --since 7d --all
chauffeur crashes pull --since 24h --dir ./crashes
```

**Output.** Prints one line per crash: id, time, build, platform, crash group, which files exist (`dump`, `log`, `stack`), and the scene if it is known. With `--json`: `{"ok": true, "crashes": [...], "count": 100, "next": "..."}`; `next` is the cursor of the following page and is absent on the last page. Each crash has `id`, `group_id`, `build_id`, `timestamp`, `os`, `arch`, `user_message`, `app_version`, `has_dump`, `has_log`, `has_stack`, `symbolication`, `crashed_at`, `scene`, `country`, `support_code`, `has_install` and `truncated`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** `--since` is not a duration or an RFC 3339 time, or `--limit` is out of range (exit 1). The service does not have the crash routes yet (exit 2, `404`).

### `chauffeur crashes overview`

Compare the crashes of the last days with the days before.

Shows the crashes of players in the last 7, 14 or 30 UTC days against the same number of days before, with the largest, the newest and the returned crash groups. More players also means more crashes, so check the crash-free share of a build before you blame a release.

```bash
chauffeur crashes overview [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Only crashes of this build |
| `--days` | number | `7` | Days to add up: 7, 14 or 30 |

```bash
chauffeur crashes overview
chauffeur crashes overview --days 30 --build-id 8d1f...
```

**Output.** Prints reports, installations, crash groups and new groups, each with the number before, then the groups. With `--json`: `{"ok": true, "days": 7, "since": "...", "totals": {...}, "before": {...}, "daily": [...], "top": [...], "new": [...], "returned": [...], "by_os": [...], "by_version": [...], "by_scene": [...]}`. `before` is `null` if the game or its plan's history does not reach that far back.

**Needs.** The game's [deploy key](../authentication.md).

### `chauffeur crashes test`

Check crash reporting without crashing the game.

Sends one setup marker with public IDs and nothing about a player. It checks the connection only: files and real crashes need their own test.

```bash
chauffeur crashes test [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--app-id` | text | `BLAZIUM_GAMES_APP_ID` | Public game ID |
| `--build-id` | text | `BLAZIUM_GAMES_BUILD_ID` | Public build ID, from the game's Builds page |

```bash
chauffeur crashes test --app-id GAME_UID --build-id BUILD_UID --json
```

**Output.** Prints the ID of the received marker. It appears on the website under Crash reports > Single reports > Setup tests.

**Needs.** No key.

### `chauffeur crashes setup`

Check which parts of crash reporting have worked.

Shows when the last build, launch, setup test, crash, dump, symbol file and readable stack of the game arrived, and which reports were refused in the last week. Run it when a game sends no crashes.

```bash
chauffeur crashes setup [flags]
```

**Output.** Prints one line per part with its last time or `not yet`, then the refused reports with the fix. With `--json`: `{"ok": true, "app_id": "...", "build": {...}, "steps": [{"step": "build", "at": "..."}], "connected": true, "refusals": []}`.

**Needs.** The game's [deploy key](../authentication.md).

### `chauffeur crashes groups`

List crash groups (crashes that share a signature).

List crash groups: crashes that share a signature, with how many reports each has, how many installations they came from, and when it was last seen.

```bash
chauffeur crashes groups [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Only groups with reports of this build |
| `--page` | number | `1` | Page of results, up to 9999 |
| `--search` | text |  | Only groups with this text in the title or the top lines of the stack |
| `--sort` | text | `last_seen` | Order: `last_seen`, `first_seen`, `count` or `installs` |
| `--status` | text |  | Only groups with this status: `open`, `regressed`, `ignored` or `fixed` |

```bash
chauffeur crashes groups
chauffeur crashes groups --search save --sort installs
chauffeur crashes groups --sort count --status regressed --json
```

**Output.** Prints each group's id, title, report count, installations if any are known, last-seen time, status and a sample crash id. With `--json`: `{"ok": true, "groups": [...]}`, and `next_page` when there are more. A group has `uid`, `title`, `kind`, `frames`, `count`, `installs`, `reports_without_install`, `first_seen`, `last_seen`, `days` (reports of each of the last 14 days, the oldest first), `builds` and `sample_crash_id`. Pass a group's `uid` to `--group`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

### `chauffeur crashes installs`

List the installations that a crash group affects.

An installation is one copy of the game on one computer. It has no name and no id here, and it counts only if the player agreed to launch health.

```bash
chauffeur crashes installs <group-id> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--page` | number | `1` | Page to show, 100 installations each |

```bash
chauffeur crashes installs 5f0c1e7a-0000-4000-8000-000000000000
chauffeur crashes --same-install-as 8d1f2c3e-0000-4000-8000-000000000000
```

**Output.** Prints one line per installation, newest first: last seen, reports, version, platform, graphics card, country and its newest report. The last line says how many reports do not name an installation. With `--json`: `{"ok": true, "installs": [...], "total": 12, "reports_without_install": 3, ...}`.

**Needs.** The game's [deploy key](../authentication.md).

### `chauffeur crashes sessions`

List the runs of the game, or show one from start to end. The list is empty while Blazium records no sessions.

Without an ID, it lists the runs, newest first, and the share of them that did not crash. With the `session_id` of a crash, it shows everything that happened in that run in order.

```bash
chauffeur crashes sessions [session-id] [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Only runs of this build |
| `--ending` | text |  | Only runs that ended this way: `running`, `clean`, `crashed`, `frozen` or `lost` |
| `--page` | number | `1` | Page to show, 100 runs each |
| `--platform` | text |  | Only runs on this system, such as `windows` |
| `--since` | text |  | Only runs that started since a duration ago (`90m`, `24h`, `7d`) or an RFC 3339 time |
| `--version` | text |  | Only runs of this version |

```bash
chauffeur crashes sessions --ending lost --since 7d
chauffeur crashes sessions 0f1e2d3c4b5a69788796a5b4c3d2e1f0
```

**Output.** Prints one line per run: ID, start, ending, seconds, version, platform, last scene, crashes and errors. With `--json`: `{"ok": true, "sessions": [...], "total": 10, "crash_free": 0.8, "endings": {...}, ...}`. For one run: `{"ok": true, "session": {...}, "timeline": [...], ...}`.

**Needs.** The game's [deploy key](../authentication.md).

### `chauffeur crashes usage`

Show how much of the [daily crash limits](../../crash-reporting.md#daily-limits) the game has used. Run it when reports seem to be missing.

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

Without an id, name what to pull with a filter such as --since, --build-id, --group, --code or --scene, or with --limit.

```bash
chauffeur crashes pull [crash-id] [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Only crashes from this build id |
| `--code` | text |  | Only the crash with this support code, such as 3F9A-01BC, or this crash id |
| `--country` | text |  | Only crashes from this country, such as DE |
| `--dir` | text | `.` | Directory to save into |
| `--force` | yes/no |  | Fetch files again even when they are already in --dir |
| `--group` | text |  | Only crashes in this crash group id (see chauffeur crashes groups) |
| `--limit` | number | `100000` | Most crashes to pull (1-100000) |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--quiet` | yes/no |  | No progress lines on stderr |
| `--same-install-as` | text |  | Only crashes from the installation that sent this crash id |
| `--scene` | text |  | Only crashes in this scene |
| `--since` | text |  | Only crashes newer than this: a duration such as 24h or 7d, or an RFC 3339 time |

```bash
chauffeur crashes pull 8d1f2c3e-0000-4000-8000-000000000000 --dir ./crashes
chauffeur crashes pull --since 24h --dir ./crashes
chauffeur crashes pull --build-id 8d1f... --limit 20 --dir ./crashes --json
```

**Output.** Prints one line per crash (saved files, `up to date`, or the failure), then a summary. `index.json` in `--dir` lists every crash pulled there; each run adds to it, so a periodic job keeps one index. With `--json`: `{"ok": true, "dir": "...", "crashes": [{"id", "build_id", "timestamp", "files", "kept", "skipped", "errors"}], "count": 3, "failed": 0}`. `skipped` says why a file was not fetched (for example `dump (not uploaded yet)`).

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key reads this game's crashes only, inside the plan's retention window.

**Fails when.** There is no id, no filter and no `--limit` (exit 1). At least one crash could not be pulled (exit 2): the rest are still saved, the index is still written, and the failures are listed per crash.