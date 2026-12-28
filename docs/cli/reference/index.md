---
title: Command reference
sidebar_position: 1
description: Every chauffeur command, grouped on one page per command group, with every flag, an example, the output, what it needs and when it fails.
---

# Command reference

This section documents every `chauffeur` command and every flag. There is one page for each command group. Each command has:

- its usage line and a flag table (type, default, meaning, and which flags are required)
- examples you can copy
- **Output**: what it prints, and the `--json` shape
- **Needs**: the key or token it uses
- **Fails when**: what makes it stop, and with which exit code

`chauffeur <command> --help` prints the same text for your binary. The hidden `chauffeur gendocs --dir <folder>` writes the whole reference as Markdown, so it always matches the version you have. See [Completion and gendocs](./completion-and-gendocs.md).

## Command groups

| Page | Commands |
|------|----------|
| [Builds and files](./builds-and-files.md) | `build`, `addfiles`, `genbuild`, `addchangelog`, `setfiles` |
| [Upload login](./login.md) | `login`, `logout` |
| [Game repositories](./game-repositories.md) | `auth`, `repo` |
| [Symbols](./symbols.md) | `symbols` |
| [Store images](./media.md) | `media list`, `cover`, `thumbnail`, `add`, `delete`, `move`, `order`, `pull` |
| [Game info](./game-info.md) | `info`, `builds list`, `builds symbols`, `builds symbols pull`, `builds files`, `builds files pull` |
| [Crashes](./crashes.md) | `crashes`, `crashes groups`, `get`, `stack`, `dump`, `log`, `pull` |
| [Health and performance](./health-and-performance.md) | `health`, `errors`, `metrics`, `metrics query`, `compare`, `worst` |
| [Bugs and events](./bugs-and-events.md) | `bugs`, `bugs screenshot`, `bugs log`, `bugs pull` (with `--with-crash`), `events list`, `events tail` |
| [Scripted lobbies](./lobby.md) | `lobby publish`, `list`, `status`, `set`, `analytics`, `audit` |
| [Connect hosts](./hosts.md) | `hosts list`, `add`, `verify`, `remove`, `saas` |
| [Lobby data](./lobby-data.md) | `lobby data`, `lobby config`, `lobby secret`, `lobby usage` |
| [Scripted API](./scripted-api.md) | `sapi init`, `feature add`, `logic add`, `logics`, `validate`, `test`, `dev`, `publish`, `pull`, `status`, `packs`, `activate`, `logs`, `usage`, `analytics`, `audit`, `schedules`, `call` |
| [Scripted API data](./scripted-api-data.md) | `sapi data` |
| [Scripted API config and secrets](./scripted-api-config-and-secrets.md) | `sapi config`, `sapi secret` |
| [Scripted API features](./scripted-api-features.md) | `sapi features`, `sapi feature status`, `enable`, `disable`, `history` |
| [Progress](./progress.md) | `progress apply`, `progress show` |
| [Items](./items.md) | `items list`, `create`, `edit`, `icon`, `schema`, `give`, `set` |
| [Analytics](./analytics.md) | `analytics query`, `export`, `metrics`, `live`, `check`, `codegen`, `convert`, `sync`, `funnels list`, `funnels create`, `funnels query`, `funnels delete` |
| [Remote config](./config.md) | `config pull`, `push`, `publish`, `rollback`, `history` |
| [Classes](./class.md) | `class list`, `status`, `pull`, `submit` |
| [Mint keys](./mint-key.md) | `mint-key list`, `create`, `rename`, `revoke` |
| [Blog](./blog.md) | `blog`, `blog show` |
| [Patrons](./patron.md) | `patron status`, `list`, `get`, `tiers`, `tier`, `posts`, `post` |
| [Payments, payouts, and 402](./payments.md) | `wallet`, `payouts`, `pay`, `channels`, `solana` |
| [Completion and gendocs](./completion-and-gendocs.md) | `completion`, `gendocs` |

## Who each command talks to

| Needs | Commands |
|-------|----------|
| The game's [deploy key](../authentication.md) | everything except the rows below |
| A game server key (`BLAZIUM_SAPI_KEY` or `--sapi-key-stdin`), plus the deploy key to find the game (or `--game`) | `sapi call` |
| The signed-in account's token (`BLAZIUM_USER_TOKEN` or `--user-token`) | `patron`, `wallet`, `payouts`, `channels`, and `pay` on Blazium APIs |
| The signed-in account's token in `BLAZIUM_USER_TOKEN`, with no deploy key set | `class` |
| Your own account, approved in the browser | `login`, and `addfiles --existing-test-build` with the saved key |
| Nothing | `logout`, `blog`, `genbuild`, `addchangelog`, `setfiles`, `sapi init`, `sapi feature add`, `sapi logic add`, `sapi logics`, `solana`, `completion`, `gendocs`, and `sapi validate` and `sapi test` (they run a `games_sapi` binary you already have) |

## Global flags

Every command takes these. They are described in full on [chauffeur CLI](../index.md#global-flags).

| Flag | Meaning |
|------|---------|
| `--access` | Deploy key access token; overrides `BLAZIUM_ACCESS_TOKEN` |
| `--secret-stdin` | Read the deploy key secret from the first line of stdin |
| `--secret` | Deploy key secret. Visible to other processes, so chauffeur warns; prefer the environment or `--secret-stdin` |
| `--url` | API base URL; overrides `BLAZIUM_API_URL` |
| `--upload` | Upload service base URL; overrides `BLAZIUM_UPLOAD_URL` |
| `--json` | Print the result, or the error, as one JSON object on stdout. Progress goes to stderr |
| `--version` | Print the version |

## Exit codes

| Code | Meaning |
|------|---------|
| `0` | Success |
| `1` | Usage or validation error. Nothing was sent |
| `2` | The API rejected the request. The message includes the error code and a hint. A `pull` that saved some files but could not save others, or a download that failed its checksum, also exits `2` |
| `3` | Network error after retries |

## Output conventions

- Without `--json`, a command prints text for people, and progress and messages go to stderr.
- With `--json`, a command prints exactly one JSON object on stdout and progress goes to stderr, so the output can be piped into `jq`. A failure is printed as a JSON error object and still exits with the codes above.
- A command that has no text form of its own (the `items` and `mint-key` commands, `progress show` and `lobby list`) prints the service's result as indented JSON, with or without `--json`.
- Text that comes from the service or from players is shown with control characters made inert, so it cannot rewrite your terminal.
