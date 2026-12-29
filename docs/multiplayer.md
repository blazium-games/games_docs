---
sidebar_position: 8
---

# Multiplayer

:::tip Scriptable Functionality
For a full scripting reference covering `blazium.json`, lobby callbacks, `sapi.*`, `lobby.rpc.register`, `system.http_request`, and examples, see [Scriptable Functionality](./scriptable/index.md) and [Scripted Lobby Scripting](./scriptable/scripted-lobby-scripting.md).
:::

A Blazium Engine game uses the public `BlaziumGames` singleton. A game built on another Godot engine vendors the public `games_plugin` addon and sets `blazium/game/game_uid` to the project id from the editor. The addon node is not the engine singleton. Unity and Unreal games use the packages on [Engines](./engines.md). They call the native library instead of opening these sockets themselves.

## Sign-in

The game opens a websocket to `wss://login.blazium.online/api/v1/connect` with protocols `blazium` and the project id. It sends `getid`, then `getlogin`, and receives the session token. GitHub, X, Discord, and Steam are the providers a game can turn on, and email and password is a fifth that is off until the developer turns it on. A game with no websocket (a phone, a console, an engine client) starts the same sign-in over HTTPS and polls for the result, and the player can enter a short code at `https://blazium.games/connect` instead of opening a link. See [Sign-in without the launcher](./standalone-sign-in.md).

## Lobby and connections

For a first lobby, open the game’s **Lobbies** settings, turn on **Enable lobbies**, choose **Relay** and click **Save settings**. Use two signed-in players who both have access to the same game. In a desktop Blazium Engine game, after client initialization, call `BlaziumGames.create_lobby("relay")` once for the first player. Use the lobby ID with `BlaziumGames.join_lobby(lobby_id)` for the second player. Check that both players reach `seated` before testing messages.

Choose Relay or Scripted. Relay seats players without a pack. Scripted runs a published Luau pack. A separate switch turns TURN and STUN on or off for that game.

Create or join returns only after the player is admitted. The response includes `lobby_url`, `ice_enabled`, and, when TURN is on, `ice_session_id`. The module opens the lobby socket after that call succeeds. `lobby_seat` and SDK message 19 report `seated`, `lobby_loading`, or `lobby_failed`. The SDK does not open the socket. The `games_plugin` addon opens its own.

A game that cannot hold the login session, such as a browser game, can create, join, and read the status of a lobby with a scoped token for the `lobby` audience instead. A player who signed in without the launcher gets one from the session (see [Sign-in without the launcher](./standalone-sign-in.md)). It asks for one the same way as for the [Scripted API](./scripted-api.md#tokens) and sends it as `Authorization: Bearer <token>`. A Blazium Engine game asks for a token with `BlaziumGames.request_token("lobby")`, and a native Unity or Unreal build with `RequestToken("lobby")` (see [Engines](./engines.md#scoped-tokens-from-the-engine-host)). The token opens these lobby routes for its own game only. Any other route, and another game's lobby, refuses it, and a `sapi` token is not accepted here. The player must still own the game or hold a license, and the lobby must be on. The `ticket` in that response is what `auth` sends on `wss://lobby.blazium.online/`, not the scoped token. A play frame at `https://{game_uid}.play.blazium.online` can call these three routes. The page asks `POST /blazium/token` for that lobby or Scripted API token. The play session itself stays in the `HttpOnly` `__Host-play` cookie. The page cannot read that cookie, and the document does not contain it.

The lobby socket is `wss://lobby.blazium.online/`. ICE servers come from `https://stun.blazium.online/v1/ice` using `ice_session_id` from that response. Relay uses `wss://turn.blazium.online/v1/signal`. When the TURN switch is off, the game does not request ICE. A presence notice on the lobby socket does not replace that ICE fetch. Achievements, stats, funnel events, and that notice are described in [Progress](./progress.md).

Inside a Discord activity, the module and the Godot addon send API calls to `https://{applicationId}.discordsays.com/.proxy/blazium/api` and open `wss://{applicationId}.discordsays.com/.proxy/blazium/login/api/v1/connect` and `wss://{applicationId}.discordsays.com/.proxy/blazium/lobby/` instead of the public hosts. Turn lobbies on as Relay or Scripted, and leave the TURN switch off. Discord does not carry WebRTC. A Discord player still has to sign in and own the game or hold a license before the lobby socket accepts them. Unity and Unreal do not open these sockets. A Telegram Mini App uses `api.blazium.online`, `login.blazium.online`, and `lobby.blazium.online` directly. The same sign-in and license rule applies before the lobby socket accepts them. STUN and TURN are not offered.

### Lobbies in a Godot browser game {/* #godot-browser */}

Use version 1.16.0 or newer of the [Godot addon](./engines.md#godot). `create_lobby` and `join_lobby` of its `BlaziumLobby` node then work in the [browser player](./web-player.md). The page that runs your game makes or joins the lobby, and the same signals report the result as in a desktop build.

There is nothing else to set up. The addon makes the node that talks to the page itself, once for the whole game. With 1.15.0 your game has to add it: in **Project Settings > Globals > Autoload**, add `res://addons/blazium_games/blazium_service.gd` with the name `BlaziumBridge`. Without it, every lobby call in a browser ends in `lobby_failed` with `NO_HOST`. If your game has this autoload already, keep it. The addon uses it. If it has none and you update to 1.16.0, other calls to the page start to work as well, such as achievements and sign-in. [The README](https://github.com/blazium-games/games_plugin#readme) lists them.

```gdscript
@onready var lobby: BlaziumLobby = $BlaziumLobby

func _ready() -> void:
    lobby.lobby_created.connect(func(lobby_id: String): print("Created ", lobby_id))
    lobby.lobby_joined.connect(func(lobby_id: String): print("Joined ", lobby_id))
    lobby.lobby_failed.connect(func(message: String): print("No lobby: ", message))

func _on_create_pressed() -> void:
    lobby.create_lobby("", "")
```

- **The player must be signed in.** A guest gets `lobby_failed`. The page uses its own sign-in, so the first argument is not used in a browser. In a desktop build it is the player's session or a `lobby` token.
- **The lobby has the type set for your game.** A type in the second argument changes nothing in a browser.
- **Do not only `await lobby.lobby_created`.** A create or join that still waits gets no answer any more when the game calls `leave_lobby` (only `lobby_left` fires) or another player signs in. A failure arrives as `lobby_failed`. Connect the signals as above, or set your own time limit and call `leave_lobby` when it is over.
- **A lost connection** arrives as `lobby_failed` with "Connection lost".
- **A class project has no lobby chat.** The server refuses `send_chat` with "Chat is off for class projects". See [When the server refuses a chat message](#chat-rejected).
- **Script presence:** when your lobby script sets a player's presence, a browser game passes it on with one [Scripted API](./scripted-api.md) call each time.

Up to 1.13.1 the addon reported a lobby in a browser although there was none. Version 1.14.0 answers with `lobby_failed`.

**`BlaziumGames.create_lobby` and `BlaziumGames.join_lobby`**

In a browser, Blazium Engine 0.9.198 and newer can create and join lobbies without the Godot addon. Use web SDK 1.7.0 or newer. Wait for `web_call_finished` with `lobby.create` or `lobby.join` and check `ok`. Listen for `web_lobby_event` for lobby messages.

In 0.9.193 these calls returned `NOT_SUPPORTED`. Before that they returned a lobby token, although there was no lobby. If your game used that token, call `BlaziumGames.request_token("lobby")` instead.

### When the server refuses a chat message {/* #chat-rejected */}

Your lobby script can refuse a message with `_can_peer_chat`, and a class project has no lobby chat. Sending still works at first. The refusal comes a moment later, with the code `CHAT_REJECTED`, and the player stays in the lobby. Do not treat it like a failed join.

| Your game uses | How it hears about the refusal |
| --- | --- |
| Godot addon, on desktop and in a browser | From 1.17.0: the signal `chat_rejected(code, message)` of `BlaziumLobby`. In every version: `lobby_failed` with the same text |
| Web SDK | From 1.8.0: the event `lobby.chat_rejected` with `request_id`, `code` and `message`. In every version: `lobby.message` with the answer of the server: `ok` is `false` and `err.code` is `CHAT_REJECTED` |
| Unity package, in a browser | From 2.12.0: `BlaziumWebHost.LobbyChatRejected`, with JSON that has `request_id`, `code` and `message` |
| Unreal plugin, in a browser | From 2.11.0: `OnLobbyChatRejected` of the Blazium subsystem, with the same JSON |
| Defold extension | From 1.3.0: your lobby listener gets `lobby.chat_rejected` with the same JSON |

The [native Godot extension](./engines.md#godot-native-extension) has addon 1.17.0 in its larger ZIP from 0.4.0. In a browser, Unity, Unreal and Defold need web SDK 1.8.0, which the browser player supplies. The older signal or event still comes too, so show the text only once.

### Relay, STUN, TURN and ICE in plain words

- **Relay:** a server in the middle that passes data from one player to another, so the players do not need a direct connection. In the lobby settings, **Relay** is also the name of the mode without your own script.
- **STUN:** a server that tells a device its own address on the internet. Two players need these addresses to try a direct connection.
- **TURN:** a relay for the case that a direct connection does not work, for example behind a strict firewall.
- **ICE:** the method that finds a way between two players. It tries the possible ways, direct ones and the one through TURN, and uses one that works.

[Lobby limits](./plans.md#lobby-limits) shows which plans have STUN and TURN.

### Join with a code

A player in a lobby can read out a short code, and one other player can join that lobby with it. Use it for a private lobby, a party on two devices, or a class. Both players must be signed in.

| Call | Body | Answer |
| --- | --- | --- |
| `POST https://api.blazium.online/api/v1/private/lobbies/{game_uid}/codes` | `{"lobby_id": "..."}` | `201` with `code` (such as `BCDF-GH23`), `lobby_id`, `game_uid`, and `expires_in` in seconds |
| `POST https://api.blazium.online/api/v1/private/lobbies/{game_uid}/join` | `{"code": "BCDF-GH23"}` | The ordinary join response, with the `lobby_id` the code belongs to |

Send the player's session or a `lobby` token, as for the other lobby routes. After the second call, open the lobby socket with the `ticket` and send `join_lobby` with the `lobby_id` from the answer. The player does not need the lobby's password.

- A code works once, for one player, for ten minutes, and only for the lobby it was made for. It ends when that lobby closes. A lobby can have 32 unused codes, so a host who invites a group makes one code for each player.
- The host makes codes. In a lobby without a host and without a password, any player in it can. A code stops working when the player who made it leaves or could no longer make one.
- The game's own rules still apply. The player must own the game or hold a license, must not be banned from the lobby, and needs a free seat. A full lobby, or a player who is still in another lobby, does not use the code up.
- A code only opens the lobby. The seat is taken when the player joins on the socket, so another player can take the last seat first.
- Send the code in the request body. Never put it in a link, a log, or an analytics event. Letters can be small or capital, and spaces and hyphens are ignored.

| Status and code | Meaning |
| --- | --- |
| `404`, `4045` | The code is wrong, used, or too old. The answer does not say which. |
| `404`, `4040` | You asked for a code for a lobby you are not in. |
| `403`, `4036` | Only the host can make a code for this lobby. |
| `403`, `4030` | The player is banned, or has no license for the game. |
| `409`, `4100` | The lobby is full, or the player is already in a lobby. The message says which. |
| `409`, `4097` | Lobbies are off for this game. |
| `429`, `4290` | Too many tries, or too many unused codes in this lobby. Wait for the time in `Retry-After` when it is there. |
| `503`, `5020` | The lobby service did not answer. Try again shortly. |

A player can try 10 codes and make 30 in ten minutes. One address can try 60, which leaves room for a school. The engine, the SDK, and the Unity, Unreal and Godot packages have no call for codes yet, so a game makes these two requests itself.

Crash reports, analytics, and bug reports never need a code. See [Crash reporting](./crash-reporting.md) and [In-game bug reporter](./bug-reporter.md).

## Scripted lobbies

Turn scripted lobbies on in the game editor. Publish the Luau pack with the CLI:

```bash
chauffeur lobby publish --dir .
chauffeur lobby list
chauffeur lobby status
```

Packs are Luau only.

## Lobby data

On every plan a scripted lobby can keep data that outlives the lobby, in its own store. Free has a small quota (4 KiB per lobby); Grow and Scale raise it (16 KiB and 64 KiB), see [Lobby limits](./plans.md#lobby-limits). It is separate from the [Scripted API](./scripted-api.md)'s data: a key written in one is not visible in the other. Lobby scripts use the same names as Scripted API logic, so code moves between them:

| Luau | What it is |
|---|---|
| `data.global`, `data.channel`, `data.user` | Keys for the whole game, one release channel, or one player. |
| `data.lobby` | Keys that belong to one lobby and go away with it. |
| `board(name)` | A leaderboard kept by the lobby service. |
| `config.get(name, default)`, `secrets.get(name)` | Remote config and write-only secrets for lobby scripts. |

List what the script uses in its `blazium.json`: `"data": { "read": ["user"], "write": ["user", "lobby"] }`, and `"uses"` for `secrets` and `sapi`. The writes of one callback apply together when it returns, and are dropped if it raises an error. A script that reads data the lobby has not loaded gets `data_unavailable`.

To use the other store, a lobby script lists `"sapi"` in `uses` and calls `sapi.read(scope, key, user, fn)` to read one Scripted API value, or `sapi.call(logic, { action, body, user }, fn)` to run a Scripted API logic for a player in the lobby. Both are asynchronous, and `fn` receives `{ ok, status, body, error }`. A Scripted API logic with `"lobby"` in `uses` reaches back with `lobby.call`, `lobby.broadcast` and the other [lobby functions](./scripted-api-reference.md#platform). Both need the `lobby` and `lobby_data` [capabilities](./scripted-api-features.md#capabilities), which the owner turns on per game.

## Lobby script call limits

| Call type | Free | Grow | Scale |
|---|---|---|---|
| Third-party HTTP (`system.http_request`) per callback / per hour | 2 / 120 | 4 / 5,000 | 8 / 50,000 |
| Third-party HTTP timeout / max response | 3 s / 64 KiB | 5 s / 256 KiB | 8 s / 1 MiB |
| Internal calls (`sapi.call`, `sapi.read`) per callback / per hour* | 16 / 20,000 | 64 / 500,000 | 256 / 5,000,000 |

\* Internal calls are counted separately from third-party HTTP calls. A call over an allowance fails with `over_plan_limit` (per callback) or `rate_limited` (per hour). See [Scripted Lobby Scripting](./scriptable/scripted-lobby-scripting.md#limits) for runtime budgets and manifest rules.

Read and change lobby data from the terminal with `chauffeur lobby data`, `lobby config`, `lobby secret` and `lobby usage` (see [lobby data reference](./cli/reference/lobby-data.md)), or with `get_lobby_data`, `set_lobby_data` and the other [lobby data tools](./mcp/reference.md#lobby-data) over MCP. A reset of a whole scope needs `--confirm` with the game's id, and over MCP waits for the owner's approval.