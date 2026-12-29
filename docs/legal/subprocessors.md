---
title: Subprocessors
sidebar_position: 6
canonical_source_sha256: 11f50a5147681529c2f5f5ba36c2c64c083b5e7fc5b8f942e785b152f3a17a2c
---

:::note
Canonical version: https://blazium.games/subprocessors
:::

# Subprocessors

**Effective Date: January 2, 2027**

These are the third-party services that process data on behalf of Divine Games, Inc., which operates Blazium Games.
We will update this page before adding a new subprocessor.

| Subprocessor | What it does for us | Data involved | Location |
| --- | --- | --- | --- |
| DigitalOcean | Cloud hosting, databases, file storage, and content delivery. DigitalOcean runs its network through Cloudflare, which passes on most requests to our sites and sets a cookie that tells people from bots. We have no account with Cloudflare. | All account, game, analytics, and crash data; uploaded files and builds; private Git repositories with their history and large files, and their encrypted backups. | United States |
| GitHub | GitHub Actions for our CI, and GitHub Pages for our [documentation](https://blazium-games.github.io/games_docs/). Signing in with GitHub is covered below. | Source code and build logs. | United States |
| Kit | Receives the form with which you ask us to move a game, and sends the email that asks you to confirm. | Your name, email address, game link, engine and message. | United States |
| Google Analytics | Site usage statistics. **Only runs if you accept analytics cookies.** | Pages visited, device and browser details, approximate location. | United States |
| Google STUN server | Part of the browser fingerprint used for visit analytics. **Only contacted if you accept analytics cookies.** | Your IP address, as seen by Google's server. | United States |
| Stripe | Card payments (Checkout), sales tax calculation (Stripe Tax), refunds, disputes, Machine Payments Protocol (MPP) and USDC payment records, and payouts to developers through Stripe Connect and Stripe Global Payouts (USD and Crypto). | Email address, display name, an internal account ID, billing address, payment details (entered on Stripe's pages, never sent to us), purchase and top-up amounts, crypto payout wallet addresses when Stripe Crypto payouts are enabled, and for developers the identity, tax, and bank details Stripe Connect collects. For balance purchases with no billing address, your IP address is used to estimate tax. | United States |
| PayPal | Sends the PayPal cash-outs that developers choose. Our staff send each one from our PayPal account. | The developer's PayPal email address and the amount. | United States |
| Coinbase (Developer Platform) | Checks and settles USDC payments made with `x402` (`x402 V2` on Base and Solana). | The signed payment from your wallet, including your public wallet address, the amount, transaction signature, and the network. | United States |
| Solana RPC Providers | Verifies on-chain HTTP 402 (`MPP` / `x402`) transactions, payment channel openings/settlements, and dispatches or confirms direct Solana USDC payouts. | Public wallet addresses, payment channel PDAs, transaction signatures, and token mints. | United States |
| Valve (Steam Web API) | Checks Steam session tickets and game ownership for games that turn on Steam auth verification, confirms the Steam sign-in when you link Steam, and supplies the public store page when a developer imports a game. | The Steam session ticket a game sends, Steam IDs, the app ID, and the developer's Steamworks Web API key. | United States |
| Discord | Internal team communication and operational notifications. If you ask us to remove a lost authenticator app and a Discord account is linked to your account, our bot may also send that Discord account a message about each step, and we ask Discord whether it, or a Discord account that you unlinked earlier, has the staff role on our server. | Support tickets and emails to our mailboxes, such as support@blazium.games and dmca@blazium.games, including their full text, with email addresses hidden, and limited details from crash reports and account or payment events. For a lost authenticator app: the user IDs of the Discord accounts that are or were linked to your account, and the text of each message. For the review of ads: the ad and the name of the advertiser account. | United States |

## What we run ourselves

These are not subprocessors, because we operate them on our own servers:

- **Mail:** our own mail service handles mail to and from @blazium.games.
- **Virus scanning:** uploaded files are scanned with an open-source malware scanner.
- **Country lookup:** we turn IP addresses into countries with a local copy of the MaxMind GeoLite2 database. No IP address is sent to MaxMind. This product includes GeoLite2 data created by MaxMind, available from [maxmind.com](https://www.maxmind.com).
- **Logs:** request and error logs are written by our own services.
- **Fonts:** the Nunito typeface is a file we serve from blazium.games. Loading a page does not contact a font host.

## Accounts you connect are not subprocessors

When you link GitHub, X, Discord, or Steam at [Linked accounts](https://blazium.games/settings/connections), or log in with one of them, that service is acting for you, not for us.
What it does with your data is covered by its own privacy policy. We keep only the account's user ID and username. See our [GitHub API disclosure](./github-api-disclosure.md), [X API disclosure](./x-api-disclosure.md), [Discord API disclosure](./discord-api-disclosure.md), and [Steam API disclosure](./steam-api-disclosure.md) for what each service returns.
See [Permissions & Scopes](./permissions.md) for the exact scopes we request from each one.

## Contact

Questions about subprocessors: [privacy@blazium.games](mailto:privacy@blazium.games).
