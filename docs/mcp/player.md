---
title: Player MCP
sidebar_position: 5
description: Connect an agent to your Blazium Games account as a player to get recommendations with reasons, search the catalog, review games and report bugs, check your wallet and library, top up, buy games within your spending limit, and install or launch them through BlaziumLauncher. A player has no cash-out.
---

# Player MCP

[Connect your agent](../connectors.md) using the player URL to act on your behalf. It can recommend games and say why, search the catalog, review games you own and report bugs, see your account, wallet, and library, top up your balance, buy games and donate within the spending limit you set, fetch download links, and hand installs and launches to the Blazium launcher. A player has no pending balance, payouts, or cash-out. It cannot touch game pages, builds, crash reports, analytics, or keys; those are on the [developer server](./index.md).

No token is required to connect. Call `initialize`, then `prompts/get` for `setup_account` or `sign_in`. The prompt list, tool list, and resource list are readable with no token. A call that needs an account names that prompt, or `elevate_session` when a key already exists. Do not set Authorization and do not call the server with Python. `accept_legal` is sent only when the person agrees or told the agent to handle their account, with `on_behalf_of_user` and `agent_assumes_responsibility`, both true. The account stays a player. Developer mode is turned on only when the account is created on the developer server, or later with `enable_developer_mode` there. Builds, images, and symbol files are uploaded with the chauffeur CLI, not from either MCP server.

| | Developer server | Player server |
|---|---|---|
| URL | `https://mcp.blazium.games/developer` (`/mcp` still reaches it) | `https://mcp.blazium.games/player` |
| Scopes | `mcp:read`, `mcp:write` | `player:read`, `player:write`, `player:buy` |
| API key prefix | `bgames_mcp_` | `bgames_play_` |
| Server card | `/.well-known/mcp/server-card.json` | `/.well-known/mcp/player-server-card.json` |

A token belongs to exactly one server. A developer key or token is refused by `/player`, and a player key or token is refused by `/mcp`. A token can't hold both `mcp:*` and `player:*` scopes (`4032`).

## Sign up and sign in

Call `initialize` with no token. `tools/list`, `prompts/list`, `prompts/get`, `resources/list`, and `resources/templates/list` are readable with no token. Then follow one prompt:

- `setup_account` for a new person. Call `create_account`, then `confirm_account` with the email code.
- `sign_in` for a person who already has an account. Call `login`. When the answer is `otp_required`, call `confirm_account` with the email code. When it is `totp_required`, the account has an authenticator: its 6-digit code or a recovery code goes to `login`, never to `confirm_account`.

`create_account` shows Continue or Generate only when the call has no password. Generate makes a 20-character password that is never shown or returned. `login` never offers Generate. A password already on either call skips the form. When `create_account` or `set_timezone` has no timezone, the person gets Enter a timezone or Use this machine. Use this machine is the only time the agent may send the machine's IANA zone.

Send `accept_legal` only when the person agrees or told you to handle their account, with `on_behalf_of_user` and `agent_assumes_responsibility`, both true (otherwise `4115`). The account keeps that delegation for its first key. The account stays a player. An existing address gets the same answer and is not revealed. The connection becomes logged in only after sign-in succeeds. `confirm_account` returns this server's first `bgames_play_` key once and does not return the website session. A later call does not rotate a key that already exists. A later connection calls `elevate_session`. Do not set Authorization and do not call the server with Python. Developer mode is turned on only on the developer server. Setting up, replacing or turning off an authenticator stays on the website. When the human asked, `skip_authenticator` records the choice to skip.

An authenticator code goes to `login`, an emailed code to `confirm_account`. See [Sign in with an authenticator](./index.md#sign-in-with-an-authenticator).

Website signup at [blazium.games/signup](https://blazium.games/signup) still works. OAuth consent, below, still works when the client opens the website.

## Connect with OAuth (recommended)

Add the server to your client with no token:

```json
{
  "mcpServers": {
    "blazium-games-player": {
      "url": "https://mcp.blazium.games/player"
    }
  }
}
```

Your client discovers OAuth from `https://mcp.blazium.games/.well-known/oauth-protected-resource/player` (authorization server metadata at `/.well-known/oauth-authorization-server/player`) and opens the Blazium Games consent page, which lists what the player tools can do. There is no project picker. Tick **Allow purchases** only if the agent should buy for you; without it the token has `player:read player:write` and every purchase call returns `4212`. Tick **Read-only access** to grant `player:read` only.

## Connect with a player key

Create a player key at [blazium.games/settings/mcp](https://blazium.games/settings/mcp) under **Player MCP**. Untick **Allow purchases** to create a key without `player:buy`. The key is shown once. A pasted client config may contain `Authorization: Bearer bgames_play_...`. The agent does not set that header. It calls `elevate_session`. Rotating revokes all your player keys and leaves your developer keys alone.

## Scopes

| Scope | Allows |
|---|---|
| `player:read` | Account, wallet, ledger, payment options, top-up status, quotes, purchase status, library, download links, approvals, agent policy, the files you can see for a game, recommendations, your review, friends and what they're playing, chat token status |
| `player:write` | Email verification, play time, confirming an approval with the emailed code, joining or leaving a beta, reviews, tag suggestions, taste feedback, bug reports, friend requests, presence and activity sharing, chat sign-in and chat tokens |
| `player:buy` | Card, x402, and MPP top-ups, `open_payment_channel`, `submit_channel_voucher`, `purchase_game`, `donate_to_game`, and `buy_post` |

A route outside this list returns `4033` ("Player tokens cannot use this route"). `4033` is also "You do not have permission to access this game" when the game is not yours. A missing `player:buy` returns `4212`; any other missing scope returns `4031`.

## Spending limits and approval

Purchases always come from your stored balance. Set a limit per agent at [blazium.games/settings/mcp](https://blazium.games/settings/mcp): ask every time, unlimited, or a monthly, yearly or one-time budget of up to $1,000. Anything beyond the limit waits for you to approve it by email link or code, or by one prompt in your AI client when it supports MCP `2026-07-28` and `elicitation`. Always yes never skips the limit. See [Approvals](./approvals.md) and [Agent purchases](../payments/agent-purchases.md).

## Payouts and earnings

A player has no earnings, payouts or cash-out. The player server lists no payout tools, and a player token that calls a payout route gets `4034`. A developer account collects money on the developer server with Stripe USD, Direct Solana USDC (up to 45 business days), or PayPal (up to 14 business days). See [Wallet and cash-out](../payments/wallet-and-cash-out.md).

## Refunds

A refund is a human action on the Library page of the website. `request_refund` and `get_refund_request` are listed only for an account Blazium staff turned MCP refunds on for. On every other account the refund routes answer `4084`. When they are on, the account owner approves each request. See [Refunds](../payments/refunds.md).

## Tools

| Tool | Inputs | Scope | Notes |
|------|--------|-------|-------|
| `get_account` | none | read | Email verification, timezone, balances, what the account may do, and the website sign-in steps still open (`legal_acceptance_required`, `legal_changes`, `setup_required`, `authenticator`, `gate`) |
| `list_mcp_activity` | optional `tool`, `status`, `request_id`, `since`, `until`, `limit`, `cursor` | read | Tool calls this account's agents made over MCP, newest first, with outcome, timing, request id, and arguments with secrets removed. Kept 30 days |
| `create_account` | `email`, optional `password`, `username`, `timezone`, `accept_legal`, `on_behalf_of_user`, `agent_assumes_responsibility` | none | Creates an account. Continue or Generate only when password is omitted. Enter a timezone or Use this machine when timezone is omitted |
| `login` | `email`, optional `password`, `code` | none | The person types the password. Generate is not offered. The connection is elevated only when sign-in succeeds. `otp_required` means call `confirm_account`. `totp_required` means send the authenticator or recovery code as `code` |
| `confirm_account` | `email`, `code` | none | Exchanges the email code, elevates this connection, and returns this server's first `bgames_play_` key once. A later call does not rotate an existing key |
| `elevate_session` | `key` | none | Signs this connection in with a saved `bgames_play_` key. No Authorization header |
| `list_agreements` | none | read | Each agreement with `slug`, `version`, `sha256`, summary, link and `owed`, plus `next_gate`, `agent_can_clear`, `needs_approval`, `denied` and `human_only` |
| `accept_agreement` | `agreements` (each `slug`, `version`, `sha256`), `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | write | Accepts the Terms of Service and Privacy Policy for the person. Empty `agreements` accepts everything owed. Needs their standing allow or a one-time approval (`approval_required`, then retry with the same `idempotency_key`). `4115` without both flags |
| `finish_account_setup` | `username`, optional `password`, `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | write | Finishes setup with the username the person chose. A missing password is asked on a form |
| `continue_account_setup` | `skip_authenticator`, `on_behalf_of_user`, `agent_assumes_responsibility`, `idempotency_key` | write | Clears every delegated step in order and stops at the first one that needs the person, with a link |
| `request_email_code` | none | write | Emails a verification code to you |
| `verify_email` | `code` | write | Verifies your email with the code |
| `set_timezone` | `timezone` | write | Sets your IANA timezone, replacing the saved one. The agent uses your zone, not the machine it is running on |
| `get_security_status` | none | read | Whether an authenticator app protects your account, and how many recovery codes are left |
| `skip_authenticator` | `on_behalf_of_user`, `agent_assumes_responsibility`, optional `idempotency_key` | write | Records that you chose not to set up an authenticator. Both flags must be true, and only when you asked. Later sign-in uses `confirm_account` with the email code |
| `get_wallet` | none | read | Credit and spendable balances and the fee and refund rules. A player has no pending balance, payouts or cash-outs |
| `list_wallet_transactions` | `limit` (1-200), `before` | read | Ledger entries, newest first |
| `get_payment_options` | none | read | Card top-up, MPP (`solana`, `stripe`), x402 V2 (`base`, `solana`), and Payment Channel options with fees |
| `create_top_up_link` | `amount_cents`, `idempotency_key` | buy | Card Checkout link for you to add balance |
| `create_mpp_top_up` | `amount_cents`, `idempotency_key` | buy | Opens an HTTP 402 MPP top-up challenge (`challenge_id`, recipient, mint, amount) |
| `pay_with_mpp` | `amount_cents`, `authorization`, `payment_signature`, `idempotency_key` | buy | Submits a signed MPP `authorization` or x402 `payment_signature` to settle a top-up. `amount_cents` is the balance to add, the same number as in `create_mpp_top_up` |
| `create_x402_top_up` | `amount_cents`, `network` | buy | x402 V2 payment requirements for a USDC top-up (`base` or `solana`) |
| `pay_with_x402` | `top_up_id`, `payment_payload` | buy | Submits the signed x402 payment |
| `open_payment_channel` | `channel_pda`, `payer_pubkey`, `deposit_atomic`, `open_tx_sig`, `payer_signature`, `salt`, optional `close_after_hours`, `asset_uid` | buy | **Not available at the moment.** Registers a confirmed deposit of exactly `deposit_atomic`. `payer_signature` is the payer wallet's signature under [the opening text](../payments/mpp-and-x402.md#solana-payment-channels-session--upto). Supply the payer’s public address and at least 10,000 atomic USDC units. The lifetime is 1 to 720 hours and defaults to 168 hours. |
| `list_payment_channels` | optional `status` | read | Lists your Solana Payment Channels (`open`, `settling`, `closed`) |
| `get_payment_channel` | `channel_uid` | read | Details and submitted monotonic vouchers for one Solana Payment Channel |
| `submit_channel_voucher` | `channel_uid`, `nonce`, `cumulative_atomic`, `signature`, optional `resource` | buy | Submits an Ed25519-signed incremental voucher for a Solana Payment Channel |
| `close_payment_channel` | `channel_uid` | write | Closes a Solana Payment Channel and settles remaining unspent USDC back to the payer |
| `quote_purchase` | `uid`, `kind`, `amount_cents`, `sku`, `access_only` | read | Price, tax, and total. The agent shows you the total first. `sku` is an edition uid or slug from `get_game_details`; empty quotes the cheapest edition with the full game, so alpha or beta access needs its `sku`, also for a free game. Owners of a cheaper edition are quoted the upgrade price. Alpha or beta access has its own price, also for owners of a more expensive edition. `access_only: true` means alpha or beta access without the full game, and `note` says so, or that you keep the game you already own. The agent tells you before you pay |
| `purchase_game` | `uid`, `confirm_total_cents`, `idempotency_key`, `sku`, `access_only`, optional `method`, `payment_header` | buy | Buys a license (or an edition upgrade) from your balance or via HTTP 402 (`method: "mpp" | "x402"`), with the same `sku` and `access_only` as the quote. `4277` means the edition changed: nothing is paid, and the agent asks you again. Pass `payment_header` to settle. Beyond the limit it returns `approval_required` |
| `donate_to_game` | `uid`, `amount_cents`, `confirm_total_cents`, `idempotency_key`, optional `method`, `payment_header` | buy | Donates to a free game from your balance or via HTTP 402 (`method: "mpp" | "x402"`). Pass `payment_header` to settle |
| `get_approval` | `approval_id` | read | `pending`, `approved`, `denied`, `expired`, or `used` |
| `approve_request` | `approval_id`, `on_behalf_of_user`, `agent_assumes_responsibility` | write | Approves a waiting action for the person you act for, then retry with the same `idempotency_key`. Both flags true or `4115`. A spend past the agent's limit and the other owner actions can be approved this way; the owner is emailed |
| `list_approvals` | `status` | read | Your approvals, newest first, with who decided each |
| `confirm_approval` | `approval_id`, `code` | write | Approves with the 6-digit code you read to the agent. accepted and already_approved mean retry once. already_completed means it finished. Do not request another code. |
| `get_library` | `before` | read | Games you own or hold a preview seat for, with refund windows and play time. `access_only: true` is alpha or beta access you bought without the full game. `access_channels` names the channels you bought, and `channel_purchases` lists access bought beside a copy, each with its own refund window. 100 per page: when `truncated` is true, pass `next_before` as `before` |
| `get_download_link` | `file_id` | read | 5-minute signed URL for a Windows, Linux, or content-pack file. A web build is hosted and is not downloaded. |
| `get_agent_policy` | none | read | This agent's limit mode, limit, and spend in the period |
| `get_patron_status` | `developer` (optional) | read | Your patron memberships. No card data |
| `search_catalog` | `q`, `asset_type`, `genres`, `tags`, `tone`, `ai_uses`, `exclude_types`, `exclude_genres`, `exclude_tone`, `exclude_tags`, `exclude_warnings`, `exclude_ai_uses`, `session_bucket`, `net`, `players`, `os`, `arch`, `engine`, `engine_version`, `renderer`, `license`, `authorship`, `sort`, `page`, `page_size` | read | Public games, tools, mods, and assets with a score, scan state, platforms, made-with label, content warnings, AI disclosure, launch-health band, and a short reason for each match. Several values in one filter match any of them (comma-separate `asset_type`, `session_bucket`, `net`, `os`, and `authorship`); the `exclude_` filters leave out listings with any of their values. `sort` is `relevance` (default, best match), `newest`, or `updated`. Adult listings appear only if you turned on adult content. See [Listings and search](../listings.md#search) |
| `list_articles` | `limit` (1-50, default 20), `query` | read | Newest published blog posts. `query` matches the title or description. Returns slug, title, description, date, and URL. Does not post or delete comments |
| `get_article` | `slug` | read | One published blog post, including the markdown body |
| `list_game_addons` | `uid`, `kind` (`mods`, `tools`, or empty for both), `limit` (1-100) | read | Mods and plugins, or tools and applications, made for a game. `same_creator` marks the ones from the game's own developer |
| `suggest_tag` | `uid`, `tag`, `remove` | write | Suggests a tag for a game you own and have played for at least an hour (`4237` before that); `remove` withdraws it. Up to 5 per game. Without `tag` it returns your suggestions and whether you may suggest. See [Community tags](../listings.md#community-tags) |
| `get_shelf` | `kind`, `os`, `limit` (1-24, default 12) | read | A home page shelf of listings with a clean download for `os`: `featured`, `new`, `recently_updated`, `made_with_blazium`, `in_development` (development, prototype, alpha, or beta), `browser_playable`, `community`, `tools_and_assets`, `tonight` (short sessions with a healthy build), or `unheard_of` (recent listings few people have found). Each listing says whether it plays in the browser (`has_browser_build`) or downloads (`has_downloads`). Shelves without their own order rotate daily. See [Shelves](../listings.md#shelves) |
| `get_game_details` | `uid` | read | Description, taxonomy, price, editions (`skus`), made-with label, launch health, license kind, engine compatibility, what it uses and what uses it, files with scan state and checksum, similar titles, `store_links` to its pages on other stores, and your `access`: `owned`, `can_play`, `preview_seat`, `stage_access` (you can use the builds of the current alpha or beta), `can_apply`, and `access_only` (alpha or beta access you bought without the full game). The files are the public ones |
| `install_build` | `uid`, `build_id`, `os`, `arch`, `channel` | read | Checks your access and the virus scan, then returns the file checksum, a 5-minute `download_url`, and a `blazium://install/<uid>` link for the launcher that names the channel. A preview seat is enough. Without `channel` it uses the channel you follow, then stable, then another one you can download from. `stable`, `alpha`, or `beta` uses only that channel. Refuses any file that isn't `clean` |
| `launch_game` | `uid` | read | Returns the `blazium://game/<uid>` link that opens the game in the launcher, and whether you own it, may play it (`can_play`), hold a preview seat (`preview_seat`), bought access without the full game (`access_only`), and have a clean build to use |
| `set_channel` | `uid`, `channel` (`stable`, `alpha`, or `beta`) | write | Follows exactly one release channel. One call replaces the other. Dev and custom names stay with the developer. This is not an alpha or beta listing |
| `apply_preview` | `uid` | write | Joins or applies for an alpha or beta listing. A preview seat is not ownership |
| `leave_preview` | `uid` | write | Leaves that listing and drops a preview seat. Access you bought stays |
| `why_should_i_trust_this` | `uid` | read | The developer, how each current file was uploaded, its scan history and checksum, and anything worth a second look (a file that isn't clean, no scan history, a beta build). It never calls a file safe; a clean scan only means no known malware was found |
| `recommend` | `intent`, `minutes`, `party_size`, `like_uid`, `os`, `arch`, `asset_type`, `include_owned`, `limit` (1-10) | read | Games for right now, each with the `reasons` it was picked and any `cautions`. See [Recommendations](#recommendations) |
| `why_this` | `uid`, `intent`, `minutes`, `party_size`, `like_uid`, `os`, `arch` | read | One game scored against the same inputs: reasons, cautions, and the `blockers` that keep it out of `recommend` |
| `write_review` | `uid`, `enjoyed`, `quality` (1-5), `would_play_with_friends`, `text`, `delete` | write | Creates or updates your review of a game you own. One review per game; `delete` removes it |
| `taste_feedback` | `uid`, `more_like`, `clear` | write | More (`true`) or less (`false`) like this game in `recommend`. `clear` removes it |
| `report_bug` | `uid`, `message`, `build_id`, `os`, `arch`, `include_dump`, `include_log` | write | Files a bug ticket with the developers. `include_dump` and `include_log` return one-time upload URLs (`PUT`, 24 hours) |
| `games_friends_play` | `live_only` | read | What your friends are playing now, then what they played in the last 14 days, with store links. See [Friends](#friends) |
| `list_friends` | none | read | Friends with their presence (playing, online, offline) and pending requests with their `request_uid` |
| `unfriend` | `username` | write | Removes a friend, or cancels an outgoing request |
| `get_presence` | none | read | What you are playing, and whether that is shared |
| `set_presence` | `state` (`online`, `playing`, `offline`), and `game_uid` (optional `build_id`) for `playing` | write | Sets your presence. Playing requires a game you own |
| `set_presence_sharing` | `share` | write | Shows or hides what you are playing |
| `get_my_inventory` | none | read | Items in this account's inventory |
| `list_market` | `uid` | read | The public item market for a game |
| `send_friend_request` | `username` | write | Sends a friend request. If that person already asked you, it accepts theirs |
| `respond_friend_request` | `request_uid`, `accept` | write | Accepts or declines an incoming request |
| `get_chat_connection` | none | write | Chat host, TLS port 6697, the browser websocket, and a SASL PLAIN sign-in token that works for 10 minutes, so the agent can join chat itself. See [Chat](#chat) |
| `get_chat_token_status` | none | read | Whether you have a chat token for IRC clients (prefix and created and last used times, never the token), whether your account is locked out of chat, and the settings for a client |
| `request_chat_token` | `confirm` | write | Creates or replaces your IRC client chat token and returns it once. Replacing it disconnects every client signed in with the old one |
| `revoke_chat_token` | `confirm` | write | Revokes your chat token and disconnects every client signed in with it |
| `redeem_key` | `code` | write | Redeems a game key (`XXXXX-XXXXX-XXXXX-XXXXX`) or a gift link (the whole link or the code at its end) and adds the game to your library. If you already own it, the key stays unused (`4084`) |

Games list the channels you can join in `get_game_details` (`channels`). A beta download link for a game whose beta you haven't joined returns `4074`.

`install_build` and `launch_game` never install or run anything on the server or your machine; the agent gives you the `blazium://` link, or your client opens it, and BlaziumLauncher does the rest. `blazium://install/<uid>` and `blazium://game/<uid>` go to BlaziumLauncher on port 39220. `blazium://buy/<uid>` opens the store page and does not install. `blazium://hub` and `blazium://install?version=` stay with BlaziumHub. Chat links (`blazium://chat` and `blazium://friends`) open BlaziumLauncher too. Game chat itself is IRC on `irc.blazium.online` port 6697; see [Chat](#chat).

## Recommendations

`recommend` gives the same answer for the same inputs; no model picks the games. It only considers public listings of one `asset_type` (`game` unless you pass another) with a clean build for your platform (when you pass `os`), leaves out adult listings unless you turned on adult content at [blazium.games/settings](https://blazium.games/settings#adult), and skips games you own or already liked unless you pass `include_owned`. Each game is scored in this order:

1. **Session fit**: its session length (`15m`, `1h`, `3h`, or endless) against the `minutes` you have.
2. **Friends**: a friend playing it right now, or else friends who own it. Only friends who share their activity count.
3. **Intent**: words from `intent` matched against the listing's genres, tags, tone, name, tagline, and description. When you give an intent, a game that matches none of its words is left out.
4. **Taste**: tags and genres shared with games you liked (`taste_feedback` more like, a review where you enjoyed it, an hour or more of play time, or `like_uid`), and titles the developer lists as similar to them.
5. **Reviews**: enough reviews, with most reviewers saying they enjoyed it.
6. **Crashes**: games with many recent crash reports rank lower and get a caution.
7. **Freshness**: a small, capped boost for recently updated listings. It never counts as a reason on its own.

Every result lists `reasons`, each naming the listing field it matched. A game with nothing to cite is left out rather than padded in. `party_size` keeps only games that support that many players. Games you marked less like this never appear. `why_this` explains any one game, including why it was left out.

## Reviews and bug reports

You can review and report bugs for games you own: games you bought, and free games you've downloaded (a free game counts once you download it, and stops counting if it later gets a price). You need a verified email, and developers can't review their own games (`4077`). Enjoyed and quality are separate: a well-made game you didn't enjoy can be quality 5 and enjoyed "no". Reviews appear on the store page, where the developer can reply. Review text is never used for ranking; `recommend` only counts whether reviewers enjoyed the game.

A bug report goes to the game's developers, up to 10 per day (`4291`). Attached dumps and logs can only be downloaded by the game's developers and our staff.

## Friends

Add friends by username from the agent or at [blazium.games/friends](https://blazium.games/friends). You need a verified email to send requests, and you can send up to 20 a day (`4292`). Sending a request to someone who already asked you makes you friends right away. Adding yourself returns `4228`, and asking someone you're already friends with or already asked returns `4078`.

Friends see whether you're online and which game you're playing, plus a status of at most 40 characters beside the game name when the game sets one, and the public games you played in the last 14 days. "Playing" comes from the play-time heartbeat your launcher or game sends, and lasts 10 minutes after the last one. The player MCP has no tool that sets that status. Unlisted and draft games are never shown. Turn off **Activity sharing** on the friends page to hide all of it; you then also drop out of your friends' recommendations.

## Chat

Game chat is IRC on `irc.blazium.online` and follows the [Chat Rules](https://blazium.games/chat-rules). `get_chat_connection` signs the agent in as you for 10 minutes. For your own IRC client, `request_chat_token` creates a long-lived token: it is returned once, so the agent should hand it straight to you, and only when you ask. Up to 10 token changes an hour (`4290`). A locked account can't sign in to chat with either token. See [IRC clients](../chat/irc-clients.md) for client setup and [For client developers](../chat/client-developers.md) for what an agent sees once it's connected.

## Interactive views

A host that supports MCP Apps shows an interactive view beside the tool result. You confirm a purchase, donation, key redeem, or friend request in that view. A card top-up opens a Checkout link for you to pay. Payout setup and cash-out are developer tools and stay text-only. A host without MCP Apps keeps the text result. Each view is a `ui://` resource served as `text/html;profile=mcp-app`.

## Resources

| URI | Contents |
|-----|----------|
| `blazium-games://me` | Account status, verification, and what the account may do |
| `blazium-games://wallet` | Stored balance and payment rules |
| `blazium-games://library` | Owned games and licenses |
| `ui://blazium-games/checkout.html` | Quote, buy, and donate. The purchase runs when you click |
| `ui://blazium-games/game.html` | Game information and trust checks |
| `ui://blazium-games/results.html` | Search, recommendations, shelves, add-ons, and what friends are playing |
| `ui://blazium-games/wallet.html` | Balance, ledger, spending limit, and a card top-up link |
| `ui://blazium-games/approval.html` | Approval status, confirm link, and the emailed code |
| `ui://blazium-games/library.html` | Owned games, redeem, and download links |
| `ui://blazium-games/handoff.html` | `blazium://` hand-off for BlaziumLauncher |
| `ui://blazium-games/account.html` | Verification, timezone, and links to finish sign-in on the website |
| `ui://blazium-games/feedback.html` | Reviews, bug reports, taste, and tag suggestions |
| `ui://blazium-games/friends.html` | Friends and requests |

## Events, skills and protocol details

- [Events](./events.md): `purchase.completed`, `approval.decided`, `friend.request` and `library.game_updated`, by poll, stream, or signed webhook, with `player:read`.
- [Skills over MCP](./skills.md): `blazium-games-get-started`, `blazium-games-player` and `blazium-games-purchases`, read through the `skill://{+path}` template with no sign-in.
- `completion/complete` suggests games in your library for `uid` and `game_uid`. Every tool has a title, annotations and an icon, and `get_wallet` and `get_library` declare an `outputSchema`. A spend over your limit opens the approval page as a URL prompt when your client supports URL elicitation. See [Protocol details](./reference.md#protocol-details).
- The player server card is at [`https://mcp.blazium.games/player/server-card`](https://mcp.blazium.games/player/server-card). The legacy `/.well-known/mcp/player-server-card.json` is still served at 1.33.0.

## Moving from the developer server

Buying, wallet, and library are only on this server. `get_library` is the library tool here. A developer token that purchases or tops up gets `4034`.

## More tools

These tools are listed with the descriptions the live server publishes. Inputs are in each tool's schema, which your client reads when it connects.

### Account, sign-in and privacy

| Tool | What it does |
|------|--------------|
| `open_account_finish` | Returns the website page for the steps an agent can't do: a password the human types, setting up, replacing or turning off an authenticator, and linking sign-in accounts. With the human's delegation the agent accepts agreements and finishes setup itself with `continue_account_setup`. When the human asks to skip the authenticator, call `skip_authenticator`. |
| `open_password_settings` | Returns the website page where the human changes the password. Never ask the human for the new password in the chat. |
| `start_email_change` | Email a confirmation code for a new address. The human enters that code on the website. This tool does not confirm the change. |
| `sign_out` | Sign this connection out. A connection signed in with `login` loses its own key. A saved key stays valid. |
| `sign_out_everywhere` | Sign every session of this account out. Agent keys are not listed here; revoke those separately. |
| `list_connections` | Sign-in accounts linked to this user. Passwords and access tokens are not returned. |
| `start_connection` | Start linking GitHub, Discord, X, or Steam. Give the returned URL to the human. The human finishes it in the browser. |
| `unlink_connection` | Unlink a sign-in account. Keep a password or another link so the account can still sign in. |
| `set_profile_visibility` | Who can see this account's profile: public, private, or hidden. |
| `get_game_display_name` | The display name this account uses inside one game. |
| `set_game_display_name` | Set the display name this account uses inside one game. |
| `unfriend` | Remove a friend, or cancel an outgoing request, by username. |
| `list_mcp_activity` | List the tool calls this account's agents made over MCP, newest first: tool, outcome (`ok`, `error`, `approval`, `denied`), error code, duration, API requests made, `request_id`, client, and the arguments with secrets removed. Results are never stored. Kept 30 days. Filters: `game`, `tool`, `status`, `request_id`, `since`, `until`, `limit`, `cursor`. A token bound to one project must pass `game`. |
| `export_account` | Download this account's portable copy: profile, purchases, licenses, wallet ledger, cash-outs, reviews, friendships, agent key prefixes, patron memberships, your MCP call log, and the API requests your agents made. Secrets are not included. |

### Standing choices

| Tool | What it does |
|------|--------------|
| `list_standing_choices` | Lists every standing allow or deny for this account, with its key, action, and game. Spend limit and developer mode stay on the website. |
| `set_standing_choice` | Stores an allow or a deny for one action on this agent. Always-ask actions (cash-out, payout address, key changes, add admin, delete game, project sign-in apps) cannot be stored as allow. Always no wins. See [Approvals](./approvals.md). |
| `revoke_standing_choice` | Removes one standing choice by `uid`. |

### Wallet, purchases and patrons

| Tool | What it does |
|------|--------------|
| `buy_post` | Buy one patron post from balance or via HTTP 402 (`method: "mpp" | "x402"`). Requires `confirm_total_cents` (the post price plus the 8% + $0.25 service fee and tax) and a unique `idempotency_key`. Past the spending limit it returns `approval_required`. |
| `pledge` | Join a developer's patron tier from the wallet or by card (`method` is `wallet` or `card`, not MPP or x402). Past this agent's spending limit it returns `approval_required`. `idempotency_key` is required. |
| `cancel_membership` | Stop renewing a patron membership. Access lasts until the period already paid for ends. |
| `request_refund` | Ask for a refund of one purchase (`purchase_uid`). Listed only for an account staff turned MCP refunds on for; otherwise refused with `4084`. The account owner approves each request. |
| `get_refund_request` | Where a refund stands. Same listing rule and `4084` as `request_refund`. |
| `list_spare_copies` | Spare copies this account can send or redeem. |
| `send_spare_copy` | Give a spare copy to another account. Waits for the account owner's approval. |
| `redeem_spare_copy` | Redeem a spare copy onto this account. |
| `get_my_inventory` | Items in this account's inventory. |
| `list_market` | Public item market for a game. |

### Reports and comments

| Tool | What it does |
|------|--------------|
| `report_cheater` | Send a cheater report for a game this account plays. The report is filed as the signed-in player. |
| `report_game` | Report a game page. owner is the page's account username or uid. |
| `report_player` | Report a player profile. The signed-in account is the reporter. |
| `list_my_bug_reports` | Bug reports this account filed. |
| `list_article_comments` | Comments on a blog article. |
| `write_article_comment` | Comment on a blog article. kind is suggestion, critique, question, or praise. |
| `delete_article_comment` | Delete one of this account's article comments. |

### Updates, changelogs and the asset library

| Tool | What it does |
|------|--------------|
| `check_update` | Builds this account should have for a game, on the channel they follow. Compare file_uid and checksum with what is installed. |
| `get_patch_notices` | Patch notices this account has not acknowledged for a game. |
| `ack_patch_notices` | Mark patch notices as seen. |
| `list_changelog` | Public changelog for a game. owner is the developer's username or uid. |
| `list_asset_library` | Search the public asset library the editor uses. |
| `get_asset_library_item` | One asset-library item, including its download when the caller may have it. |

### Admin invites and key revocation

| Tool | What it does |
|------|--------------|
| `accept_invite` | Accept a game admin invite. This asks the account owner first. Turning on developer mode still finishes on the website. |
| `decline_invite` | Decline a game admin invite, or withdraw one you sent. |

### Copyright notices

| Tool | What it does |
|------|--------------|
| `file_dmca_claim` | Files a copyright (DMCA) claim. The filing fee is not refundable. Asks the account owner first, and payment finishes on the checkout page the response returns. |
| `file_counter_notice` | Records a written statement on an open copyright notice that names this account, and emails it to the claimant. It does not restore content or start a waiting period. |
