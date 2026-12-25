---
title: What each number means
sidebar_position: 5
description: The formula, the days, the delay and the limits behind each number on the Analytics pages of Blazium Games.
---

# What each number means

## Days, delay and history

- **Days are UTC.** A day runs from 00:00 to 24:00 UTC, wherever you or your players are. The numbers of today are still growing.
- **An event belongs to the day it happened.** Our Godot addon and web SDK send the time with the event, up to seven days later. So the number of an earlier day can still rise when a player was offline. An event without a time belongs to the day it arrived.
- **There is no nightly run for events.** Results are counted when you open the page. The SDK can hold an event before it sends it: the Godot addon and the web SDK send every 30 seconds or after 50 events.
- **Your plan sets how far back you can read:** 45 days on Free, 1 year on Grow and 5 years on Scale. Every report is on every plan. Older events are kept until they are 5 years old, so you can read them again after an upgrade.
- **"Could not be loaded" is not 0.** When a number could not be worked out, the page says so, and the API returns `complete: false`.

## Marks on the charts

The numbered lines on the charts of **Overview** are what changed in the game: a build that went live on your stable channel, a new price, and published [remote config](../mcp/reference.md) settings. The list **Releases and changes in this period** says what each number is.

A line shows when something happened. It does not say that it caused the change in the chart. Price changes are recorded since the end of December 2026, so older ones are missing.

## Events

These are on your game's **Analytics** page, under **Events**.

| Number | Formula |
|---|---|
| Count | How many times the event was stored |
| Unique devices | How many different install IDs sent the event. An event without an install ID adds to the count, but not to the devices. The Godot addon 1.3.0 sends no install ID in its normal setting, so its events show 0 devices |
| By day, by build | The count for each UTC day or build. The API also gives the unique devices for each build |
| Events that did not fit | Events whose fields did not match [your definition](../custom-events.md#when-an-event-does-not-fit): stored with a warning, or refused |

An install ID is a random value that the web SDK, or your own code, makes for one game on one device. It is not a person. One player with two devices counts twice, and a player who deletes the game's data counts again.

Do not add up the devices of several builds. A device that played 1.0.0 and 1.1.0 is in both, but only once in the total.

**Limits.** One network address can add five new install IDs a day for each game. This keeps one sender from filling your numbers. Events from a sixth new device behind the same address are counted, but its device is not. A school or an office can reach this limit. A game can store 200,000 events a day.

### Numbers of a field

You get these for each number field that you [registered](../custom-events.md#fields).

| Number | Formula |
|---|---|
| Count | Events that have this field with a fitting value |
| Sum, lowest, highest | Over those values |
| Average | Sum divided by count |
| p50 | Half of the values are at or below it. This is the middle value |
| p90, p95, p99 | 90, 95 or 99 of 100 values are at or below it |

Each is worked out from the single values, also for the total. You cannot get the p95 of a week from the p95 of seven days.

A few very high values pull the average up. When average and p50 are far apart, trust p50 for "a normal player".

## Who is counted

**Sent by** chooses whose events you see.

| Sent by | Who |
|---|---|
| Players | Everyone except test runs and your own runs. This is what you see first |
| Testers | Builds on a channel other than stable |
| Your own runs | The editor and debug builds that say so |
| Servers | Events sent with a [server key](./from-your-server.md) |
| Everyone | All of the above, and events marked as a test |

"Players" also includes testers and servers. To see one group alone, choose it.

The game ID and the build ID are public, so someone else could send events with them. Do not pay out prizes or ban players because of these numbers.

## Store page

| Number | Formula |
|---|---|
| Views | How often the store page was opened |
| Visitors | Browser tab sessions that opened the page. One tab is one visitor, even with many views |
| Downloads | Download attempts that went through. Refused attempts are listed apart |
| Browser plays | Plays in the browser player. They are not in the downloads |

The store funnel, under **Fixed totals**, shows visits, downloads and purchases of the same 30 days. They are three separate totals. They do not follow one visitor from the visit to the purchase. The page shows them for each 100 visits. Only the owner and the managers of the project see purchases and earnings. For other team members the page says that they are hidden.

## Ordered funnels

[Ordered funnels](./funnels.md) follow the same player or session across up to 10 ordered steps within a conversion window. Every step conversion, overall conversion, and drop-off rate reports both the percentage and its exact numerator and denominator. For the built-in **Store to first play** funnel, anonymous store visits and anonymous downloads cannot be linked to individual players and are always separated from the signed-in linked counts.

The exact rules, and who is left out, are in [Download analytics](../download-analytics.md).

## Launch health

Launch health uses [launch events](./launch-events.md) and counts devices, not launches.

| Number | Formula |
|---|---|
| Devices | Install IDs that launched the build in the last 30 days |
| Reached the game | Devices with `boot_ok`, divided by devices |
| Crash on boot | Devices with a `crash` before their first `boot_ok`, divided by devices |
| Crash-free | Devices without a `crash`, divided by devices |

A build gets a rating after 20 devices. It is worked out again about once an hour, so it can be an hour behind. The limits for each rating are in [Launch health](../listings.md#launch-health).
