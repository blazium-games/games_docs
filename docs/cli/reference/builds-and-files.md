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
| `--symbols` | text |  | Breakpad symbols to upload for the build: a .sym file, a directory of .sym files, or a .zip (needs a single platform) |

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
| `--external-id` | text |  | The commit or release version your app reports in its telemetry for this build. 1 to 64 letters, digits, `.`, `_`, `+` or `-`, starting with a letter or digit |
| `--follow-symlinks` | yes/no |  | Upload symlink targets listed in the spec. Off by default. Without it a listed symlink is an error, so a link cannot pull in a file outside the folder by accident. `setfiles` needs the same flag to record the link. |
| `--for-sale` | yes/no |  | Sell this build on its own (needs --price-cents) |
| `--os` | text |  | OS: windows, macos, linux, android, ios, web, any |
| `--price-cents` | number |  | Price of this build in cents |
| `--symbols` | text |  | Breakpad symbols to upload for the build: a .sym file, a directory of .sym files, or a .zip |
| `--web-engine` | text |  | Web player engine for an os=web upload. Published engines: blazium, godot, phaser, unreal, web. |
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
| `--symbols` | text |  | Breakpad symbols to upload for the build: a .sym file, a directory of .sym files, or a .zip |
| `--type` | text | `game` | Asset type |
| `--version` | text | `0.0.1` | Version |

```bash
chauffeur setfiles --files build/windows --os windows --arch x86_64 --version 1.0.0
chauffeur setfiles --files build/linux --os linux --symbols build/symbols
```

**Output.** Writes `addfiles.yml` in the current folder, replacing one that is already there, and prints `Successfully generated addfiles.yml`. With `--files` it lists the files it found first. It warns when a file looks like a credential (`.env`, `*.pem`, `id_rsa`, `secrets.json` and similar). It prints text, not JSON.

**Needs.** Nothing. It works offline and sends nothing.

**Fails when.** The `--files` folder is missing or is not a folder, it holds a symlink (without `--follow-symlinks`, or a symlink that does not point at a file), the platform values are invalid, or the engine version is invalid (exit 1).

## Class hand-ins

**Pending release.** The class features below require the updated website, service and CLI. Check `chauffeur submit --help` before planning a deadline.

Keep using your university's submission system unless your course explicitly says this hand-in replaces it.

Teachers can open **Schools and teaching**, choose a class and expand **Milestones** to add a milestone. Set a brief, the due date, the required items and whether to accept late work. The deadline is the end of that calendar day in the class time zone. **Hand-ins and extensions** gives extra time to a team or one student. Only teaching staff and the intended recipient see the extension.

Students can open **My hand-ins** in their class, choose a milestone, select the uploaded version, add a note and record AI use. Check the selected build ID and the displayed deadline. Submit again to record a new version. Earlier receipts remain available. If your team has no submission in the final 24 hours, watch for a reminder. If a scan fails, the team and teachers receive an alert.

### Before you submit

1. Sign in for the project with your personal account. A shared deploy key cannot identify a student.
2. Upload a new version to a test channel allowed by your personal key. Use the same `--game` value for login and upload.
3. Wait for the upload to finish. You can hand in while the virus scan is still running. The site records the submission time when it receives your hand-in. Starting a large upload before the deadline does not reserve a submission time.
4. Open the receipt. If the scan fails, the file stays unavailable and the team and teacher receive a notice. Arrange a new version or an extension as needed.

## `chauffeur login`

**Pending release.** Run this once per project on a computer you control.

```bash
chauffeur login --game north --name "Lab laptop"
```

Use `--game` with the project ID or its short name. The optional `--name` is the device label. Use `--no-browser` to print the approval link instead of opening a browser. Approve the matching prompt in your own account. If you cannot store the login on a shared computer, use the website.

The saved login is scoped to that project and the default Blazium services. Explicit credentials override a saved login. Keep keys, login codes and approval links out of classroom materials.

## `chauffeur submit`

**Pending release.** Use the IDs displayed in **My hand-ins**. The project in this example is `north`. Replace the example class, milestone and build values with yours.

```bash
chauffeur submit --game north --class level-design --milestone 2 --build-id bld_123 --note-file work.txt
```

| Option | What to provide |
|---|---|
| `--game` | The exact project ID or short name used with login |
| `--class` | Class ID shown on the hand-in page |
| `--milestone` | Milestone number |
| `--build-id` | The exact build ID. Required for a build or patch notes |
| `--note-file` | A UTF-8 note of up to 5,000 characters |
| `--authorship` | One of `human`, `human_agent` or `agent_heavy` |
| `--ai-uses` | Comma-separated choices from `art`, `audio`, `code`, `text`, `voice` and `runtime` |
| `--ai-note-file` | A UTF-8 explanation of up to 500 characters |

A successful submission returns a receipt, the time and whether it was late. Add `--json` for the receipt fields `handin`, `submitted_at`, `late` and `build_id`. Check **My hand-ins** before retrying a lost response. Repeating a submission keeps a separate version.

The review page preserves the build ID, file hashes, page text, images, notes and submission time. Submitted builds stay locked until the class is archived and pending scans finish. To continue working, upload a different version. The marker can download a clean file or play an eligible browser build from the receipt.

## `chauffeur logout`

**Pending release.** Remove the local login for the exact value passed to `--game`.

```bash
chauffeur logout --game north
```

To end the key's access on the server too, open **Personal upload keys** on the website and revoke that device.
