---
title: Payments, payouts, and 402
sidebar_position: 18
description: "Reference for chauffeur wallet, payouts, pay, channels, and solana commands."
---

# Payments, payouts, and 402

These commands manage account wallet balances, HTTP `402` (`MPP` / `x402 V2`) calls, Solana Payment Channels, local Solana Ed25519 keys, and developer payout rails.

- `chauffeur wallet`, `chauffeur payouts`, `chauffeur channels`, and `chauffeur pay` (when hitting Blazium APIs) use `BLAZIUM_USER_TOKEN` or `--user-token`.
- `chauffeur solana` needs no token.

## `chauffeur wallet`

Inspect wallet balance, transaction history, and top-up options.

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--user-token` | text | | Account access token (overrides BLAZIUM_USER_TOKEN). This is not a deploy key. |

### `chauffeur wallet show`

Show the signed-in account's wallet balance and limits.

```bash
chauffeur wallet show [flags]
```

```bash
chauffeur wallet show
chauffeur wallet show --json
```

**Output.** Prints spendable balance, top-up credit, non-withdrawable refund credit, and payout-fee tier.

### `chauffeur wallet options`

Show available wallet top-up and checkout payment rails.

```bash
chauffeur wallet options [flags]
```

```bash
chauffeur wallet options
chauffeur wallet options --json
```

**Output.** Prints enabled card, `MPP`, `x402 V2`, and Payment Channel rails with fee rates.

### `chauffeur wallet transactions`

List wallet balance ledger transactions.

```bash
chauffeur wallet transactions [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--limit` | number | `25` | Maximum transactions to return |
| `--offset` | number | `0` | Offset into transaction history |

```bash
chauffeur wallet transactions --limit 10 --offset 0 --json
```

**Output.** Prints ledger transactions newest first.

### `chauffeur wallet top-up`

Create or settle a wallet top-up via card, MPP, or x402 V2.

```bash
chauffeur wallet top-up [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--amount-cents` | number | | Top-up amount in cents (at least `500` = $5.00) |
| `--dry-run` | flag | `false` | Fetch and display the HTTP 402 payment quote without signing or submitting |
| `--key` | text | `~/.blazium/solana.json` | Path to local Solana keypair JSON |
| `--max-cents` | number | `0` | Refuse paying more than this many cents (`0` disables cap) |
| `--method` | text | `mpp` | Payment rail: `mpp`, `x402`, or `card` |
| `--pay` | flag | `false` | Sign and submit payment immediately when HTTP 402 is returned |
| `--rpc` | text | | Solana JSON-RPC URL |

```bash
chauffeur wallet top-up --amount-cents 1000 --method mpp --dry-run
chauffeur wallet top-up --amount-cents 1000 --method mpp --pay --max-cents 1200 --json
chauffeur wallet top-up --amount-cents 1000 --method card
```

**Output.** Returns the card Checkout URL (`--method card`), the 402 quote (`--dry-run` or without `--pay`), or the settled wallet credit (`--pay`).

## `chauffeur payouts`

Configure developer payout rails (Stripe, Stripe Crypto, Solana, PayPal) and cash out.

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--user-token` | text | | Account access token (overrides BLAZIUM_USER_TOKEN). This is not a deploy key. |

### `chauffeur payouts show`

Show configured payout rails, readiness, and 45-business-day crypto notices.

```bash
chauffeur payouts show [flags]
```

```bash
chauffeur payouts show
chauffeur payouts show --json
```

**Output.** Lists readiness, destination, and address-lock status across Stripe USD, Stripe Crypto, Direct Solana USDC, PayPal, and legacy crypto.

### `chauffeur payouts set-paypal`

Configure PayPal as a payout rail.

```bash
chauffeur payouts set-paypal [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--email` | text | | PayPal account email |
| `--enabled` | flag | `true` | Enable PayPal payouts |

```bash
chauffeur payouts set-paypal --email dev@example.com --enabled=true
```

**Output.** Updates PayPal payout configuration. PayPal cash-outs arrive within up to 14 business days.

### `chauffeur payouts set-solana`

Configure direct Solana USDC payouts (45-business-day settlement SLA).

```bash
chauffeur payouts set-solana [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--address` | text | | Solana wallet public address (defaults to `--key`) |
| `--enabled` | flag | `true` | Enable direct Solana USDC payouts (45 business days SLA) |
| `--key` | text | | Local Solana keypair path to read address from |

```bash
chauffeur payouts set-solana --address <solana-pubkey> --enabled=true
chauffeur payouts set-solana --key ~/.blazium/solana.json --enabled=true
```

**Output.** Saves the Solana payout wallet and starts the 48-business-hour payout hold. A key can save this only the first time; a later change gets `4083`.

### `chauffeur payouts set-stripe-crypto`

Configure Stripe Crypto USDC payouts (45-business-day settlement SLA). **Not available at the moment:** the service answers `5032`.

```bash
chauffeur payouts set-stripe-crypto [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--address` | text | | Destination wallet address on the chosen chain |
| `--chain` | text | `solana` | Supported chain: `solana`, `base`, `tempo`, `ethereum`, `polygon`, `arbitrum`, `optimism`, `avalanche`, or `stellar` |
| `--enabled` | flag | `true` | Enable Stripe Crypto payouts (45 business days SLA) |

```bash
chauffeur payouts set-stripe-crypto --chain solana --address <pubkey> --enabled=true
chauffeur payouts set-stripe-crypto --chain base --address 0x1111111111111111111111111111111111111111
```

**Output.** Configures Stripe Global Payouts / Connect stablecoin rail, starting the 48-business-hour payout hold. A key can set it only the first time; a later change gets `4083`.

### `chauffeur payouts set-crypto`

Configure legacy crypto payout address (45-business-day settlement SLA).

```bash
chauffeur payouts set-crypto [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--address` | text | | Destination USDC wallet address |
| `--enabled` | flag | `true` | Enable legacy USDC payouts (45 business days SLA) |

```bash
chauffeur payouts set-crypto --address <wallet-address> --enabled=true
```

**Output.** Updates the legacy crypto payout settings. Prefer `set-stripe-crypto` or `set-solana` for new setups.

### `chauffeur payouts stripe-crypto-onboard`

Start Stripe Crypto payout onboarding and verification. **Not available at the moment:** the service answers `5032`.

```bash
chauffeur payouts stripe-crypto-onboard [flags]
```

```bash
chauffeur payouts stripe-crypto-onboard --json
```

**Output.** Returns the Stripe-hosted onboarding URL or current verification state.

### `chauffeur payouts cash-out`

Request a cash-out on Stripe, Stripe Crypto, Solana, PayPal, or crypto.

```bash
chauffeur payouts cash-out [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--amount-cents` | number | | Amount to cash out in cents (minimum `2500` = $25.00) |
| `--idempotency-key` | text | | Unique idempotency key (auto-generated if omitted) |
| `--method` | text | | Payout rail: `stripe`, `stripe_crypto`, `solana`, `paypal`, or `crypto` |

```bash
chauffeur payouts cash-out --amount-cents 2500 --method solana
chauffeur payouts cash-out --amount-cents 5000 --method stripe_crypto --idempotency-key payout-001
```

**Output.** Creates the cash-out request (refused with `4096` during a payout hold; otherwise waiting 64 business hours before dispatch; up to 45 business days for crypto rails, 14 for PayPal) and returns `due_by`.

## `chauffeur pay`

Call an HTTP 402 MPP or x402 V2 endpoint and pay with Solana USDC or a channel voucher.

```bash
chauffeur pay <url> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--channel-id` | text | | Existing Payment Channel UID to pay via an off-chain voucher |
| `--cumulative-atomic` | number | `0` | Override cumulative voucher atomic amount when using `--channel-id` |
| `--data` / `-d` | text | | Optional request body string |
| `--dry-run` | flag | `false` | Inspect HTTP 402 quotes without signing or paying |
| `--header` / `-H` | text list | | Extra request header as `Name: Value` |
| `--key` | text | `~/.blazium/solana.json` | Local Solana keypair JSON path |
| `--max-cents` | number | `0` | Refuse automatic payments above this cap in cents (`0` disables) |
| `--method` | text | `auto` | Preferred 402 protocol: `auto`, `mpp`, or `x402` |
| `--nonce` | number | `1` | Voucher nonce when using `--channel-id` |
| `--request` / `-X` | text | `GET` | HTTP method (`GET`, `POST`, `PUT`) |
| `--rpc` | text | | Solana JSON-RPC URL |
| `--user-token` | text | | Account access token for Blazium API URLs (overrides BLAZIUM_USER_TOKEN) |

```bash
chauffeur pay https://api.blazium.online/api/v1/private/wallet/top-up/mpp -X POST -d '{"amount_cents":500}' --dry-run
chauffeur pay https://sapi.blazium.online/v1/<game_uid>/shop --method mpp --max-cents 100
chauffeur pay https://sapi.blazium.online/v1/<game_uid>/shop --channel-id ch_123 --nonce 2 --cumulative-atomic 50000
```

**Output.** Prints the HTTP response status, settlement receipt (`Payment-Receipt` or `PAYMENT-RESPONSE`), and body.

## `chauffeur channels`

Open, fund, update, and close Solana Payment Channels (MPP session / x402 upto).

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--user-token` | text | | Account access token (overrides BLAZIUM_USER_TOKEN). This is not a deploy key. |

### `chauffeur channels list`

List payment channels for the signed-in account.

```bash
chauffeur channels list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--status` | text | | Filter by channel status (`open`, `settling`, `closed`) |

```bash
chauffeur channels list --status open --json
```

**Output.** Lists payment channels with balances, spent amounts, and nonces.

### `chauffeur channels show`

Inspect a payment channel and its submitted vouchers.

```bash
chauffeur channels show <channel-uid> [flags]
```

```bash
chauffeur channels show ch_1234 --json
```

**Output.** Returns the full channel record and voucher history.

### `chauffeur channels open`

Register a Solana Payment Channel (with confirmed open transaction signature). **Not available at the moment.** The command signs with `--key` that this wallet opens the channel for the signed-in account.

```bash
chauffeur channels open [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--deposit-cents` | number | | Deposit amount in cents (at least `1`) |
| `--game-uid` | text | | Target game UID when scope is `sapi` |
| `--key` | text | `~/.blazium/solana.json` | Local Solana keypair path |
| `--payee` | text | | Payee Solana address (defaults to server treasury) |
| `--rpc` | text | | Solana JSON-RPC URL |
| `--scope` | text | `sapi` | Channel scope: `sapi` or `wallet` |
| `--ttl-hours` | number | `168` | Channel expiry in hours (max `720`) |
| `--tx` | text | | Already-confirmed Solana deposit transaction signature |

```bash
chauffeur channels open --deposit-cents 500 --scope sapi --game-uid <uid> --tx <sig>
```

**Output.** Prints the newly registered channel UID and expiry.

### `chauffeur channels voucher`

Sign and optionally submit a cumulative Solana Payment Channel voucher.

```bash
chauffeur channels voucher <channel-uid> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--cumulative-atomic` | number | | New cumulative atomic USDC units spent (`1 USDC = 1,000,000`) |
| `--key` | text | `~/.blazium/solana.json` | Local Solana keypair path |
| `--nonce` | number | `1` | Monotonically increasing voucher nonce |
| `--resource` | text | | Optional resource label bound to this voucher |
| `--submit` | flag | `true` | Submit the signed voucher to `POST /private/channels/{uid}/voucher` |

```bash
chauffeur channels voucher ch_1234 --cumulative-atomic 1000000 --nonce 2
chauffeur channels voucher ch_1234 --cumulative-atomic 1000000 --nonce 2 --submit=false --json
```

**Output.** Prints the signed Ed25519 voucher payload (and updated channel balance when `--submit` is true).

### `chauffeur channels close`

Close and settle a payment channel and trigger any unspent USDC refund.

```bash
chauffeur channels close <channel-uid> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--key` | text | | Local Solana keypair path (optional) |

```bash
chauffeur channels close ch_1234 --json
```

**Output.** Settles the channel and returns final spent and refunded amounts.

## `chauffeur solana`

Create local Solana Ed25519 keys and check SOL/USDC balances.

### `chauffeur solana keygen`

Generate a local Ed25519 Solana keypair JSON file.

```bash
chauffeur solana keygen [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--force` | flag | `false` | Overwrite an existing keypair file |
| `--out` | text | `~/.blazium/solana.json` | Output path for keypair JSON |

```bash
chauffeur solana keygen
chauffeur solana keygen --out ~/.blazium/solana.json --force --json
```

**Output.** Writes the 64-byte Solana keypair JSON file with restricted permissions and prints its public address.

### `chauffeur solana pubkey`

Print the Solana public address for the configured keypair.

```bash
chauffeur solana pubkey [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--key` | text | | Path to keypair JSON or `BLAZIUM_SOLANA_KEYPAIR` override |

```bash
chauffeur solana pubkey
chauffeur solana pubkey --key ~/.blazium/solana.json --json
```

**Output.** Prints the base58 Solana public key.

### `chauffeur solana balance`

Check native SOL and SPL USDC balances on Solana RPC.

```bash
chauffeur solana balance [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--address` | text | | Solana public address (defaults to `--key`) |
| `--key` | text | | Path to keypair JSON or `BLAZIUM_SOLANA_KEYPAIR` override |
| `--mint` | text | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | SPL USDC mint address |
| `--rpc` | text | `mainnet-beta` | Solana JSON-RPC URL (`BLAZIUM_SOLANA_RPC_URL` override) |

```bash
chauffeur solana balance
chauffeur solana balance --address <pubkey> --json
```

**Output.** Prints SOL lamports/SOL and SPL USDC balance for the target address.
