---
title: Builds and reports
sidebar_position: 17
description: Manage release channels, roll back a build, read launch health, and use the analytics, crash and sales pages for a project.
---

# Builds and reports

## Builds

Builds are uploaded with a [deploy key](./team-and-keys.md#deploy-keys), from your CI or the [chauffeur CLI](../cli/index.md). The website doesn't take uploads. See [Deploy](../deploy.md).

Every upload is scanned for viruses. The **Builds** tab lists each build with its version, platform, channel, scan result and launch health.

### Release channels

A clean upload moves alpha, beta, dev, and custom channels forward. Stable waits until you promote a build onto it:

- **stable** is what every player gets.
- **alpha** and **beta** are the two channels a player can follow, one at a time. Switching replaces the other.
- **dev** is only for you and your admins. A custom name stays off the public page.

To change what a channel offers:

- **Promote**: pick a build, a channel and how many hours until it expires (0 means never), then click **Promote**.
- **Put new stable versions live by themselves**: only the project owner sees this switch. When it is on, a new stable version goes live after the virus scan without **Promote**. Anyone with the deploy key can then send a version to every player.
- **Roll back**: returns a channel to its previous build. Players stop seeing the current one, but it isn't deleted. If your project has several apps, each one is rolled back on its own.

**Delete** removes a build's files, so players can no longer download it.

Each build can also have debug symbols, uploaded with the chauffeur CLI, and a check for store assets bundled inside it. Open **Symbols and bundle check** under a build. Crash reports are covered in [Crash reporting](../crash-reporting.md).

### Launch health

Launch health shows how reliably a build starts and runs for players:

| Badge | Meaning |
|---|---|
| **Launches reliably** | At least 98% of launches reached the game, at most 1% crashed on start, and at least 99% of players had no crash. |
| **Launches well** | At least 93% reached the game, at most 3% crashed on start, and at least 97% had no crash. |
| **Mixed launch reports** | At least 80% reached the game, at most 10% crashed on start, and at least 90% had no crash. |
| **Launch problems reported** | Many launches crashed or never reached the game. |
| **Not enough launch data** | Fewer than 20 players launched the build. Your own rating also shows this when the build stopped reporting. |

Your own rating covers the last 30 days. The store page shows a badge that counts only signed-in players who have the game in their library, with no time limit. After an update it keeps showing the last rated version until 20 of these players have launched the new one. Games with launch problems are marked in Browse. Launch reports from anyone else only change the numbers you see for each build. See [Launches that count for the store](../crash-reporting.md#launches-that-count-for-the-store).

## Analytics

Open **Analytics** from the project's Dashboard card or the bar at the top of the edit page. It opens with the **Overview**: store visits, downloads, browser plays and sales for the days you choose, and compares them with the period before. Players are added once the daily player numbers are worked out. You can filter by country, platform and build. **Download the totals (CSV)** saves the numbers.

The row at the top leads to the other pages. **Fixed totals** has the last 30 days, with actions and countries, and **Download JSON** saves them. Its downloads section splits downloads by where they came from, how players had access, which client they used, and why downloads were refused. See [Download analytics](../download-analytics.md).

**Look up a player** shows one player's sessions, events and purchases, and exports or deletes their analytics. See [Look up one player](../player-data.md).

**All analytics** on the Dashboard adds up every project.

### Compare your games

**Compare your games** on the All analytics page puts every game that you own, manage or read reports of in one table. For each game it shows players, new players, how many came back on day 1 and day 7, time played, earnings, and the share of installs without a crash. Under each number is the change since the period before. Class projects are not in the table.

- The page starts with the last 20 whole days, because every plan can compare those with the 20 days before. Choose other days at the top. Days are UTC.
- Each game shows as many days as its own [plan](../plans.md) keeps: 45 days on Free, 1 year on Grow and 5 years on Scale. The table is open on every plan.
- Only the owner and the managers of a game see its earnings.
- A share needs at least 20 players or installs. Below the table you read why a number is missing. A missing number is never shown as 0.
- Players, new players, retention and time played show **Not ready yet** until the daily player numbers of a game are worked out.
- **Players of more than one of your games** counts players who are signed in to Blazium Games. It shows no number below 20 players.
- **Download CSV** saves the table.

Over the API this is `GET /private/analytics/compare`, and in an MCP client the tool `compare_games`. A key needs `mcp:read`, or `mcp:analytics.read` with `mcp:money` for the earnings. With `mcp:analytics.read` alone the earnings are empty, with the reason.

## Crashes

**Crashes** lists reports from builds that include the crash reporter, with the platform, version, build and message. **Dump**, **Log** and **Stack trace** download the files; each link works for an hour. See [Crash reporting](../crash-reporting.md).

## Sales

**Sales** shows sales and donations, gross revenue, the service fees buyers paid and your earnings, then a list of each sale. Earnings become available after the refund window ends, 7 days after the sale, and can be cashed out then. Playtime does not release them sooner. Refunded and disputed sales are counted separately. See [Selling](../payments/selling.md) and [Wallet and cash out](../payments/wallet-and-cash-out.md).
