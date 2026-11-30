---
title: Scripted API features
sidebar_position: 12
description: "Reference for chauffeur sapi features and sapi feature: see which Scripted API features are on, turn one off, and read who changed them."
---


# Scripted API features

Scripted API [features and capabilities](../../scripted-api-features.md) are turned on by the game's owner on the website. A deploy key can read what is on and turn a feature off. It can never turn one on. `sapi feature enable` only prints what to ask the owner and the link they use.

## `chauffeur sapi features`

List the Scripted API features and which ones are enabled for this game.

```bash
chauffeur sapi features [flags]
```

```bash
chauffeur sapi features
chauffeur sapi features --json
```

**Output.** Prints each [feature and capability](../../scripted-api-features.md) and whether it is on for the game.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

## `chauffeur sapi feature`

Check or turn off one Scripted API feature.

`sapi feature add` is on the [Scripted API](./scripted-api.md#chauffeur-sapi-feature-add) page because it edits the local pack. A deploy key can turn a feature off, never on.

### `chauffeur sapi feature status`

Show what is enabled, and what needs the owner.

```bash
chauffeur sapi feature status [flags]
```

```bash
chauffeur sapi feature status
chauffeur sapi feature status --json
```

**Output.** Prints what the owner has enabled and what still needs the owner.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi feature enable`

Explain how to turn a feature on (only the game owner can, from the dashboard).

```bash
chauffeur sapi feature enable <feature> [flags]
```

```bash
chauffeur sapi feature enable daily
```

**Output.** Changes nothing. It exits with code 1 and a message that names the game owner as the one who can turn the feature on, with the link they use (the Scripted API page).

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi feature disable`

Turn a feature off. Data is kept and schedules pause; the owner can turn it back on.

```bash
chauffeur sapi feature disable <feature> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--cascade` | yes/no |  | Also turn off the enabled features that need this one |

```bash
chauffeur sapi feature disable wheel
chauffeur sapi feature disable economy --cascade
```

**Output.** Prints `Turned <feature> off`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

Data is kept and schedules pause. The owner can turn the feature back on. `--cascade` also turns off the enabled features that need this one.

### `chauffeur sapi feature history`

Show who turned features on or off.

```bash
chauffeur sapi feature history [flags]
```

```bash
chauffeur sapi feature history
chauffeur sapi feature history --json
```

**Output.** Prints who turned features on or off, newest first.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).
