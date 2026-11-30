---
title: Bugs and events
sidebar_position: 6
description: "Reference for chauffeur bugs and chauffeur events: read bug reports, save screenshots, logs and linked crashes, and wait for new bug, build-scan and crash events."
---


# Bugs and events

`bugs` reads the bug reports players filed for the deploy key's game and saves each report's screenshot and log. `events` reads the game's [MCP events](../../mcp/events.md) feed: `bug.created`, `build.scanned` and `crash.created`. Neither can change a bug's status; do that on the website or through MCP. The guide is [Bug reports](../bugs.md).

## `chauffeur bugs`

List bug reports for the deploy key's game.

List bug reports filed for the game this deploy key belongs to.

The key can read tickets, screenshots, and logs. It cannot change status. Screenshots and logs are saved with the screenshot, log, and pull commands.

```bash
chauffeur bugs [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--page` | number |  | One page only. 0 follows next_page until the list ends |
| `--status` | text |  | Only this status: open, fixed, unidentified, or closed |

```bash
chauffeur bugs
chauffeur bugs --status open
chauffeur bugs pull bug_11111111-1111-4111-8111-111111111111 --dir ./bugs
```

**Output.** Prints each bug report with its status and uid. With `--json`: `{"ok": true, "bugs": [...]}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The key can read tickets, screenshots and logs. It cannot change a bug's status.

Without `--page`, `bugs` follows every `next_page` until the list ends. See [Bug reports](../bugs.md).

### `chauffeur bugs screenshot`

Download a bug report's screenshot.

```bash
chauffeur bugs screenshot BUG_UID [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--out` | text |  | Required. File to write |

```bash
chauffeur bugs screenshot bug_11111111-1111-4111-8111-111111111111 --out shot.png
```

**Output.** Downloads the screenshot to the file named by `--out`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The bug uid is not `bug_` followed by a UUID (exit 1), or the report has no screenshot (exit 2).

### `chauffeur bugs log`

Download a bug report's full log.

```bash
chauffeur bugs log BUG_UID [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--out` | text |  | Required. File to write |

```bash
chauffeur bugs log bug_11111111-1111-4111-8111-111111111111 --out game.log
```

**Output.** Writes the full log to the file named by `--out`. The file is created private to you (mode 0600), and chauffeur refuses to write through a symlink.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The bug uid is not `bug_` followed by a UUID (exit 1), or the report has no log (exit 2).

### `chauffeur bugs pull`

Save a bug report's screenshot and log.

```bash
chauffeur bugs pull BUG_UID [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory for the screenshot and the log |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--quiet` | yes/no |  | No progress lines on stderr |
| `--with-crash` | yes/no |  | Also save the crash report linked to this bug report (dump, log, stack trace) |

```bash
chauffeur bugs pull bug_11111111-1111-4111-8111-111111111111 --dir ./bugs
chauffeur bugs pull bug_11111111-1111-4111-8111-111111111111 --dir ./bugs --with-crash
```

**Output.** Creates `--dir` if needed and writes `<bug uid>-screenshot` and `<bug uid>-log.txt` into it. A screenshot or log the report does not have is skipped, not an error. With `--with-crash`, a bug report that has a linked crash (the `crash_id` that `chauffeur bugs` prints) also gets the files `chauffeur crashes pull` writes, plus `index.json`; one with no linked crash prints a note. See [Crashes](./crashes.md).

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

## `chauffeur events`

Read bug report, build scan and crash events for the deploy key's game.

Read the MCP events feed for the game this deploy key belongs to.

A deploy key can read bug.created (a player filed a bug report), build.scanned (a virus scan finished on a build file) and crash.created (a crash report arrived). Events carry ids and triage fields only; read the ticket with chauffeur bugs, or the crash with chauffeur crashes. Agents with an MCP key use events/poll, events/stream or a webhook for every event type.

A deploy key reads `bug.created`, `build.scanned` and `crash.created` for its own game, and nothing else. A `crash.created` event carries the crash id and build; read the crash with [`chauffeur crashes`](./crashes.md). Agents with an MCP key use the [MCP events](../../mcp/events.md) methods for every event type. While MCP events are off, both subcommands exit with code 2 and the hint `MCP events are not turned on yet.`

### `chauffeur events list`

Print recent events.

```bash
chauffeur events list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--event` | text | `bug.created` | Event: bug.created, build.scanned or crash.created |
| `--game` | text |  | Game uid (optional; a deploy key reads only its own game) |
| `--limit` | number | `50` | Most events to print |
| `--since` | duration | `24h0m0s` | How far back to read (at most 720h) |

```bash
chauffeur events list
chauffeur events list --event build.scanned --since 2h
chauffeur events list --event crash.created --since 24h
```

**Output.** Prints recent events. With `--json`: `{"ok": true, "events": [...], "cursor": "..."}`. Each event has `eventId`, `name`, `timestamp`, `data` (ids and triage fields, never player text) and `cursor`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** `--since` is not between 1 second and `720h`, `--limit` is not between 1 and 1000 (exit 1), or MCP events are off (exit 2).

### `chauffeur events tail`

Print new events as they arrive.

Poll the events feed and print each new event until interrupted.

The feed is polled at the interval the server asks for (at least 10 seconds). With --json each event is one JSON line on stdout. Pass --cursor to resume after an event printed earlier.

```bash
chauffeur events tail [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--cursor` | text |  | Resume after this cursor (printed by list and tail) instead of starting now |
| `--event` | text | `bug.created` | Event: bug.created, build.scanned or crash.created |
| `--game` | text |  | Game uid (optional; a deploy key reads only its own game) |

```bash
chauffeur events tail
chauffeur events tail --event crash.created --json
```

**Output.** Prints each new event until Ctrl+C. With `--json`, one JSON line per event. Pass `--cursor` with a printed cursor to resume after that event.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

It polls at the interval the server asks for, at least every 10 seconds. It waits and retries through rate limits, server errors and network errors, so a CI job that tails events should set its own timeout.
