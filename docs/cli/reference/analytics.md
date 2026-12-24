---
title: Analytics
sidebar_position: 40
description: "Reference for chauffeur analytics: ask for numbers of a game, save them as a CSV, check scripts for misspelled events, generate typed helpers, and convert and sync event schemas and references."
---

# Analytics

:::note
`query`, `export` and `metrics` need a chauffeur that lists them in `chauffeur analytics --help`. If yours does not, install the newest version.
:::

`analytics` asks for numbers of a game and prepares what its events mean. `query` prints the numbers and `export` saves them as a CSV. `check` scans local project scripts for unregistered or misspelled event names, and `codegen` generates typed event helpers for GDScript, C#, C++ or TypeScript. `convert` turns a data file (JSON, YAML, CSV, TSV, INI or TOML) into a manifest of event schemas or references, and `sync` sends it to the game.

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

Asks the same as `analytics query` and saves the answer as a CSV with one row for each game, group and step. `--metrics`, `--from`, `--to`, `--step`, `--by`, `--filter`, `--compare-to`, `--sort`, `--limit`, `--offset` and `--in` work as they do for [`analytics query`](#chauffeur-analytics-query).

```bash
chauffeur analytics export --game <game_uid> --metrics active_players,new_players --by country --out players.csv
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--out` | path or `-` | none | CSV file to write. An existing file is replaced. `-` prints the CSV |

Without `--limit` the file has every group. A number without a value is empty. The columns `complete` and `limited_by_plan` say if a number can still change and if the plan shows fewer days than you asked for. `--compare-to` needs `--step total`. A name that a spreadsheet would run as a formula starts with an apostrophe.

### `chauffeur analytics metrics`

Lists every number with its meaning, and the names each one can be split and filtered by. It needs the same login as `query`, and no game.

```bash
chauffeur analytics metrics
```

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

### `chauffeur analytics export`

Starts an asynchronous raw analytics event export (`.jsonl.gz` or `.parquet`), checks job status, lists jobs, or waits and downloads the completed archive. All exported rows have IP addresses, device fingerprints, and account IDs stripped while keeping the per-game `install_hash`. See [Export data](../../analytics/exports.md).

**Needs.** A [developer login](../authentication.md#developer-login), not a deploy key. Set `BLAZIUM_BEARER_TOKEN` to a login token or an API key allowed to access analytics exports. Report-only team members must be explicitly granted export access by the project owner.

```bash
chauffeur analytics export --game <game_uid> --from 2026-12-01 --to 2026-12-23 --wait --out events.jsonl.gz
chauffeur analytics export --game <game_uid> --format parquet --event level_complete
chauffeur analytics export --game <game_uid> --list
chauffeur analytics export --game <game_uid> --job aex_123 --out events.jsonl.gz
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--game` | game UID | `BLAZIUM_GAME_UID` | The Blazium Games asset UID to export events from |
| `--from` | `YYYY-MM-DD` or RFC 3339 | plan window start | Start date (UTC) within your plan's history |
| `--to` | `YYYY-MM-DD` or RFC 3339 | today | End date (UTC) |
| `--format` | `jsonl.gz`, `parquet` | `jsonl.gz` | Output archive format |
| `--event` | event name | none | Optional event name filter |
| `--build` | build ID | none | Optional build ID filter |
| `--origin` | `player`, `developer`, `server`, `all` | none | Optional event origin filter |
| `--wait` | flag | off | Poll until the job completes (required automatically when `--out` is set) |
| `--out` | path | none | Save the completed archive to this local file path |
| `--job` | export UID | none | Inspect status of or download an existing export job instead of starting a new one |
| `--list` | flag | off | List recent export jobs for the game |
| `--timeout` | duration | `5m` | Maximum time to wait when polling with `--wait` or `--out` |

Once downloaded, **you are responsible for exported copies, including handling player deletion requests** in those files.
