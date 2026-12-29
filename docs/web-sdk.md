---
slug: /web-sdk
title: Web SDK
sidebar_label: Web SDK
sidebar_position: 8.06
description: window.Blazium on the play origin, the calls a browser game can make, and how to ship the pack.
---

# Web SDK

A browser game talks to Blazium through `window.Blazium`. The play origin `https://GAME_UID.play.blazium.online` injects `<script src="/blazium-sdk.js"></script>` before the game. The response sends the version of the file in `X-Blazium-Sdk-Version`, and `window.Blazium.version` has it too.

The public repository has [web/blazium-sdk.js](https://github.com/blazium-games/games_sdk/blob/main/web/blazium-sdk.js), with the call list in [web/README.md](https://github.com/blazium-games/games_sdk/blob/main/web/README.md). A behavior change is live when a `games_player` release serves it. `BLAZIUM_SDK=0` omits the script tag. The route still serves the file. The script stays on `window.Blazium` when an engine later assigns its own factory.

Leave `blazium-sdk.js` out of the game zip. The play origin only allows that same-origin script. [BlaziumLauncher](./storefront/desktop-app.md) does not install a browser pack. A desktop game uses the [native SDK](./sdk.md) instead.

## Updating a browser game

The play page supplies the bridge. Remove any older copy from the game and reload the page to pick up the new one. Check `window.Blazium.version`. If you use the optional JavaScript wrapper, update that dependency in your project too. Keep the same game origin and App ID. Clearing site data removes saved answers and queued events.

If the game requires consent, configure analytics with `require_consent: true` before tracking. Read `analytics.getState` after configuration. Keep a saved refusal. If the bridge has no saved answer and the game kept its own, restore it with `analytics.setConsent`. An older yes to analytics does not give permission for play sessions. Keep your own draft reports until the player sends or discards them.

## Calls

`window.Blazium` exposes `version`, `godotCall(method, paramsJson, callback)`, `godotOnEvent(callback)`, `getInitDataJson()`, and `getServerNowMs()`. `paramsJson` is a JSON string or an object. The callback receives one JSON string. `godotOnEvent` receives `(name, json)`.

A result is `{ ok: true, data }` or `{ ok: false, error: { code, message, retryable, details } }`. Host calls return `NO_HOST` outside the Blazium frame, so a local preview keeps running. `window.Blazium` is missing in that preview until the game loads the file itself.

| Method | What it does |
| --- | --- |
| `lifecycle.ready` | Tell the host the game can take calls. |
| `lifecycle.gameplayStart` | Start a play session. `mode` is a string. |
| `lifecycle.gameplayStop` | End that session. |
| `auth.getState` | `{ signed_in, guest }`, plus `user_id` when someone is signed in. `display_name`, `avatar_url`, `username`, and `game_uid` are included when the play session has them. |
| `auth.promptSignIn` | Ask the store page to sign the player in. Returns `NO_HOST` outside the frame. |
| `auth.logout` | End the play session. The page still does not hold a login JWT. |
| `host.requestFullscreen` | Ask the store page to enter or leave fullscreen. Returns `NO_HOST` outside the frame. |
| `time.now` | `{ server_now_ms }`. `getServerNowMs()` returns the same clock. |
| `sapi.call` | Call one Scripted API logic. |
| `lobby.config` | The lobby settings from the play session. |
| `lobby.token` | A short-lived lobby token. A guest gets `AUTH_REQUIRED`. It authorizes `POST /api/v1/private/lobbies`, `POST /api/v1/private/lobbies/{game_uid}/join`, and `GET /api/v1/private/lobbies/{game_uid}`. The `ticket` in that response is what `auth` sends on `wss://lobby.blazium.online/`. |
| `lobby.iceServers` | Relay servers. Discord and Telegram return `NOT_SUPPORTED`. |
| `lobby.forget` | Leave the lobby, and drop the cached lobby token and relay list. A `lobby.create` or `lobby.join` that still waits ends with `NETWORK`. |
| `lobby.create` | Make a lobby and enter it. `name`, `password`, `max_players`, `sealed` and `tags` are optional. The answer comes from the lobby server and has `lobby_id`. It can take 30 seconds while the lobby script loads. |
| `lobby.join` | Join the lobby `lobby_id`, with `password` if it has one. The answer comes from the lobby server and can take 30 seconds. When `retryable` is `true`, try again later. |
| `lobby.send`, `lobby.start`, `lobby.ready`, `lobby.kick`, `lobby.chat`, `lobby.data` | Live lobby socket ops. The SDK opens `wss://lobby.blazium.online` after the lobby token. A Discord activity uses the proxy host. Discord and Telegram still return `NOT_SUPPORTED` for `lobby.iceServers`. In a class project the server refuses `lobby.chat` with `CHAT_REJECTED`. See [When the server refuses a chat message](./multiplayer.md#chat-rejected). |
| `bugs.report`, `bugs.notices`, `bugs.ack` | File a bug and read or ack the notices for this player. `bugs.report` takes `message`, `log`, `screenshot` (a data URL, up to 2 MiB), `engine`, and optionally `report_id`, `build_id` and `session_id`. Use a new random `report_id` of 16 to 128 characters for each report and the same one for a retry: the retry returns the same ticket. |
| `patches.notices`, `patches.ack` | Read or ack patch notices. |
| `player.ownership`, `player.progress`, `player.achievement`, `player.stat`, `player.event`, `player.events`, `player.transfer` | Ownership, progress, and one item transfer. The cookie authorizes them. |
| `chat.token` | A short-lived chat credential. |

These calls are same-origin posts to the play page (`/blazium/...`). The browser game never holds a login JWT. Mini-game packs and pixel or Playables documents have no `window.Blazium`, so those calls stay `NO_HOST`. `ads`, `commerce`, and `ugc` stay `NOT_SUPPORTED`. Dedicated-server calls and mint-key item calls (`socket_item`, `unsocket_item`, `set_item_stats`, `use_item`) stay refused.

`hub`, `daily`, `wheel`, `chests`, `quests`, `leaderboards`, `economy`, `lives`, `meta`, and `cloudSave` are Scripted API routes, called as `namespace.action`. `status`, `bootstrap`, `get`, and `list` are `GET`. Every other action is `POST`. `cloudSave` calls the `profile` route. `social.setPresence` is the social method a page can call. Any other `social` name returns `NOT_SUPPORTED`, and so do `ads`, `commerce`, and `ugc`.

## Events

The names a game sees include `ready`, `auth.changed`, `lobby.credentials_invalidated`, `lobby.message` (what the lobby server sent), `lobby.chat_rejected` (from 1.8.0), `lobby.closed` (the lobby connection ended by itself), `wallet.updated`, `focus.gained`, `focus.lost`, `lifecycle.visible`, `lifecycle.hidden`, `net.online`, `net.offline`, `overlay.changed`, `launch.intent`, `audio.host_mute`, and `lifecycle.fullscreen`. `getInitDataJson()` is the init payload the host sent, or `{}` before it arrives.

To send analytics events, see [Send your first event](./analytics/first-event.md#browser-game). For browser unload delivery, sessions, and consent rules, see [Unified SDK event API](./analytics/sdk-event-api.md#web-sdk-phaser-and-defold).

## Ship a browser pack

For a first plain JavaScript pack, create a folder called `web`. Save these two files as `web/index.html` and `web/game.js`, then open `index.html` locally. It should show **Local preview**. On the play page, with the SDK enabled, it shows the SDK version instead.

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>First game</title></head>
<body>
<p id="status">Local preview</p>
<script src="game.js"></script>
</body>
</html>
```

```js
if (window.Blazium) {
  document.getElementById("status").textContent = "SDK " + window.Blazium.version;
}
```

From the folder containing `web`, use [chauffeur](./cli/index.md#install) to list the files locally.

```bash
chauffeur setfiles --files ./web --os web --arch wasm32 --version 1.0.0
```

In `addfiles.yml`, put these lines under `asset` at the same indentation as `arch`. Keep the generated `files` list.

```yaml
web_engine: web
web_version: "1"
web_variant: custom
```

When you are ready to upload, [set the deploy key](./cli/authentication.md) for this game and run the following command from the same folder.

```bash
chauffeur addfiles --asset addfiles.yml
```

Upload with [chauffeur](./cli/index.md) as `os=web` plus `web_engine`, `web_version`, and `web_variant`. A plain page is `web_engine: web`, `web_version: "1"`, `web_variant: custom`, `os: web`, and `arch: wasm32`. three.js is `three` and PixiJS is `pixi`. Promote that build to stable. A deploy-key upload does not create the stable pointer by itself. Turn the [web player](./web-player.md) on with that build, then open the play origin. The file flags are in [builds and files](./cli/reference/builds-and-files.md).

Leave `blazium-sdk.js` out of the zip. A `web` or `phaser` pack may name `https` and `wss` on `blazium.games` or `blazium.online`, that game's verified and grandfathered connect hosts, the staff services it turned on, and the fixed `http://www.w3.org` namespace strings. `chauffeur addfiles` refuses any other URL, and a page that reads the play session, before it zips the files or registers the build. A URL that exists only inside a JavaScript, CSS, or HTML comment is not that refusal. A scanned text file may be up to 4 MiB. The play session stays in the `HttpOnly` cookie. The page cannot read it, and the document does not contain it. Free is 1 host, Grow is 5, and Scale is 10. A staff service does not use a slot. The page may call `/blazium/token` for a lobby or Scripted API token, and the same-origin player routes (`/blazium/bugs/notices`, `/blazium/patch/notices`, `/blazium/ownership`, `/blazium/progress`, `/blazium/items/transfer`, `/blazium/chat/token`, `/blazium/logout`). Those routes use the play cookie. That token is not the play session, and a `server` audience is refused.

Phaser is `web_engine=phaser` and `web_variant=browser`. It is play-only: visitors and the launcher do not download it, and a host that takes a zip is refused. Discord and Telegram still play it. [games_phaser](https://github.com/blazium-games/games_phaser) wraps `window.Blazium`. See [Phaser](./phaser.md).
