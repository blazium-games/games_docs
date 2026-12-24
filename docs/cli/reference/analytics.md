---
title: Analytics
sidebar_position: 40
description: "Reference for chauffeur analytics: convert a data file into analytics schemas or references, and sync them to a game."
---

# Analytics

`analytics` turns a data file (JSON, YAML, CSV, TSV, INI or TOML) into Blazium Games analytics schemas or references, and syncs them to a game. `convert` writes a local manifest. `sync` sends a file or a manifest to the game.

## `chauffeur analytics`

Convert and sync custom analytics event schemas and reference entities.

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

References are added, or updated when the game already has that `entity_type` and `entity_id`. A long list is sent in several requests. Every request is checked before the first one is saved. If the connection fails later, run the command again. Schemas replace the game's whole list, so the command first prints which events would be added, changed and removed. It removes nothing unless you pass `--allow-remove`. A file without events is refused, and so is a record without an `event` key. An API key can send at most 8 KB in one request, so a larger schema file needs a login token.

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
