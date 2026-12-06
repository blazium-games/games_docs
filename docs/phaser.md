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

```bash
chauffeur addfiles --asset addfiles.yml
```

`addfiles.yml` sets `os: web`, `web_engine: phaser`, `web_version` to the Phaser version you ship (3.60 or newer, including 4.x), and `web_variant: browser`. The zip has exactly one `index.html` at its root, plus the scripts and assets the page loads. The older triple `web` / `1` / `phaser` still uploads.

`declare_engine_compat` takes the slug `phaser`.

## What the pack may contain

HTML, JavaScript, CSS, JSON, text, images, audio (`mp3`, `ogg`, `wav`, `m4a`, `aac`, `flac`), video (`mp4`, `webm`), fonts (`woff`, `woff2`, `ttf`, `otf`), and the usual Phaser extras (`xml`, `fnt`, `atlas`, `plist`, `csv`, `glsl`). Anything else is refused as an unexpected file.

## Plugin

The first-party plugin is [blazium-games/games_phaser](https://github.com/blazium-games/games_phaser). It wraps `window.Blazium`, which the web player injects. The same game runs when that object is missing, so a local preview does not need the host. The example game is [demo_game_phaser_example](https://github.com/blazium-games/demo_game_phaser_example).

## Hosts

Discord and Telegram play the build in the browser. A host that takes a zip, such as CrazyGames or Poki, is refused. A game can still carry Windows, Linux, or macOS builds beside the Phaser build, and those follow the normal download rules.
