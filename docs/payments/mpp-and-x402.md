---
title: HTTP 402 (MPP, crypto checkout, and Payment Channels)
sidebar_label: HTTP 402 (MPP & crypto checkout)
sidebar_position: 8
description: Pay for wallet top-ups, direct purchases, and metered Scripted API endpoints using Machine Payments Protocol (MPP), crypto checkout, and Solana Payment Channels.
---

# HTTP 402: MPP, crypto checkout, and Payment Channels

Blazium Games supports machine-native HTTP `402 Payment Required` payments alongside card checkout and stored wallet balance. Both browser users and automated agents can settle top-ups, direct store purchases, and metered [Scripted API](../scripted-api.md) calls using **MPP** (Machine Payments Protocol) or **crypto checkout**.

## Protocols at a glance

| Feature | MPP (`Payment` auth scheme) | crypto checkout |
| --- | --- | --- |
| Challenge header | `WWW-Authenticate: Payment ...` | `PAYMENT-REQUIRED` |
| Credential header | `Authorization: Payment <base64url>` | `PAYMENT-SIGNATURE` |
| Receipt header | `Payment-Receipt` | `PAYMENT-RESPONSE` |
| Error format | RFC 9457 (`application/problem+json`) | JSON / `PAYMENT-RESPONSE` |
| Supported rails | Solana, Tempo `crypto`, Stripe SPT | Solana, Base |
| Metering support | `charge` (one-time) & `session` (channels) | `exact` & `upto` (channels) |

Both protocols are exposed simultaneously on Blazium HTTP 402 endpoints so a client can pick whichever header format and network it prefers.

## Wallet top-ups and direct purchases

1. **Wallet top-ups ($5.00 – $500.00):** adds spendable credit (plus the 1.5% network fee) via browser wallet/QR on [Balance](https://blazium.games/settings/wallet), MCP (`create_mpp_top_up` / `pay_with_mpp` or `create_x402_top_up` / `pay_with_x402`), or CLI (`chauffeur wallet top-up`).
2. **Direct store checkout:** store purchases, donations, marketplace listings, patron pledges, and paid posts accept `MPP` or `crypto checkout` directly without an intermediate wallet top-up. Direct HTTP 402 sales apply the same marketplace sale fee ($0.25 + 8%), Stripe Tax where required, 7-day pending creator hold, and non-withdrawable store-credit refund rules as card purchases.
3. **CLI shortcut:** `chauffeur pay <url>` negotiates HTTP `402` automatically (both MPP and crypto checkout), enforces `--max-cents`, supports `--dry-run`, signs Solana transfers or payment channel vouchers from your local Ed25519 key (`chauffeur solana keygen`), and retries with the payment proof.

## Solana Payment Channels (`session` / `upto`)

For high-frequency or low-value calls (such as per-request Scripted API logic), opening a **Solana Payment Channel** lets you lock a crypto deposit once and authorize incremental charges off-chain with monotonic 50-byte Ed25519 vouchers:

1. **Open a channel:** deposit crypto on Solana into the Blazium channel PDA and register it (`POST /api/v1/private/channels/open`, MCP `open_payment_channel`, or `chauffeur channels open --deposit-cents ... --tx <sig>`). Specify `scope` (`sapi` with `game_uid`, or `wallet`) and `ttl_hours` (up to `720`).
2. **Send incremental vouchers:** each voucher signs `[channel_uid (16B) | nonce (8B BE) | cumulative_atomic (8B BE) | mint_prefix]` with Ed25519, monotonically increasing `nonce` and `cumulative_atomic` (where `1 token = 1,000,000 atomic units` atomic units). Send vouchers directly on metered HTTP 402 requests (`Authorization: Payment`, `PAYMENT-SIGNATURE`, or `--channel-id`) or via `submit_channel_voucher` / `chauffeur channels voucher`.
3. **Close and settle:** when done, call `POST /api/v1/private/channels/{uid}/close` (MCP `close_payment_channel`, or `chauffeur channels close <uid>`). The highest valid voucher settles to the payee and any remaining unspent deposit is refunded to the payer wallet.

## Metered Scripted API endpoints (`games_sapi`)

Developers can monetize individual [Scripted API](../scripted-api.md) routes by declaring an optional `payment` table in the route's Luau script:

```lua
return {
    auth = "user",
    methods = { "POST" },
    payment = {
        price_cents = 5,   -- 1 to 50000 cents ($0.01 to $500.00)
        mode = "402",      -- "402" (MPP / crypto checkout per call) or "channel" (payment channel vouchers)
    },
    handler = function(req)
        local protocol = req.headers["x-payment-protocol"]
        local payer = req.headers["x-payment-payer"]
        return { ok = true, protocol = protocol, payer = payer }
    end,
}
```

When `payment.price_cents > 0`, `games_sapi` enforces payment before running the Luau handler:

- Unpaid requests receive `402 Payment Required` with both MPP (`WWW-Authenticate: Payment`) and crypto checkout (`PAYMENT-REQUIRED`) challenges.
- Paid requests are verified and settled atomically; if the Scripted API handler fails before returning `200`, idempotency keys are released so callers are not double-charged on safe retries.
- Verified handlers receive `x-payment-protocol`, `x-payment-network`, `x-payment-amount-cents`, `x-payment-payer`, `x-payment-channel-id`, and `x-payment-tx` headers injected by `games_sapi`.

See [Scripted API Reference](../scripted-api-reference.md) and [CLI Payment Commands](../cli/payments.md) for exact flags and payloads.
