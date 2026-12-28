---
title: Game repositories
sidebar_position: 5.6
description: "Check game repository availability and manage Git access for a device with chauffeur auth and chauffeur repo."
---

# Game repositories

Use the latest version of Chauffeur for builds on push. Repository access also depends on availability for your game. Check with `chauffeur repo status --game starfall`, replacing `starfall` with your game UID. For permission to upload test builds, see [Upload login](./login.md).

## `chauffeur auth`

Manage this computer’s access to a game’s source. Use the same `--game` value for approval, status and logout.

### `chauffeur auth login`

Request browser approval for Git access and prepare a local SSH signing key. Use `--name` to give the device a recognizable label on the approval screen. The default label is `Chauffeur`. Use `--device` to display the approval code without opening a browser.

### `chauffeur auth status`

Check whether this computer is signed in for Git and whether the game repository is available.

### `chauffeur auth logout`

Revoke this computer’s Git access for the selected game and remove its local login.

## `chauffeur repo`

Manage a game’s private Git repository and large files. For a new working copy, use `clone`. For an existing local Git repository, use `connect`.

### `chauffeur repo status`

Show the game’s repository address and whether the repository is available.

### `chauffeur repo request`

Request an empty private Git repository for a game you own. Check availability before requesting one.

### `chauffeur repo clone`

Clone the repository and configure commit signing and Git LFS. An optional directory argument selects the local destination.

### `chauffeur repo connect`

Run this in an existing local Git repository to add the `blazium` remote and enable Git LFS and SSH commit signing for that working copy.

### `chauffeur repo fetch`

Fetch the latest changes from `blazium` so you can review them before updating your working copy.

### `chauffeur repo pull`

Update the working copy by fast-forwarding from `blazium/main`. If the branches have diverged, review the differences before continuing.

### `chauffeur repo push`

Push signed commits to the destination branch. The default is `main`. Use `--branch` to select another destination. This command does not force a push.

### `chauffeur repo watch`

Run a build on your own computer or dedicated runner whenever the latest commit on `main` changes. Use `--game` with the same UID you used for Git login and `--pipeline` with the path to a trusted YAML file. Add `--once` to check the current commit and exit. Add `--deploy` to stage the completed targets on the game's `dev` channel. For a scheduled job, `--once --json` returns the commit, version, state and checksums. A staged run includes the build and file IDs.

## Build on push

Chauffeur checks the first commit it sees, then checks once a minute between runs. Several pushes between checks can produce one build of the latest commit. Other branches stay out of the pipeline. Stopping Chauffeur stops the watcher. The next start checks the latest commit again.

### 1. Prepare your runner

Use a dedicated machine with Git, Chauffeur on the PATH and a local Docker daemon running Linux containers. Only enable this for a project whose contributors and build scripts you trust. Anyone who can push to `main` can run code inside the build container and choose the files sent to testers.

1. Approve the device with `chauffeur auth login --game GAME_UID` and check it with `chauffeur repo status --game GAME_UID`. Replace `GAME_UID` with the game's UID throughout.
2. Prepare an image with `/bin/sh`, `tar`, your engine, export templates and dependencies already installed. Check its full ID with `docker image ls --no-trunc`. The image needs to work as user 65532 with a read-only root filesystem and no network. Keep secrets and signing keys out of the image.
3. In the game's **Source** page, open **Build on push** and choose **Set up a runner**. Choose your targets, supply the full local image ID and download `runner.yml`. Keep this file on the runner outside the game repository. Alternatively, start with the file below.

```yaml
game_id: "GAME_UID"
image: "sha256:REPLACE_WITH_64_LOWERCASE_HEX_DIGITS"
targets:
  - os: windows
    arch: x86_64
  - os: linux
    arch: x86_64
  - os: macos
    arch: universal
  - os: android
    arch: arm64
  - os: ios
    arch: arm64
  - os: web
    arch: wasm32
    web_engine: web
    web_version: "1"
    web_variant: custom
```

Keep only targets the image can build. Set `image` on a target to use a different local image for it. See [platform values](../configuration.md#platform-values) for other architectures. Use `any` for a cross-platform content pack. A web target needs the player catalog's `web_engine`, `web_version` and `web_variant`. The example is for a custom HTML game. The [web upload settings](../configuration.md) also support `web_pack` and `export_targets`.

A target describes the output package. It does not install an SDK. An iOS build that needs Xcode or a macOS signing step needs a separate compatible toolchain. This runner uploads artifacts to Blazium Games. Public promotion, App Store submission, notarization and distribution signing remain separate.

### 2. Add the build script to the game

Commit `ci/build.sh` with LF line endings. Chauffeur runs it with `sh -e` in the project root. The four arguments are the target OS, architecture, full Git commit and empty output directory. Exit with a nonzero status if your tests or export fail. Write only the files for players into the output directory. Chauffeur packages them as a ZIP.

For a first test, select just **Web** and use a project that already has `public/index.html` and its assets.

```sh
set -eu
test "$1" = web
test "$2" = wasm32
test -s public/index.html
cp -R public/. "$4/"
```

For a Blazium project, use the preset names in your `export_presets.cfg`. For example, an image with Blazium and templates for Linux and Windows can run this script with the two x86_64 targets.

```sh
set -eu
case "$1/$2" in
  linux/x86_64)   preset="Linux"; file="Game.x86_64" ;;
  windows/x86_64) preset="Windows Desktop"; file="Game.exe" ;;
  *) echo "Missing export preset for $1/$2" >&2; exit 1 ;;
esac
blazium --headless --path . --export-release "$preset" "$4/$file"
test -s "$4/$file"
```

A Blazium or Godot pack can use `--export-pack` with the project's web preset and a single `.pck` output. Set the web engine, version and variant to match that pack.

### 3. Check the build before uploading

Push the script in a signed commit to `main`. Run this in the directory containing `runner.yml`.

```sh
chauffeur repo watch --game GAME_UID --pipeline runner.yml --once
```

Build-only runs need no deploy key. The runner prints the artifact checksums and removes the temporary files. It reads Git blobs at the selected commit and verifies each Git LFS object's size and SHA-256. Use regular files. Symlinks, submodules and external LFS servers are unsupported.

### 4. Stage new pushes on dev

Configure the game's existing deploy key through the runner's private environment. Use `BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY` on the runner. Keep both out of Git and the pipeline file. The Git device and deploy key must belong to the same game. A personal upload login cannot create these builds.

```sh
chauffeur repo watch --game GAME_UID --pipeline runner.yml --deploy
```

Leave this command running. Git access lasts up to 24 hours. When it ends, run `chauffeur auth login --game GAME_UID` again and restart the watcher.

Use Ctrl+C to stop. Restart after changing the runner file. One local watcher runs per game. For each target, the container gets a clean snapshot and a writable temporary workspace. It gets no Git credentials, deploy key, Docker socket or host folder. Each target has 2 CPUs, 4 GiB RAM, a 3 GiB workspace and 30 minutes. Use up to 32 distinct targets, a source snapshot up to 2 GiB, up to 2 GiB of output per target and up to 5 GiB of ZIPs combined.

All targets must build before uploads start. Staging proceeds one target at a time. A clean scan and a matching file checksum are required for each target. If a newer commit arrives or an upload fails, some files can already be on dev. Check the complete target list before promotion. A retry checks the existing files and stops on mismatched bytes. Make your exports reproducible. After three failures on a commit the watcher waits for a new push. Restart it to try that commit again.

A saved receipt skips a completed version after restart. Build checks and deployments use separate receipts. Changing a target, an image or the repository generation changes the candidate version. Review staged builds in the game editor. A push never promotes a public release.
