---
title: chauffeur CLI
sidebar_position: 1
description: Install chauffeur, the Blazium Games upload tool for builds, debug symbols and store images, and ship a first build in five commands.
---

# chauffeur CLI

`chauffeur` is the Blazium Games upload tool. Source: [blazium-games/games_cli](https://github.com/blazium-games/games_cli). Everything that sends files to the store goes through it or the [upload API](../deploy.md#2b-upload-with-the-api): builds, per-platform files, Breakpad debug symbols and store page images. The [developer MCP server](../mcp/index.md) can list and delete these but never uploads them. Downloading goes the other way: chauffeur pulls crashes, symbols, build files and store images to disk. The website can also upload store page images (cover, thumbnail and gallery) on the game's edit page.

Scripted lobby packs are published with `chauffeur lobby publish`. `chauffeur lobby set` turns the lobby on, chooses relay or scripted, and switches TURN. See [Multiplayer](../multiplayer.md). Achievement, stat, funnel, and presence lists are uploaded with `chauffeur progress`. See [Progress](../progress.md). Bug reports for the same game are listed with `chauffeur bugs`, which also saves the screenshot and the full log. See [Bug reports](./bugs.md). Crash reports, with their dumps, logs and stack traces, and the Breakpad symbols and build files of a build are downloaded with `chauffeur crashes`, `chauffeur builds symbols pull` and `chauffeur builds files pull`, for automation and offline debugging. See [Crash reporting](../crash-reporting.md#pulling-crashes-with-chauffeur). Custom Scripted API endpoints are scaffolded with `chauffeur sapi logic add` and tried live with `chauffeur sapi call`. See [Scripted API](../scripted-api.md).

Agents that ship a build use the `blazium-games-deploy` skill from `npm install @blazium-games/skills`. Store pages and deploy keys use `blazium-games-store-page` and `blazium-games-keys`.

chauffeur authenticates with the game's [deploy key](./authentication.md), so it runs the same way on your machine and in CI.

## Class hand-ins

The personal login and submission commands are **pending release**. See the [class workflow and command reference](./reference/builds-and-files.md#class-hand-ins) for login, deadlines, exact builds and receipts.

## Install

```bash
npm install -g @blazium-games/cli
chauffeur --version
```

The package is `@blazium-games/cli`. The command is `chauffeur`. You can still download the zip for your platform. Each one contains the `chauffeur` binary and a `VERSION` file.

| Platform | Archive |
|----------|---------|
| Windows x86_64 | `https://cdn.blazium.online/tools/chauffeur/windows-amd64/latest/archive/default` |
| Linux x86_64 | `https://cdn.blazium.online/tools/chauffeur/linux-amd64/latest/archive/default` |
| Linux arm64 | `https://cdn.blazium.online/tools/chauffeur/linux-arm64/latest/archive/default` |
| macOS Apple silicon | `https://cdn.blazium.online/tools/chauffeur/darwin-arm64/latest/archive/default` |
| macOS Intel | `https://cdn.blazium.online/tools/chauffeur/darwin-amd64/latest/archive/default` |

To pin a version, replace `latest` with the version number from a `VERSION` file.

Linux and macOS:

```bash
curl -fsSL -o chauffeur.zip https://cdn.blazium.online/tools/chauffeur/linux-amd64/latest/archive/default
unzip -o chauffeur.zip chauffeur && chmod +x chauffeur
./chauffeur --version
```

Windows (PowerShell):

```powershell
Invoke-WebRequest -Uri https://cdn.blazium.online/tools/chauffeur/windows-amd64/latest/archive/default -OutFile chauffeur.zip
Expand-Archive -Force chauffeur.zip .
.\chauffeur.exe --version
```

On macOS, a binary downloaded with a browser may be quarantined. Remove the flag with `xattr -d com.apple.quarantine chauffeur`.

## Quickstart

Get a deploy key from your game's edit page (**Deploy keys** tab) and export it, then:

```bash
export BLAZIUM_ACCESS_TOKEN=...   # access token; it stays on the Deploy keys tab
export BLAZIUM_SECRET_KEY=...     # secret; shown once, and it cannot be shown again

chauffeur info                                              # 1. check the key and see what the listing still needs
chauffeur genbuild --version 1.0.0                          # 2. write build.yml, then edit its title and description
chauffeur build --asset build.yml --os windows --arch x86_64   # 3. register the build with its release notes
chauffeur setfiles --files ./export/windows --os windows --arch x86_64 --version 1.0.0   # 4. write addfiles.yml
chauffeur addfiles --asset addfiles.yml                     # 5. zip and upload the files to that build
```

Add release notes before step 3 with `chauffeur addchangelog --title "Launch" --description "First public build"`. You can skip steps 2 and 3: `addfiles` creates the build itself when none matches, titled after its version and platform.

`build` and `addfiles` print the `build_id` as `BLAZIUM_GAMES_BUILD_ID`. Put it in your game's crash reporter settings (see [Crash reporting](../crash-reporting.md)) and upload the build's [debug symbols](./symbols.md).

The game owner's email must be verified before any upload is accepted.

## Global flags

| Flag | Meaning |
|------|---------|
| `--access` | Deploy key access token; overrides `BLAZIUM_ACCESS_TOKEN` |
| `--secret-stdin` | Read the deploy key secret from the first line of stdin |
| `--secret` | Deploy key secret. Visible to other processes, so chauffeur warns; prefer the environment or `--secret-stdin` |
| `--url` | API base URL; overrides `BLAZIUM_API_URL` (default `https://api.blazium.online/api/v1`) |
| `--upload` | Upload service base URL; overrides `BLAZIUM_UPLOAD_URL` (default `https://uploader.blazium.online/api/v1`) |
| `--json` | Print the result, or the error, as one JSON object on stdout. Progress goes to stderr |
| `--version` | Print the version |

## Exit codes

| Code | Meaning |
|------|---------|
| `0` | Success |
| `1` | Usage or validation error. Nothing was sent |
| `2` | The API rejected the request. The message includes the error code and a hint |
| `3` | Network error after retries |

## Next

- [Authentication](./authentication.md): deploy keys and where chauffeur reads them from
- [Configuration](./configuration.md): the `build.yml` and `addfiles.yml` schema
- [Commands](./commands.md): every command and flag
- [Uploads](./uploads.md), [Store images](./media.md), [Symbols](./symbols.md), [CI](./ci.md), [Troubleshooting](./troubleshooting.md)
