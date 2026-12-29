---
title: Permissions & Scopes
sidebar_position: 2
canonical_source_sha256: 02df10ab6732b548b8d62e30bef6df9e8cd8a0532ba73a5178e81d00bee0e117
---

:::note
Canonical version: https://blazium.games/permissions
:::

# Permissions & Scopes

**Effective Date: January 5, 2027**

This page lists every permission Blazium Games asks for, why we need it, and what we will never do with it.
It sits alongside our [Privacy Policy](./privacy-policy.md), [Subprocessors](./subprocessors.md), and the API disclosures for [GitHub](./github-api-disclosure.md), [X](./x-api-disclosure.md), [Discord](./discord-api-disclosure.md), and [Steam](./steam-api-disclosure.md).

## Linked accounts and sign-in

You can link GitHub, X, and Discord from [Linked accounts](https://blazium.games/settings/connections) and then use any of them to log in.

- Signing in with GitHub, X, or Discord always continues on Blazium Games. A provider proof alone does not log you in.
- If the service is already linked, you enter your password, then an authenticator code if you have set one up, or an emailed code if you have not. You can send another emailed code 30 seconds after the last one. A remembered browser does not skip this step.
- If it is not linked and a verified GitHub or Discord email matches an existing account, you enter that account's password and then confirm the second step. The service is linked only after both match. A wrong password links nothing and creates nothing.
- If it is not linked and there is no matching verified email, you set a username, email, and password, confirm a code sent to that inbox, then set up an authenticator app or skip it and confirm another emailed code. X does not provide an email, so that path always starts with the email you type. The account is created only after the inbox code matches. If the email you typed already has an account, we tell you so only after the code matches. You then enter that account's password and confirm the second step before the service is linked.
- Linking while you are already signed in, at Linked accounts, only attaches the service. It does not create an account.
- Once you unlink an account, it can no longer be used to log in.
- If your account has no password, you must keep at least one account linked.

## Project sign-in

A project can register an OAuth application so its players can sign in, or create a Blazium account, and link it. One application is included on Free. Another one needs Grow ($29/mo per game); Scale includes it.

A linked app receives the account's user id, the username when one is set, and the avatar URL when one is set. Email is shared only when that application has email turned on, the request includes the email scope, and the email is verified. An unverified email is not released. The token cannot call MCP or spend money.

You can revoke a link from [Linked apps](https://blazium.games/settings/apps). Revoking deletes that application's tokens for your account. The developer does not get a list of every linked player's email.

## GitHub

Scopes requested: `read:user` and `user:email`.

### Why we need it
- To link GitHub to your account and let you log in with it.
- We read your GitHub user ID, login, and your primary email address. A verified email is compared with existing accounts during sign-in and can be shown on the create form. We do not store it on its own. If GitHub does not report a verified email, you type an email instead. Sign-in and linking still continue.

### What we store
- Your GitHub user ID and login, so we can recognize the linked account and show which one is linked.
- The GitHub access token is used once during sign-in or linking and is never stored.

### We will never
- Write to your repositories, issues, or any other GitHub data.
- Act on GitHub on your behalf.
- Ask for more scopes without updating this page first.

Details: [GitHub API disclosure](./github-api-disclosure.md).

## X

Scopes requested: `users.read` and `tweet.read`. X requires `tweet.read` alongside `users.read` to read your profile; we do not read your posts.

### Why we need it
- To link X to your account and let you log in with it.
- We make one request to X's `/2/users/me` and read your X user ID and username. X also returns your display name, which we ignore.

### What we store
- Your X user ID and username. Nothing else.
- The X access token is used once during sign-in or linking and is never stored. We do not request offline access, so we get no refresh token.

### We will never
- Post, like, repost, follow, or send messages on X for you.
- Read your posts, timeline, or direct messages.
- Ask for more scopes without updating this page first.

Details: [X API disclosure](./x-api-disclosure.md).

## Discord

Scopes requested: `identify` and `email`.

### Why we need it
- To link Discord to your account and let you log in with it.
- We make one request to Discord's `/users/@me` and read your Discord user ID and username. If Discord marks your email verified, we compare it during sign-in and do not store it on its own. An unverified or missing email is ignored.

### What we store
- Your Discord user ID and username. Nothing else.
- Discord includes your email address, display name, and avatar in its reply. We do not store the email, and we do not copy the display name or avatar. A verified email is compared during sign-in only.
- The Discord access token is used once during sign-in or linking and is never stored.

### We will never
- Join servers, read your servers or messages, or send messages for you.
- Ask for more scopes without updating this page first.

Details: [Discord API disclosure](./discord-api-disclosure.md).

## Steam

Steam sign-in uses OpenID 2.0, which has no scopes and gives us no access token.

### Why we need it
- To link Steam to your account, so games that use Steam auth verification can tell their servers which Blazium Games account you are. Steam cannot be used to log in here.
- Steam returns your Steam ID, and we ask Steam to confirm the reply is genuine. We may then read your public Steam name.

### What we store
- Your Steam ID and public Steam name. Nothing else.

### We will never
- Read your Steam library or friends list.
- Read your Steam inventory, or change it, except to grant an item you asked to move to Steam for a game whose developer turned transfers on.

Details: [Steam API disclosure](./steam-api-disclosure.md).

## MCP access (OAuth)

AI tools such as Cursor, VS Code, and Claude Code connect to one of two Blazium Games MCP servers. The developer server at `https://mcp.blazium.games/developer` manages your games. The player server at `https://mcp.blazium.games/player` acts for you as a player.
When you approve a tool, it gets a token for one server only, with one or more of that server's scopes. A token never holds scopes for both servers, and neither server accepts the other's tokens or keys.

| Scope | Server | Allows |
| --- | --- | --- |
| `mcp:read` | Developer | Reading your games, builds, analytics, crash reports, setup details, balance, and library. |
| `mcp:write` | Developer | Creating and updating game pages, setting prices, and issuing deploy keys, in addition to everything `mcp:read` allows. It cannot buy or top up. |
| `mcp:catalog.write` | Developer | Changing game pages (text, taxonomy, similar titles, dependencies, engine compatibility, license kind, images, admins) and replying to player reviews. Reads of your profile and games are always included. |
| `mcp:build.write` | Developer | Managing builds and release channels, and reading deploy info and scan status. |
| `mcp:crash.read` | Developer | Reading crash reports and crash groups, running crash analysis, and reading the crash webhook setting. The signing key is never shown back. |
| `mcp:crash.write` | Developer | Changing the status, assignee and note of a crash group or a script error, changing crash webhooks, and refreshing that game's signing key, which is shown once. Also covers the crash read routes. |
| `mcp:bugs.read` | Developer | Reading player bug tickets and the in-game bug reporter settings. The signing key is never shown back. |
| `mcp:bugs.write` | Developer | Updating bug tickets and changing the in-game bug reporter. |
| `mcp:steam.manage` | Developer | Setting a game's Steam app id, Web API key, and ticket secret, turning Steam auth on or off, syncing the Steam item schema, and turning on inventory and transfers. The Web API key and ticket secret can be replaced but are never shown back. |
| `mcp:analytics.read` | Developer | Reading visitor analytics and custom events. |
| `mcp:analytics.write` | Developer | Changing how a game's analytics are set up: event definitions, reference data, funnels, player groups, alerts, saved charts and dashboards. It also starts and ends A/B tests and makes export files of a game's events. |
| `mcp:keys.manage` | Developer | Listing and rotating deploy keys and MCP keys. |
| `mcp:money` | Developer | Pricing, sales, game keys and gift links, wallet, library, and downloads. |
| `mcp:anticheat` | Developer | Requesting anticheat for a game you own, and, after an NDA and a contract are signed, reading that game's anticheat reports and managing its server keys. Not included in `mcp:read` or `mcp:write`. |
| `player:read` | Player | Reading your account, balance, wallet history, quotes, library, approvals, download links, the builds you can see, your reviews, recommendations, and your friends and what they're playing. |
| `player:write` | Player | Verifying your email, recording play time, confirming an approval with the code you give the tool, joining or leaving a game's beta, writing or deleting your reviews, "more/less like this" feedback, filing bug reports, sending and answering friend requests, setting your presence and activity sharing, and redeeming game keys. |
| `player:buy` | Player | Topping up, buying games or editions, donating, opening payment channels, and settling HTTP 402 (`MPP` / `x402 V2`) charges within the limits you set. Granted only if you tick **Allow purchases**. |

### Why we need it
- So your AI tool can manage your store pages and read your game's data without you pasting passwords.

### How it is limited
- The consent screen has a **Read-only access** option. Tick it and the tool only gets `mcp:read` (or `player:read`); any attempt to change data is refused.
- On the developer server you can pick a narrower preset on the consent screen (store page, CI, crash triage, bugs, Steam, keys, money, anticheat, or read-only), so the tool only gets the scopes that job needs.
- On the player server the tool can't buy unless you tick **Allow purchases**.
- Over MCP, rotating or creating MCP and deploy keys, deleting a deploy key, promoting a build to stable, deleting a build, creating more than 100 game keys at once, and adding a project admin wait until you approve them by the emailed link or code, even with full access. An agent that acts for you can approve them itself with `approve_request`, stating that it acts on your behalf and takes responsibility; you get an email each time, and a standing no still stops it. Deleting a game is not something an agent can do, with or without an approval: it is only available on the website.
- A token is either for your whole account or for a single game (project). A project token is refused (error 4030) for any other game and for account-level actions: your profile, balance, wallet, library, account analytics, MCP keys, creating games, and buying.
- Access tokens last 1 hour. Refresh tokens last 30 days from when you approved the tool. Each refresh issues a new refresh token and the old one stops working; if an old one is used again, the whole chain is revoked and the tool has to ask you again. All of them stop working if your account is deleted.
- Every tool call made with an MCP key or token is recorded in an activity log: the tool, the game, the outcome, the timing, the client name, and a redacted summary of the arguments (secrets, codes, webhook URLs and emails are blanked, and typed text is kept only as a length; results are not stored). The API requests behind it (key, game, method, and path) are recorded too. You can read and download your own log, and you can end every AI tool's access with **Sign out of all AI tools**. Calls are kept for 30 days.

### Events
An AI tool can watch for events instead of asking again and again. It needs the same scope as the tool that reads that data, and only sees events for the account or game its token covers:

| Event | Server | Needs |
| --- | --- | --- |
| A bug ticket or a crash report on your game | Developer | `mcp:bugs.read` or `mcp:crash.read` |
| A sale or a refund of your game | Developer | The scope that reads your game's sales |
| A review of your game, or a finished virus scan of its build | Developer | `mcp:read` |
| A decision on the tool's own approval request | Both | `mcp:read` or `player:read` |
| Your purchase, a friend request, or a new build of a game in your library | Player | `player:read` |

- The tool can ask for events, hold a connection open for them, or have us send them to a public https web address it chooses. That address must confirm it asked before anything is sent, and each delivery is signed with a secret the tool gave us. We keep the secret encrypted and never show it again.
- A tool can hold at most 50 web address subscriptions, and each one ends after 24 hours unless the tool renews it. Access is checked again before every delivery, so a subscription stops when the key is revoked or loses the scope or the game.
- Events carry IDs and a few details, never a player's username, email address, review text or bug report text. The tool reads the rest with its normal tools.
- See and end every subscription at [MCP settings](https://blazium.games/settings/mcp) or on a game's MCP tab.

### We will never
- Accept a read-only token for a change.
- Share your keys or tokens with third parties.
- Let an event approve, buy, or change anything. Acting on an event is a normal tool call with the usual limits and approvals.

## Agent spending

AI tools connected through MCP can buy games and send donations for you, but only if you allow it.

### How it is limited
- Every agent starts on **Ask me each time**: each purchase or donation waits until you approve it by the emailed link or code. Each MCP API key and each OAuth-connected app is a separate agent with its own setting.
- At [MCP settings](https://blazium.games/settings/mcp) you can let an agent spend on its own: unlimited, or up to a monthly, yearly, or one-time limit (up to $1,000, UTC periods). Anything beyond the limit waits for your approval. Agents cannot change their own limits.
- An approval covers one purchase, for the amount shown, and expires after 30 minutes.
- The limit counts each purchase's total, including tax. Refunded purchases stop counting.
- Buying needs a player token with `player:buy`. Read-only and single-game (project) tokens can never buy (error 4030).
- The developer server does not buy or top up: it has no buying tools, and direct requests get error 4034. Use the player server instead.
- Agents pay only from your account balance, never by card. They cannot request refunds unless Blazium staff turn MCP refunds on for your account, and each request then waits for your approval.
- Your email must be verified before agents can buy.
- Each agent purchase is recorded with the agent that made it, and shows in your wallet transactions and library.

### We will never
- Let an agent charge your card.
- Let an agent spend beyond the limit you set without your approval.
- Let an agent send your earnings anywhere except the payout account on your own account.

## Agent payouts

Payouts are a developer feature, on the developer server only. The player server has no payout tools. A cash-out always waits until you approve it.

An agent can save the first payout destination of each method (a PayPal email, or a Solana, Stripe Crypto or crypto address). Once one is saved, changing it, turning the method on or off, the default cash-out method and the payout currency are only on the website. Any change to payout information, by you, an agent or our staff, holds every cash-out for 48 business hours, and we email you.

- Payout access means a developer token for your whole account with `mcp:write` or `mcp:money`. Read-only, single-game (project) and player tokens cannot.
- `start_payout_setup` and `get_payout_dashboard_link` return [Earnings and payouts](https://blazium.games/dashboard/earnings). You open Stripe from Set up payouts with Stripe. Identity, tax, and bank details are entered on Stripe only after you open that page, and they never pass through the agent or us.
- An agent can ask to cash out available earnings of $25 or more. The cash-out fee is 8% + $0.25 on Free, 7% + $0.25 on Grow ($29/mo per game), or 6% + $0.25 on Scale ($99/mo per game), from the best plan that account owns. You approve each cash-out, and an agent cashes out only to the account's default method. The money goes only to a payout method on that same account: its Stripe Express account (`stripe`), Stripe Crypto payout wallet (`stripe_crypto`), direct Solana USDC wallet (`solana`), or PayPal email (`paypal`).
- We email you after every cash-out an agent makes, with the amount and the agent's name.
- Your email must be verified before agents can set up payouts or cash out.
- A cash-out waits 64 business hours (weekdays from 8:00am to 5:00pm Pacific) before it is sent. PayPal can then take up to 14 business days and crypto payouts (`stripe_crypto` and `solana`) up to 45 business days.
- To stop an agent, revoke its key or disconnect it at [/settings/mcp](https://blazium.games/settings/mcp).

## Keys

- **MCP keys** (account keys and project keys) are shown once when you create them and are stored only as a hash. You can rotate them at [/settings/mcp](https://blazium.games/settings/mcp) or on a game's MCP tab; rotating invalidates the previous key.
- **Player keys** (starting `bgames_play_`) work only on the player server. They are shown once, stored only as a hash, and rotated at [/settings/mcp](https://blazium.games/settings/mcp) separately from MCP keys.
- **Deploy keys** are two values for one project: an access token and a secret. chauffeur and CI need both. The access token stays on the Deploy keys tab. The secret is shown once. Creating a new deploy key replaces the previous one. Uploads that used the old key stop working. They can also list that game's bug reports and crash reports, and download the bug screenshots and logs, the crash dumps, logs and stack traces, and the symbol files and build files of that game's builds (web builds, and files that are still being virus scanned or failed the scan, are not served). Each download is logged. They cannot change or delete a ticket or a crash, and they cannot read another game's data.
- **Steamworks Web API keys** that developers enter to import a game from Steam are used for that import and discarded. With Steam auth verification on, the key is stored encrypted, never shown again, and never available to AI agents.
- **Steam auth keys** (128 characters) sign a game's Steam session tokens and let its servers call Blazium Games. They are stored encrypted, can be shown to the game's owner and admins on its Steam tab, and are never available to AI agents. Making a new one revokes every session token.

## Cookies

Sign-in cookies are always on because the site does not work without them. They are HTTPS-only, hidden from page scripts except for `BG_REV`, and `SameSite=Lax` or stricter, so other sites can't make signed-in requests with them. Cookies whose names start with `__Host-` belong to the exact host that set them: no other blazium.games site, including people's profile and project sites, can read or replace them. Analytics cookies are only set if you accept them in the cookie banner. One cookie comes from Cloudflare and helps to keep bots away. It is always on too.

| Cookie | Purpose | Lifetime | Needs consent |
| --- | --- | --- | --- |
| `__Host-BG_T` | Your signed-in session on blazium.games. | 7 days | No |
| `__Host-BG_UD` | Your display name, username, and avatar for the header. | 7 days | No |
| `__Host-BG_STORE` | A separate session for store pages on other blazium.games hosts. It can buy and use your library, but cannot change account settings. It is handed over through a one-time code that works once, for 60 seconds. | 7 days | No |
| `__Host-BG_CSRF` | A random value that every form on the site must echo back, so another site cannot submit forms as you. | 7 days | No |
| `__Host-BG_DEV` | Remembers a browser that verified an emailed sign-in code, for email-and-password sign-in when no authenticator app is set up. Survives logout. It does not skip an authenticator code. | 30 days | No |
| `__Host-BG_NEXT` | Returns you to the page you came from after logging in with GitHub, X, or Discord. | 15 minutes | No |
| `__Host-BG_STATE` | Ties a GitHub, X, or Discord sign-in, or a Steam link, to the browser that started it. | 15 minutes | No |
| `__Host-BG_SETUP` | Finishes setup for an email account that has not completed it. | 15 minutes | No |
| `__Host-BG_ENROLL` | Carries a sign-in until you finish your password and a second step. | 15 minutes | No |
| `__Host-BG_FACTOR` | Finishes authenticator setup, then shows recovery codes once. | 15 minutes | No |
| `__Host-BG_NONCE` | Checks, together with `__Host-BG_STATE`, that a sign-in ends in the browser that started it. | 15 minutes | No |
| `__Host-BG_SWITCH` | Remembers that you asked to use another account. | 15 minutes | No |
| `__Host-BG_HANDOFF` | On store pages: ties the one-time code for `__Host-BG_STORE` to your browser. | 2 minutes | No |
| `__Host-BG_RELAY_PENDING` | Holds the sign-in of a game or app whose code you typed, until you confirm it. | 10 minutes | No |
| `__Host-BG_RELAY` | Holds the sign-in of a game or app that you confirmed, until it is finished. | 30 minutes | No |
| `__Host-BG_RELAY_FLOW` | Ties a sign-in with GitHub, X, or Discord to the game or app you are signing in to. | 15 minutes | No |
| `__Host-BG_RETURN`, `__Host-BG_RETURN_PENDING` | The address that a game or app asked us to send you back to after its sign-in. | 30 minutes | No |
| `__Host-BG_RELAY_SITE` | Marks a website session that was opened only to finish an account step for a game's or app's sign-in, so that it ends afterwards. | 30 minutes | No |
| `__Host-BG_RELAY_PREV` | Keeps the website session you had before such a step, so that you get it back afterwards. | 30 minutes | No |
| `BG_REV` | A random value that changes when you sign in or out or change your profile, so that other open tabs notice. It holds no credential. | 7 days | No |
| `BG_IN` | Tells other blazium.games hosts that you are signed in, so store pages know to fetch their own session. It is set for the whole blazium.games domain and holds no credential. | 7 days | No |
| `BG_CONSENT` | Remembers your cookie banner choice. | 1 year | No |
| `__Host-BG_MCP` | On mcp.blazium.games only: a pass that lets you approve an AI agent's access. It can only read your account and project list, is signed by the MCP server, and is not your blazium.games session. Signing out of blazium.games ends it. | 7 days | No |
| `__Host-BG_MCP_NONCE` | On mcp.blazium.games only: ties the sign-in for an AI agent to the browser that started it. | 15 minutes | No |
| `__Host-BG_ADS` | On advertise.blazium.online only: your signed-in session for managing ads. It cannot open your blazium.games account, and signing out of all devices ends it. | Up to 7 days | No |
| `__Host-BG_ADS_BROWSER` | On advertise.blazium.online only: ties the sign-in for managing ads to the browser that started it. | 15 minutes | No |
| `__Host-bgdl-` and a random value | On guest download pages: tells the page that your download has started. | 1 minute | No |
| `__Host-play` | On play.blazium.online only: lets the game you opened in the browser load its files. | 5 minutes | No |
| `_ga`, `_ga_*` | Google Analytics. | Up to 2 years (set by Google) | Yes |
| Staff cookies of our status page (names not listed) | Keep our own staff signed in there, and protect that sign-in. You don't get them by reading the status page. | Up to 8 hours | No |
| `__cf_bm` | Tells people from bots. It is set by Cloudflare, whose network our hosting provider DigitalOcean uses, not by us. Each of our addresses gets its own. Page scripts cannot read it. | 30 minutes after your last visit | No |

Game pages also keep a visit session ID in your browser's session storage. It is cleared when you close the tab.

If you choose **Not now** on the reminder to set a password, your browser's local storage keeps the date until which we don't remind you, which is 180 days later. It stays on your device until you clear the data of our website in your browser.

You can change your choice at any time with **Cookie settings** in the site footer. Declining removes the Google Analytics cookies.

## Revoking access

- **Linked accounts:** unlink GitHub, X, or Discord at [/settings/connections](https://blazium.games/settings/connections). An unlinked account can no longer log in. If you have no password, the last linked account cannot be removed until you set one or link another.
- Removing Blazium Games in the other service's settings does not unlink it here. Unlink it at [/settings/connections](https://blazium.games/settings/connections) to stop it logging in.
- **GitHub:** remove Blazium Games under [GitHub > Settings > Applications > Authorized OAuth Apps](https://github.com/settings/applications).
- **X:** remove Blazium Games under [X > Settings > Security and account access > Apps and sessions](https://x.com/settings/connected_apps).
- **Discord:** remove Blazium Games under Discord **User Settings > Authorized Apps**.
- **Steam:** OpenID gives Blazium Games no ongoing access, so there is nothing to remove on Steam. Unlink it at [/settings/connections](https://blazium.games/settings/connections).
- **Agent spending:** set any agent back to **Ask me each time** at [MCP settings](https://blazium.games/settings/mcp).
- **MCP event subscriptions:** end any of them at [/settings/mcp](https://blazium.games/settings/mcp). Revoking or rotating the key that made them ends them too.
- **MCP keys and tokens:** rotate keys at [/settings/mcp](https://blazium.games/settings/mcp). OAuth access tokens expire after 1 hour and refresh tokens after 30 days; all of them stop working when your account is deleted.
- **Everything:** email [privacy@blazium.games](mailto:privacy@blazium.games) to delete your account. See the [Privacy Policy](./privacy-policy.md#6-deleting-your-account).
