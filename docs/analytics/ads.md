---
title: Ad report
sidebar_position: 5
description: See how often ads are shown, clicked and rewarded in your game, how many requests are filled, why ads fail, and what your ad networks say they earned.
---

# Ad report

The **Ads** page on a game's **Analytics** tab counts the ads of your own ad networks, such as AdMob or Unity Ads. Your game sends one event for each step of an ad. Desktop, mobile and browser builds count the same way.

Every plan includes the report. Your plan sets how far back you can read: 45 days on Free, 1 year on Grow, and 5 years on Scale. See [Free, Grow, and Scale](../plans.md).

## Events to send

There is one event, [`ad_event`](./events.md#ad_event). Its `action` says what happened.

| Action | Send it when |
|---|---|
| `request` | Your game asks a network for an ad |
| `loaded` | The ad is ready to show |
| `shown` | The ad is on the screen. Add `revenue` and `currency` here if the network tells you |
| `clicked` | The player selects the ad |
| `reward` | The player has earned the reward |
| `failed` | An ad did not load or play. Say why in `reason`, for example `no_fill` or `timeout` |

A rewarded ad from start to end, in Godot:

```gdscript
blazium.ad_event("request", "rewarded_video", "admob", "continue")
blazium.ad_event("loaded", "rewarded_video", "admob", "continue")
blazium.ad_event("shown", "rewarded_video", "admob", "continue", {"revenue": 0.04, "currency": "USD"})
blazium.ad_event("reward", "rewarded_video", "admob", "continue")
```

When a player says no to usage data, our SDKs send no ad events. Asking first is a setting that you turn on, see [Consent and children](./consent.md). Ad events of school projects and child accounts are refused.

## What each number means

| Number | How it is counted |
|---|---|
| Impressions | `shown` |
| Impressions for each player, or each session | `shown`, divided by the players or sessions |
| Fill share | `loaded`, divided by `request` |
| Click share | `clicked`, divided by `shown` |
| Reward share | `reward`, divided by the `shown` of rewarded ads |
| Failures | `failed`, also listed by reason |
| Ad revenue | The sum of `revenue`, for each currency |

A share stays hidden until at least 20 players are counted. The two numbers behind it are always there.

The tables split the numbers by network, format, placement and platform.

:::note
Ad revenue is an estimate. Your game reports it, and nobody checks it. It stays apart from your confirmed store earnings and is never paid out by Blazium Games. Your ad network's own report is the one that counts.
:::

## Filters and export

Choose the days, and one platform, build, country, network, format or placement. **Ran in** shows only ads in a browser, in the launcher or an exported game, or on a server (`ran_in` in the API: `web`, `player` or `server`). Runs by you and your testers are left out unless you choose them under **Senders**. **Export CSV** saves the numbers of the page.

One report reads up to 250,000 events. When a period has more, the page says so, and `truncated` is set in the API answer. Choose fewer days or one build then.

## API and MCP

- **Website:** **Analytics → Ads** on your game (`/edit/{game_id}/analytics/ads`)
- **API:** `GET /api/v1/private/games/{game_id}/analytics/ads`. Send `Accept: text/csv` for a CSV file.
- **MCP:** `get_ad_report`, with the scope `mcp:analytics.read`
