---
title: Payments, payouts, and Solana 402
sidebar_position: 10
description: Use chauffeur to inspect your wallet, configure payouts, generate local Solana keys, pay HTTP 402 MPP/x402 endpoints, and manage Solana Payment Channels.
---

# Payments, payouts, and Solana 402

`chauffeur` includes wallet, developer payout, local Solana keypair, HTTP `402`, and Solana Payment Channel commands.

- **`chauffeur solana`** runs completely locally (or queries a Solana JSON-RPC endpoint you choose) and needs no Blazium account token.
- **`chauffeur wallet`**, **`chauffeur payouts`**, **`chauffeur channels`**, and **`chauffeur pay`** (against Blazium API URLs) use your signed-in account token (`BLAZIUM_USER_TOKEN` or `--user-token`), not a project deploy key.

## 1. Create a local Solana keypair

```bash
chauffeur solana keygen --out ~/.blazium/solana.json
chauffeur solana pubkey
chauffeur solana balance
```

This creates a standard 64-byte Solana Ed25519 keypair JSON file (`0600` permissions) compatible with Solana CLI wallets and prints its public address and SOL / SPL USDC balances.

## 2. Check wallet balance and top up over HTTP 402

```bash
chauffeur wallet show
chauffeur wallet options
chauffeur wallet top-up --amount-cents 1000 --method mpp --dry-run
chauffeur wallet top-up --amount-cents 1000 --method mpp --pay
chauffeur wallet transactions --limit 10
```

`--dry-run` inspects the HTTP `402` quote without signing or submitting any transaction. `--max-cents` caps the maximum amount `chauffeur` may pay automatically.

## 3. Pay any HTTP 402 MPP or x402 endpoint

```bash
chauffeur pay https://sapi.blazium.online/v1/<game_uid>/shop --method auto --max-cents 100
chauffeur pay https://sapi.blazium.online/v1/<game_uid>/shop --channel-id ch_1234 --nonce 2
```

`chauffeur pay` detects both `MPP` (`WWW-Authenticate: Payment`) and `x402 V2` (`PAYMENT-REQUIRED`) challenges, checks `--max-cents`, pays via local Solana USDC or an open Payment Channel voucher, and retries the request with the settlement header.

## 4. Open and settle Solana Payment Channels

**Not available at the moment:** new channels can't be opened. The other commands work for channels that exist.

`channels open` signs with your local key that this wallet opens the channel for your account, and prints the account.

```bash
chauffeur channels open --deposit-cents 500 --scope sapi --game-uid <game_uid> --tx <sig>
chauffeur channels list --status open
chauffeur channels voucher ch_1234 --cumulative-atomic 100000 --nonce 1
chauffeur channels show ch_1234
chauffeur channels close ch_1234
```

See [Command reference: Payments and 402](./reference/payments.md) and [HTTP 402 (MPP, x402 V2, and Payment Channels)](../payments/mpp-and-x402.md).

## 5. Configure developer payout rails and cash out

```bash
chauffeur payouts show
chauffeur payouts set-solana --address <solana-pubkey> --enabled=true
chauffeur payouts set-paypal --email dev@example.com --enabled=true
chauffeur payouts cash-out --amount-cents 2500 --method solana
```

Any set or change of payout information holds every cash-out for **48 business hours** ([Payout hold](../payments/wallet-and-cash-out.md#payout-hold)). With a deploy key or other key, a payout destination can be saved only once per method; changing it, the default method, the payout currency or deleting a game gets `4083` and is done on the website. Solana payouts have a settlement window of up to **45 business days** (PayPal up to **14 business days**; Stripe USD processed weekdays 8:00am–5:00pm Pacific).
