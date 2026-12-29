---
slug: /engines
title: Engines
sidebar_label: Engines
sidebar_position: 8.1
description: Blazium Engine, Godot, Unity, Unreal, Defold, and Phaser bindings for login, lobbies, bugs, ownership, progress, and the dedicated server.
---

# Engines

[Compare features and tests across seven game integrations](./integration-comparison.md).

[Try a Godot project in Blazium and return to Godot](./godot-round-trip.md).

A Blazium Engine game uses the public `BlaziumGames` singleton. A game on Godot, Unity, or Unreal uses the binding for that engine. The Godot addon is a different object and does not load the native library. The private launcher host is the class `Blazium`, and it is not part of the public engine.

| Engine | Package | Download |
| --- | --- | --- |
| Godot 4.1 and newer | [Blazium Games addon](#godot), in GDScript | [Latest version](https://github.com/blazium-games/games_plugin/releases/latest) |
| Godot 4.1 to 4.8 | [Native extension](#godot-native-extension) for crash reports, with or without the addon | [Latest version](https://github.com/blazium-games/games_godot/releases/latest) |
| Unity 2021.3 and newer | [Unity package](#unity) | [Latest version](https://github.com/blazium-games/games_unity/releases/latest) |
| Unreal Engine | [Unreal plugin](#unreal) | [Latest version](https://github.com/blazium-games/games_unreal/releases/latest) |
| Defold | [Native extension](#defold) | [Latest version](https://github.com/blazium-games/games_defold/releases/latest) |
| Blazium Engine | [Built in](#blazium-engine) | [blazium.app](https://blazium.app) |

macOS has no player build of the native library. An `sdk-*` tag publishes the full SDK drop and two player-library zips on that same tag. A `templates-*` tag publishes the engine host, not the player library.

| Zip | Contents |
| --- | --- |
| `redistributable-win64.zip` | `blazium_api64.dll` and `blazium_api64.lib` |
| `redistributable-linux64.zip` | `libblazium_api.so` |

The public drop, `game.blaze`, and launcher mode versus standalone are on [Native SDK](./sdk.md). A browser game uses [Web SDK](./web-sdk.md). The Unity package and the Unreal plugin include the library since 2.3.0, so you do not add it by hand. The Godot addon does not load it. On Linux the library needs x86-64 with glibc 2.28 or newer, for example Ubuntu 20.04 or Debian 10. The one in Unity 2.3.0 and 2.3.1 and in Unreal 2.3.0 needs glibc 2.38. The native library's default host is BlaziumLauncher. When that library is missing and the process is not a play page, sign-in starts the connect session (`wss://login.blazium.online/api/v1/connect`, or the HTTPS poll when the process cannot open a socket) instead of failing closed. A play page keeps using the host and does not put a login JWT in the game.

For a first desktop game, make a project in your engine and [create a game on Blazium Games](./storefront/create-a-project.md). Use the **App ID** under **Edit → Builds → Crash reports** wherever the instructions ask for the game UID. Replace the sample UUID in [game.blaze](#gameblaze) with this ID. Keep deploy keys out of the game. Once the game runs, [upload its exported files](./cli/index.md#quickstart).

## Blazium Engine

`BlaziumGames` loads `blazium_api64.dll` or `libblazium_api.so` from an `sdk-*` redistributable. Put that library and `game.blaze` beside the exported game. For the editor to copy both files, save `game.blaze` beside `project.godot`. Extract the [redistributable](https://github.com/blazium-games/games_sdk/releases) for your target. In Project Settings, set `blazium_games/redistributable` to the extracted DLL or SO file. If you change targets, update the path before exporting. Check the export folder for the library and `game.blaze` before you upload it. Call `init` or `init_server` once. The engine calls `RunCallbacks` from the frame hook. Do not call it again from a script. Do not call client init and dedicated-server init in the same process.

Scoped tokens come from `BlaziumGames.request_token`. Use `sapi` for scripts or `lobby` for lobbies. The engine also accepts `events` and, outside the browser, `server`. That is a different call from the private launcher host's `Blazium.request_token`, and from the Godot addon's `request_scoped_token`.

### Answers in a browser game

On the play page, the page answers a call of `BlaziumGames` a little later. Up to Blazium Engine 0.9.155, the game never got that answer, only `TIMEOUT`. From 0.9.182 on, a call first returns `pending` as `true`. `ok` is `true` then as well, so check `pending` first.

- **Questions**, such as `login_state()`: ask again in a later frame until `pending` is gone. The answer is kept for ten seconds.
- **Actions**, such as `unlock_achievement()`: call them once. A second call sends the action again. The signal `web_call_finished` has the outcome.

```gdscript
func _ready() -> void:
	BlaziumGames.web_call_finished.connect(_on_web_call_finished)
	BlaziumGames.unlock_achievement("first_win")


func _on_web_call_finished(method: String, result: Dictionary) -> void:
	if method == "player.achievement" and not result.ok:
		print("Not saved: ", result.code)
```

`method` is the name of the call in the [Web SDK](./web-sdk.md), so `unlock_achievement()` is `player.achievement`. If the page does not answer within a minute, `code` is `TIMEOUT`. Analytics calls and `report_bug()` do not send this signal. For a bug report, use `bug_report_finished`.

Games on Windows and Linux get their answers as before.

**`create_lobby()` and `join_lobby()`**

In a browser, Blazium Engine 0.9.198 and newer can create and join lobbies without the Godot addon. Use web SDK 1.7.0 or newer. Wait for `web_call_finished` with `lobby.create` or `lobby.join` and check `ok`. Listen for `web_lobby_event` for lobby messages.

In 0.9.193 these calls returned `NOT_SUPPORTED`. See [Lobbies in a Godot browser game](./multiplayer.md#godot-browser).

### Editor dock

The editor dock Blazium Games previews Scripted API and scripted lobby packs in a sandbox. The function names match the servers. The bodies stay in memory. Publish sends source `.luau` files through `chauffeur` and a deploy key. The dock does not run a pack for players. A deploy key cannot enable a feature.

`BlaziumGames` is also the name of the Unreal plugin. They are different bindings of the same library.

**Updating from a version before 0.9.125:** a game that never asks its players for consent sends no events after the update. See [After an update of Blazium Engine](./analytics/consent.md#after-an-update-of-blazium-engine).

### Android games made with 0.9.83 to 0.9.142 close at the start {/* #android-start-crash */}

An Android game exported with Blazium Engine 0.9.83 to 0.9.142 installs, but closes as soon as a player opens it. The log of the device (`adb logcat`) shows:

```text
java.lang.RuntimeException: Unable to instantiate activity ComponentInfo{com.example.game/com.godot.game.app.BlaziumApp}:
java.lang.ClassNotFoundException: Didn't find class "com.godot.game.app.BlaziumApp"
```

The export writes the wrong name of the start class into the game. **Blazium Engine 0.9.149 fixes this.** Update the editor and the export templates, delete the folder `android/build` if your project has one, and export again. If you changed files in that folder, keep a copy and add your changes to the new one.

If you cannot update yet, add one file to your project:

1. In the Android export preset, turn on **Use Gradle Build**.
2. Export once. This puts the build template into the folder `android/build` of your project.
3. Create the file `android/build/src/main/java/com/godot/game/app/BlaziumApp.java`:

   ```java
   package com.godot.game.app;

   public class BlaziumApp extends com.godot.game.BlaziumApp {
   }
   ```

4. Export again, and start the game on a device before you publish it.

We tested this with Blazium Engine 0.9.142 and an APK, on Android 16 emulators with memory pages of 4 KB and 16 KB. We have not tested it with an AAB, on a real phone, or with the versions before 0.9.142.

When you update to 0.9.149 or newer, delete the file. We exported a small game with the public 0.9.149 as an APK and as an AAB. Both start on the same emulators without the file.

## Godot

The addon is [blazium-games/games_plugin](https://github.com/blazium-games/games_plugin). Download `blazium_games-<version>.zip` from a release, or copy `addons/blazium_games` from the repository. For Godot 4.1 and 4.2, choose addon 1.13.0 or newer. Extract the archive in the folder containing `project.godot`. Check that `res://addons/blazium_games/plugin.cfg` exists. In **Project → Project Settings → Plugins**, enable **Blazium Games**. Under **General**, set `blazium/game/game_uid` to the App ID. In stock Godot, add a child node of type `BlaziumGames` to your scene to use the addon.

The addon signs in on the login websocket, then uses that session for the lobby and for peer connections. Sign-in and lobbies are described in [Multiplayer](./multiplayer.md). To create or join a lobby in a browser build, use addon 1.16.0 or newer and read [Lobbies in a Godot browser game](./multiplayer.md#godot-browser). It talks to Blazium over HTTP. It does not ship the native library.

Use `await` for `server_progress`, `request_scoped_token`, `request_chat_token` and `merge_status`. Other progress calls return through a signal. `record_standard_events` sends one event, `session_start`. To send others, call `record_standard_batch` with their names. See [Launch events](./analytics/launch-events.md).

`transfer_item` is the player call. `socket_item`, `unsocket_item`, `set_item_stats`, and `use_item` fail on a player session. Those need the owner, an accepted admin, or a mint key. Unity and Unreal forward those four to the library, and the server still rejects a player session.

The `BlaziumSapi` node calls the game's [Scripted API](./scripted-api.md) logic with a short-lived token for this game, not the login session. `invoke` returns through `call_completed` and `call_failed`. `call_logic` is the same method under the old name.

Inside a Discord activity, the addon proxies login, lobby, API, and Scripted API calls.

**Updating the addon.** Back up the project and close the editor. Move the old `addons/blazium_games` folder outside the project before extracting the new one. Keep any changes you made there separately. Check for one copy of `plugin.cfg` for this addon. Keep `project.godot`, the App ID, the user data directory and the player's files under `user://`. Reopen the project and check that the plugin is enabled. If you already have the addon, choose the native-only ZIP when adding the extension.

For a game that requires consent, turn on `blazium/analytics/require_user_consent` before the first launch. Check `form.should_ask(games)` before opening the consent form. A refusal stays in place. A previous yes may need a new answer when the text covers more data. If your game kept its own answer before the addon offered consent, restore it before starting analytics. Do not mark it as agreement to a newer notice.

### Native extension {/* #godot-native-extension */}

**Take the addon for sign-in, lobbies, analytics, script errors and bug reports. Add the [native extension](https://github.com/blazium-games/games_godot) when you want reports of native crashes.** The extension also checks players on your dedicated server and has tools for Luau scripts in the editor. It does not replace the addon.

Each [release](https://github.com/blazium-games/games_godot/releases/latest) has two packages:

- `blazium_games_godot-<version>.zip` has the extension and the addon. Take it for a new project.
- `blazium_games_native-<version>.zip` has only the extension. Take it when you have the addon already, or need only crash reports.

It works with Godot 4.1 to 4.8 on Windows, Linux, macOS and Android, and with Godot 4.2 to 4.8 on iOS. There is no version for the web yet, but the addon works there. Set it up with [Crash reports in stock Godot](./crash-reporting.md#stock-godot). Blazium Engine reports crashes by itself and does not need it.

## Unity

Setup for the package and for `blazium_api64.dll` is on [Unity and the native library](./unity.md). The package is [blazium-games/games_unity](https://github.com/blazium-games/games_unity). The package name is `com.blazium.games`. Download `com.blazium.games-<version>.tgz` and install it with Package Manager (**Add package from tarball**), or copy the package into the project as `Packages/com.blazium.games`. Package Manager can import the Client and Dedicated server samples.

The package includes `blazium_api64.dll` and `libblazium_api.so`, and Unity copies the right one into the build. Remove a copy that you added to `Assets/Plugins` for an older version. Put `game.blaze` beside the built player. Add a `BlaziumTick` component to one object. It calls `RunCallbacks` from `Update`. Do not also call `RunCallbacks` every frame.

Do not call `BlaziumApi.Init` and `BlaziumGameServer.Init` in the same process.

The public `ReportBug` method always sends the in-game report. An empty build id and an empty screenshot path omit those parts. The screenshot path check lives in the engine host, not in the C# wrapper. This package does not proxy a Discord activity.

## Unreal

Browser support is experimental. We tested a packaged Unreal Engine 5.9.0 game in Edge using Epic’s Wasm target and Emscripten 6.0.10. The game sent one event and one chat message to a local test page. Unreal received one chat rejection. We haven’t verified builds for the older HTML5 or community WebGPU targets.

The plugin is [blazium-games/games_unreal](https://github.com/blazium-games/games_unreal). Copy the `BlaziumGames` folder from `BlaziumGames-<version>.zip` into a `Plugins` folder beside your `.uproject` file. Check that `Plugins/BlaziumGames/BlaziumGames.uplugin` exists. Reopen the project and check **Blazium Games** under **Edit → Plugins**. The plugin includes C++ source, so have the C++ build tools for your Unreal version ready even for a Blueprint project. Windows (`Win64`) and Linux are the targets for the native library. The player session (`UBlaziumPlayerSession`) needs no native library, so the module also loads on Mac, Android, and iOS, and on a console once you add its platform name to `PlatformAllowList` in `BlaziumGames.uplugin`. See [Sign-in without the launcher](./standalone-sign-in.md).

The plugin includes `blazium_api64.dll` and `libblazium_api.so`, and packaging a game copies the right one. For a [packaged Windows game](./unreal-course.md#package-the-game), put `game.blaze` beside the game executable in your project’s `Binaries/Win64` folder. Start the game from the top of the package. `UBlaziumSubsystem` calls `RunCallbacks` while a session is open. Do not also call it every frame. Blueprint nodes are in the Blazium category.

Do not call client init and dedicated-server init in the same process.

In the editor, version 2.4.0 and later has a test mode: set `TestGameUid` and `TestBuildId` under `[BlaziumGames]` in `Config/DefaultGame.ini`, and the Output Log shows what the service says about each event. See [Developer runs and test mode](./analytics/sdk-event-api.md#developer-runs-and-test-mode).

`ReportBug` always sends the in-game report. An empty build id and an empty screenshot path omit those parts. The screenshot path check lives in the engine host, not in the plugin. This plugin does not proxy a Discord activity.

For a packaged Windows x64 game, plugin 2.12.0 or later can ask the player about a crash on the next launch. Follow [Unreal on Windows](./crash-reporting.md#unreal-on-windows) to check eligibility, show the consent form and handle a player change. Keep this feature off for class projects. The ordinary bug form still sends a ticket without a native stack.

### Updating an existing project

Close Unreal Editor and back up the project. Move the old `Plugins/BlaziumGames` folder outside the project, then copy the new folder from the release ZIP into its place. Check that you have a single `Plugins/BlaziumGames/BlaziumGames.uplugin`. Keep your project's `Config` and `Saved` folders. Rebuild for your Unreal version and package to an empty output folder so a library copied by hand for 2.0.0 cannot shadow the bundled one. Put your existing `game.blaze` beside the packaged game executable, keep the game UID and consent requirement, and update the build ID.

Version 2.0.0 handed events and reports to the native library. If your game kept its own drafts or event queue, keep that storage separate from the plugin. Updating the plugin does not import those files. Test the update offline with a saved refusal and a waiting report. Check that the refusal still applies before reconnecting. Keep report submission separate from permission to record gameplay.

## Defold

Use the [Blazium Games native extension](https://github.com/blazium-games/games_defold) with [official Defold](https://defold.com/). If you used an engine with Blazium built in, switch to the official editor and remove the old engine override and any copied Blazium sources first. Loading both copies can register the same Lua functions twice.

1. Open the [latest release](https://github.com/blazium-games/games_defold/releases/latest) of the extension and copy the link to `blazium-games.zip`. The link names the version, so everyone on the team builds with the same files.
2. In `game.project`, open **Project → Dependencies**. For a first install, click **+** and paste the link. For an update, replace the existing Blazium link in its current slot. Keep one copy, save and keep the same App ID and save directory so the game can find previous answers, queued events and any reports waiting to be sent.
3. Choose **Project → Fetch Libraries**. Check that `blazium_games` appears in the project. Build the game with an internet connection so Defold can compile the [native extension](https://defold.com/manuals/extensions/).
4. Add this check to a script attached to a game object in the collection that loads at startup. Run the game and check the console for the assertion message. If you already have an `init` function, add just the assertion inside it.

```lua
function init(self)
    assert(type(blazium.games.report_bug) == "function", "Blazium Games extension is missing")
end
```

This checks that the bindings loaded without submitting a report. Existing Lua calls to `blazium.games`, `blazium.lobby`, `blazium.ice`, `blazium.sapi` and `blazium.service` keep their names. The [Scripted API](https://github.com/blazium-games/games_defold#scripted-api) works on every platform. On macOS and iOS, calls for a signed-in player are off until you turn them on. In the browser, calls are [answered later](https://github.com/blazium-games/games_defold#answers-in-the-browser). The table [What works where](https://github.com/blazium-games/games_defold#what-works-where) lists the calls that do not work on desktop and phones yet. See [bug reports](./bug-reporter.md) and [analytics events](./analytics/sdk-event-api.md#web-sdk-phaser-and-defold) for setup.

On desktop, signed-in launcher features use `blazium_api64.dll` on Windows or `libblazium_api.so` on Linux alongside the executable. The HTML5 extension uses the browser player's bridge. You can also publish a game without any Blazium calls. Upload its HTML5 bundle as a [plain web build](./web-player.md) with `web_variant: defold`.

## game.blaze

UTF-8 JSON beside the player executable. Unity and Unreal do not write this file. The Godot addon uses the project setting instead.

```json
{
  "game_uid": "550e8400-e29b-41d4-a716-446655440000"
}
```

`game_uid` is the project id on blazium.games. The [schema of the newest SDK](https://github.com/blazium-games/games_sdk/blob/main/public/blazium/blaze.schema.json) also accepts `mode`, `persist`, `build_id`, `app_version`, `channel` and `require_consent`. Check the schema for the library you ship before adding optional fields.

By default (`"mode": "launcher"`) the native library talks to the Blazium launcher on the player's machine. With `"mode": "standalone"` there is no launcher: the SDK signs the player in itself over HTTPS, and `"persist": true` keeps the session between runs. See [Sign-in without the launcher](./standalone-sign-in.md).

```json
{
  "game_uid": "550e8400-e29b-41d4-a716-446655440000",
  "mode": "standalone",
  "persist": true
}
```

The Unity package and the Unreal plugin also have an engine-native player session that needs no native library and no launcher: `BlaziumPlayerSession` in Unity and `UBlaziumPlayerSession` in Unreal. They call `login.blazium.online` and `api.blazium.online` over HTTPS for sign-in, renewal, and tokens. Their Scripted API clients call `sapi.blazium.online`. Lobby, ICE, Steam ticket, and bug report calls return JSON.

## Bug reports

The Godot addon's `report_bug`, Unity's `ReportBug`, and Unreal's `ReportBug` always send the in-game report. They take the message, version, OS, architecture, log, build id, and screenshot path (the Godot addon takes the screenshot path before the build id), and an empty value leaves that part out. The build id goes in `X-Build-Id`.

On the native library, `ReportInGameBug` sends every field. `ReportBug` sends the same in-game report with the log but without a build id or screenshot. On the engine, `BlaziumGames.report_bug` is the in-game call. `Blazium.report_bug` is the short store-style report (message, OS, architecture) that the launcher uses.

A screenshot path has to stay under the game user directory (`user://` on Godot) and stops at 32 MiB. The service redacts the log before storage. See [Bug reporter](./bug-reporter.md).

## Shared calls

Godot, Unity, and Unreal share ownership, achievement unlocks, stat writes, funnel events, a progress read of unlocks and stat values, `SetPresence` when the client may write presence, and the patch-note pull described in [Deploy builds](./deploy.md). For the shared typed event API, built-in fields, sessions, queue rules, and consent across every engine, see [Unified SDK event API](./analytics/sdk-event-api.md).

The Godot addon also transfers an item. Unity and Unreal export the item calls and the server progress read. All three call the Scripted API: the SDK asks the host for a short-lived token for the game (`RequestToken` in the native library), and the Unity and Unreal clients send that token, never the login token. A browser build asks the play origin instead. See [Scripted API](./scripted-api.md#tokens). `record_standard_events` on all three sends one event, `session_start`.

## Scoped tokens from the engine host

`Blazium.request_token(audience, game_uid = "")` asks blazium.games for a short-lived token for one game and one audience: `"sapi"` for the [Scripted API](./scripted-api.md#tokens) or `"lobby"` for lobby routes. The native library's `RequestToken(audience)` sends the same request to the host over the SDK pipe (wire message 33), which is how Unity and Unreal get their tokens in a native build.

The host signs in with its own login session, posts `POST /api/v1/private/games/{game_uid}/tokens`, and returns only these keys. The login token never leaves the host. A scoped token works only for that game and audience and stops working when the player signs out.

| Key | Value |
|---|---|
| `ok` | `true` |
| `token` | The scoped token. Treat it as a secret and do not log it. |
| `audience` | `sapi` or `lobby` |
| `game_uid` | The game the token is for |
| `expires_at`, `expires_in` | When it expires, and the seconds left |

An SDK connection is bound to one game. An empty `game_uid` means that game, and any other game fails. On failure the dictionary has `ok = false`, an `error` message, and one of these codes:

| Code | Meaning |
|---|---|
| `bad_audience` | The audience is not `sapi` or `lobby` |
| `game_mismatch` | `game_uid` is not a project UUID, or not the game this connection is bound to |
| `not_logged_on` | The launcher is not signed in, or the session was refused (`401`) |
| `not_owned` | The player neither owns the game nor holds a license |
| `forbidden` | The caller is not allowed to ask for tokens (`4033`) |
| `unknown_game` | No such game |
| `feature_off` | The game's Scripted API or lobby is off (`4097`) |
| `rate_limited` | Too many requests for this player |
| `tokens_unavailable` | Staff turned scoped tokens off (`5031`) |
| `no_service` | The platform could not be reached |
| `refused` | Any other refusal |

A public engine build includes `BlaziumGames`. Launcher templates keep the private host and do not also load `BlaziumGames`. With an older launcher host the native library returns `host_too_old`. With a native library older than SDK 2.1 the Unity package returns `sdk_too_old`.

Inside a Discord activity, only the Blazium module and the Godot addon open the proxied login, lobby, and API addresses. Unity and Unreal do not. A Telegram Mini App uses the public hosts instead. See [Multiplayer](./multiplayer.md).

## Browser exports

The player catalog accepts Godot and Blazium HTML5, Unreal 4.23, Unreal 5.8 and 5.9 WebGPU, Unity WebGL, Phaser (`phaser`, any version, variant `browser`), and the named browser frameworks. A Phaser game plays in the web player and is not downloaded. See [Phaser](./phaser.md). Unreal 5.8 is the community WebGPU pack. Unreal 5.9 WebGPU is experimental and needs cross-origin isolation. Godot 4.6.1, 4.6.3, and 4.7.2 mini-game exports, plus Unity, Cocos, and Laya mini-game packs, are stored for TikTok, Douyin, or WeChat. They are not booted in the browser. See [Browser player](./web-player.md).
