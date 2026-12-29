---
title: Download analytics
sidebar_position: 2.9
description: How Blazium Games counts downloads of your builds, where they came from, how players had access, refused attempts, and what is and isn't recorded.
---

# Download analytics

Blazium Games is a game publishing platform, with an infrastructure focus. Every download of one of your build files is recorded, whether it came from the website, the editor asset library, the API, or an agent. Attempts that were refused are recorded too.

You see downloads under **Fixed totals** on your project's **Analytics** page, on the account-wide [Analytics](https://blazium.games/dashboard/analytics) page, and through the MCP tool `get_game_analytics`. Each covers the last 30 days. You can also [export your data](./analytics/exports.md).

## The downloads block

Game and account analytics include a `downloads` object:

| Field | Meaning |
|---|---|
| `total` | Downloads that went through. |
| `unique_users` | Distinct signed-in accounts among them. |
| `anonymous` | Downloads with no account (see [anonymous downloads](./anonymous-downloads.md)). |
| `licenses_granted` | Downloads that added a free project to someone's library for the first time. |
| `by_source` | `[{ "source", "count" }]`: where the download came from. |
| `by_access` | `[{ "access", "count" }]`: how the downloader had access. |
| `by_client` | `[{ "client", "count" }]`: the program that downloaded. |
| `by_outcome` | `[{ "outcome", "count" }]`: every attempt, including refusals. |
| `by_country` | `[{ "country", "count" }]`: two-letter country codes, where known. |
| `daily` | `[{ "day", "count" }]`: downloads that went through, for every UTC day of the last 30 days. A day with none is `0`. |
| `truncated` | `true` when there were more attempts than one report reads (200,000). Only the newest are counted, so the numbers can be too low. Left out otherwise. `daily` then starts at the oldest day that was read. |

Each entry in `per_game` on the account page also has `downloads`, the 30-day total for that project.

Totals count only downloads that went through (`outcome` `ok`). Refusals appear only under `by_outcome`.

## Sources

| `source` | Meaning |
|---|---|
| `website` | The store page: a signed-in download through the site, or a signed-out link when anonymous downloads are on. |
| `asset_library` | The Godot or Blazium [editor asset library](./editor-asset-library.md). |
| `api` | Any other direct call to the download API, for example a script or launcher. |
| `mcp_player` | An agent using the player MCP server. |
| `mcp_dev` | An agent using the developer MCP server. |

A signed-out download counts as `website` only when the link carries `source=website` and the browser came from a blazium.games page. Otherwise it counts as `api`. Sources are for your reports only. They don't grant or refuse anything, and a determined caller can imitate one.

## Access

| `access` | Meaning |
|---|---|
| `anonymous` | No account; anonymous downloads were on. |
| `owner` | You or an admin of the project. |
| `free` | A signed-in player downloading a free project. |
| `purchase` | A player who bought it. |
| `grant` | A player you gave it to. |
| `key` | A player who redeemed a key or gift link. |
| `bundle` | A player who got it in a bundle. |
| `membership` | A player who has it through a membership. |
| `steam` | A player who linked a Steam copy. |
| `preview` | A player with an alpha or beta seat. |

## Clients

| `client` | How it is recognized |
|---|---|
| `godot_editor` | User-Agent `GodotEngine/<version>`. The version, such as `4.5.1`, is kept. |
| `blazium_editor` | User-Agent `BlaziumEngine/<version>`. |
| `browser` | A browser User-Agent. |
| `agent` | Agents and scripts that identify themselves, such as the Blazium MCP servers. |
| `other` | Anything else, or no User-Agent. |

## Outcomes

| `outcome` | Meaning |
|---|---|
| `ok` | The file link was handed out. |
| `sign_in_required` | Signed out, and anonymous downloads were off or the project is paid. |
| `payment_required` | Signed in, but they don't own the paid project. |
| `scanning` | The file was still being virus-scanned. |
| `unavailable` | The file link couldn't be created. |

Unknown files aren't recorded. Neither are files the caller can't see, such as a private or adult listing or a channel they aren't in.

## What is recorded

Each attempt stores the file, the build and channel, the account (or none), the source, client, access, and outcome, whether a license was granted, the country, and the host of the referring page (such as `godotengine.org`, never the full address).

**The IP address is never stored.** The country is looked up from it when the request arrives, and only the country is kept.

### Country gaps

A signed-in download on the website is requested by the site's own server for the visitor, so the address belongs to the server. Those downloads have no country. Downloads from the editor, the API, agents, and signed-out website links come straight from the downloader and do have a country.

## Through MCP

`get_game_analytics` and the `blazium-games://games/{uid}/analytics` resource return the same payload as the project's analytics page, including `downloads` and `plays`. `failed_blocks` lists `events`, `sapi` or `lobby` when that part could not be loaded. Its numbers are unknown then, even where they read 0. The page says "These numbers could not be loaded" instead. A token needs `mcp:read` or `mcp:analytics.read`. See the [MCP reference](./mcp/reference.md).

## Store page visits

The same analytics count visits to your store page.

- A **view** is one opening of the store page. An embedded widget on another site is counted apart, as an embed view.
- A **visitor** is one browser tab session. Someone who opens three of your projects in one tab is one visitor on the account page, and one visitor for each project.
- Every visitor is counted, also those who decline analytics cookies. For them we store no IP address and no fingerprint.
- Totals without "30 days" beside them reach back as far as the project's plan keeps data. The page names that period. They are not all-time totals.

### Visits, downloads and purchases side by side

The store funnel shows three totals for the same 30 days. They are not linked to one visitor, so the page shows them per 100 visits, not as a conversion rate.

- **Downloads** are from the store page. Each signed-in player counts once and each anonymous download counts once. Your team, the API, agents and the editor asset library are left out.
- **Purchases** leave donations out.

### Numbers from before 24 December 2026

- Until then, a second project that someone opened in the same tab was not counted for that project. Older visits, visitors and countries can be too low, and a rise from that day can be this fix.
- Until then, the site a visitor came from was stored as our own page address. Those older values are not repaired and are not shown anywhere.

## Where players come from

Open your project's **Analytics** page and choose **Sources** for **Where players come from**. It shows which websites and campaigns led to visits of your store page. The report is free on every plan. How far back it goes follows [your plan](https://blazium.games/pricing): 45 days on Free, 1 year on Grow, 5 years on Scale.

While the page says "Sources are not collected yet", nothing about sources is stored. You can already make links.

The report also shows the downloads, first launches, browser plays, follows, purchases and earnings that each source led to. Sources are collected from 24 December 2026. Purchases and earnings are only for the owner and the managers of the project.

### What is kept

For each visit of your store page:

- The host name of the website the visitor came from, for example `reddit.com`. The rest of the address is not kept.
- Four tags from the link to your page: `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`. Nothing else in the link is kept.

Tags are stored in lower case, with at most 100 characters. A tag that looks like an email address, a phone number, a long number, a link or a key is dropped. A person's name can't be recognized, so don't put one in a tag.

This is the same for visitors who decline analytics cookies. It adds no visitor ID and stores nothing new on their device.

### How results are counted

- **Visits** are the times your store page was opened from that source.
- **Visitors** are the browser tabs those visits came from.
- **Back on day 7** is the share of new players who played again 7 days after their first day, and how many players that is about. It only counts signed-in players who first played on or after the download or browser play from that source, in a game that sends [analytics events](./analytics/index.md). They count once those 7 days are over. Until then the page says "No players to count yet" instead of 0.

### Make a link

At the bottom of the page, fill in a source, and a medium, campaign or content if you want them. You get a short link such as `https://blazium.games/l/dmqwk7rz` and a QR code to download. A short link always leads to your own store page. A project can have 200 links.

When you delete a link, it and its QR code stop working. Its numbers stay in the report.

You can also add the tags to your store page address yourself, for example `?utm_source=reddit&utm_campaign=demo-week`.

## Plays

Browser plays are beside downloads. They are not added to download totals and they are not library play time. `plays` covers the last 30 days: total, unique players, anonymous plays, seconds the tab was visible, median session, and full versus demo. See [Browser player](./web-player.md).
