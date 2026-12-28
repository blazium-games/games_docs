---
slug: /analytics
title: Analytics
sidebar_label: Overview
sidebar_position: 1
description: Where to start with analytics on Blazium Games. Send events from your game, read the numbers, and see what each number means.
---

# Analytics

Blazium Games is a game publishing platform, with an infrastructure focus. It counts visits and downloads of your store page for you. Your game can also send events, such as a finished level, and you read them on the game's **Analytics** page.

Every analytics report is free on every plan. The plan only sets how far back you can read: 45 days on Free, 1 year on Grow and 5 years on Scale. See [Free, Grow, and Scale](../plans.md).

## Start here

1. [Send your first event](./first-event.md) from Godot, Unity, Unreal, a browser game or a terminal.
2. [Choose what to track](./what-to-track.md) for your kind of game.
3. Look up a name and its fields in the [event list](./events.md).
4. Read [what each number means](./numbers.md).
5. Watch events arrive, and see why some were refused, under [Live](../custom-events.md#live-events).
6. Ask your own questions and save the charts with [Explore and dashboards](./explore.md).

## More

| Page | Use it when |
|---|---|
| [Alerts and weekly report](../analytics-alerts.md) | You want a message when a number changes |
| [Compare your games](../storefront/builds-and-reports.md#compare-your-games) | You have more than one game |
| [Send events from your server](./from-your-server.md) | You run a dedicated server or a backend |
| [Level report](./levels.md) | You want to see which levels players fail, retry, or stop on, and compare builds |
| [Economy report](./economy.md) | You want to see what players earn, spend, and hold, and spot currency exploits or typos |
| [Ad report](./ads.md) | You show ads of your own ad networks and want impressions, clicks, failures and revenue in one place |
| [Launch events](./launch-events.md) | You want to know if a build starts and runs well |
| [Ordered funnels](./funnels.md) | You want to follow players through ordered steps, see drop-off and timing, and compare builds |
| [Custom events](../custom-events.md) | You need a name that is not in the event list, or fields with numbers to average |
| [Consent and children](./consent.md) | You decide when to ask players, and what to do for children |
| [Ask an agent](./ask-an-agent.md) | You want answers in a chat instead of on a page |
| [A/B tests](./ab-tests.md) | You want to know which version of a setting works better |
| [Export your data](./exports.md) | You want tables as CSV, or a file of every event |
| [Moving from GameAnalytics](./from-gameanalytics.md) | Your game already sends events there |
| [Download analytics](../download-analytics.md) | You want visits, downloads and browser plays |
| [Unified SDK event API](./sdk-event-api.md) | You write an SDK or your own client |

## What each SDK can do today

| Engine or language | How it sends events | Keeps unsent events and tries again |
|---|---|---|
<<<<<<< Updated upstream
| Godot 4.1 or newer, and Blazium Engine | [Blazium Games addon](https://github.com/blazium-games/games_plugin/releases) 1.3.0 or newer. Godot 4.1 and 4.2 need 1.13.0 or newer | Yes, on disk |
=======
| Godot 4.3 or newer, and Blazium Engine | [Blazium Games addon](https://github.com/blazium-games/games_plugin/releases) 1.3.0 or newer. Godot 4.1 and 4.2 need 1.13.0 | Yes, on disk |
>>>>>>> Stashed changes
| Browser games | `window.Blazium`, which is already in the page of a game on Blazium Games | Yes, unless the browser blocks storage |
| Unity | [`BlaziumAnalytics`](./first-event.md#unity) in the Unity package 2.6.0 or newer, on every platform | Yes, on disk. In a browser game the page does it |
| Unreal | `FBlaziumApi` in the plugin 2.5.0 or newer, on Windows, Linux and in browser games. On other platforms an HTTP request from your code | Yes, on Windows and Linux and in browser games |
| Anything else | An HTTP request | No. Your code decides |

The Unity and Unreal SDKs also have `RecordEvent`. It is for an [allowed event](../progress.md#funnels) (formerly called a funnel step) and needs a signed-in player. For the events on these pages, use the calls in the table.
