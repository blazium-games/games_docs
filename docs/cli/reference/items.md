---
title: Items
sidebar_position: 14
description: "Reference for chauffeur items: list, create and edit item definitions, upload icons, sync the Steam item schema, give items and store sets."
---


# Items

`items` manages the item definitions of the deploy key's game. Every command here needs the game's [deploy key](../authentication.md) and takes `--json`. Mint keys are on [Mint keys](./mint-key.md).

## `chauffeur items`

Create and edit item definitions, icons, Steam schema, and gifts.

Every `items` command prints the service's result object as indented JSON. With `--json` it is the same object on stdout and progress goes to stderr. See [Inventory](../../inventory.md).

### `chauffeur items list`

List item definitions with minted and in-the-wild counts.

```bash
chauffeur items list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--cursor` | text |  | Page cursor from the previous next field |

```bash
chauffeur items list
chauffeur items list --cursor <next> --json
```

**Output.** Prints item definitions with minted and in-the-wild counts. A full page prints `next`; pass it to `--cursor`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur items create`

Create an item definition.

```bash
chauffeur items create [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--accepts` | text | `[]` | JSON list of platform types this item accepts |
| `--itemdef` | number |  | Required. Steam itemdef id |
| `--name` | text |  | Required. Item name |
| `--platform-type` | text | `material` | melee, ranged, armor, jewelry, shield, consumable, material, blueprint, food, or drink |
| `--socketable` | yes/no |  | Other items can be attached |
| `--sockets` | number |  | How many sockets |
| `--stackable` | yes/no |  | Group plain copies for display |
| `--stats` | text | `{}` | Base stats as JSON |
| `--steam-type` | text | `item` | item, bundle, generator, or playtimegenerator |
| `--tradable` | yes/no |  | Players can list this item |
| `--unique` | yes/no |  | This item can be minted once, ever |

```bash
chauffeur items create --itemdef 1001 --name "Iron Sword" --platform-type melee --tradable
chauffeur items create --itemdef 2001 --name Gem --socketable --sockets 2 --accepts '["jewelry"]' --unique
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

`--unique` (an item that can be minted once, ever) is set only here; `items edit` cannot change it.

### `chauffeur items edit`

Change an item definition. Unique stays as it was set.

```bash
chauffeur items edit [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--itemdef` | number |  | Steam itemdef id |
| `--name` | text |  | Item name |
| `--platform-type` | text |  | Platform type |
| `--stats` | text |  | Base stats as JSON |

```bash
chauffeur items edit --itemdef 1001 --name "Steel Sword" --stats '{"damage":12}'
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur items icon`

Upload a square item icon to the CDN.

```bash
chauffeur items icon [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--file` | text |  | Required. Square PNG, JPEG, GIF, or WebP |
| `--itemdef` | number |  | Required. Steam itemdef id |

```bash
chauffeur items icon --itemdef 1001 --file art/iron-sword.png
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

The icon is uploaded to the CDN and must be square.

### `chauffeur items schema`

Sync pulls then pushes, overwrite pushes, addon adds new defs.

```bash
chauffeur items schema [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--mode` | text | `sync` | sync, overwrite, or addon |

```bash
chauffeur items schema
chauffeur items schema --mode addon
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

`sync` pulls the Steam schema and then pushes, `overwrite` pushes, and `addon` adds only new definitions.

### `chauffeur items give`

Give one item and quantity to one or more handles or emails.

```bash
chauffeur items give [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--itemdef` | number |  | Required. Steam itemdef id |
| `--quantity` | number | `1` | How many to give each recipient |
| `--request` | text |  | Required. Request id |
| `--to` | text, repeatable |  | Handle or email, repeat for a list |

```bash
chauffeur items give --itemdef 1001 --to alice --to bob@example.com --quantity 2 --request launch-gift-001
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** No `--to` is given (exit 1).

`--itemdef` and `--request` are required. Repeat `--to` for more than one recipient. `--request` is the request id you choose for this gift.

### `chauffeur items set`

Store a named set and its bonus. The game applies the bonus.

```bash
chauffeur items set [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--bonus` | text | `{}` | JSON bonus, stored and not applied |
| `--name` | text |  | Required. Set name |
| `--pieces` | text | `[]` | JSON list of itemdef ids |
| `--uid` | text |  | Set uid when changing an existing set |

```bash
chauffeur items set --name "Iron Set" --pieces '[1001,1002,1003]' --bonus '{"armor":5}'
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

The bonus is stored, not applied; your game applies it. Pass `--uid` to change an existing set.
