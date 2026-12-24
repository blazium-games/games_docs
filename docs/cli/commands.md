---
title: Commands
sidebar_position: 4
description: Where every chauffeur command and flag is documented, grouped by what the command does.
---

# Commands

Every command and flag has its own entry in the [command reference](./reference/index.md), with a flag table, examples, the output and the failure cases. This page is the map: find the group you need, then open its page.

:::tip Scriptable Functionality
For authoring guides, base script maps, `blazium.json`, payload cookbooks, and AI workflows used with `chauffeur sapi` and `chauffeur lobby`, see [Scriptable Functionality](../scriptable/index.md).
:::

Every command also takes the [global flags](./index.md#global-flags) (`--access`, `--secret-stdin`, `--url`, `--upload`, `--json`). `chauffeur <command> --help` prints the same reference, and `chauffeur gendocs --dir <folder>` writes it as Markdown so it always matches your binary.

## Builds and files

`build`, `addfiles`, `genbuild`, `addchangelog` and `setfiles` create builds, upload their files and write the YAML files that describe them. See [Builds and files](./reference/builds-and-files.md), and [Uploads](./uploads.md) for how large files are sent.

## Symbols

`chauffeur symbols --build-id <id> <file>` uploads Breakpad `.sym` files for a build. See [Symbols](./reference/symbols.md) and the [symbols guide](./symbols.md).

## Store images

`chauffeur media list`, `cover`, `thumbnail`, `add`, `delete`, `move` and `order` manage the cover, thumbnail and gallery. See [Store images](./reference/media.md) and the [store images guide](./media.md).

## Game info

`chauffeur info` shows the game the key belongs to, and `chauffeur builds list` lists its builds. See [Game info](./reference/game-info.md).

`chauffeur bugs` reads bug reports and saves their screenshots and logs, and `chauffeur events` reads the bug and build-scan event feed. See [Bugs and events](./reference/bugs-and-events.md) and [Bug reports](./bugs.md).

## Scripted lobbies

`chauffeur lobby publish`, `list`, `status`, `set`, `analytics` and `audit` publish and run a scripted lobby. See [Scripted lobbies](./reference/lobby.md) and [Multiplayer](../multiplayer.md).

## Lobby data

`chauffeur lobby data`, `config`, `secret` and `usage` manage the [lobby data](../multiplayer.md#lobby-data) of a scripted lobby. It is a separate store from `chauffeur sapi data`. See [Lobby data](./reference/lobby-data.md).

## Scripted API

`chauffeur sapi` publishes and manages [Scripted API](../scripted-api.md) logic for the deploy key's game. The reference is split over four pages:

- [Scripted API](./reference/scripted-api.md): `init`, `feature add`, `validate`, `test`, `dev`, `publish`, `pull`, `status`, `packs`, `activate`, `logs`, `usage`, `analytics`, `audit` and `schedules`
- [Scripted API data](./reference/scripted-api-data.md): `sapi data`
- [Scripted API config and secrets](./reference/scripted-api-config-and-secrets.md): `sapi config` and `sapi secret`
- [Scripted API features](./reference/scripted-api-features.md): `sapi features` and `sapi feature`

## Progress

`chauffeur progress show` reads a game's achievement, stat, funnel and presence lists with the deploy key. `chauffeur progress apply` replaces them with a [developer login](./authentication.md#developer-login). See [Progress](./reference/progress.md) and the [progress guide](../progress.md).

## Items and mint keys

`chauffeur items` manages item definitions, icons, the Steam schema, gifts and sets, and `chauffeur mint-key` manages mint keys. See [Items](./reference/items.md), [Mint keys](./reference/mint-key.md) and [Inventory](../inventory.md).

## Blog

`chauffeur blog` and `chauffeur blog show <slug>` read the public blog and need no deploy key. See [Blog](./reference/blog.md).

## Patrons

`chauffeur patron` manages patron tiers and posts with the signed-in account's token, not a deploy key. See [Patrons](./reference/patron.md).

## Payments, payouts, and 402

`chauffeur wallet`, `chauffeur payouts`, `chauffeur pay`, `chauffeur channels`, and `chauffeur solana` inspect balances, configure payout rails (Stripe, Stripe Crypto, Direct Solana USDC, PayPal), generate local Solana Ed25519 keys, pay HTTP `402` (`MPP` / `x402 V2`) endpoints, and manage Solana Payment Channels. See [Payments, payouts, and 402](./reference/payments.md) and the [payments CLI guide](./payments.md).

## Shell completion

`chauffeur completion bash|zsh|fish|powershell` prints a completion script. See [Completion and gendocs](./reference/completion-and-gendocs.md).

## What chauffeur doesn't do

Promoting builds between channels, rolling back builds, changing prices and editing store page text happen on the website or through [MCP](../mcp/index.md). A deploy key can't do them.
