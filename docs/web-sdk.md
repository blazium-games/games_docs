---
slug: /web-sdk
title: Web SDK
sidebar_label: Web SDK
sidebar_position: 8.06
description: window.Blazium on the play origin, the calls a browser game can make, and how to ship the pack.
---

# Web SDK

A browser game talks to Blazium through `window.Blazium`. The play origin `https://GAME_UID.play.blazium.online` injects `<script src="/blazium-sdk.js"></script>` before the game. That file is version `1.0.0`. The response also sends `X-Blazium-Sdk-Version`.

The public copy is [web/blazium-sdk.js](https://github.com/blazium-games/games_sdk/blob/main/web/blazium-sdk.js), with the call list in [web/README.md](https://github.com/blazium-games/games_sdk/blob/main/web/README.md). `games_player` embeds the same bytes and serves them. A behavior change is not live until a `games_player` release ships those bytes. `BLAZIUM_SDK=0` omits the script tag. The route still serves the file. The script stays on `window.Blazium` when an engine later assigns its own factory.

Leave `blazium-sdk.js` out of the game zip. The play origin only allows that same-origin script. [BlaziumLauncher](./storefront/desktop-app.md) does not install a browser pack. A desktop game uses the [native SDK](./sdk.md) instead.

## Calls

`window.Blazium` exposes `version`, `godotCall(method, paramsJson, callback)`, `godotOnEvent(callback)`, `getInitDataJson()`, and `getServerNowMs()`. `paramsJson` is a JSON string or an object. The callback receives one JSON string. `godotOnEvent` receives `(name, json)`.

A result is `{ ok: true, data }` or `{ ok: false, error: { code, message, retryable, details } }`. Host calls return `NO_HOST` outside the Blazium frame, so a local preview keeps running. `window.Blazium` is missing in that preview until the game loads the file itself.

| Method | What it does |
| --- | --- |
| `lifecycle.ready` | Tell the host the game can take calls. |
| `lifecycle.gameplayStart` | Start a play session. `mode` is a string. |
| `lifecycle.gameplayStop` | End that session. |
| `auth.getState` | `{ signed_in, guest }`, plus `user_id` when someone is signed in. |
| `auth.promptSignIn` | Ask the store page to sign the player in. Returns `NO_HOST` outside the frame. |
| `host.requestFullscreen` | Ask the store page to enter or leave fullscreen. Returns `NO_HOST` outside the frame. |
| `time.now` | `{ server_now_ms }`. `getServerNowMs()` returns the same clock. |
| `sapi.call` | Call one Scripted API logic. |
| `lobby.config` | The lobby settings from the play session. |
| `lobby.token` | A short-lived lobby token. A guest gets `AUTH_REQUIRED`. It authorizes `POST /api/v1/private/lobbies`, `POST /api/v1/private/lobbies/{game_uid}/join`, and `GET /api/v1/private/lobbies/{game_uid}`. The `ticket` in that response is what `auth` sends on `wss://lobby.blazium.online/`. |
| `lobby.iceServers` | Relay servers. Discord and Telegram return `NOT_SUPPORTED`. |
| `lobby.forget` | Drop the cached lobby token and relay list. |

`hub`, `daily`, `wheel`, `chests`, `quests`, `leaderboards`, `economy`, `lives`, `meta`, and `cloudSave` are Scripted API routes, called as `namespace.action`. `status`, `bootstrap`, `get`, and `list` are `GET`. Every other action is `POST`. `cloudSave` calls the `profile` route. `social.setPresence` is the social method a page can call. Any other `social` name returns `NOT_SUPPORTED`, and so do `ads`, `commerce`, and `ugc`.

## Events

The names a game sees include `ready`, `auth.changed`, `lobby.credentials_invalidated`, `wallet.updated`, `focus.gained`, `focus.lost`, `lifecycle.visible`, `lifecycle.hidden`, `net.online`, `net.offline`, `overlay.changed`, `launch.intent`, `audio.host_mute`, and `lifecycle.fullscreen`. `getInitDataJson()` is the init payload the host sent, or `{}` before it arrives.

## Ship a browser pack

Upload with [chauffeur](./cli/index.md) as `os=web` plus `web_engine`, `web_version`, and `web_variant`. A plain page is `web_engine: web`, `web_version: "1"`, `web_variant: custom`, `os: web`, and `arch: wasm32`. three.js is `three` and PixiJS is `pixi`. Promote that build to stable. A deploy-key upload does not create the stable pointer by itself. Turn the [web player](./web-player.md) on with that build, then open the play origin. The file flags are in [builds and files](./cli/reference/builds-and-files.md).

Leave `blazium-sdk.js` out of the zip. A `web` or `phaser` pack may name `https` and `wss` on `blazium.games` or `blazium.online`, that game's verified and grandfathered connect hosts, the staff services it turned on, and the fixed `http://www.w3.org` namespace strings. `chauffeur addfiles` refuses any other URL, and a page that reads the play session, before it zips the files or registers the build. A URL that exists only inside a JavaScript, CSS, or HTML comment is not that refusal. A scanned text file may be up to 4 MiB. The play session stays in the `HttpOnly` cookie. The page cannot read it, and the document does not contain it. Free is 1 host, Grow is 5, and Scale is 10. A staff service does not use a slot. The page may call `/blazium/token` for a lobby or Scripted API token. That token is not the play session.

Phaser is `web_engine=phaser` and `web_variant=browser`. It is play-only: visitors and the launcher do not download it, and a host that takes a zip is refused. Discord and Telegram still play it. [games_phaser](https://github.com/blazium-games/games_phaser) wraps `window.Blazium`. See [Phaser](./phaser.md).
