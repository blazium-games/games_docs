---
slug: /phaser
title: Phaser
sidebar_label: Phaser
sidebar_position: 8.3
description: Publish a Phaser 3 or 4 game to the Blazium web player.
---

# Phaser

Phaser is an official web player engine. A Phaser game plays in the browser. Players do not download it, and the launcher does not install it. The game's owner can still download their own zip.

## Upload

Copy the exported game into a folder called `web`. Check that `web/index.html` and all the scripts and assets it loads are there. The example uses Phaser 3.90.0. Replace it with the version in your game.

From the folder containing `web`, use [chauffeur](./cli/index.md#install) to list the files locally.

```bash
chauffeur setfiles --files ./web --os web --arch wasm32 --version 1.0.0
```

In `addfiles.yml`, put these lines under `asset` at the same indentation as `arch`. Keep the generated `files` list.

```yaml
web_engine: phaser
web_version: "3.90.0"
web_variant: browser
```

When you are ready to upload, [set the deploy key](./cli/authentication.md) for this game and run the following command from the same folder.

```bash
chauffeur addfiles --asset addfiles.yml
```

Wait for the scan to pass, [promote the build to stable](./storefront/builds-and-reports.md#release-channels) and [enable the web player](./web-player.md).

`addfiles.yml` sets `os: web`, `arch: wasm32`, `web_engine: phaser`, `web_version` to the Phaser version you ship (3.60 or newer, including 4.x), and `web_variant: browser`. Quote a numeric `web_version`. The zip has exactly one `index.html` at its root, plus the scripts and assets the page loads. The older triple `web` / `1` / `phaser` still uploads. A plain page that is not Phaser is `web` / `"1"` / `custom`.

A Phaser pack may name `https` and `wss` on `blazium.games` or `blazium.online`, that game's verified and grandfathered connect hosts, the staff services it turned on, and the fixed `http://www.w3.org` namespace strings. `chauffeur addfiles` refuses any other URL, and a page that reads the play session, before it zips the files or registers the build. A URL that exists only inside a JavaScript, CSS, or HTML comment is not that refusal. A scanned text file may be up to 4 MiB. The play session stays in the `HttpOnly` cookie. The page cannot read it, and the document does not contain it. Free is 1 host, Grow is 5, and Scale is 10. A staff service does not use a slot. The page may call `/blazium/token` for a lobby or Scripted API token. That token is not the play session.

`declare_engine_compat` takes the slug `phaser`.

## What the pack may contain

HTML, JavaScript, CSS, JSON, text, images, audio (`mp3`, `ogg`, `wav`, `m4a`, `aac`, `flac`), video (`mp4`, `webm`), fonts (`woff`, `woff2`, `ttf`, `otf`), and the usual Phaser extras (`xml`, `fnt`, `atlas`, `plist`, `csv`, `glsl`). Those media types are also accepted on a plain `web` / `"1"` / `custom` pack. Anything else is refused as an unexpected file. A `.txt` license may name a project URL. HTML, JavaScript, CSS, JSON, and SVG may not.

## Plugin

The first-party plugin is [blazium-games/games_phaser](https://github.com/blazium-games/games_phaser). It wraps `window.Blazium`, which the web player injects. The same game runs when that object is missing, so a local preview does not need the host. The example game is [demo_game_phaser_example](https://github.com/blazium-games/demo_game_phaser_example). For typed analytics calls, browser unload delivery, and session rules, see [Unified SDK event API](./analytics/sdk-event-api.md#web-sdk-phaser-and-defold).

## Hosts

Discord and Telegram play the build in the browser. A host that takes a zip, such as CrazyGames or Poki, is refused. A game can still carry Windows, Linux, or macOS builds beside the Phaser build, and those follow the normal download rules.
