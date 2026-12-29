---
sidebar_position: 12
---

# Browser player

A game or application can play in the browser. Upload a web build, then open **Edit project → Web player**. The player hosts Godot and Blazium single-pack shells, Godot and Blazium HTML5, Unreal 4.23, Unreal 5.8 and 5.9 WebGPU, Unity WebGL, and a browser pack for BabylonJS, Cocos, Construct, Defold, Flutter, melonJS, Phaser, PixiJS, PlayCanvas, React, three.js, Kaplay, p5, GDevelop, GameMaker, or a custom page.

A Construct game is a plain web build with `web_variant: construct`. Export it as HTML5 and zip the folder with `index.html` at the top.

A Unity WebGL build is `web_engine: unity` and `web_variant: webgl`, with your Unity version as `web_version`.

A plain `index.html` is `web_engine: web`, `web_version: "1"`, and `web_variant: custom`, with `os: web` and `arch: wasm32`. three.js is `three`. PixiJS is `pixi`. The other slugs are `babylon`, `cocos`, `construct`, `defold`, `flutter`, `melon`, `phaser`, `playcanvas`, `react`, `kaplay`, `p5`, `gdevelop`, and `gamemaker`. Phaser itself stays `phaser`, the version you ship, and `browser`. Quote `web_version` so `1` stays a string. Scripts, images, audio, video, and fonts are files in the zip. A `web` or `phaser` pack may name `https` and `wss` on `blazium.games` or `blazium.online`, that game's verified and grandfathered connect hosts, the staff services it turned on, and the fixed `http://www.w3.org` namespace strings. `chauffeur addfiles` refuses any other URL, and a page that reads the play session, before it zips the files or registers the build. A URL that exists only inside a JavaScript, CSS, or HTML comment is not that refusal. A scanned text file may be up to 4 MiB. The play session stays in the `HttpOnly` cookie. The page cannot read it, and the document does not contain it. Free is 1 host, Grow is 5, and Scale is 10. A staff service does not use a slot. The page may call `/blazium/token` for a lobby or Scripted API token. That token is not the play session. Posting the game URL can show a play button on X when the signed-out build plays and is not a threaded or WebGPU pack.

The play origin injects `/blazium-sdk.js` before the game. That script is `window.Blazium`. The call list is on [Web SDK](./web-sdk.md). The public file is [web/blazium-sdk.js](https://github.com/blazium-games/games_sdk/blob/main/web/blazium-sdk.js). Leave that file out of the game zip. The play page already loads it, and a local preview has no host until the game runs inside the player. [games_phaser](https://github.com/blazium-games/games_phaser) wraps the same object. The launcher does not install this pack.

Pick one web build as the full game. You can pick a different web build as the demo. The player uses the same page rules as the store page: who can see the page, adult content, and whether anonymous play is allowed. Status (released, in development, and the rest) is a badge. It does not hide the player. Hiding the page hides the player.

A web build must be live on the `stable` channel before you can select it as `full_build_id` or `demo_build_id` (or share it). When a game already has builds on `stable`, a newly uploaded web build stays hidden until you promote it to `stable` (with `promote_build` or **Edit project → Builds → Channels**).

## Who can play

| Page | Who is offered a player |
| --- | --- |
| Draft | You and accepted admins |
| Team only | You and accepted admins |
| Link only | Anyone with the link, once the page can be bought or played |
| Public | Anyone, once the page can be bought or played |

| Viewer | Price | What plays |
| --- | --- | --- |
| You or an accepted admin | Any | Full build |
| Signed-in player | Free | Full build. They receive a free license first, and they keep the full build if you later add a price |
| Signed-out visitor | Free, and anonymous downloads are on | The full build when it can play. Otherwise the web demo. No license |
| Signed-out visitor | Free, anonymous downloads off | No player. They need to sign in |
| Signed-out visitor | Paid | No player. They need to sign in. The store demo does not start |
| Someone who already has the game | Paid | Full build |
| Signed-in player who does not have the game | Paid | The demo, if you set one. Otherwise the buy button |

A card, the game page and an embed say what a visitor who is not signed in can expect. **Sign in to play** is shown when the browser build asks for a sign-in first, which is every game except a free one with anonymous downloads on. The same cards show **Browser demo** when the browser build is the demo. A signed-out visitor sees **Sign in to play** instead of a button that fails, and the **Play in browser** button stays readable on the page. See [Find a game](./storefront/find-a-game.md).

An embed plays the build marked embed-supported. That build cannot be priced, and the launch does not grant a license. Adult listings and drafts cannot be embedded. Embed is off until you turn it on, and only a public page can be embedded. Turning on **Enable embedded game** refuses a listing price and every build price.

## Upload

Send `os=web` with `web_engine`, `web_version`, and `web_variant`. Add `web_pack` (`browser`, `tiktok`, `douyin`, or `wechat`) and `export_targets` when the pack is checked for another host. `export_targets` does not let a `web` or `phaser` pack call a host outside Blazium. A Godot or Blazium `web_nothreads` pack is one `.pck`. An Unreal 4.23 cook includes `Utility.js` and stays on the generated page. Unreal 5.8 and 5.9 WebGPU packs bring their own `index.html`, one `.js`, and one `.wasm`, and they need cross-origin isolation outside Discord, Telegram, and a Playables preview. A Unity WebGL folder needs `index.html`, a `.loader.js`, a `.framework.js` or `.js`, a `.data`, and a `.wasm`. A mini-game pack needs `game.js`, `game.json`, and `project.config.json`, and it is downloaded for TikTok ttmg, Douyin DevTools, or WeChat DevTools. The version has to be one the player host publishes. Unity WebGL and Phaser accept the version you ship because their catalog row is `*`. A plain page and the other `web` rows use `web_version: "1"`. Phaser is `web_engine=phaser`, `web_version` set to the Phaser version you ship (3.60 or newer, including 4.x), and `web_variant=browser`. The older `web` / `1` / `phaser` triple still uploads. A Phaser pack is a static site with exactly one `index.html` at the zip root. It plays in the web player only: visitors and the launcher do not download it, and it cannot be handed to a host that takes a zip (CrazyGames, Poki, and the rest). Discord and Telegram still play it in the browser. The owner can download their own zip. A web file is hosted. Visitors do not download it. Play in browser is the full build. Demo is the web demo. A non-web demo stays a download labeled Demo.

## Embed

The store card embed stays the store card. A separate frame code plays the game on another website:

1. In **Edit > Browser player**, turn on **Allow embeds**.
2. Under **Allowed embed domains**, add every website that may show the game, such as `example.com`. `www.example.com` is a different website, so add it too when you use it. While the list is empty, no other website can show the game.
3. For a free game, turn on **Anonymous downloads** in **Settings**. A paid game shows its demo.
4. Save, and copy the **Embed code**.

```html
<iframe src="https://blazium.games/play/GAME_UID/embed" title="Your game" width="960" height="592" style="border:0;max-width:100%" allow="fullscreen; gamepad; autoplay" referrerpolicy="origin"></iframe>
```

The code uses the size you set for the player, plus 52 pixels for the buttons above the game. The visitor sees the poster and presses **Click to Play**. **Full screen** is shown when the game allows it and the browser can do it.

- The game must be public. A build with threads or WebGPU does not start on another website, because the browser needs isolation that the other page does not give. Use a `web_nothreads` build.
- The visitor is not signed in there, even if they have an account.
- On a website that is not in your list, the frame says that the game can't be played there.
- A frame code that opens `https://GAME_UID.play.blazium.online/` is an older one. It shows the same player, but without full screen. Copy the new code to get it.

## Discord activity

The Discord section is on the Web player tab only after the saved browser player is enabled. Turning the browser player off turns Discord hosting off. Hosting can be turned on only while the player is already on. Discord hosting does not follow the embed switch. Adult listings and hidden pages are not offered as a Discord launch, the same way an embed is refused.

Turn hosting on with the Application ID and the Public Key from that Discord application. Both are required. There is no bot token. Enable Activities, check the supported platforms, and leave Application URL Override off in production. For local proxy testing, use a tunnel you reset when you do not own the domain. Do not trust SDK user, guild, or channel fields as proof.

Copy the mappings into the Discord portal. Targets have no `https://`. The shortest prefix, `/`, is last.

| Prefix | Target |
| --- | --- |
| `/blazium/api` | `api.blazium.online` |
| `/blazium/login` | `login.blazium.online` |
| `/blazium/lobby` | `lobby.blazium.online`, only when this game's lobby is on as Relay or Scripted |
| `/blazium/sapi` | `sapi.blazium.online`, only when this game's [Scripted API](./scripted-api.md) is on |
| `/` | `{uid}.play.blazium.online` |

There is no mapping for `stun.blazium.online` or `turn.blazium.online`. Leave the TURN switch off for this activity. A threaded web build is not served with COOP or COEP. Assign the build that Discord launches. That build cannot be priced, and the launch does not grant a license. A paid game with no assigned build plays its demo. A free game with anonymous play plays the full build. A Discord player still has to sign in and own the game or hold a license before the lobby socket accepts them.

## Telegram Mini App

Telegram is a launch of the same browser pack, not a second profile. A Telegram Mini App needs [Grow](./plans.md#publishing-to-other-platforms). On Free it does not start, and your settings stay saved until you upgrade. Turn it on with the numeric bot id and paste `https://{uid}.play.blazium.online/` into the bot menu or an inline button. No bot token is stored. A free game also needs **Anonymous downloads**, because nobody signs in to Blazium in Telegram. Until the game can start in Telegram, the address answers 404.

The address first shows a small start page. It loads `https://telegram.org/js/telegram-web-app.js` and hands in Telegram's signed `initData`. games_service checks it with Telegram's published Ed25519 key and the bot id, and rejects an `auth_date` older than one hour. The same `initData` starts a game a few times, so a player can reload the page, and then no longer. That check is not a Blazium sign-in. The game page loads Telegram's script too and calls `Telegram.WebApp.ready()` and `Telegram.WebApp.expand()`. In an ordinary browser the address only says that the game opens from its page on Blazium Games or from its bot in Telegram.

The play cookie is `SameSite=None` and `Partitioned`. The launch plays the build assigned to Telegram. That build cannot be priced, and the launch does not charge or grant a license. `connect-src` adds `api.blazium.online`, `login.blazium.online`, and `lobby.blazium.online`, plus `sapi.blazium.online` when this game's Scripted API is on. There is no URL-mapping proxy. Threaded and WebGPU packs are refused. Adult listings and hidden pages are not offered.

## Scripted API and lobbies in the browser

A browser game has no engine host and no login token to hand to a service. It asks the page that serves it. On the play origin (`https://GAME_UID.play.blazium.online`) the player answers `POST /blazium/token`:

```http
POST /blazium/token
Content-Type: application/json

{"audience":"sapi"}
```

`audience` is `sapi` for the [Scripted API](./scripted-api.md#tokens), `lobby` for the game's lobby, or `events` for [launches that count for the store](./crash-reporting.md#launches-that-count-for-the-store). The reply is `token`, `audience`, `game_uid`, `expires_at` and `expires_in`, with `Cache-Control: no-store`. The token is for that one game and audience and is short-lived, so the game asks again when it expires. In a browser it is tied to the play session, not to a login: it stops when the player is banned, the game stops being playable for them, or the play session is a day old. The Godot addon and the Unity WebGL client do this for you with `sapi` and `lobby`, and the web SDK with `events`. The same cookie authorizes the player routes on this origin: bug notices, patch notices, ownership, progress, one item transfer, a chat token, and logout. A browser game still never holds a login JWT, and a `server` audience is refused. Mini-game packs and pixel or Playables documents do not get `window.Blazium`. `ads`, `commerce`, and `ugc` stay refused.

To make or join a lobby from the page, call `lobby.create` or `lobby.join` of the web SDK 1.7.0 or newer. Both wait for the answer of the lobby server, and the player must be signed in. The Godot addon uses them from 1.15.0. See [Lobbies in a Godot browser game](./multiplayer.md#godot-browser).

The route answers only a same-origin request that carries the play cookie (`__Host-play`) of that game. A request without the cookie, from another origin, or with the cookie of another game gets `404`. A visitor who is not signed in gets only a guest token for the Scripted API, and only on our own pages, in a free game with anonymous downloads. A share, embed, Discord or Telegram session gets no token for a guest. Inside a Discord activity the same path is reached through the `/` mapping at `https://{application id}.discordsays.com/.proxy/blazium/token`. A file in the pack called `blazium/token` is never served.

When Blazium Games gives no answer, the other player routes reply `503` with the code `no_service` and a `Retry-After` header. The game and the play session are still there, so try again. The web SDK returns this as `SERVER_ERROR` with `retryable: true`.

The page can reach a service only if its Content Security Policy allows it. Godot, the Blazium shells, Unity, Unreal, and a `web` or `phaser` pack all get `https://api.blazium.online`, verified connect hosts and turned-on staff services, plus the Blazium hosts that game's settings turn on: login, the Scripted API, the lobby socket, and STUN or TURN when that lobby uses them. With the Scripted API on, that includes `https://sapi.blazium.online`. Verified (and active grandfathered) non-Blazium `https` connect hosts are also added to `frame-src`, so a browser game can frame its own verified host (and `chauffeur addfiles` / upload scanning accepts `<iframe>` tags targeting verified hosts while continuing to block `srcdoc`, `<base>`, `<frame>`, `<object>`, `<embed>`, and session-reading patterns). A pack page also has `blob:` and `data:`. A saved host is kept when it is `https` or `wss` with a host name and an optional port, including one wildcard label. A user name, path, query, or fragment is dropped. Free is 1 host, Grow is 5, Scale is 10. A staff service does not use a slot. A pending host holds its slot until it is verified or removed. The TXT value is a stable hash of the account and the domain, so verify can wait for DNS. `add_connect_host`, `verify_connect_host`, and `remove_connect_host` do this from MCP, and `chauffeur hosts` does it with the deploy key.

## A build served from your own site

A build you host yourself (your own domain, itch.io, or another site) is not in the play shell, so it has no play cookie. It signs the player in with the sign-in service instead: `POST https://login.blazium.online/api/v1/session`, then poll for the result. See [Sign-in without the launcher](./standalone-sign-in.md). The service accepts the request only from an origin you listed under **Web origins** in the game's sign-in settings (`set_sign_in_providers` through MCP). An origin that is not listed gets a refusal and no CORS headers. The player returns to your page through a **Return URI** you listed, which has to match exactly.

## Shells and sessions

The player serves official Godot web shells for every release it lists, including 4.3, and Blazium 0.9.36 and 0.6.927 alongside the earlier Blazium releases. A pack for a Godot or Blazium version the player does not host is refused at upload. A request for an engine file the player does not have is `404`.

A single-thread web build (`web_nothreads`) is no longer served with cross-origin isolation. Only threaded and WebGPU builds are, and not inside Discord, Telegram or a Playables preview. The play cookie is `SameSite=None`, `Secure`, `HttpOnly` and `Partitioned` for every launch, so it works inside an embedding page. An embed on another site starts its own play session when the visitor presses **Click to Play**, and that site is added to the frame's allowed ancestors.

## Other hosts

Playables, Devvit, itch, Newgrounds, Yandex, CrazyGames, Poki, Meta Instant Games, and GameDistribution are checks on a browser pack. itch is on every plan, and the others need [Grow](./plans.md#publishing-to-other-platforms). YouTube and those portals host the zip. Blazium does not submit it and does not call their ad or purchase APIs. A Playables pack cannot use `.br` or `.gz`, a threaded build, or WebGPU. Devvit files cannot contain an absolute URL. Meta accepts Instant Games SDK 8.0 for Facebook and Messenger. Instagram is not a launch. Facebook Web Games ended. A TikTok, Douyin, or WeChat pack is not played in the browser and is not a public download. The publisher downloads that zip from the Builds page. The Builds page also shows a host file URL for TikTok, Douyin, WeChat, YouTube, Reddit, Newgrounds, CrazyGames, Poki, Meta, and GameDistribution. That address returns the scanned zip. It is not the unlisted play link, it is not on the store page, and turning it off or rotating it makes the old address fail. Discord and Telegram do not get a file URL. Steam, GOG, Epic, and itch stay on Also on.

Mark the browser demo with `is_demo` in the upload, with `chauffeur addfiles --demo`, on the Builds page, or with `set_web_player`. The store then shows a **Browser demo** tag on the card and **Play demo** on the game page.

Each build can record its own price. A demo cannot be priced. A web demo is the browser demo. Any other demo is the downloadable demo. Only one build is the demo. A build marked embeddable, or designated for a launch host, cannot be priced. A store shelf (Steam, GOG, Epic, itch, Google Play, or the Apple App Store) says where else the file is published and can still have a Blazium price. One build holds each host. Assigning that host to a second build removes it from the first. Send `designations`, `for_sale`, `price_cents`, `is_demo`, and `embed_supported` with the upload, or set them later on the Builds page. A designation does not run an export check. TikTok, Douyin, and WeChat need that host's mini-game pack. Blazium 0.9.149 and older cannot export one yet. Discord, Telegram, and the other launch hosts need a browser pack. The recorded price is not a separate buy button. The game is still bought at the listing price.

## Report a bug from the player

When the bug reporter is on for the game (see [In-game bug reporter](./bug-reporter.md#from-the-browser-player)), the browser player shows a small **Report a bug** tab in the corner of the game. It is drawn by the player itself, so it appears on the store page, in an embed, in Discord and Telegram, and on a direct play link. While the reporter is off, the player draws no tab. Error reports are a separate choice: see [Errors in the browser player](./script-errors.md#errors-in-the-browser-player).

The form asks what went wrong and offers an optional contact email. It says what is attached: the game's console output and uncaught errors (newest 500 KiB), the browser, engine, and screen size, and, only if the player ticks it, a screenshot. The player can untick the log. Play tokens, keys, and email addresses are removed from the log before it is sent. Typing in the form does not reach the game.

Anyone can file a report: a signed-in player, or an anonymous player of a free game with anonymous downloads on. Anonymous reports are limited to 3 per network address per game per day, and any one play session can send one report every 5 minutes. The play session has to be live, or have ended in the last 10 minutes.

## Artwork and Click to Play button

When the browser player waits for a click before starting (for example in an unlisted share link), it fills the frame with the game's artwork and centers a **Click to Play** button on top:

- **Artwork fallback**: If you upload a dedicated web-player poster in **Edit → Browser Player**, the player uses that poster. Otherwise it falls back automatically to the game's cover image, and then its thumbnail.
- **Custom Click to Play texture**: When browser player support is enabled, you can upload an optional custom Click to Play button texture (`64×32` to `1024×512`, up to `1 MB`, PNG/WebP with transparency supported) and preview how the artwork and button look together directly in **Edit → Browser Player**. Removing the custom texture restores the default **Click to Play** button.
- **Single-click launch**: Launches from your Blazium store page (**Play in browser** / **Play demo**), from X player cards and from an embed on another website (**Click to Play**) start the game immediately after that first click rather than showing a second click-to-play screen inside the frame.

## Plays

Plays are counted beside downloads, not inside them. A play is recorded when someone is offered a session. Later requests for the same session are not new plays. Time is how long the tab was visible. Project Analytics and account Analytics show plays for the last 30 days: total, unique players, anonymous plays, seconds, median session, and full versus demo.
