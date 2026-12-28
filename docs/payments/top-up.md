---
title: Adding balance
sidebar_position: 4
description: Top up your Blazium Games balance by card or with USDC over x402.
---

# Adding balance

Your balance lets you buy games and donate without a card fee each time, and it is how AI agents pay. Top-ups are between $5 and $500 and go into your **credit**.

Credit from a player top-up can be spent on Blazium Games and cannot be cashed out. It earns no interest and is not a bank deposit. See [Wallet and cash-out](./wallet-and-cash-out.md).

## By card

On the [wallet page](https://blazium.games/settings/wallet), enter an amount and choose **Add balance**. Stripe Checkout adds the card processing fee; no tax is charged on top-ups. The credit shows up once Stripe confirms the payment, usually within seconds.

An agent can create the same link with `create_top_up_link` and hand it to you. Agents cannot pay by card themselves.

## With USDC (`MPP` and `x402 V2`)

USDC top-ups support both the Machine Payments Protocol (`MPP`) and [x402 V2](https://x402.org), so browsers (via wallet/QR), `chauffeur wallet top-up`, and AI agents can add credit with a 1.5% network fee.

- **Over MPP (`create_mpp_top_up` / `pay_with_mpp`):**
  1. `get_payment_options` lists supported networks (Solana USDC, Stripe SPT, Base USDC) and the 1.5% fee.
  2. `create_mpp_top_up` with `amount_cents` and `idempotency_key` (no `network`) returns the HTTP `402` `Payment` challenge (`challenge_id`, recipient, mint, amount, and for Solana the `reference` of your request).
  3. Pay on Solana with the `reference` in the transfer, or create a Stripe Shared Payment Token, then call `pay_with_mpp` with the same `amount_cents` (not the total with the fee), `authorization`, `payment_signature`, and `idempotency_key` (or submit via `chauffeur wallet top-up --amount-cents ... --method mpp --pay`).
- **Over x402 V2 (`create_x402_top_up` / `pay_with_x402`):**
  1. `create_x402_top_up` with `amount_cents` (and optionally `network`: `base` or `solana`) returns x402 V2 payment requirements.
  2. Sign a payment for those exact requirements with your wallet, then call `pay_with_x402` with `top_up_id` and `payment_payload`.

Each top-up expires if it is not paid, and a signed credential or transaction signature can only be used once. See [HTTP 402 (MPP & x402)](./mpp-and-x402.md).

## Problems with a top-up

If a payment went through but no credit appeared, contact [support@blazium.games](mailto:support@blazium.games) with the top-up ID from your wallet transactions, or with the transaction signature for a USDC transfer. Do not send a transfer again that already left your wallet.
