---
title: Analytics
sidebar_position: 40
description: "Reference for chauffeur analytics: ask for numbers of a game, save them as a CSV, follow events as they arrive, check scripts for misspelled events, generate typed helpers, and convert and sync event schemas and references."
---

# Analytics

:::note
`query`, `export`, `metrics` and `live` need a chauffeur that lists them in `chauffeur analytics --help`. If yours does not, install the newest version.
:::

`analytics` asks for numbers of a game and prepares what its events mean. `query` prints the numbers and `export` saves them as a CSV. `live` prints events as they arrive. `check` scans local project scripts for unregistered or misspelled event names, and `codegen` generates typed event helpers for GDScript, C#, C++ or TypeScript. `convert` turns a data file (JSON, YAML, CSV, TSV, INI or TOML) into a manifest of event schemas or references, and `sync` sends it to the game.

## `chauffeur analytics`

### `chauffeur analytics query`

Asks for one or more numbers of a game over a period: players, retention, sessions, playtime, events, store visits, downloads and sales. The game is set with `--game` or `BLAZIUM_GAME_UID`.

**Needs.** A [developer login](../authentication.md#developer-login), not a deploy key. Set `BLAZIUM_BEARER_TOKEN` to a login token or to an API key with the `mcp:analytics.read` scope. Purchases, buyers and earnings are only for the owner and the managers of the game, and an API key needs the `mcp:read` scope for them.

```bash
# New players and day 1 retention by country, against the period before
chauffeur analytics query --game <game_uid> --metrics new_players,retention_day_1 --step total --by country --compare-to previous_period

# How often players in Germany finished a level, for each day of December
chauffeur analytics query --game <game_uid> --metrics events:level_end --filter country=DE --from 2026-12-01 --to 2027-01-01
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--metrics` | names | none | Up to 10 numbers. `events:level_end` counts one event |
| `--from` | day or time | 30 days before `--to` | First day, as `2026-12-01`, or an RFC 3339 time. Days are UTC |
| `--to` | day or time | now | First day that is not counted |
| `--step` | `hour`, `day`, `week`, `month`, `total` | `day` | Length of one row. Player numbers have no hours |
| `--by` | names | none | Split by one or two names |
| `--filter` | test | none | `country=DE`, `country!=DE`, `referrer~reddit` (contains), `field.score>10` or `field.score<10`. Use it again to need all of them |
| `--compare-to` | `previous_period`, or two days | none | Compare with another period, such as `2026-11-01..2026-12-01` |
| `--sort` | name | first number, largest first | Sort by a number or a split name. Put `-` before it for the largest first |
| `--limit` | 1 to 200 | 50 | Groups in the answer |
| `--offset` | number | 0 | Groups to skip |
| `--in` | path or `-` | none | Read the question from a JSON file or standard input. Flags replace what it says |

In the table, `-` means that there is no value, for example because a ratio has fewer than 20 players behind it. Player numbers have no value until the service has worked out its daily player numbers, and the answer says so. `*` marks a number that can still change. A count of nothing is 0. `--json` prints the whole answer.

Your [project plan](../../plans.md) decides how far back the numbers go: 45 days on Free, one year on Grow and five years on Scale. When you ask for more, the answer has the days that the plan shows, and says so.

`--in` takes the body of `POST /private/analytics/query`, with everything the service knows, such as `or` filters and statistics of an event field:

```json
{
  "metrics": [{"metric": "event_field", "event": "level_end", "field": "score", "statistic": "p90"}],
  "group_by": ["platform"],
  "filters": {"or": [{"field": "country", "is": "DE"}, {"field": "country", "is": "AT"}]}
}
```

### `chauffeur analytics export`

Exports analytics data in two modes:

1. **Query CSV mode (`--metrics` or `--in`, plus `--out`):** asks the same as `analytics query` and saves the answer as a CSV with one row for each game, group and step. `--metrics`, `--from`, `--to`, `--step`, `--by`, `--filter`, `--compare-to`, `--sort`, `--limit`, `--offset` and `--in` work as they do for [`analytics query`](#chauffeur-analytics-query).
2. **Raw events mode (`--raw`, `--format`, `--event`, `--build`, `--origin`, `--wait`, `--job`, or `--list`):** queues an asynchronous PII-scrubbed raw event archive (`.jsonl.gz` or `.parquet`) over chosen UTC dates within your plan's history (45 days Free, 1 year Grow, 5 years Scale), checks job status, lists jobs, or waits and downloads the archive. IP addresses, device fingerprints, and account IDs are removed; the per-game `install_hash` stays. See [Export data](../../analytics/exports.md).

```bash
# Query CSV mode
chauffeur analytics export --game <game_uid> --metrics active_players,new_players --by country --out players.csv

# Raw events archive mode
chauffeur analytics export --game <game_uid> --from 2026-12-01 --to 2026-12-23 --format jsonl.gz --wait --out events.jsonl.gz
chauffeur analytics export --game <game_uid> --format parquet --event level_complete
chauffeur analytics export --game <game_uid> --list
chauffeur analytics export --game <game_uid> --job aex_123 --out events.jsonl.gz
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--out` | path or `-` | none | Output file path (CSV for `--metrics`, or `.jsonl.gz`/`.parquet` for raw exports). An existing file is replaced. `-` prints CSV |
| `--raw` | flag | off | Export PII-scrubbed raw analytics events as an async archive job |
| `--format` | `jsonl.gz`, `parquet` | `jsonl.gz` | Raw event archive format |
| `--event` | event name | none | Optional raw export event name filter |
| `--build` | build ID | none | Optional raw export build ID filter |
| `--origin` | `players`, `all`, `player`, `tester`, `developer`, `test`, `server` | none | Optional raw export event origin filter |
| `--wait` | flag | off | Poll until the raw export job completes (implied when `--out` is set in raw mode) |
| `--job` | export UID | none | Inspect status of or download an existing raw export job instead of starting a new one |
| `--list` | flag | off | List recent raw export jobs and plan-history warnings |
| `--timeout` | duration | `10m` | Maximum time to wait when polling a raw export job |

Without `--limit` a CSV query export has every group. A number without a value is empty. The columns `complete` and `limited_by_plan` say if a number can still change and if the plan shows fewer days than you asked for. `--compare-to` needs `--step total`. A name that a spreadsheet would run as a formula starts with an apostrophe.

For raw exports, report-only team members must be explicitly granted export access by the project owner. Once downloaded, **you are responsible for exported copies, including handling player deletion requests** in those files.

### `chauffeur analytics metrics`

Lists every number with its meaning, and the names each one can be split and filtered by. It needs the same login as `query`, and no game.

```bash
chauffeur analytics metrics
```

### `chauffeur analytics live`

Prints the last events that a game sent and then each new one, until you press Ctrl+C. It asks every five seconds, like the **Live events** page of the website. The game is set with `--game` or `BLAZIUM_GAME_UID`.

**Needs.** The same login as [`analytics query`](#chauffeur-analytics-query). A deploy key cannot do this.

```bash
# Follow your own test run
chauffeur analytics live --game <game_uid>

# Keep the level_end events of players in a file, one JSON line for each event
chauffeur analytics live --game <game_uid> --event level_end --origin players --json > level_end.jsonl
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--event` | name | all | Only this event |
| `--build` | build ID | all | Only this build |
| `--platform` | `windows`, `linux`, `macos`, `android`, `ios`, `web` | all | Only builds for this platform |
| `--origin` | `players`, `all`, `player`, `tester`, `developer`, `test`, `server` | `all` | Who sent it |
| `--sent-via` | `app`, `web_player`, `server_key`, `ingest_secret`, `code`, `account` | all | How it came |
| `--session` | session ID | all | Only this session |
| `--show` | 0 to 50 | 10 | Earlier events to print first |
| `--once` | flag | off | Print the earlier events and stop |

A line has the time in UTC, the event, who sent it, the build and the fields. `yours` means that the event came from you or a tester and does not count as a player. `does not fit` says why an event does not match its definition. Refused events are not in this list. The **Live events** page shows them with the reason.

After a busy moment `live` reads up to 250 events back. If there are more, it says that some are left out. A game that sends many events is easier to follow with `--event` or `--build`.

### `chauffeur analytics check`

Scans local project scripts (`.gd`, `.cs`, `.cpp`, `.h`, `.ts`, `.js`, `.luau` and `.lua`) for analytics event calls and compares each event name against Blazium Games' built-in events and local schema definitions. Nothing is sent over the network: your project code and events stay on your machine.

When an event name is not built-in or listed in the local schemas, `check` prints `file:line` and the closest matching name, then exits with code `1` so CI stops before a build is pushed.

```bash
chauffeur analytics check --dir .
chauffeur analytics check --dir . --schemas analytics.json --json
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | path | `.` | Project directory to scan locally |
| `--schemas` | paths | auto-detects local schema files such as `analytics.json` | One or more local JSON or YAML event schema files |
| `--no-builtins` | flag | off | Disallow built-in game events unless they are also listed in `--schemas` |
| `--strict-dynamic` | flag | off | Fail when an analytics call passes a variable or expression instead of a literal event name |

### `chauffeur analytics codegen`

Generates strongly-typed event name constants and helper functions from Blazium Games' 14 built-in game events and an optional local schema file. Runs completely offline and never sends project files over the network.

```bash
chauffeur analytics codegen --lang gdscript --out scripts/analytics_events.gd
chauffeur analytics codegen --lang csharp --in analytics.json --namespace MyGame.Analytics --out AnalyticsEvents.cs
chauffeur analytics codegen --lang cpp --in analytics.json --out analytics_events.hpp
chauffeur analytics codegen --lang ts --in analytics.json --out src/analyticsEvents.ts
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--lang` | `gdscript`, `csharp`, `cpp`, `ts` | none (required) | Target language for generated wrappers |
| `--in` | path | none | Optional local JSON or YAML schema definitions file |
| `--out` | path | stdout | Output file path |
| `--class` | name | `BlaziumAnalyticsEvents` | Generated class name for GDScript or C# |
| `--namespace` | name | none | Generated namespace for C# or C++ |
| `--include-builtins` | boolean | `true` | Include the 14 built-in game events alongside custom definitions |

### `chauffeur analytics convert`

Converts a file into a manifest, either as references (one entity per row, such as an item) or as an event schema.

```bash
chauffeur analytics convert --in items.csv --mode references --entity-type item --out items_manifest.json
chauffeur analytics convert --in events.yaml --mode schema --flatten
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--in` | path | none | Input file (JSON, YAML, CSV, TSV, INI or TOML) |
| `--out` | path | stdout | Output JSON manifest path |
| `--format` | `auto`, `json`, `yaml`, `csv`, `tsv`, `ini`, `toml` | `auto` | Input format. `auto` reads it from the file |
| `--mode` | `references`, `schema` | `references` | Conversion mode |
| `--entity-type` | text | `item` | Reference `entity_type`, such as `item`, `level` or `weapon` |
| `--id-field` | text | `id` | Column or key that holds `entity_id` |
| `--name-field` | text | `name` | Column or key that holds the display name |
| `--image-field` | text | `image_url` | Column or key that holds `image_url` |
| `--category-field` | text | `category` | Column or key that holds the category |
| `--flatten` | flag | off | Flatten nested objects deeper than depth 2 instead of failing |
| `--dry-run` | flag | off | Print the converted output without writing `--out` |

Without `--out` the manifest is printed to stdout. Nothing is sent to Blazium Games by `convert`.

Event names, field names and entity types are made of lowercase letters, digits, `_`, `.` and `-`, start with a letter, and have at most 64 characters. `convert` and `sync` change other names to fit, such as `playerLevel` to `player_level`, and print each change on stderr. Your game has to send the new event and field names. A name with no allowed form, or two names that become the same, stop the command.

### `chauffeur analytics sync`

Syncs a manifest, or a raw JSON, YAML, CSV, TSV, INI or TOML file, to a game's analytics. The game is set with `--game` or `BLAZIUM_GAME_UID`.

**Needs.** A [developer login](../authentication.md#developer-login), not a deploy key. Set `BLAZIUM_BEARER_TOKEN` to a login token or to an API key with the `mcp:write` scope.

References are added, or updated when the game already has that `entity_type` and `entity_id`. A long list is sent in several requests. Every request is checked before the first one is saved. If the connection fails later, run the command again. Schemas replace the game's whole list, so the command first prints which events would be added, changed and removed. It removes nothing unless you pass `--allow-remove`. A file without events is refused, and so is a record without an `event` key. One request can have at most 2 MB.

```bash
chauffeur analytics sync --in items_manifest.json --game <game_uid> --dry-run
chauffeur analytics sync --in items.csv --game <game_uid> --entity-type item
chauffeur analytics sync --in events.json --game <game_uid> --mode schema --dry-run
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--game` | game UID | `BLAZIUM_GAME_UID` | The Blazium Games asset UID to sync to |
| `--in` | path | none | A manifest from `convert`, or a raw file |
| `--mode` | `references`, `schema` | `references` | Sync mode |
| `--format` | `auto`, `json`, `yaml`, `csv`, `tsv`, `ini`, `toml` | `auto` | Input format |
| `--entity-type` | text | `item` | Reference `entity_type` |
| `--id-field` | text | `id` | Column or key that holds `entity_id` |
| `--name-field` | text | `name` | Column or key that holds the display name |
| `--image-field` | text | `image_url` | Column or key that holds `image_url` |
| `--category-field` | text | `category` | Column or key that holds the category |
| `--flatten` | flag | off | Flatten nested objects deeper than depth 2 |
| `--api-url` | URL | `--url` | Older name of `--url` |
| `--dry-run` | flag | off | Show what would change and check the plan's data limit without saving |
| `--allow-remove` | flag | off | Allow a schema sync to remove event definitions that the file leaves out |

Global flags `--access`, `--secret`, `--secret-stdin`, `--url`, `--upload` and `--json` apply as described in the [command reference](./index.md). `--dry-run` writes nothing, so run it first.

### `chauffeur analytics funnels`

List, create, delete, and query ordered multi-step conversion funnels. See [Ordered funnels](../../analytics/funnels.md).

**Needs.** Either a game [deploy key](../authentication.md) (calls `/api/v1/tool/analytics/funnels`) or a developer token in `BLAZIUM_BEARER_TOKEN` with `--game` / `BLAZIUM_GAME_UID` (calls `/api/v1/private/games/{game}/analytics/funnels`; `mcp:analytics.read` for `list`/`query`, `mcp:analytics.write` for `create`/`delete`).

#### `chauffeur analytics funnels list`

List built-in (`builtin:first_session`, `builtin:store_to_play`) and saved funnels for a game.

```bash
chauffeur analytics funnels list
chauffeur analytics funnels list --json
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--game` | game UID | `BLAZIUM_GAME_UID` | Game UID when authenticating with `BLAZIUM_BEARER_TOKEN` |

#### `chauffeur analytics funnels create`

Save a custom ordered conversion funnel (2 to 10 steps).

```bash
chauffeur analytics funnels create --name "Onboarding" --step session_start --step tutorial_step --step level_complete:world=1
chauffeur analytics funnels create --name "Ranked path" --steps-file steps.json --order strict --window 86400 --unit players
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--game` | game UID | `BLAZIUM_GAME_UID` | Game UID when authenticating with `BLAZIUM_BEARER_TOKEN` |
| `--name` | text |  | Required. Display name for the funnel |
| `--description` | text |  | Optional description |
| `--step` | text |  | Ordered step `event[:field=val,field2>=10]` (repeat 2 to 10 times; supports `=`, `!=`, `~=`, `>`, `>=`, `<`, `<=`, `field?`) |
| `--steps-file` | path |  | Optional JSON file containing an array of step objects |
| `--order` | `strict`, `any` | `strict` | Step ordering mode |
| `--window` | seconds | `86400` | Max conversion window from step 1 (`0` = full query range) |
| `--unit` | `players`, `sessions` | `players` | Counting unit |

#### `chauffeur analytics funnels query`

Run a saved funnel, a built-in funnel (`builtin:first_session`, `builtin:store_to_play`), or an ad-hoc sequence of `--step` flags.

```bash
chauffeur analytics funnels query --funnel builtin:first_session --from 2026-12-01 --breakdown platform
chauffeur analytics funnels query --funnel builtin:first_session --compare-builds 1.1.0,1.2.0 --csv --out funnel.csv
chauffeur analytics funnels query --step session_start --step match_end:mode=ranked --order strict --window 3600
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--game` | game UID | `BLAZIUM_GAME_UID` | Game UID when authenticating with `BLAZIUM_BEARER_TOKEN` |
| `--funnel` | funnel UID or built-in ID |  | Saved funnel UID, `builtin:first_session`, or `builtin:store_to_play` |
| `--step` | text |  | Ad-hoc ordered step `event[:field=val,...]` (repeat 2 to 10 times) |
| `--steps-file` | path |  | Optional JSON file containing an array of step objects |
| `--order` | `strict`, `any` | `strict` | Order mode override |
| `--window` | seconds | `86400` | Conversion window override (`0` = full query range) |
| `--unit` | `players`, `sessions` | `players` | Counting unit override |
| `--from` | date |  | Start date (`YYYY-MM-DD` or RFC3339, UTC) |
| `--to` | date |  | End date (`YYYY-MM-DD` or RFC3339, UTC) |
| `--origin` | text | `players` | Event origin: `players`, `all`, `player`, `tester`, `developer`, `test`, `server` |
| `--build` | build ID |  | Filter by build ID |
| `--country` | country code |  | Filter by two-letter country code |
| `--platform` | platform |  | Filter by platform (`windows`, `linux`, `macos`, `web`, ...) |
| `--first-build` | build ID |  | Filter by player's first observed build ID |
| `--breakdown` | dimension |  | Split results by `build`, `country`, `platform`, or `first_build` |
| `--compare-builds` | `buildA,buildB` |  | Compare two builds side by side |
| `--csv` | flag | off | Output raw CSV instead of formatted summary |
| `--out` | path | stdout | Write CSV output to a file (with `--csv`) |

#### `chauffeur analytics funnels delete`

Delete a saved custom funnel. Stored analytics events are kept.

```bash
chauffeur analytics funnels delete fnl_0123456789abcdef0123
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--game` | game UID | `BLAZIUM_GAME_UID` | Game UID when authenticating with `BLAZIUM_BEARER_TOKEN` |
