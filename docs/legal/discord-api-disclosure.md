---
title: Discord API disclosure
sidebar_position: 5
canonical_source_sha256: 0b26286a55abe41f0ae38d156a3700ed66c9b2a824513a8f64dfe3eaf7e48c6f
---

:::note
Canonical version: https://blazium.games/discord-api-disclosure
:::

# Discord API Disclosure

**Effective Date: December 31, 2026**

Blazium Games uses the Discord API to link Discord to your account and let you log in with it. If you ask us to remove a lost authenticator app, we may also use it to send you a message about each step.
This page explains what we access and the commitments we make about it.

## What we access

We request the `identify` and `email` scopes. With them we make one request, to `GET /users/@me`, and read:

- your Discord user ID and username.

Discord also returns your email address, display name, and avatar with your profile. We do not store the email, and we do not copy the display name or avatar. If Discord marks the email verified, we compare it during sign-in. An unverified or missing email is ignored.
We do not request the `guilds`, `bot`, or messaging scopes.

## How we use it

- **Account linking:** when you are signed in and link Discord at [Linked accounts](https://blazium.games/settings/connections), we attach your Discord user ID to your account.
- **Sign-in:** we look for the account your Discord user ID is linked to. If it is linked, you confirm your password and then an authenticator code or an emailed code. If it is not linked and the verified email matches an account, that account's password links Discord. Otherwise you finish a new account and confirm the emailed code before Discord is linked.
- **No pre-filling:** a verified email can be shown on the create form. We do not copy your Discord name or avatar, and we do not save the Discord email until you confirm the address you submit.
- **Lost authenticator app:** if somebody asks us to remove the authenticator app from your account, our bot may send a message about each step to the Discord account that is linked to it, so that you can stop a request that is not yours. For that we give Discord your Discord user ID and the text of the message. The text does not name your Blazium Games account or your email address.

Those are the only uses. We make one Discord API request per link or sign-in, and none after that except for these messages.

## Our commitments

- We never store your Discord access token. It is used during sign-in or linking and then discarded.
- We never join servers for you, add a bot, or read your servers or messages.
- We never send messages on Discord for you.
- We never store your Discord email address. A verified address is compared during sign-in and is not saved on its own.
- We never use Discord data for advertising.
- We never use Discord data to train AI or machine-learning models.
- We never sell Discord data or share it with third parties, except the [subprocessors](./subprocessors.md) that host our service.
- We only keep your Discord user ID and username, so the linked account can log in, the settings page can show which one is linked, and we can send the messages about a lost authenticator app.
- We will not ask for more scopes without updating this page first.

We also use Discord for internal team communication. If you ask us to remove a lost authenticator app, our staff see there whether a Discord account is linked to your account.

## Revoking access and deleting data

- Unlink Discord at [Linked accounts](https://blazium.games/settings/connections). After that, Discord can no longer be used to log in to your account.
- Revoke Blazium Games at any time in Discord under **User Settings > Authorized Apps**. This does not unlink Discord here, so unlink it as well if you want to stop Discord sign-in.
- To delete your account and the Discord link, email [privacy@blazium.games](mailto:privacy@blazium.games). We process deletion requests within 30 days. See the [Privacy Policy](./privacy-policy.md#6-deleting-your-account) for what deletion covers.

See also the [GitHub API disclosure](./github-api-disclosure.md), the [X API disclosure](./x-api-disclosure.md), and [Permissions & Scopes](./permissions.md).

## Contact

Questions about this disclosure: [privacy@blazium.games](mailto:privacy@blazium.games).
