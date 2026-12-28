---
title: HTTP 402 (MPP, x402 V2, and Payment Channels)
sidebar_label: HTTP 402 (MPP & x402)
sidebar_position: 8
description: Pay for wallet top-ups, direct purchases, and metered Scripted API endpoints using Machine Payments Protocol (MPP), x402 V2, and Solana Payment Channels.
---

# HTTP 402: MPP, x402 V2, and Payment Channels

Blazium Games supports machine-native HTTP `402 Payment Required` payments alongside card checkout and stored wallet balance. Both browser users and automated agents can settle top-ups, direct store purchases, and metered [Scripted API](../scripted-api.md) calls using **MPP** (Machine Payments Protocol) or **x402 V2**.

## Protocols at a glance

| Feature | MPP (`Payment` auth scheme) | x402 V2 |
| --- | --- | --- |
| Challenge header | `WWW-Authenticate: Payment ...` | `PAYMENT-REQUIRED` |
| Credential header | `Authorization: Payment <base64url>` | `PAYMENT-SIGNATURE` |
| Receipt header | `Payment-Receipt` | `PAYMENT-RESPONSE` |
| Error format | RFC 9457 (`application/problem+json`) | JSON / `PAYMENT-RESPONSE` |
| Supported rails | Solana USDC, Stripe SPT | Solana USDC, Base USDC |
| Metering support | `charge` (one-time) & `session` (channels) | `exact` & `upto` (channels) |

Both protocols are exposed simultaneously on Blazium HTTP 402 endpoints so a client can pick whichever header format and network it prefers.

## Wallet top-ups and direct purchases

1. **Wallet top-ups ($5.00 – $500.00):** adds spendable credit (plus the 1.5% network fee) via browser wallet/QR on [Balance](https://blazium.games/settings/wallet), MCP (`create_mpp_top_up` / `pay_with_mpp` or `create_x402_top_up` / `pay_with_x402`), or CLI (`chauffeur wallet top-up`).
2. **Direct store checkout:** store purchases, donations, marketplace listings, and paid posts accept `MPP` or `x402 V2` directly without an intermediate wallet top-up. Patron pledges do not accept `MPP` or `x402`. Direct HTTP 402 sales apply the same buyer service fee (8% + $0.25 on top of the price), Stripe Tax where required, 7-day pending creator hold, and non-withdrawable store-credit refund rules as card purchases.
3. **CLI shortcut:** `chauffeur pay <url>` negotiates HTTP `402` automatically (both MPP and x402 V2), enforces `--max-cents`, supports `--dry-run`, signs Solana USDC transfers or payment channel vouchers from your local Ed25519 key (`chauffeur solana keygen`), and retries with the payment proof.

### Pay the request, not only the address

Every payment request belongs to the account that asked for it. For a Solana transfer, the request has a `reference`. Add it to the transfer as an extra read-only account.

- **Send what the request asks for.** A transfer to the address without the reference can't be matched to your account.
- **If a transfer you already sent is refused, do not send it again.** Contact [support@blazium.games](mailto:support@blazium.games) with the transaction signature.
- **`amount_cents` is the balance to add.** Use the same number when you ask for the payment and when you pay. The fee is added on top.

## Solana Payment Channels (`session` / `upto`)

**Not available at the moment:** new channels can't be opened, and the request answers `5033`. You can still close a channel that is open.

For high-frequency or low-value calls (such as per-request Scripted API logic), opening a **Solana Payment Channel** lets you lock a USDC deposit once and authorize incremental charges off-chain with monotonic 50-byte Ed25519 vouchers:

1. **Register a funded channel.** When channels are enabled, register a confirmed deposit with `POST /api/v1/private/channels`. Send `channel_pda`, `payer_pubkey`, `deposit_atomic`, `salt`, `open_tx_hash` and `payer_signature`. The deposit must come from `payer_pubkey` and be exactly `deposit_atomic`. The minimum deposit is 10,000 atomic USDC units. The optional `ttl_hours` ranges from 1 to 720 and defaults to 168. For a game, include `game_uid`. The MCP tool `open_payment_channel` uses `open_tx_sig` for the confirmed transaction, `close_after_hours` for the lifetime and `asset_uid` for the game.

   `payer_signature` proves that the wallet opens the channel for your account. Sign this text with the key of `payer_pubkey` (Ed25519) and send the signature as base64 or base58:

   ```text
   blazium:channel-open:v1:<your account uid>:<open_tx_hash>
   ```

   Sign it only if it names your own account and your own deposit. `chauffeur channels open` signs it for you. Without a valid signature, the service refuses with `402` and names the text to sign.
2. **Send incremental vouchers:** each voucher signs 50 bytes with Ed25519: the SHA-256 of the text `blazium:channel:v1:<channel uid>` (32 bytes), `cumulative_atomic` (8 bytes), `nonce` (8 bytes) and the version `1` (2 bytes), all numbers little-endian. A wallet that only signs text can sign `blazium:channel:v1:<channel uid>:<cumulative_atomic>:<nonce>` instead. Each voucher needs a higher `nonce` and `cumulative_atomic` (where `1 USDC = 1,000,000` atomic units). Send vouchers directly on metered HTTP 402 requests (`Authorization: Payment`, `PAYMENT-SIGNATURE`, or `--channel-id`) or via `submit_channel_voucher` / `chauffeur channels voucher`.
3. **Close and settle:** when done, call `POST /api/v1/private/channels/{uid}/close` (MCP `close_payment_channel`, or `chauffeur channels close <uid>`). The highest valid voucher settles to the payee and any remaining unspent deposit is refunded to the payer wallet. The channel shows `settling` until the refund is on the chain. Channels that were opened without `payer_signature` take no more vouchers, and staff check them before anything is paid.

## Metered Scripted API endpoints (`games_sapi`)

Developers can monetize individual [Scripted API](../scripted-api.md) routes by declaring an optional `payment` table in the route's Luau script:

```lua
return {
    auth = "user",
    methods = { "POST" },
    payment = {
        price_cents = 5,   -- 1 to 50000 cents ($0.01 to $500.00)
        mode = "402",      -- "402" (MPP / x402 per call) or "channel" (payment channel vouchers)
    },
    handler = function(req)
        local protocol = req.headers["x-payment-protocol"]
        local payment = req.headers["x-payment-ref"] -- not set for a payment channel
        return { ok = true, protocol = protocol, payment = payment, player = req.user.id }
    end,
}
```

When `payment.price_cents > 0`, `games_sapi` enforces payment before running the Luau handler:

- Unpaid requests receive `402 Payment Required` with both MPP (`WWW-Authenticate: Payment`) and x402 V2 (`PAYMENT-REQUIRED`) challenges.
- Paid requests are verified and settled atomically; if the Scripted API handler then fails without changing anything, a repeat with the same `Idempotency-Key` runs it again without a second charge, up to three times. The game, logic, body, query, channel and price have to be the same. The payment is remembered for up to 24 hours, but not after a restart of the service.
- Verified handlers receive the headers `x-payment-verified` (`true`), `x-payment-price-cents` and `x-payment-protocol` from `games_sapi`. A call paid from a payment channel also has `x-payment-channel`, and every other paid call has `x-payment-method` and `x-payment-ref`.

See [Scripted API Reference](../scripted-api-reference.md) and [CLI Payment Commands](../cli/payments.md) for exact flags and payloads.
