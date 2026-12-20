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

### `chauffeur analytics sync`

Syncs a manifest, or a raw JSON, YAML, CSV, TSV, INI or TOML file, to a game's analytics. It reads `BLAZIUM_BEARER_TOKEN` from the environment. The game is set with `--game` or `BLAZIUM_GAME_UID`.

```bash
chauffeur analytics sync --in items_manifest.json --game <game_uid> --dry-run
chauffeur analytics sync --in items.csv --game <game_uid> --entity-type item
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
| `--api-url` | URL | `https://api.blazium.online/api/v1` | Blazium Games API base URL |
| `--dry-run` | flag | off | Check the data against the plan's limits without writing |

Global flags `--access`, `--secret`, `--secret-stdin`, `--url`, `--upload` and `--json` apply as described in the [command reference](./index.md). `--dry-run` writes nothing, so run it first.
