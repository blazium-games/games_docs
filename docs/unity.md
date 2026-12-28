---
title: Unity and the native library
sidebar_label: Unity DLL
sidebar_position: 8.2
description: Install the Unity package, use the included native library, and call init, auth, ownership, achievements, and the dedicated server.
---

# Unity and the native library

The Unity package is [blazium-games/games_unity](https://github.com/blazium-games/games_unity). The package name is `com.blazium.games`, for Unity 2021.3. It is MIT licensed. It is a thin binding over the native library in [blazium-games/games_sdk](https://github.com/blazium-games/games_sdk). Use the latest release: since 2.3.0 it includes the library. Standalone calls need library 2.2.0 or newer; an older library answers `sdk_too_old`. The current library is the latest `sdk-*` release. See [Native SDK](./sdk.md).

This page is the launcher path. A game that ships outside the launcher (web, mobile, console, or its own store build) signs the player in with `BlaziumPlayerSession` or the SDK's standalone mode instead; see [Sign-in without the launcher](./standalone-sign-in.md). On the launcher path the DLL does not call `api.blazium.online`. `BlaziumAPI_Init` and `BlaziumGameServer_Init` read `game.blaze`, then connect to a running Blazium host over `\\.\pipe\blazium` on Windows, or `$XDG_RUNTIME_DIR/blazium.sock` on Linux (otherwise `/tmp/blazium.sock`). That host is `games_module`, compiled into the Windows and Linux export templates. macOS has no player build of the library. This package does not proxy a Discord activity.

Godot uses [games_plugin](https://github.com/blazium-games/games_plugin) and does not load this library. That addon's node is not the engine singleton. A Blazium Engine game loads this same library through the public `BlaziumGames` singleton. Unreal uses [games_unreal](https://github.com/blazium-games/games_unreal). The Unreal plugin is also named BlaziumGames, and it is a different binding. The short comparison is on [Engines](./engines.md).

## Install the package

Download `com.blazium.games-<version>.tgz` from a [release](https://github.com/blazium-games/games_unity/releases) and install it with Package Manager (**Add package from tarball**), or copy the package into the project as `Packages/com.blazium.games`.

**For a browser game, use 2.6.0 or newer.** Versions 2.5.0 and 2.5.1 do not compile for WebGL. 2.6.0 repairs it.

Package Manager can import these samples:

| Sample | What it does |
| --- | --- |
| Client | Calls `BlaziumApi.Init`, reads the logged-on user, creates a lobby, sends one bug report, and shuts down. A shipping scene does not shut down in `Start`. |
| Analytics | Asks the player for consent, runs a session and sends level events. Works on every platform. See [Send your first event](./analytics/first-event.md#unity). |
| Dedicated server | Calls `BlaziumGameServer.Init(27015, "1.0.0")`, `LogOn`, reads the server id and one progress row, and shuts down. |

A push to `master` publishes the UPM tarball. A `templates-*` tag is the engine host, not this library. An `sdk-*` tag publishes the full SDK drop and two player-library zips on that same tag.

### Updating an existing project

Back up the project before updating. Use the same installation method as before. In Package Manager, replace the old tarball dependency with the new tarball. For an embedded package, close Unity and move the old `Packages/com.blazium.games` folder outside the project before copying the new one into place. Keep just one installation. If you copied a player library into `Assets/Plugins/x86_64` by hand for 2.0.0, remove that copy when switching to the bundled library.

Keep your application identifier, game UID, player preferences and saved data. Keep any changes you made to imported samples separately and check that the scene still has just one callback driver. The Analytics sample reads `analytics_allowed` from PlayerPrefs. If your game stores answers elsewhere, restore those answers before recording anything. Preserve a refusal and only use an earlier yes for the choices the player saw.

Version 2.0.0 handed events and reports to the native library. If your game kept its own drafts or event queue, keep that storage separate from the plugin. Updating the plugin does not import those files. Test the update offline with a saved refusal and a waiting report. Check that the refusal still applies before reconnecting. Keep report submission separate from permission to record gameplay.

## The native library

The package includes `blazium_api64.dll` and `libblazium_api.so` in `Plugins/x86_64` since 2.3.0, and Unity copies the right one into the build. You do not add it by hand. If you added a copy to `Assets/Plugins/x86_64` for an older version, remove it, because Unity refuses a build with two copies.

On Linux the library needs x86-64 with glibc 2.28 or newer, for example Ubuntu 20.04 or Debian 10. The library in packages 2.3.0 and 2.3.1 needs glibc 2.38.

To use another version of the library, take it from an `sdk-*` release and replace the file in the package:

| Zip | File |
| --- | --- |
| `redistributable-win64.zip` | `blazium_api64.dll` (the zip also contains `blazium_api64.lib`) |
| `redistributable-linux64.zip` | `libblazium_api.so` |

The SDK drop lays the same binaries out as `redistributable_bin/win64/` and `redistributable_bin/linux64/`. Windows output name is `blazium_api64`. Linux output name is `libblazium_api.so`. The Unity binding loads `blazium_api64` on Windows (`UNITY_EDITOR_WIN`, `UNITY_STANDALONE_WIN`, or `BLAZIUM_WINDOWS`) and `blazium_api` on every other target.

To build the shared library from games_sdk:

```bash
cmake -S . -B build
cmake --build build --config Release
ctest --test-dir build -C Release
```

For a C++ game, ship `blazium_api64.dll` or `libblazium_api.so` next to the game executable, with `game.blaze`. On Windows, link `blazium_api64.lib`. Include `public/` on the header path. Headers are `public/blazium/blazium_api.h` for clients and `public/blazium/blazium_gameserver.h` for dedicated servers.

If the DLL is missing, `BlaziumApi.Init` and `BlaziumGameServer.Init` return `FailedGeneric` and the error `blazium_api64.dll or libblazium_api.so is missing`. Linking the import library makes the operating system refuse to start the process when the DLL is missing.

## Configure `game.blaze`

UTF-8 JSON beside the player executable. The library checks the working directory only when the executable directory has no file. Unity does not write this file. The example shows the one required key. Check the [optional settings](./engines.md#gameblaze) against your library version. `game_uid` is the project id on blazium.games, the same value as `BLAZIUM_GAMES_APP_ID`.

```json
{
  "game_uid": "550e8400-e29b-41d4-a716-446655440000"
}
```

## Initialize

Add one `BlaziumTick` to one object. It calls `RunCallbacks` from `Update`. Do not also call `RunCallbacks` every frame.

For a desktop client, create a MonoBehaviour script named `GameStartup.cs` and attach it to the same object in the first scene. Put `using UnityEngine;` and `using Blazium.Games;` at the top of the file. Paste the code below inside `void Start()` in the `GameStartup` class. The default launcher mode needs a signed-in player with access to the game. The separate **Client** sample creates a lobby and sends a bug report after sign-in, so leave it out of this scene.

Do not call `BlaziumApi.Init` and `BlaziumGameServer.Init` in the same process. The second call returns `FailedGeneric` and the error `Do not call client init and dedicated-server init in the same process.`

```csharp
string error;
BlaziumInitResult result = BlaziumApi.Init(out error);
if (result != BlaziumInitResult.OK)
{
    Debug.LogError("Blazium init failed: " + (int)result + " " + error);
    return;
}
```

`BlaziumInitResult` matches `EBlaziumAPIInitResult` in `blazium_api_common.h`.

| Value | Name | When the native library returns it |
| --- | --- | --- |
| 0 | `OK` | Init succeeded |
| 1 | `FailedGeneric` | Any other failure, including a missing DLL or calling both inits in one process |
| 2 | `NoHost` | The launcher is not running |
| 3 | `VersionMismatch` | Defined on the enum. The games_sdk README does not say when this value is returned |
| 4 | `NoConfig` | `game.blaze` is missing |
| 5 | `InvalidConfig` | `game.blaze` does not match `public/blazium/blaze.schema.json` |
| 6 | `NotLoggedOn` | The launcher is running and nobody is logged in |
| 7 | `UnknownGame` | `game_uid` is not a blazium.games project |
| 8 | `NotOwned` | The logged-in user has no active license |

The DLL cannot start a login and does not browse the catalog. After a successful client init, call `BlaziumAPI_RunCallbacks` from the game loop and exit if `BLoggedOn()` becomes false. That call also reports playtime for the signed-in user. `BlaziumTick` is the Unity call. `BlaziumApi.Shutdown` runs only while a client session is open.

`blazium_api.h` says returned C strings stay valid for the last eight calls on the same thread and are cleared by Shutdown. The games_sdk README says string pointers are valid until the next SDK call on this thread. The Unity binding copies the bytes into a managed string before it returns.

## Auth

A client init that returns `OK` still has to have a logged-on user (on the launcher path; a `"mode": "standalone"` game gets `OK` with nobody signed in, then calls `StartLogin` and reads `LoginState`). The client sample shuts down and logs an error when `BlaziumUser.IsLoggedOn()` is false.

| Method | Returns |
| --- | --- |
| `IsLoggedOn()` | Whether the launcher session is logged on. False when no client session is open. |
| `UserUid()` | Account id |
| `DisplayName()` | Display name |
| `AvatarUrl()` | Avatar URL |
| `Username()` | Username |
| `GameUid()` | `game_uid` from `game.blaze` |

`SignInWithSteamTicket(ticket)` returns the library's JSON string. `SteamId()` and `SteamExpires()` return the strings the library last stored for that session. Calls made with no client session open return an empty string.

## Ownership

`BlaziumUser.Ownership(edition, listingUid)` returns the library's JSON string. Both arguments default to an empty string.

## Achievements, stats, and events

| Method | What it sends |
| --- | --- |
| `UnlockAchievement(slug)` | Unlocks that achievement slug |
| `SetStat(slug, value)` | Writes a stat. `value` is a 64-bit integer |
| `RecordEvent(name)` | Records one funnel event |
| `RecordEvent(name, fieldsJson)` | The same with fields: a JSON object of at most 4 KiB, such as `{"score":1200}`. The desktop library cannot send fields yet, so there it returns `NOT_SUPPORTED` and sends nothing. |
| `RecordStandardEvents(buildId, deviceUid)` | Records `session_start`. On desktop, pass your own random id for the install as `deviceUid`. Without one, all players share one id. In a WebGL build no device id is sent, `buildId` must be the build the page is running, and a repeated call in one run counts once. |
| `Progress()` | Reads unlocks and stat values |
| `SetPresence(status)` | Sets presence when the client may write presence |

In the editor, version 2.4.0 and later has a test mode: set `BlaziumTestMode.GameUid` and `BlaziumTestMode.BuildId`, and the Console shows what the service says about each event. See [Developer runs and test mode](./analytics/sdk-event-api.md#developer-runs-and-test-mode).

In a WebGL build the page answers after the call has returned, so the two event calls return `TIMEOUT` even when the event is accepted. Do not send an event again because of that. The page's answer comes to `BlaziumWebHost.HostReply` as a method name and JSON, raised from `BlaziumApi.RunCallbacks`. `IsLoggedOn` and `LoginState` give the last state the page sent. Right after `Init` the page may not know yet, so ask again on a later frame.

To send analytics events from Unity today, see [Send your first event](./analytics/first-event.md#unity). The shared rules for all SDKs are in [Unified SDK event API](./analytics/sdk-event-api.md#native-sdk-unity-and-unreal).

## Bugs, patch notices, and items

`ReportBug(message, clientVersion, osName, arch, logText, buildId, screenshotPath)` always calls the in-game report. `buildId` and `screenshotPath` default to empty, and an empty value omits that part. The screenshot path check lives in the engine host, not in the C# wrapper. The service redacts the log before storage.

`BugNotices()` and `AckBugNotices(uidsJson)` read and acknowledge bug notices. `PatchNotices()` and `AckPatchNotices(uidsJson)` do the same for patch notices. `uidsJson` is a JSON string.

`TransferItem` is the player call. `SocketItem`, `UnsocketItem`, `SetItemStats`, and `UseItem` are forwarded to the library. The server still rejects those four on a player session. They need the owner, an accepted admin, or a mint key.

## Tokens for the Scripted API and lobbies

| Method | Returns |
| --- | --- |
| `RequestToken(audience)` | The library's JSON string for `"sapi"` or `"lobby"`: `ok`, `token`, `audience`, `game_uid`, `expires_at` and `expires_in`, or `ok: false` with `code` and `error`. |
| `ForgetTokens()` | Drops held tokens, so the next request asks again. Call it after a `401`. |

The library asks the host for the token and the host asks the platform. The package never mints a token and never sees the login token. A token is for this game and one audience, and it expires within minutes. Failure codes include `bad_audience`, `not_logged_on`, `no_host`, `server_mode`, `user_changed` and `host_too_old` (the engine build is older than tokens). A library older than SDK 2.1.0 returns `sdk_too_old`. `BlaziumSapi` and `BlaziumUnitySapi.Create()` use these calls for you; see [Scripted API](./scripted-api.md#calling-from-a-game). Without a client session, or in a dedicated server, no token is given.

## Lobbies

These return the library's JSON string. The client sample passes an empty text to `CreateLobby`. An empty text uses the lobby type that is set for your game. `relay` or `scripted` is accepted only when it is that type, and the lobby server refuses every other text.

| Method | Argument |
| --- | --- |
| `CreateLobby(lobbyType)` | Empty, or the lobby type of your game |
| `JoinLobby(lobbyId)` | Lobby id |
| `LobbyStatus(lobbyId)` | Lobby id |
| `FetchIce(sessionId)` | Session id |
| `LobbySeat()` | None |
| `LeaveLobby()` | None |

## Dedicated server

`BlaziumGameServer.Init` uses the same `game.blaze` and requires the host process. It confirms the project exists. It does not require a logged-in player or a license, and it does not report playtime.

```csharp
string error;
BlaziumInitResult result = BlaziumGameServer.Init(27015, "1.0.0", out error);
if (result != BlaziumInitResult.OK)
{
    Debug.LogError("Blazium server init failed: " + (int)result + " " + error);
    return;
}
BlaziumGameServer.LogOn();
```

`LogOn` returns whether the call succeeded. `IsLoggedOn`, `ServerId`, `LogOff`, and `Shutdown` follow the server session. `Shutdown` runs only while a server session is open.

`UnlockAchievement`, `SetStat`, `RecordEvent`, and `Progress` on `BlaziumGameServer` take a server key and a user id. Each returns an empty string unless the player is built with `UNITY_SERVER`. The dedicated-server sample calls `Progress("server-key", "player-uid")` as a stand-in for those two strings.

The C API entry for a dedicated server is `BlaziumGameServer_InitEx(port, version, &err)`. Do not call it in the same process as `BlaziumAPI_Init`.
