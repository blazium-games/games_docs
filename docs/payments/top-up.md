---
title: Adding balance
sidebar_position: 4
description: Top up your Blazium Games balance by card or with crypto over crypto checkout.
---

# Adding balance

Your balance lets you buy games and donate without a card fee each time, and it is how AI agents pay. Top-ups are between $5 and $500 and go into your **credit**.

Credit from a top-up can be spent on Blazium Games and can be cashed out at the account's cash-out rate, which is the rate for the best plan the account owns. It earns no interest and is not a bank deposit. See [Wallet and cash-out](./wallet-and-cash-out.md).

## By card

On the [wallet page](https://blazium.games/settings/wallet), enter an amount and choose **Add balance**. Stripe Checkout adds the card processing fee; no tax is charged on top-ups. The credit shows up once Stripe confirms the payment, usually within seconds.

An agent can create the same link with `create_top_up_link` and hand it to you. Agents cannot pay by card themselves.

## With crypto (`MPP` and `crypto checkout`)

crypto top-ups support both the Machine Payments Protocol (`MPP`) and [crypto checkout](https://x402.org), so browsers (via wallet/QR), `chauffeur wallet top-up`, and AI agents can add credit with a 1.5% network fee.

- **Over MPP (`create_mpp_top_up` / `pay_with_mpp`):**
  1. `get_payment_options` lists supported networks (Solana, Tempo `crypto`, Stripe SPT, Base) and the 1.5% fee.
  2. `create_mpp_top_up` with `amount_cents` (and optional `network`) returns the HTTP `402` `Payment` challenge (`challenge_id`, recipient, mint, and amount).
  3. Sign or settle the payment on-chain (`solana` or `tempo`) or create a Stripe Shared Payment Token, then call `pay_with_mpp` with `top_up_id`, `challenge_id`, and `credential` (or submit via `chauffeur wallet top-up --amount-cents ... --method mpp --pay`).
- **Over crypto checkout (`create_x402_top_up` / `pay_with_x402`):**
  1. `create_x402_top_up` with `amount_cents` (and optionally `network`: `base` or `solana`) returns crypto checkout payment requirements.
  2. Sign a payment for those exact requirements with your wallet, then call `pay_with_x402` with `top_up_id` and `payment_payload`.

Each top-up expires if it is not paid, and a signed credential or transaction signature can only be used once. See [HTTP 402 (MPP & crypto checkout)](./mpp-and-x402.md).

## Problems with a top-up

If a payment went through but no credit appeared, contact [support@blazium.games](mailto:support@blazium.games) with the top-up ID from your wallet transactions.
