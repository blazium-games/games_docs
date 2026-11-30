---
title: Scripted API config and secrets
sidebar_position: 11
description: "Reference for chauffeur sapi config and sapi secret: remote config values for scripts and write-only secrets."
---


# Scripted API config and secrets

`sapi config` stores remote config values that scripts read with `config.get`. `sapi secret` stores write-only secrets that scripts read with `secrets.get`. Both need the game's [deploy key](../authentication.md).

## `chauffeur sapi config`

Read and change remote config values.

Remote config values are read by scripts with `config.get`. A `--public` value can also be read by game clients.

### `chauffeur sapi config get`

List remote config values.

```bash
chauffeur sapi config get [flags]
```

```bash
chauffeur sapi config get
chauffeur sapi config get --json
```

**Output.** Prints every config value and whether it is public.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi config set`

Set a remote config value (plain text is stored as a string).

```bash
chauffeur sapi config set <name> <json value> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |
| `--public` | yes/no |  | Let game clients read this value |

```bash
chauffeur sapi config set motd '"Double XP this weekend"' --public
chauffeur sapi config set max_lives 5 --channel beta
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

A value that is not valid JSON is stored as a string. With no `--channel` the value applies to every channel.

### `chauffeur sapi config delete`

Delete a remote config value.

```bash
chauffeur sapi config delete <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |

```bash
chauffeur sapi config delete motd --channel beta
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

## `chauffeur sapi secret`

Store write-only secrets for scripts.

Secrets are write-only: no command prints a value after it is stored. Scripts read them with `secrets.get`.

### `chauffeur sapi secret list`

List secret names (values are never shown).

```bash
chauffeur sapi secret list [flags]
```

```bash
chauffeur sapi secret list
```

**Output.** Prints secret names only.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur sapi secret set`

Store a secret; the value is read from stdin or --from-file.

```bash
chauffeur sapi secret set <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |
| `--from-file` | text |  | Read the value from this file instead of stdin |

```bash
printf '%s' "$SHOP_SECRET" | chauffeur sapi secret set shop_hook
chauffeur --secret-stdin sapi secret set shop_hook --from-file shop-secret.txt
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

The value is read from stdin unless `--from-file` is given. When the deploy secret also comes from stdin (`--secret-stdin`), pass the value with `--from-file`. A value is at most 16 KiB.

### `chauffeur sapi secret delete`

Delete a secret.

```bash
chauffeur sapi secret delete <name> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel` | text |  | Release channel (empty applies to every channel) |

```bash
chauffeur sapi secret delete shop_hook
```

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).
