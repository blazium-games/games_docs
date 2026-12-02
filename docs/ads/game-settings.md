---
title: Game ad settings (planned)
sidebar_label: Game ad settings
sidebar_position: 2
description: Planned settings page at blazium.games/edit/<game>/advertising for turning ads on, choosing formats and placements, and seeing earnings.
---

# Game ad settings (planned)

:::caution Planned
This page describes a planned feature. The **Advertising** tab does not exist yet.
:::

Each game will have an **Advertising** tab in its editor at:

```
https://blazium.games/edit/<game>/advertising
```

Only the game's owners and admins can change it.

## What you will set

| Setting | What it does |
|---|---|
| **Ads on or off** | Off by default. Nothing is served until you turn it on and accept the Publisher / SDK terms |
| **Formats** | Which formats your game can show: text, image, audio, video |
| **Placements** | Named spots in your game (for example `main_menu_banner`, `level_end`). Each has a format, a size or length, and optional rules |
| **Placement floor** | A minimum price for a placement, above the format minimum |
| **Categories** | Ad categories you do not want in your game |
| **Child-directed** | Whether the game is directed to children. If yes, no ads are served |
| **Test ads** | Show test ads while you develop, so nothing is billed |
| **App key** | The key your game uses to call the ads API (see [SDK and API integration](./sdk-integration.md)) |

## Games not listed on Blazium Games

You can use Blazium Ads in a game you publish somewhere else. You will register the app (name, store links or website, platforms, child-directed declaration), prove you own it, and get an app key. Earnings go to the same Blazium Games balance.

## Earnings

The tab will show impressions, fill rate, eCPM and earnings per placement and per day. Earnings are 90% of net billable spend and are added to your balance once a day. Cash out from your [wallet](../payments/wallet-and-cash-out.md) as usual.

## When ads are never shown

- The game or a placement is marked child-directed.
- The game is part of a Blazium education program.
- The game or app has been paused for a policy problem.
