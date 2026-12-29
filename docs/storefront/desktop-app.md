---
title: The desktop app
sidebar_position: 6
description: Download BlaziumLauncher for Windows or Linux to install, update and launch your library.
---

# The desktop app

BlaziumLauncher installs, updates and launches the games in your library. It is not BlaziumHub. BlaziumHub installs editors and lives in `{autopf}\Blazium\Engine`.

## Download it

Download it at [https://blazium.games/app](https://blazium.games/app). That page shows the version, file names, sizes, and checksums from the launcher catalog at `https://cdn.blazium.online/launcher/launcher.json`.

- **Windows**: the signed setup (`BlaziumLauncher-Setup-<version>.exe`). Windows 10 or 11, 64-bit. Run the setup. The program is `BlaziumLauncher.exe` under `{autopf}\Blazium\Games`. Shared tools live in `{autopf}\Blazium`.
- **Linux x86_64 (.deb)**. Install the Debian package with `sudo apt install ./blazium-games_<version>_amd64.deb`. The program is `/opt/blazium/games/BlaziumLauncher`, with a menu entry. There is no arm64 package.

**Linux x86_64 (AppImage)**

For a portable copy, make the AppImage executable and run it. Download a new copy to update.

Use the version shown on the download page in place of VERSION. Compare the SHA-256 checksum before running the file. The detached signature has the same filename with `.asc` appended.

```sh
chmod +x BlaziumLauncher-VERSION-x86_64.AppImage
./BlaziumLauncher-VERSION-x86_64.AppImage
```

If FUSE is unavailable, run `./BlaziumLauncher-VERSION-x86_64.AppImage --appimage-extract-and-run`.

macOS is not supported. No account is required to download. Sign in inside the app. By default the launcher checks the catalog for updates. On Windows it installs them itself. For the Debian package it tells you about a new version, and you download and install the new `.deb`. On managed computers, IT can turn off launcher updates with the lab policy. Game updates remain available.

If `blazium-cli` or BlaziumHub is already installed, the Windows setup and Debian package leave BlaziumHub's `blazium://` handler and `hub_remote.json` alone and write `launcher_remote.json` instead. Otherwise the installer registers `blazium://` itself. The Windows setup can also download BlaziumHub into the same folder.

For shared lab computers, check the [campus network guide](../campus-network.md) for download and chat connections.

## What it does

- **Library**: browse and launch purchased and free games.
- **Friends**: the friends window.
- **Chat**: friend messages and game chat on `irc.blazium.online` port 6697, one tab per friend and per game. It asks before sending a message or a game invite. See [Chat](../chat/index.md).
- **Links**: `blazium://install/<game>`, `blazium://game/<game>`, and `blazium://buy/<game>` open in BlaziumLauncher. `blazium://buy` does not install. `blazium://hub` and `blazium://install?version=` stay with BlaziumHub.

## For developers

Upload builds with `npm install -g @blazium-games/cli` (`chauffeur`). Source: [blazium-games/games_cli](https://github.com/blazium-games/games_cli). The command has builds for Windows, Linux, and macOS (Apple Silicon and Intel). See the [chauffeur CLI](../cli/index.md).
