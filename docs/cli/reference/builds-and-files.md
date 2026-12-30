---
title: Builds and files
sidebar_position: 2
description: "Reference for chauffeur build, addfiles, genbuild, addchangelog and setfiles: every flag, with examples, output and failure cases."
---


# Builds and files

These commands create builds, upload their files and write the YAML files that describe them. `build` registers builds and release notes, `addfiles` uploads one platform's files, and `genbuild`, `addchangelog` and `setfiles` write starter files without sending anything. The file formats are in [Configuration](../configuration.md); how large files are sent is in [Uploads](../uploads.md).

Platform values used by several of these commands:

| Flag | Values |
|------|--------|
| `--os` | `windows`, `macos`, `linux`, `android`, `ios`, `web`, `any` |
| `--arch` | `x86_64`, `x86`, `arm64`, `arm32`, `arm`, `universal`, `wasm32`, `wasm` |
| `--channel` | 1 to 32 lowercase letters, digits, `-` or `_`; the default is `stable` |

These commands all take the [global flags](../index.md#global-flags).

## `chauffeur build`

Create builds (one build_id per platform) from a build.yml.

Create builds from a build.yml (spec: build). Each platform in the file gets its own build_id, printed for crash reporters and CI. --os/--arch/--channel replace the file's platforms with a single one, for CI matrices.

The file can also set engine_version, media (cover, thumbnail, gallery) and symbols. Symbols need exactly one platform. Everything is validated locally before anything is sent.

```text
Platform values:
  os       windows, macos, linux, android, ios, web
  arch     x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm
  channel  1-32 lowercase letters, digits, - or _ (default stable)
```

```bash
chauffeur build --asset build.yml [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--app` | text |  | App id within the project: 1-32 lowercase letters, digits or dashes (default: the main app) |
| `--app-name` | text |  | Display name for the app, shown on the downloads page (needs an app id) |
| `--arch` | text | `x86_64` | Arch: x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm |
| `--asset` | text |  | Required. Path to build.yml |
| `--channel` | text |  | Channel: 1-32 lowercase letters, digits, - or _ (stable, alpha, beta, or dev; a custom name is for managers) |
| `--engine-version` | text |  | Blazium/Godot engine version, like 4.3 or 4.3.0-beta.2 |
| `--external-id` | text |  | The commit or release version your app reports in its telemetry for this build. 1 to 64 letters, digits, `.`, `_`, `+` or `-`, starting with a letter or digit |
| `--os` | text |  | OS: windows, macos, linux, android, ios, web, any. Replaces the file's platforms |
| `--symbols` | text |  | Debug symbols to upload for the build: a .sym, .pdb or .dSYM, an unstripped binary, a .zip of these, or a directory (needs a single platform) |

```bash
chauffeur build --asset build.yml
chauffeur build --asset build.yml --os windows --arch x86_64 --symbols build/symbols
chauffeur build --asset build.yml --engine-version 4.3 --json
chauffeur build --asset build.yml --os linux --external-id "$GITHUB_SHA"
```

**External ID.** Use `--external-id` when your app sends its own commit or version in `X-Build-Id`, because it can't know the generated `build_id` when it is compiled. Crash reports and other telemetry are then matched to this build. The ID is kept per project, OS, architecture and channel. Registering one that already belongs to another build for the same target fails. The generated `build_id` does not change. The flag wins over `external_id` in the file.

**Output.** Prints one `build_id` per platform, as `BLAZIUM_GAMES_BUILD_ID=...` lines for CI to read. With `--json`: `{"ok": true, "builds": [...], "media": {...}}`, where each build has `build_id`, `os`, `arch`, `channel` and, when uploaded, `symbols`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The game owner's email must be verified.

**Fails when.** A field in `build.yml` is missing or too long (exit 1, nothing sent), or the API rejects the build (exit 2, with a hint). Everything is validated locally before anything is sent.

## `chauffeur addfiles`

Create a platform build and upload its files from an addfiles.yml.

Create one platform build and upload its files (spec: addfiles). The listed files are zipped, checksummed and uploaded: in one streamed request up to 64 MB, otherwise in 16 MB chunks that resume after a dropped connection and retry rate limits and server errors with backoff. Build files can be up to 5 GB.

If a build with the same version, type, OS, arch and channel already exists (for example from chauffeur build), the files are added to it and its title, description and changelog are kept. Otherwise a new build is created.

Set symbols (or --symbols) to upload Breakpad symbols for the build.

--demo marks an os=web upload as the browser demo, so the store shows a Demo tag and visitors who have not bought the game play it. --for-sale/--price-cents, --designations and --embed-supported set the same choices the website's build row has. Leave them all out and the choice saved on the website is kept.

```text
Platform values:
  os       windows, macos, linux, android, ios, web
  arch     x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm
  channel  1-32 lowercase letters, digits, - or _ (default stable)
```

```bash
chauffeur addfiles --asset addfiles.yml [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--app` | text |  | App id within the project: 1-32 lowercase letters, digits or dashes (default: the main app) |
| `--app-name` | text |  | Display name for the app, shown on the downloads page (needs an app id) |
| `--arch` | text |  | Arch: x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm |
| `--asset` | text |  | Required. Path to addfiles.yml |
| `--channel` | text |  | Channel: 1-32 lowercase letters, digits, - or _ (stable, alpha, beta, or dev; a custom name is for managers) |
| `--demo` | yes/no |  | Mark this os=web build as the browser demo (shown as a Demo on the store and played by visitors who have not bought the game) |
| `--designations` | text |  | Comma-separated store shelves and launch hosts this build is for, such as steam,discord |
| `--embed-supported` | yes/no |  | Allow this web build to be embedded on other sites |
| `--engine-version` | text |  | Blazium/Godot engine version, like 4.3 or 4.3.0-beta.2 |
| `--existing-test-build` |  | `false` | Upload with a personal upload key to a native dev or beta build that the project owner already created. The app, version, type, OS, architecture and channel must match. It creates and changes no builds |
| `--export-targets` | text |  | Sites that a browser pack is checked for, separated by commas: playables, devvit, itch, newgrounds, yandex, crazygames, poki, meta, gamedistribution. Only for os=web. Some need [Grow](../../plans.md#publishing-to-other-platforms) |
| `--external-id` | text |  | The commit or release version your app reports in its telemetry for this build. 1 to 64 letters, digits, `.`, `_`, `+` or `-`, starting with a letter or digit |
| `--follow-symlinks` | yes/no |  | Upload symlink targets listed in the spec. Off by default. Without it a listed symlink is an error, so a link cannot pull in a file outside the folder by accident. `setfiles` needs the same flag to record the link. |
| `--for-sale` | yes/no |  | Sell this build on its own (needs --price-cents) |
| `--os` | text |  | OS: windows, macos, linux, android, ios, web, any |
| `--price-cents` | number |  | Price of this build in cents |
| `--symbols` | text |  | Debug symbols to upload for the build: a .sym, .pdb or .dSYM, an unstripped binary, a .zip of these, or a directory |
| `--web-engine` | text |  | Web player engine for an os=web upload. Published engines: blazium, godot, phaser, unity, unreal, web. |
| `--web-pack` | text | `browser` | What the web pack is made for: browser, tiktok, douyin or wechat. Only for os=web. A mini-game pack (tiktok, douyin, wechat) can't have export targets |
| `--web-variant` | text |  | Published variant of that web engine. A plain HTML page uses custom. Phaser uses browser. |
| `--web-version` | text |  | Published version of that web engine. A catalog version of * matches the version you ship. A plain HTML page uses "1". |

```bash
chauffeur addfiles --asset addfiles.yml
chauffeur addfiles --asset addfiles.yml --os linux --arch arm64 --channel beta
chauffeur addfiles --asset addfiles.yml --symbols build/game.sym --json
chauffeur addfiles --asset web.yml --os web --demo
```

**External ID.** `--external-id` works as in [`chauffeur build`](#chauffeur-build), but only when `addfiles` creates the build. If the build already exists, `addfiles` warns and leaves its ID as it is. Run `chauffeur build --external-id` to set it.

**Output.** Prints the `build_id`, `file_uid` and `checksum` of the build the files went to. With `--json`: `{"ok": true, "builds": [{"build_id", "file_uid", "checksum", ...}]}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`). The game owner's email must be verified.

**Fails when.** A listed file is missing, a listed symlink is given without `--follow-symlinks`, a file is over 5 GB, or the API rejects the upload (exit 2). A dropped connection, a rate limit or a server error is retried; after the retries the command exits 3. See [Uploads](../uploads.md).

The same choices can be written in `addfiles.yml` (`demo`, `for_sale`, `price_cents`, `designations`, `embed_supported`, `web_engine`, `web_version`, `web_variant`). See [Configuration](../configuration.md). For `web` and `phaser`, chauffeur checks that triple against the published catalog and scans `.html`, `.js`, `.css`, `.json`, and `.svg` before it zips the files or registers the build. A URL that exists only inside a JavaScript, CSS, or HTML comment is not that refusal. A scanned text file may be up to 4 MiB. An outside URL or a page that reads the play session is a usage error and nothing is uploaded. A `.txt` license may name a project URL. Godot, the Blazium engine shells, Unity, and Unreal are not part of that scan. A demo, an embeddable build, and a launch-host build cannot be priced. Only one build is the demo, so `--demo` replaces the earlier one.

## `chauffeur genbuild`

Write a starter build.yml.

Write build.yml in the current directory with starter values. --images adds the images in a directory to media.gallery.

```bash
chauffeur genbuild [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--app` | text |  | App id within the project: 1-32 lowercase letters, digits or dashes (default: the main app) |
| `--app-name` | text |  | Display name for the app, shown on the downloads page (needs an app id) |
| `--engine-version` | text |  | Blazium/Godot engine version, like 4.3 or 4.3.0-beta.2 |
| `--images` | text |  | Directory of gallery images to add (PNG, JPEG, GIF, WebP) |
| `--version` | text |  | Build version (default 0.0.1, at most 32 characters) |

```bash
chauffeur genbuild --version 1.0.0 --engine-version 4.3 --images art/screenshots
```

**Output.** Writes `build.yml` in the current folder, replacing one that is already there, and prints `Successfully generated build.yml`. With `--images` it first prints how many images it found. It prints text, not JSON.

**Needs.** Nothing. It works offline and sends nothing.

**Fails when.** `--engine-version` is not like `4.3` or `4.3.0-beta.2`, the `--images` folder cannot be read or holds more than 20 images, or the app id is invalid (exit 1). A `build.yml` that is a symlink is refused, not followed.

## `chauffeur addchangelog`

Append a changelog entry to build.yml.

Append a changelog entry to build.yml in the current directory (at most 100 entries).

```bash
chauffeur addchangelog --title T --description D [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--description` | text |  | Required. Changelog entry description |
| `--title` | text |  | Required. Changelog entry title |

```bash
chauffeur addchangelog --title "Fixed saves" --description "Saves no longer corrupt on exit."
```

**Output.** Rewrites `build.yml` in the current folder with the new entry added at the end and prints `Successfully added changelog entry to build.yml`.

**Needs.** Nothing. It works offline and sends nothing.

**Fails when.** `--title` or `--description` is empty, `build.yml` is missing or unreadable, its `spec` is not `build`, or it already has 100 changelog entries (exit 1).

## `chauffeur setfiles`

Write a starter addfiles.yml.

Write addfiles.yml in the current directory. --files adds every file in a directory.

```text
Platform values:
  os       windows, macos, linux, android, ios, web
  arch     x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm
  channel  1-32 lowercase letters, digits, - or _ (default stable)
```

```bash
chauffeur setfiles [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--app` | text |  | App id within the project: 1-32 lowercase letters, digits or dashes (default: the main app) |
| `--app-name` | text |  | Display name for the app, shown on the downloads page (needs an app id) |
| `--arch` | text | `x86_64` | Arch: x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm |
| `--channel` | text | `stable` | Channel: 1-32 lowercase letters, digits, - or _ (stable, alpha, beta, or dev; a custom name is for managers) |
| `--engine-version` | text |  | Blazium/Godot engine version, like 4.3 or 4.3.0-beta.2 |
| `--files` | text |  | Directory of files to add |
| `--follow-symlinks` | yes/no |  | Record symlink targets. chauffeur addfiles also needs --follow-symlinks. Record the target of a symlink. `addfiles` also needs `--follow-symlinks` before it uploads one. |
| `--include-hidden` | yes/no |  | Include dotfiles and dot-directories (skipped by default). Dotfiles are skipped by default so `.git` or `.DS_Store` is not uploaded by accident. |
| `--os` | text | `windows` | OS: windows, macos, linux, android, ios, web, any |
| `--symbols` | text |  | Debug symbols to upload for the build: a .sym, .pdb or .dSYM, an unstripped binary, a .zip of these, or a directory |
| `--type` | text | `game` | Asset type |
| `--version` | text | `0.0.1` | Version |

```bash
chauffeur setfiles --files build/windows --os windows --arch x86_64 --version 1.0.0
chauffeur setfiles --files build/linux --os linux --symbols build/symbols
```

**Output.** Writes `addfiles.yml` in the current folder, replacing one that is already there, and prints `Successfully generated addfiles.yml`. With `--files` it lists the files it found first. It warns when a file looks like a credential (`.env`, `*.pem`, `id_rsa`, `secrets.json` and similar). It prints text, not JSON.

**Needs.** Nothing. It works offline and sends nothing.

**Fails when.** The `--files` folder is missing or is not a folder, it holds a symlink (without `--follow-symlinks`, or a symlink that does not point at a file), the platform values are invalid, or the engine version is invalid (exit 1).

## `chauffeur delivery`

Manage the distribution settings for a game. These commands do not submit a build to a store. First save the destination and channel in **Managed delivery** on the game page. Use the game owner's developer login on a trusted computer with the default Blazium API.

## `chauffeur delivery status`

Check which details the destination needs and whether settings are saved. Use `--game` for the game ID and `--channel` for the saved channel (`dev`, `alpha`, `beta` or `stable`). Saved credentials stay hidden.

```sh
chauffeur delivery status google-play --game GAME_UID --channel dev
```

## `chauffeur delivery push`

Save the settings for the same destination and `--channel`. Supply `--app-id`. Include `--account-id`, `--key-id` or `--credential-file` only when `status` asks for them. Keep the store API credential file outside source control and builds. Keep app-signing keys separate. Use `--replace` only to replace saved settings.

```sh
chauffeur delivery push google-play --game GAME_UID --channel dev --app-id com.example.game --credential-file /private/play.json
```

Saving the details does not verify them with the store. If the settings change while you work, run `status` again before retrying.

## `chauffeur delivery remove`

Remove the saved distribution settings for the destination. Check the game and `--channel` first. Removal requires `--confirm`.

```sh
chauffeur delivery remove google-play --game GAME_UID --channel dev --confirm
```
