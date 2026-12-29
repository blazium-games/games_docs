---
title: Selling games
sidebar_position: 2
description: Set a price or accept donations, receive the full price, and track sales.
---

# Selling games

## Set a price

Open your game's edit page on blazium.games and go to the **Pricing** tab. Only the owner and accepted game admins can change pricing, and they need a verified email.

- **Price:** $0 (free), or between $0.99 and $500.00.
- **Donations:** free games can accept donations from $1.00 to $500.00. Paid games cannot.

Agents can do the same with the MCP tool `set_game_price` (`price_cents`, `donations_enabled`).

## Editions

A paid listing can sell up to 8 editions, added under **Editions** on the Pricing tab or with the MCP tools `upsert_sku` and `delete_sku`.

| Kind | What the buyer gets |
|---|---|
| `standard` | The game |
| `deluxe` | The game, as a higher tier you describe (soundtrack, art book, extra content you ship in the files) |
| `alpha_access` | The game plus the `alpha` channel. It does not include beta. Once that channel is for sale, following it needs this edition, a matching preview seat, or a manager |
| `beta_access` | The game plus the `beta` channel. It does not include alpha. Once that channel is for sale, following it needs this edition, a matching preview seat, or a manager |
| `bundle` | The game plus 1 to 10 of your other listings, each granted as its own license |

Each edition has a name (up to 80 characters), a slug (lowercase letters, digits and dashes, up to 40), a price from $0.99 to $500.00, an optional description, and a sort order.

An edition includes a channel when its kind is that channel's access edition or its `channel_access` names that channel, and in no other case. A more expensive edition does not include it. The kind never includes the other channel. `4165` means the channel is sold and this account does not have it. The message names Alpha or Beta.

**Access without the full game.** An `alpha_access` or `beta_access` edition includes the full game by default. Turn **Include the full game with alpha access** (or beta) off, or set `access_only` to `true` with `upsert_sku`, and buyers get only the builds of that channel. They do not own the game, and they can still buy it at its full price. The store page says so before they pay. A change affects later purchases only: people who bought before keep what they bought. A purchase that is open while you change it is refused with `4277`, so nobody pays for something other than what they saw.

Such an edition does not set the listing price, so a free game can stay free while its alpha costs money.

An access edition can be bought as soon as its own channel has a clean build. Every other edition needs a clean stable build.

- **The listing price follows the editions.** It is always the cheapest active edition with the full game, donations are turned off, and `set_game_price` returns `4164` while editions exist.
- **Upgrades.** A buyer who owns a cheaper edition pays the difference, at least $0.50. Access without the full game counts nothing toward the game: those players pay the full price. Someone who owns the game without the channel sees the alpha or beta access as an offer, also when their edition cost more. It is added to their copy and does not replace their edition. A refund takes back only the access. They pay its full price, unless you turn on **Subtract what people already paid from the alpha price** (or beta; `alpha_credit_paid` and `beta_credit_paid`). Then people who paid for the game pay only the difference, at least $0.50. People with a free copy always pay the full price. Editions can only be upgraded: a cheaper edition than the one owned returns `4157`, and the same edition is refused as already owned.
- **Buying without naming an edition** buys the cheapest one with the full game, never access without it. Agents pass `sku` (slug or uid) to `quote_purchase` and `purchase_game`.
- **Retiring an edition** (delete, or untick **On sale**) removes it from the store. Buyers keep what they bought, and existing game keys for it still work.

Editions share the same service fee, refund rules, and earnings schedule as any other sale. `4155` means an edition field is invalid, and `4156` means the listing already has 8.

## What you receive

Each sale or donation pays you the full price. You pay a fee only when you [cash out](./wallet-and-cash-out.md).

The buyer pays a service fee of **8% + $0.25** on top of the price. The percentage is rounded up to the cent.

| Price | Service fee | Buyer pays, before tax and card fee | You receive |
| --- | --- | --- | --- |
| $0.99 | $0.33 | $1.32 | $0.99 |
| $4.99 | $0.65 | $5.64 | $4.99 |
| $10.00 | $1.05 | $11.05 | $10.00 |
| $20.00 | $1.85 | $21.85 | $20.00 |

Buyers also pay tax and any card fee on top. None of these come out of your share. Sales made while the fee still came out of the price keep the amounts they were booked with.

## When earnings become available

New earnings are **pending**. They become **available** 7 days after the sale, when the refund window closes, and can be cashed out then. The buyer's playtime does not release them sooner. See [Wallet and cash-out](./wallet-and-cash-out.md).

If a purchase is refunded or charged back, its earnings are taken back from your balance. The service fee the buyer paid is not returned to them.

## Taxes

Blazium Games collects and remits sales tax on game purchases through Stripe Tax, in the places where it is registered. You receive the full price; the service fee and tax are never part of your earnings.

## Track sales

The **Sales** button on the edit page lists purchases, donations, refunds, and your net earnings for that game. Agents can read the same list with `list_game_sales`.

### Revenue and paying players

The top of the Sales page shows a report for the days you choose. You can pick an edition and whether donations count, and download the days as a CSV file. Reports are free on every plan. How far back they go follows [your plan](../plans.md): 45 days on Free, 1 year on Grow, and 5 years on Scale.

| Number | What it means |
| --- | --- |
| **Your share** | What your sales put in your balance, after refunds and disputes and before the [cash-out](./wallet-and-cash-out.md) fee. Sales made while the fee still came out of the price are counted after that fee. Tax, card fees and the buyer's service fee are never in it |
| **Paying players** | Accounts with at least one sale that was not refunded or disputed |
| **First-time payers** | Paying players whose first purchase of anything in this game is in these days |
| **Per paying player** | Your share divided by paying players |
| **Your share of a sale, on average** | Your share divided by the number of sales |
| **Total for each paying player** | What a paying player has brought in by a number of days after their first purchase, up to day 90 |

- All days are in UTC, and all amounts are in US dollars.
- A sale counts on the day it was paid. A refund or a dispute takes it off that day, so an older day can change.
- Donations are left out unless you include them. Memberships are paid to you and not to a game, so they are not here.
- Paid Scripted API calls and your part of item trades between players are included.
- The country is known only for newer sales. Older sales show as **Not recorded**. A country with fewer than 5 buyers in these days is never named.

Revenue for each player, the share of players who pay, and the total for each player by day come from the daily player numbers. Until these are worked out for your game, you see the reason instead. An average needs at least 20 players in the chosen days.

### Sales in other shops

Sales in shops such as Steam show in their own table, and only if your game reports them with the [`purchase` event](../analytics/events.md#purchase). They are never added to your share, your paying players or a payout, because we cannot see the payment.

- **Your server** means that the event was sent with a [server key](../analytics/from-your-server.md).
- **Not confirmed** means that a player's game sent it. Players can change what their game sends.
- Fill in `store` and `transaction_id`. A payment with the same ID counts once, also when your server and the game both report it.
- Each currency has its own row. Nothing is converted. Sales with the store `blazium` are left out, because they are already in the report.
- The table shows only without a country or edition filter.

## Download access

Buyers of a paid game need a license to download it. You, your game admins, and anyone you grant a license to (through support) can always download. Free games stay downloadable by any verified account, except while they are in [alpha or beta](../storefront/alpha-beta.md). Someone who bought alpha or beta access without the full game can download the builds of that channel only.
