---
slug: /sdk
title: Native SDK
sidebar_label: Native SDK
sidebar_position: 8.05
description: The Windows and Linux native library a launcher game uses, and when a browser game should use the web SDK instead.
---

# Native SDK

A Windows or Linux game that runs from [BlaziumLauncher](./storefront/desktop-app.md) uses this library. A browser game uses the [web SDK](./web-sdk.md). Godot, Unity, Unreal, and Phaser use their own packages and call the same platform. For typed game events, sessions, delivery, and consent across every SDK, see [Unified SDK event API](./analytics/sdk-event-api.md#native-sdk-unity-and-unreal).

The public drop is [blazium-games/games_sdk](https://github.com/blazium-games/games_sdk). The library version is the current `sdk-*` release. Standalone calls need 2.2.0 or newer. The Unity package stays at 2.2.0; that number is the minimum library for those calls, not the only published library version.

## What a release contains

Each release has:

| File | What it is |
| --- | --- |
| `games-sdk-windows.zip` | Full Windows drop: headers, samples, and the redistributable |
| `games-sdk-linux.tar.gz` | Full Linux drop |
| `redistributable-win64.zip` | `blazium_api64.dll` and `blazium_api64.lib` |
| `redistributable-linux64.zip` | `libblazium_api.so` |

Windows and Linux only. There is no macOS library. Headers, the `game.blaze` schema, and the samples are MIT. The binaries are under [SDK_AGREEMENT.txt](https://github.com/blazium-games/games_sdk/blob/main/SDK_AGREEMENT.txt). You may ship them unmodified inside your game. Check `SHA256SUMS.txt` before you ship a library.

The Linux library is for x86-64 systems with glibc 2.28 and the libstdc++ of GCC 8, or newer. Debian 10, Ubuntu 20.04 and RHEL 8 are the oldest that have both. Releases up to sdk-v2.3.9 need glibc 2.38 and do not load on Ubuntu 22.04 or Debian 12.

## Which path

| You are building | Use |
| --- | --- |
| A Windows or Linux game launched by BlaziumLauncher | This library, `"mode": "launcher"` |
| A desktop game with no launcher on the machine | This library, `"mode": "standalone"` |
| A browser game | [Web SDK](./web-sdk.md). The launcher does not install that pack |
| Godot | [games_plugin](https://github.com/blazium-games/games_plugin). It does not load this library. The [native extension](./engines.md#godot-native-extension) includes it for games on Windows and Linux x86-64 |
| Blazium Engine | The public `BlaziumGames` singleton. Launcher mode still talks to the launcher. Standalone mode talks to the services. This module is not a second host |
| Unity | [Unity and the native library](./unity.md) |
| Unreal | [Engines](./engines.md) |
| Phaser | [Phaser](./phaser.md) and [games_phaser](https://github.com/blazium-games/games_phaser) |

## game.blaze

UTF-8 JSON beside the player executable. `game_uid` is the project id.

```json
{
  "game_uid": "550e8400-e29b-41d4-a716-446655440000"
}
```

`"mode": "launcher"` is the default. The library talks to BlaziumLauncher over `\\.\pipe\blazium` on Windows, or `$XDG_RUNTIME_DIR/blazium.sock` on Linux (otherwise `/tmp/blazium.sock`). `"mode": "standalone"` means there is no launcher: the SDK signs the player in itself. `"persist": true` is standalone only. See [Sign-in without the launcher](./standalone-sign-in.md) and [Engines](./engines.md).

Do not call client init and dedicated-server init in the same process.

## When init fails

A launcher-mode game does not start when:

- `blazium_api64.dll` or `libblazium_api.so` is missing.
- `game.blaze` is missing or does not match the schema.
- The launcher is not running (`NoHost`).
- The launcher is running and nobody is signed in (`NotLoggedOn`).
- `game_uid` is not a blazium.games project (`UnknownGame`).
- The signed-in player has no license (`NotOwned`). A free game gets its license when the launcher installs it, so run it from the launcher's library first.
