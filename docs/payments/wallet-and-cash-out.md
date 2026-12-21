---
title: Wallet and cash-out
sidebar_position: 5
description: How the player balance works, and how developers collect money with Stripe, PayPal or crypto.
---

# Wallet and cash-out

Blazium is the marketplace. The buyer pays Blazium. On top of the price, the buyer pays a service fee of 8% + $0.25. The whole price is the creator's earnings, and the creator pays a fee only when cashing out. A game sale, a donation, and a patron charge credit the creator's balance and can be cashed out. A Grow or Scale subscription is charged to the subscriber and is not transferred to an Express account. A player top-up becomes spendable balance and cannot be cashed out. Creator sale earnings use the cash-out rate for the best plan the account owns.

## Player balance and developer earnings

Players and developers see different pages. A player has a [Balance](https://blazium.games/settings/wallet) page with the credit from top-ups and refunds, the amount they can spend, and a list of transactions. A player has no earnings, no pending balance, no payouts and no cash-out, and the player MCP server has no payout tools.

A developer account also has an [Earnings](https://blazium.games/dashboard/earnings) page (`/dashboard/earnings`). It holds the pending and available balances, the payout methods, cash-out, and the cash-out history. The Earnings link shows in the account menu once developer mode is on. Someone who is not a developer and opens that address is sent to Balance.

Together the two pages show these balances:

| Balance | Where it comes from | Spend it | Cash it out |
| --- | --- | --- | --- |
| **Credit from a top-up** | Card or USDC top-ups | Yes | Yes, at the account's cash-out rate |
| **Credit from a refund** | Refunds of purchases paid from the balance | Yes | No |
| **Pending** | Your sales that can still be refunded | No | No |
| **Available** | Sales past the refund window, 7 days after the sale | Yes | Yes, from $25, once the refund window ends |

When you buy from your balance, credit is used first, then available earnings.

Pending earnings become available 7 days after the sale, when the refund window closes. Playtime can end the buyer's right to a refund sooner, but it never releases earnings early. Sale earnings can be cashed out once that refund window ends. A player top-up cannot be cashed out. The cash-out rate for sale earnings is the rate for the best plan the account owns.

If a balance goes negative, for example because a top-up was refunded or disputed, the debt is repaid from your other balance first. Until then it is subtracted from what you can spend and cash out.

Balance lists every purchase, top-up and refund. Earnings lists sales, donations and cash-outs.

## Set up payouts

A project cannot charge money until its owner has a way to collect it. Any one of these is enough: Stripe payouts that are ready, PayPal turned on with an email, or crypto turned on with an address. A price of 0 stays allowed. An existing paid price stays in place and can still be bought. The owner cannot change it to another paid price, turn donations on, add a paid edition, or add a paid patron tier until transfers are active.

## Payout methods

On [Earnings](https://blazium.games/dashboard/earnings), a developer chooses between four separate payout rails:

| Method | Setup | How long it can take |
| --- | --- | --- |
| **Stripe USD** (`stripe`) | Stripe Connect Express onboarding (USD bank payouts, US accounts). | Processed on weekdays from 8:00am to 5:00pm Pacific |
| **Stripe Crypto** (`stripe_crypto`) | Stripe Global Payouts / Connect USDC payouts on supported chains (`solana`, `base`, `tempo`, `ethereum`, `polygon`, `arbitrum`, `optimism`, `avalanche`, `stellar`). Requires Stripe onboarding and a verified wallet address. | Up to **45 business days** |
| **Direct Solana USDC** (`solana`) | Direct SPL USDC payout sent from Blazium's Solana payout wallet to your verified Solana address. | Up to **45 business days** |
| **PayPal** (`paypal`) | Turn on **PayPal payouts** and save the PayPal email the money is sent to. | Up to **14 business days** |

Legacy `crypto` (`usdc`) settings remain supported for accounts migrating to `stripe_crypto` or `solana` and also carry a **45-business-day** arrival SLA. Any one ready rail satisfies the payment requirement so your projects can charge money. Turn a rail off and it stops counting. A cash-out names `method` (`stripe`, `stripe_crypto`, `solana`, `paypal`, or `crypto`) or uses the account's default. PayPal and crypto cash-outs display a `due_by` date.

Stripe USD and Stripe Crypto cash-outs go through [Stripe Connect](https://stripe.com/connect) / Stripe Global Payouts. PayPal and Direct Solana USDC payouts do not use Stripe.

## Set up Stripe payouts

1. The owner verifies their email.
2. On Earnings, choose **Set up payouts with Stripe** (for Stripe USD Express) or **Start Stripe Crypto onboarding** (for Stripe Global Payouts crypto). That opens Stripe-hosted onboarding in a new tab where identity, tax, and destination details are entered.
3. Until payouts are ready, Earnings shows `onboarding_state` (unfinished setup or Stripe review). **Continue payout setup** opens the hosted form again.
4. When transfers are active, Earnings shows **Open Stripe payout dashboard** and **Cash out**. Blazium pays Stripe's USD transfer processing fees and covers negative Stripe Connect balances; Stripe does not reverse a transfer that was already sent.

An agent can send you to Earnings. You open Stripe from that page. See [Agent payouts](#agent-payouts).

## Cash out

A creator cashes out available earnings of $25 or more. Sale earnings can be cashed out once that sale's refund window ends, 7 days after the sale. Playtime does not release them sooner. The cash-out fee is 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale, from the best plan the account owns. Nothing is taken out of a sale. The $0.25 is one flat charge per cash-out, however many sales it covers.

| You cash out | Free fee | Free transferred | Grow fee | Grow transferred | Scale fee | Scale transferred |
| --- | --- | --- | --- | --- | --- | --- |
| $25.00 | $2.25 | $22.75 | $2.00 | $23.00 | $1.75 | $23.25 |
| $100.00 | $8.25 | $91.75 | $7.25 | $92.75 | $6.25 | $93.75 |

Every cash-out waits 64 business hours before dispatch (weekdays from 8:00am to 5:00pm Pacific; nights and weekends excluded). Stripe verification, tax-form holds, manual compliance review, or Stripe's own review can add time after dispatch. A refund or dispute stays on Blazium's balance.

## Crypto payouts

On Earnings (or via `chauffeur payouts` / developer MCP tools), **Stripe Crypto** and **Direct Solana USDC** are configured separately from Stripe USD:

- **Payout hold:** Whenever you enable `stripe_crypto` or `solana` or change a destination wallet address, every cash-out is held for **48 business hours** (see [Payout hold](#payout-hold)). Changing an address is blocked while a cash-out is pending.
- **45-business-day SLA:** Both **Stripe Crypto** and **Direct Solana USDC** cash-outs can take up to **45 business days** to arrive after request. Each cash-out uses the same email check, the same $25.00 minimum, and the same plan cash-out fee, converted one-for-one to USDC up to 10,000 USDC per cash-out.
- **Solana network fee deduction:** Direct Solana USDC cash-outs (`solana`) also deduct an estimate of the Solana network transaction fee (plus ATA rent if the destination wallet does not yet have a USDC Associated Token Account) as a separate line on the quote before confirmation. You receive `amount - platform_fee - network_fee`. If an on-chain send fails, the cash-out retries at 3, 6, 12, 24, and 48 hours; if retries still fail, the net amount returns to your available balance.

If a transfer fails or is reversed, the cash-out amount and the fee return to your available balance.

## Payout hold

When payout information is set or changed, no cash-out of any method can be started for **48 business hours** (weekdays from 8:00am to 5:00pm Pacific, so about five and a half business days). This covers a new or changed PayPal email, Solana or crypto address, Stripe Crypto destination, payout currency, default method, and a linked or disconnected Stripe payout account or bank account. Each new change restarts the hold. We email you every time, saying who changed it (you, an agent by name, or Blazium staff) and when the hold ends. A cash-out started during the hold is refused with `4096`; cancelling a pending cash-out still works. If you didn't make the change, change it back on Earnings and contact support.

## Agent payouts

Payouts belong to a developer account, so they are on the developer MCP server only. The player server has no payout tools, and a player token that calls a payout route gets `4034`.

- Wallet access means a developer token with `mcp:write` or `mcp:money`. Read-only and single-project tokens can't.
- `start_payout_setup` and `get_payout_dashboard_link` return the Earnings page. You open Stripe from **Set up payouts with Stripe** (or **Stripe Crypto onboarding**). Identity, tax, and bank details are entered on Stripe only after you open that page, never through the agent.
- `get_payout_methods` returns all payout rails (Stripe USD, Stripe Crypto, Direct Solana USDC, PayPal, and legacy USDC) with the payout hold, `agent_can_set` and `set_by_agent` per method, and `45 business days` notices. `set_solana_payouts`, `set_stripe_crypto_payouts`, `set_paypal_payouts`, and `set_crypto_payouts` let an agent save a destination **once** per method, with owner approval. After that, changing or clearing it, the default method and the payout currency are website only and an agent gets `4083`.
- `cash_out` sends available earnings to the account's default payout method on that same account; an agent can't pick another source (`4083`) and can't cash out during a payout hold (`4096`). `cancel_cash_out` cancels one that hasn't been sent. An agent can't delete a game or change the payout currency either (`4083`). The same $25 minimum and the account's plan fee apply. Every agent cash-out waits for your approval, and money can't be sent anywhere else.
- We email you after every cash-out an agent makes, with the amount and the agent's name.
- Your email must be verified first.

To stop an agent, revoke its key or disconnect it in [MCP settings](https://blazium.games/settings/mcp). See [Permissions](../legal/permissions.md#agent-payouts).

## Chargebacks

If a buyer disputes a card payment, the license is revoked and that sale's earnings are held back from your balance. If the dispute is won, they are restored.

## Partial refunds

If support refunds part of a card payment, the buyer keeps the game and your earnings from that sale shrink in proportion. The Blazium Games fee shrinks the same way.
