---
slug: /payments
title: Payments on Blazium Games
sidebar_label: Overview
sidebar_position: 1
description: Paid games, donations, stored balances, cash-outs, refunds, and agent purchases on Blazium Games.
---

# Payments on Blazium Games

Blazium Games accounts are free. Developers can sell games or accept donations, and players can buy with a card or from a balance stored on their account. All amounts are in US dollars. Payments are processed by [Stripe](https://stripe.com). Blazium Games is operated by Divine Games, Inc.

## Verify your email first

A verified email address is required to:

- make a game public or upload builds and images;
- download any game, free or paid;
- buy, donate, top up, or cash out;
- let AI agents buy, set up payouts, or cash out for you.

Verify at [blazium.games/settings/verify](https://blazium.games/settings/verify). A code is sent to your account email. Agents can start the same flow with the MCP tools `request_email_code` and `verify_email`, but the code always goes to your inbox.

## Fees at a glance

| When | Who pays | Amount |
| --- | --- | --- |
| Buying a game, donating, or joining a patron tier | Buyer | A service fee of 8% of the price + $0.25, on top of the price |
| A game is sold or a donation is made | Developer | Nothing. The full price is credited |
| A buyer pays by card | Buyer | A card processing fee, shown before you pay |
| A buyer pays from the balance | Buyer | No card processing fee |
| Sales tax | Buyer | Calculated by Stripe Tax where Blazium Games is registered |
| Adding balance by card | Buyer | The card processing fee; no tax |
| Adding balance with USDC (`x402 V2` / `MPP`) | Buyer | A 1.5% network fee |
| Cashing out earnings | Developer | 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. Nothing is taken out of each sale. The $0.25 is one flat charge per cash-out, however many sales it covers. A $25 cash-out on Free costs $2.25 and transfers $22.75. Direct Solana USDC payouts also deduct estimated Solana network fees. Payouts are processed on weekdays from 8:00am to 5:00pm Pacific |

A $10 game sold by card or HTTP 402: the buyer pays $10, a $1.05 service fee ($0.80 + $0.25), any tax, and any applicable processing fee. The developer's pending earnings grow by the full $10. The developer pays a fee only when cashing out.

## Guides

- [Selling games](./selling.md): prices, donations, what you receive, and the sales view.
- [Buying games](./buying.md): the Buy button, paying from the balance or HTTP 402, your library, and downloads.
- [Adding balance](./top-up.md): card top-ups and USDC over `MPP` and `x402 V2`.
- [Wallet and cash-out](./wallet-and-cash-out.md): credit, pending and available earnings, the four payout rails (Stripe USD, Stripe Crypto, Direct Solana USDC, PayPal), the 45-business-day crypto arrival window, and agent payouts.
- [HTTP 402 (MPP & x402)](./mpp-and-x402.md): Machine Payments Protocol (`MPP`), `x402 V2`, Solana Payment Channels, and metered Scripted API endpoints.
- [Patron memberships](./patrons.md): tiers, posts, the 12 hour check, and why a membership cannot be refunded.
- [Refunds](./refunds.md): the 7-day and 2-hour rule, non-refundable donations, and how to ask.
- [Agent purchases](./agent-purchases.md): letting AI agents buy from your balance, with per-agent limits.

The [Terms of Service](https://blazium.games/terms-of-service) are the binding version of these rules.
