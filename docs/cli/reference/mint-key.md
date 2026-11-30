---
title: Mint keys
sidebar_position: 15
description: "Reference for chauffeur mint-key: list, create, rename and revoke the named keys that mint items, set stats and socket items."
---


# Mint keys

`mint-key` manages the named 128-character keys a game server uses to mint items, set stats, and socket and unsocket items. Every command here needs the game's [deploy key](../authentication.md).

## `chauffeur mint-key`

Named 128-character keys that mint, set stats, and socket items.

A mint key is a named 128-character key that can mint items, set stats, and socket and unsocket items. The secret is printed once, when the key is created. See [Inventory](../../inventory.md).

### `chauffeur mint-key list`

List mint key names and prefixes.

```bash
chauffeur mint-key list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--cursor` | text |  | Page cursor from the previous next field |

```bash
chauffeur mint-key list
chauffeur mint-key list --cursor <next>
```

**Output.** Prints key names and prefixes. A full page prints `next`; pass it to `--cursor`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur mint-key create`

Create a mint key. The secret is printed once.

```bash
chauffeur mint-key create [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--name` | text |  | Required. Name shown next to the prefix |

```bash
chauffeur mint-key create --name "Season server"
```

**Output.** Prints the new key as indented JSON, including its secret. The secret is printed once and cannot be shown again, so store it before you run anything else.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur mint-key rename`

Rename a mint key.

```bash
chauffeur mint-key rename [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--id` | text |  | Required. Mint key uid |
| `--name` | text |  | Required. New name |

```bash
chauffeur mint-key rename --id 5f1c2d3e-0000-4000-8000-000000000000 --name "Season 2 server"
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur mint-key revoke`

Revoke a mint key.

```bash
chauffeur mint-key revoke [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--id` | text |  | Required. Mint key uid |

```bash
chauffeur mint-key revoke --id 5f1c2d3e-0000-4000-8000-000000000000
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

A revoked key stops working at once and cannot be restored.
