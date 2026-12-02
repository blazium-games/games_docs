---
title: Privacy Policy
sidebar_position: 1.2
---

:::note
Canonical version: https://blazium.games/privacy-policy
:::

# Privacy Policy

**Effective Date: December 3, 2026**

This Privacy Policy describes how Divine Games, Inc. ("we," "us," or "our"), which operates Blazium Games, collects,
uses, and discloses information when you use blazium.games, its game pages on
`*.blazium.games`, the MCP server at `mcp.blazium.games`, the tools that
upload builds and crash reports, and the payment features (together, the "Service").

Related pages: [Terms of Service](./terms-of-service.md), [Permissions & Scopes](./permissions.md), [GitHub API disclosure](./github-api-disclosure.md), [X API disclosure](./x-api-disclosure.md), [Discord API disclosure](./discord-api-disclosure.md), [Steam API disclosure](./steam-api-disclosure.md), [Chat Rules](./chat-rules.md), [Subprocessors](./subprocessors.md).

## 1. Information We Collect

### Information you provide
- **Account information:** username, email address, password (stored as a hash), display name, avatar, and bio.
- **Uploaded content:** game pages, descriptions, images, builds, and changelogs you publish.
- **Communications:** messages you send to our email addresses or through support.
- **Email verification:** when you verify your email, we record the time it was verified.
- **Authenticator app:** if you set one up, we keep its secret encrypted, a hash of each unused recovery code, and the last time step a code was accepted for, so a code cannot be used twice. If you choose to skip it, we record when you skipped.
- **Legal acceptance:** which version of the Terms of Service and this Policy you accepted, and when.
- **Time zone:** the time zone you choose in settings, used to show dates to you.
- **Password check:** when you choose a password, we check it against the Have I Been Pwned list of leaked passwords. Only the first 5 characters of the password's SHA-1 hash are sent; the password and the rest of the hash never leave our servers.
- **Reviews:** whether you enjoyed a game, your quality rating, whether you'd play it with friends, your review text, your playtime when you wrote it, and the developer's reply. Reviews are public on the game's page.
- **Taste feedback:** your "more like this" or "less like this" on a game, used only to recommend games to you.
- **Bug tickets:** the message you send about a game, the build, your operating system and architecture, and any crash dump or log you attach. A report sent from the browser player (the **Report a bug** tab while you play in your browser) also carries the game's console output, your browser and engine details and a screenshot if you tick it, and a contact email only if you type one; you can untick the log, and you can file one without an account on a game that lets you play without signing in. Tokens, keys and email addresses are removed from the log before it is stored. The game's developers see the ticket and your username; only they and our staff can download attachments. Each player can send up to the game's daily limit (10 by default) per game in 24 hours.
- **Reports:** when you report a game or page, we keep what you reported, the category and details you give, and, if you are not signed in, the email address you enter so we can follow up.
- **Friends:** friend requests you send and receive, whether they were accepted, and when.
- **Presence:** whether you are online or playing, which game and build, and when you started, while the Blazium Games app or an agent reports it. It expires on its own 10 minutes after the last report. Your friends see it and your recent play unless you turn sharing off.
- **Game keys:** when you redeem a key or gift link, we record which code you redeemed and when. Only a hash of each code is stored. Developers see how many codes were redeemed, not who redeemed them.
- **Refund requests:** the purchase, the status, the reason given, when it is approved automatically, and who decided it.
- **Standing choices:** the allow or deny choices you save for an AI agent's actions, for one game or your whole account.
- **Copyright notices:** if you file a notice, your name, company, email address, postal address, phone number, the description of the work, your signature, and the IP address and browser you filed from. The uploaders named in it see your name, company and email address; only our staff see the rest (Terms section 17.1). If you answer a notice, we keep your counter-statement with your username and email it to the sender.

### Data games keep about you
- **Game data stores:** a game that uses the Scripted API or scripted lobbies can store values for you, such as saves, scores or rewards, keyed by your account ID. The game's owner and admins can read and change them on the website, through our MCP tools and with the game's deploy key.
- **Progress:** the achievements you unlock and the stats a game records for you in each game. You see them in your library.
- **Items:** the items you own in each game, the listings you create, each item sale (buyer, seller, price and fees), and, if you move an item to Steam, its Steam item ID and the Steam account it is locked to. Public listings show the item and the price, not who is selling it.
- **Patron memberships:** your tier, price, billing period, status, renewal date, whether you canceled, and the Stripe subscription ID. The creator sees your username, tier, status, billing, price and renewal date, never your payment details or the subscription ID.
- **Signing in to a game:** when you sign in to a game's own application with your Blazium account, the game receives your account ID, and your username, avatar and email address only if you allow them (the email only if it is verified). We keep the link and only hashes of its codes and tokens (access tokens last 1 hour, refresh tokens 30 days). You can revoke a game at [Linked apps](https://blazium.games/settings/apps).
- **Game tokens:** a game can ask for a short-lived token that names your account and the game, for its Scripted API, lobby or server. It lasts 60 to 900 seconds (10 minutes by default) and is not stored.
- **Anticheat:** for a game that uses our anticheat, the events the game or its server reports about your play (the event, your account ID, the time and its details), and any bans, mutes, notes or screenshots the game's staff record. The game's managers and our staff see them.
- **Developer webhooks:** a developer can have us send notices to web addresses they choose. Sale and refund notices include the buyer's username and the sale; review notices include the review and the reviewer's username; bug and crash notices include the game, build and platform and links to attachments, but not your username or email address.
- **Events for AI agents:** an AI agent connected through MCP can watch for events on the account or games its key covers, by asking us, by holding a connection open, or by having us send them to a web address it chooses. A developer's agent can see that a game got a bug ticket or a crash report (the ticket or crash ID, build, version, operating system and architecture), a sale or a refund (the purchase ID, the amount, the currency and how it was paid), a review (the review ID, whether the player enjoyed it, the quality score and the play time), or a finished virus scan. These events do not include your username, your email address, your review text or your bug report text. A player's agent can see their own purchases, friend requests (the sender's username), new builds of games in their library, and decisions on the agent's own approval requests.

### Payment information
- **Card payments** go through Stripe Checkout. Your card number and billing address are entered on Stripe's page and kept by Stripe; we never see or store your full card number. We keep the ID Stripe gives your customer record and the IDs of each payment.
- **Purchases and donations:** the game, the price, tax, fees, how you paid, the status (paid, refunded, disputed), and whether an AI agent made the purchase and which one.
- **Account balance:** a ledger of every top-up, purchase, sale, refund, and cash-out on your account.
- **Tax:** Stripe Tax calculates tax from your billing address. For a balance purchase on the website with no billing address on file, your IP address is sent to Stripe Tax to estimate your location.
- **USDC and HTTP 402 payments (`x402 V2`, `MPP`, and Payment Channels):** the protocol (`x402` or `mpp`), the network (`solana`, `base`, or `tempo`), the amount, challenge ID, and the blockchain transaction hash, and for Solana payment channels (`session` / `upto`) the channel PDA, payer public key, mint, cumulative voucher amounts and signatures, and metered Scripted API charges. The paying wallet address is public on the blockchain and can be read from that hash; the payment is checked by Coinbase's x402 facilitator, Solana RPC, Tempo RPC, or Stripe and recorded by Stripe.
- **Cash-outs (Creators):** identity verification, tax details, and bank account details for Stripe USD are collected by Stripe Connect, not by us. We keep your Stripe account ID, whether payouts are ready, and each cash-out's amount, fees, and status. If you turn on Stripe Crypto payouts (`stripe_crypto`), we keep your Stripe Global Payouts / Connect identifier, target chain, and wallet address, along with payout intent and outbound payment IDs. If you turn on direct Solana USDC payouts (`solana`), we keep your Solana payout wallet address and transaction signature. If you turn on PayPal payouts we keep your PayPal email address, and our staff use it to send your PayPal cash-outs through PayPal. If you have a legacy USDC address on file, we keep that address and its chain.
- **Playtime:** how long you have played each game you own and when you last played, when the Blazium Games app reports it while a game runs. We use it for the 2-hour refund rule.
- **Agent spending settings and approvals:** for each AI agent, its spending mode and limit, and each purchase it asked you to approve (the game, amount, and whether you approved or denied it).
- **Agreement acceptances:** each Terms of Service, Privacy Policy and Developer Terms version you accepted, with the time, the text's hash and who accepted it: you, or an AI agent acting for you. For an agent we keep its name, the server it used (developer or player), the two statements it made (that it acts on your behalf and takes responsibility), the IP address and the user agent. We also keep the permissions you gave each agent to accept agreements and finish account setup, and a record and an email each time an agent does a step for you. You can see them in [MCP settings](https://blazium.games/settings/mcp) and in your account export.

### Accounts you link
- You can link GitHub, X, and Discord at [Linked accounts](https://blazium.games/settings/connections) and then use them to log in. For each one we keep the account's user ID and username. We do not keep access tokens. A verified email from GitHub or Discord is compared while you sign in and is not saved on its own. X does not provide an email. We do not copy your name or avatar into your profile.
- If the service is already linked, you enter your password, then an authenticator code if you set one up, or an emailed code if you did not. If you have an authenticator, you can also use a recovery code or ask for an emailed code instead. You can send another emailed code 30 seconds after the last one.
- If it is not linked and that verified email matches an account, you enter that account's password, then your second step (authenticator, recovery, or emailed code). The account is linked only after both match. Otherwise you choose a username, email, and password, accept the Terms and this Policy, and confirm a code sent to that inbox. The new account is created only after the inbox code matches; you then set up an authenticator app, or skip it (we record that you skipped) and confirm another emailed code.
- You can also link Steam. Steam is not used to log in. Steam confirms your Steam ID, and we keep it with your public Steam name. Games that use Steam auth verification (below) can then tell their servers which Blazium Games account you are.
- You can unlink an account at any time, and linked accounts are removed when you delete your account. See [Permissions & Scopes](./permissions.md) for the exact scopes.
- What we read from each service and the commitments we make about it: [GitHub API disclosure](./github-api-disclosure.md), [X API disclosure](./x-api-disclosure.md), [Discord API disclosure](./discord-api-disclosure.md), [Steam API disclosure](./steam-api-disclosure.md).

### Steam games that check sign-ins through us
- A developer can turn on Steam auth verification for their game. When you start that game, it sends us a Steam session ticket. We ask Steam who the ticket belongs to and whether that Steam account owns the game, then return a session token to the game.
- For each session we keep your Steam ID, the Steam ID of the game's owner if it is borrowed through Family Sharing, your Blazium Games account if you linked Steam, when the token expires, whether it was revoked, and your IP address. The ticket itself is not stored.
- The game's developer can check the token from their own servers. They see your Steam ID, whether you own the game, whether Steam reports a VAC ban, and your Blazium Games user ID if you linked Steam.
- Developers who import a game from Steam give us their Steamworks Web API key. It is used once and discarded, unless they turn on Steam auth verification, in which case it is stored encrypted and never shown again.

### Chat
- **Messages are not logged.** We don't keep transcripts of game chat or IRC. Each channel keeps its last 50 lines for up to one day in the chat servers' memory so people who join can catch up; it is never written to disk and is gone when a server restarts.
- **Blocked spam:** if spam filtering blocks a message, the server's log can record the blocked text and who sent it.
- **Connections:** the chat servers keep a size-capped log of connections (account name, IP address, and time), with no messages, overwritten as it fills.
- **Chat token:** if you create one in [Settings](https://blazium.games/settings/chat), we keep only a hash of it, when you created it, and when it was last used.
- **Moderation:** channel bans, mutes, and chat locks, with who set them, the reason, and when they end. The rules are on [Chat Rules](./chat-rules.md).

### Information collected automatically
- **Visit analytics on game pages:** a visit session ID, the page path without the query string, clicks and scrolls, whether the device is touch-capable, your browser's user agent, and the country derived from your IP address.
- **Only if you accept analytics cookies:** your IP address, a browser fingerprint (hashes of canvas, font, feature, WebGL, network, and battery characteristics, which involves a request to Google's STUN server), your time zone and language, and Google Analytics.
- If you decline, visits are counted by session only. We do not store your IP address or a fingerprint.
- **Request logs:** our servers log requests, including IP address and user agent, to run and secure the Service.
- **MCP event subscriptions:** when your AI agent asks us to send events to a web address, we keep the event it chose, the game, the address, the signing secret it gave us (encrypted, never shown again), the agent's name, when the subscription expires, and the result of the last delivery. Each call your agent makes to read or manage events is in the MCP activity log below, with the address and secret blanked.
- **MCP activity log:** for each tool an AI tool calls with your MCP key or token: the tool name, the game it named, whether it succeeded or why it failed, how long it took, the client's name, the server it used (developer or player), and a redacted summary of the arguments. Passwords, codes, keys, tokens, webhook URLs and email addresses are blanked, and text you typed is kept only as a length. The tool's results are not stored. We also record the API requests the tool made for you (key, game, method and path). You can read both on **Settings, AI tools**, in the game's **MCP** tab if you manage it, and in your account export, and you can download your log. Our staff can read it to find a fault, and each time they do we record who looked.
- **Build provenance:** for each uploaded build file, which deploy key uploaded it, so a game's developers can see where a build came from.
- **Crash reports:** games built with the Blazium engine can send crash reports when a player agrees. A report contains technical details about the crash, the game version, the device's operating system, and an optional message from the player. It is visible to the game's developers and to our staff.

We do not collect sensitive personal information such as racial or ethnic origin, political opinions, or health data.

## 2. How We Use Information

- To provide the Service: host game pages and builds, run your account, and sign you in.
- To process purchases, donations, top-ups, refunds, and cash-outs, collect taxes, and keep your library and balance.
- To show game developers analytics and crash reports for their own games.
- To detect and prevent fraud, abuse, and security problems.
- To answer your messages.
- To comply with legal obligations.

We do not sell personal information, use it for advertising, or use it to train AI models.

**[PLACEHOLDER, pending legal review]** This covers the Blazium Games platform: the store, the website, accounts and the Blazium Games app. We plan to run a separate, contextual ad service for games, Blazium Ads. It does not use your Blazium Games account or activity to choose or target ads. See [Blazium Ads](#12-blazium-ads-planned-placeholder-pending-legal-review).

## 3. Cookies

Sign-in cookies are always on because the Service needs them. Analytics cookies are only set if you accept them in the cookie banner, and you can change your choice with **Cookie settings** in the footer.
The full list, with lifetimes, is on the [Permissions & Scopes](./permissions.md#cookies) page.

## 4. Sharing Information

- **Subprocessors:** services that host and run the Service for us, listed on [Subprocessors](./subprocessors.md). This includes Stripe for payments, tax, and payouts, Coinbase for checking USDC payments, and PayPal for PayPal cash-outs.
- **Public content:** game pages, profiles, and anything else you publish are public.
- **Game developers:** see analytics, crash reports and bug tickets for their own games, the data their game stores for you, their game's anticheat records, and their patrons as described above. For sales, they see the buyer's username, the amount, the date, and the status, never payment details. If they turn on webhooks, we send them the notices described above. Their AI agents can receive the events described above.
- **Web addresses your AI agent chooses:** if your agent subscribes to events, we send those events, signed, to the address it gave. That address is chosen by you or your agent, not by us, and what happens there is up to whoever runs it. We send them only to public https addresses that first confirm they asked for them. You can see and end every subscription in [MCP settings](https://blazium.games/settings/mcp), and revoking the agent's key ends them.
- **Legal requirements:** only when a federal or state court of the United States has ordered us to disclose it and the order was properly served, or when a United States statute requires a report, such as a report of child sexual abuse material or a tax information return for payouts. We do not answer subpoenas without a court order, informal requests, or requests from authorities outside the United States. See section 5 of the [Terms of Service](./terms-of-service.md#5-governing-law-venue-and-legal-process).
- **Business transfers:** in connection with a merger, acquisition, or asset sale.
- **[PLACEHOLDER, pending legal review]** **Advertisers (Blazium Ads, planned):** receive only totals for their own campaigns, never information about who saw an ad. See [Blazium Ads](#12-blazium-ads-planned-placeholder-pending-legal-review).

## 5. Retention

- **Analytics data:** 1 year after the date it was gathered, we erase the IP address, user agent, and fingerprint data from visit records. Aggregate visit counts, the country, and page events are kept so developers keep their history.
- **Sign-in codes:** emailed sign-in codes, unfinished linked-account sign-ins, and sign-in handoffs are removed a day after they expire.
- **Steam game sessions:** removed 30 days after the session token expires.
- **Chat:** channel history lasts at most a day in memory. A chat token's hash is removed when you regenerate or revoke it.
- **MCP call log:** 30 days after each call, and at most the newest 5,000 calls per account. It is deleted with your account.
- **MCP event subscriptions:** deleted when they expire (at most 24 hours after your agent last renewed them), when you, your agent or our staff end them, when the agent's key loses access, and with your account. Events are not stored separately; they are read from the records described above.
- **Mail delivery records:** for each email we send you (the address, the kind of email, and when it was asked for, sent, and accepted by the receiving server), kept for 30 days so we can find delivery problems.
- **Inbound mail:** messages sent to Blazium support mailboxes, such as support@blazium.games and privacy@blazium.games, are stored for 30 days, and our staff can read them, subject to our staff mail policy.
- **Bug tickets:** a ticket marked fixed or closed is deleted, with its attachments, 90 days later.
- **Game data stores:** kept until the game removes them or they reach the expiry the game set, and deleted with your account.
- **Developer webhooks:** a notice waiting to be sent is kept until it is delivered or has failed 8 times. For each address we keep only the result of the last delivery, not the notice.
- **Copyright notices:** unfinished notices are removed a day after they expire. Filed notices and counter-statements are kept as a record of the claim.
- **Anticheat records, progress, items and patron memberships:** kept while your account and the game exist, unless the game's staff or we delete them.
- **Account data:** kept while your account exists.
- **Agreement acceptances:** kept while your account exists, and afterward for as long as we need proof of what you agreed to.
- **Payment records:** purchases, refunds, the balance ledger, top-ups, and cash-outs are kept for as long as tax, accounting, and anti-fraud laws require, including after your account is deleted.

## 6. Deleting Your Account

Email [privacy@blazium.games](mailto:privacy@blazium.games) from the address on your account. We process deletion requests within 30 days.

When we delete an account:
- the account is deactivated and removed from the Service, and signing in, MCP keys, deploy keys, and tokens stop working;
- your email address is erased from the account, so you can sign up again with it;
- game pages you own are taken down, and your admin access to other games is removed;
- your linked GitHub, X, Discord, and Steam accounts are unlinked, and Steam game sessions are revoked and no longer name your account;
- your sign-ins to games' own applications are revoked, and the values games stored for you in the Scripted API and lobby data stores are deleted;
- your AI agents' event subscriptions are deleted.

Some records may be kept in a deactivated state for a limited time, for example so we can restore an account at your request or meet legal obligations. Downloaded content licenses persist.
Before you ask for deletion, cash out any available earnings. A top-up can be cashed out, and the cash-out fee for the best plan on the account applies: 8% + $0.25 on Free, 7% + $0.25 on Grow, or 6% + $0.25 on Scale. A refund of a purchase stays account credit that cannot be cashed out. Payment records are kept as described in [Retention](#5-retention).

## 7. Your Rights

- **Access and update:** sign in to view and edit your account information.
- **Data rights:** depending on where you live (for example under the GDPR or CCPA), you may have rights to access, correct, delete, or port your data. Email [privacy@blazium.games](mailto:privacy@blazium.games) to use them.

We do not knowingly collect data from children under 13. If we find out we have, we will delete it.

**[PLACEHOLDER, pending legal review]** Blazium Ads will not show ads in games or placements declared as directed to children, or in Blazium education programs. See [Blazium Ads](#12-blazium-ads-planned-placeholder-pending-legal-review).

## 8. Data Storage and Security

- Data is stored primarily in the United States. International users' data may be transferred to and processed in the US, where privacy laws may differ.
- We use reasonable security measures, such as hashed passwords and keys, but no method is 100% secure.

## 9. Third-Party Links

The Service links to third-party sites and games. We are not responsible for their privacy practices.

**[PLACEHOLDER, pending legal review]** This includes games that use Blazium Ads, on Blazium Games or elsewhere. Each game has its own privacy practices and may use other services we do not know about.

## 10. Changes to This Policy

We may update this Policy. The effective date at the top shows the current version. When it changes, we show you what changed the next time you sign in and ask you to accept it before you continue; until then you can still view your account, sign out, or ask us to delete it. Significant changes will also be announced on the Service or by email.

## 11. Contact Us

- Privacy questions and deletion requests: [privacy@blazium.games](mailto:privacy@blazium.games)
- Everything else: [support@blazium.games](mailto:support@blazium.games), or see [Support](https://blazium.games/support)

## 12. Blazium Ads (planned) [PLACEHOLDER, pending legal review]

> **PLACEHOLDER, pending legal review.** Blazium Ads is planned and not live. This section describes how it is intended to work. It does not take effect until it is reviewed by counsel and the Effective Date above is updated.

Divine Games, Inc. plans to run an advertising service called **Blazium Ads**. It has two sides: advertisers who buy ads at `advertise.blazium.online`, and game developers ("publishers") who show those ads in their games through the Blazium Ads API, the Blazium SDK or the Blazium engine module. Publishers can use Blazium Ads in games on Blazium Games and in games released elsewhere.

### Ads are contextual, not personal
- Blazium Ads chooses an ad from the context of the request: the game, the placement, the ad format, the platform, the language and a coarse country.
- We do not build advertising profiles of players. We do not use your Blazium Games account, library, purchases, play history, friends, chat, reviews or analytics to choose or target ads.
- We do not use an advertising ID or device ID, and we do not track you across games, apps or websites for advertising.

### What the Blazium Ads API and SDK collect
When a game asks for an ad, and when an ad is shown, heard or clicked, the game sends:
- the app ID, the placement, the ad formats it can show, the SDK or engine version, the platform and the language;
- a random session ID created for that play session, not linked to your Blazium Games account;
- what happened to the ad (requested, shown, how much of it was visible or heard, completed, clicked, skipped, closed) and when;
- the request's IP address, used only to find a coarse country and to detect fraud, then discarded **[PLACEHOLDER: confirm the exact retention, e.g. not stored beyond the request]**;
- the game's declaration of whether it is directed to children, and its "ads allowed" setting.

The SDK does not collect your name, email, contacts, precise location, advertising ID or device ID.

### Advertiser account data
If you create an advertiser account, we keep your account and business details (business name, contact, billing country, tax details where required), your campaigns, creatives and budgets, top-ups, spend, refunds and credits, and the review history of your ads. Payments are handled by our payment subprocessors listed on [Subprocessors](./subprocessors.md). Advertisers see only totals for their campaigns, such as impressions and clicks per game or country, with small groups hidden. They never see who saw an ad.

### Publishers are responsible for their own games
This Privacy Policy covers Blazium Games and Blazium Ads as run by us. It does not cover each game. A game that uses Blazium Ads, on Blazium Games or anywhere else, may also use other ad networks, analytics or services that we do not control and do not know about. Each publisher is responsible for its own privacy policy, for getting consent where the law requires it, for its store disclosures (such as Google Play Data safety and Apple privacy labels), and for answering requests about data it holds.

### Children and education
- Blazium Ads does not show ads in games or placements that the publisher declares as directed to children, or to requests marked as coming from a child.
- Games and accounts in Blazium's education programs are flagged so that ads are never shown there.
- We do not knowingly collect personal information from children under 13 through Blazium Ads.

### Retention [PLACEHOLDER: numbers to be confirmed]
- Raw ad events (keyed by random session IDs): kept for **[PLACEHOLDER: 90 days]**, then reduced to totals.
- Totals by campaign, game, day and country: kept while needed for reporting and billing.
- Advertiser and publisher account records, invoices, spend, refunds, credits and developer earnings: kept as long as tax, accounting and anti-fraud laws require, as described in [Retention](#5-retention).

### Your rights for Blazium Ads
- Advertisers and publishers can access, export, correct or delete their Blazium account data as described in [Deleting Your Account](#6-deleting-your-account) and [Your Rights](#7-your-rights). Records we must keep for tax or fraud reasons are kept as described above.
- Players: ad events are tied to a random session ID, not to you, so we usually cannot find them by your name or email. You can still email [privacy@blazium.games](mailto:privacy@blazium.games). For data a game itself holds, contact that game's publisher.
