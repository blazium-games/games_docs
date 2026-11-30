---
title: Progress
sidebar_position: 13
description: "Reference for chauffeur progress: show and replace a game's achievements, stats, funnels and presence writers from progress.yml."
---


# Progress

`progress` reads and replaces a game's achievement, stat, funnel and presence-writer definitions. The guide is [Progress](../../progress.md).

## `chauffeur progress`

Show or replace achievements, stats, funnels, and presence writers.

`progress.yml` starts with `spec: progress` and can hold the sections `achievements`, `stats`, `funnels` and `presence_writers`. Server keys are not in this file. See [Progress](../../progress.md).

### `chauffeur progress show`

Print the current progress definitions.

```bash
chauffeur progress show [flags]
```

```bash
chauffeur progress show
chauffeur progress show --json
```

**Output.** Prints the current definitions.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur progress apply`

Replace each section that the file includes.

```bash
chauffeur progress apply --file progress.yml [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--file` | text |  | Required. Path to progress.yml |

```bash
chauffeur progress apply --file progress.yml
chauffeur progress apply --file progress.yml --json
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The file does not start with `spec: progress` or a section is invalid (exit 1, nothing sent).

Each section the file includes replaces what the game has. A section the file does not include is left as it is.
