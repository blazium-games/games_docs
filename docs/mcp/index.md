---
slug: /mcp
title: MCP for Blazium Games
sidebar_label: Connect
sidebar_position: 1
description: Choose developer or player access for your AI client and understand Blazium Games permissions.
---

# MCP for Blazium Games

Blazium Games is a game publishing platform, with an infrastructure focus. The developer MCP server lets AI agents create and update pages for those projects, ship and promote builds, fill in press kits, link pages on other stores, read analytics, crash reports, reviews, bug tickets, and copyright notices, moderate game chat, manage game keys, set up payouts (Stripe, PayPal or crypto) and cash out earnings, and issue deploy credentials. Version 1.56.0 has 354 developer tools and 112 player tools. A project can register sign-in applications with list_oauth_apps and the create, update, rotate, and delete tools. Buying, wallet, and library are only on the player server. A developer token that purchases or tops up gets `4034`.

No token is required to connect. Call `initialize`, then `prompts/get` for `setup_account` or `sign_in`. The prompt list, tool list, and resource list are readable with no token. A call that needs an account names that prompt, or `elevate_session` when a key already exists. Do not set Authorization and do not call the server with Python. The developer server turns developer mode on when the human has agreed to the developer terms. The player server leaves the account a player. An existing player turns developer mode on later with `enable_developer_mode` on the developer server. Builds, images, and symbol files stay on the chauffeur CLI. MCP never uploads files.

Signing in to the developer server and creating developer, project or deploy keys need [developer mode](../developer-mode.md) on your account; without it they return `4105`. The player server works for every account.

| | |
|---|---|
| Protocol | MCP 2026-07-28, Streamable HTTP |
| Endpoint | `https://mcp.blazium.games/developer` |
| Auth | No token to connect. The connection is logged in only after sign-in succeeds, or after `elevate_session`. OAuth 2.1 with PKCE still works when the client opens the consent page |

Open `https://docs.blazium.games/docs/mcp` in your browser to read this guide. Use `https://mcp.blazium.games/developer` in your MCP client. Existing connections to the older `https://mcp.blazium.games/mcp` alias still work.

Manage access at [blazium.games/settings/mcp](https://blazium.games/settings/mcp).

Want an agent to buy, top up, or download games for you as a player? Use the separate [player server](./player.md) at `https://mcp.blazium.games/player`.

## Set up your agent

Use [Connectors](../connectors.md) for client-specific steps, install links, and ways to check the connection without changing your data. The local editor belongs to Blazium Engine and has a separate connection.

## Sign up and sign in

Call `initialize` with no token. `tools/list`, `prompts/list`, `prompts/get`, `resources/list`, and `resources/templates/list` are readable with no token. Then follow one prompt:

- `setup_account` for a new person. Call `create_account`, then `confirm_account` with the email code.
- `sign_in` for a person who already has an account. Call `login`. When the answer is `otp_required`, call `confirm_account` with the email code. When it is `totp_required`, the account has an authenticator: its 6-digit code or a recovery code goes to `login`, never to `confirm_account`.

`create_account` shows Continue or Generate only when the call has no password. Generate makes a 20-character password that is never shown or returned. `login` never offers Generate. A password already on either call skips the form. Do not invent a password. When `create_account` or `set_timezone` has no timezone, the person gets Enter a timezone or Use this machine. A timezone already on the call skips that form. Use this machine is the only time the agent may send the machine's IANA zone. If the account still has none after sign-in, call `set_timezone` before `create_game`.

Send `accept_legal` and `accept_developer_terms` only when the human agrees or told you to handle their account, with `on_behalf_of_user` and `agent_assumes_responsibility`, both true (otherwise `4115`). The new account keeps that delegation for its first key. On this server both turn developer mode on. An existing address gets the same answer and is not revealed. The connection becomes logged in only after sign-in succeeds. A wrong password, a code still required, or a rejected code leaves it logged out. `confirm_account` elevates once the code is accepted and returns this server's first `bgames_mcp_` key once. It does not return the website session. A later call does not rotate a key that already exists. A later connection calls `elevate_session`. Do not set Authorization and do not call the server with Python. Setting up, replacing or turning off an authenticator stays on the website. When the human asked, `skip_authenticator` records the choice to skip.

### Sign in with an authenticator

An authenticator code and an emailed code are different, and each goes to one tool:

| `login` answers | The person reads the code from | Send it to |
|---|---|---|
| `otp_required` | their email | `confirm_account` |
| `totp_required` | their authenticator app, or a recovery code | `login`, as `code` |

A client that can show a form asks for the authenticator code itself. A client that cannot gets `totp_required`: ask the person for the code, then call `login` once more with the same `email` and `password` and that `code`. Codes change every 30 seconds and each works once, so ask for it last. If sign-in takes too long, it starts again and asks for a new code.

If a client still cannot finish, use browser sign-in (OAuth), or put a key from [blazium.games/settings/mcp](https://blazium.games/settings/mcp) in the client's settings. Neither asks for a code in the chat.

### Clients that keep no connection ID

MCP 2026-07-28 removed the connection ID, and some clients, such as Claude Code, no longer send one. A sign-in through `login`, `confirm_account` or `elevate_session` cannot last there. The first call that needs an account gets `401` with a `WWW-Authenticate` header, and the client then offers browser sign-in. Discovery and the public catalog stay open without a sign-in.

In Claude Code, run `/mcp`, choose **blazium-games** and then **Authenticate**. If the panel shows only **Reconnect**, ask for something that needs your account, such as “Show my Blazium Games account”, and open the panel again without choosing **Reconnect**. You can also sign in from a terminal:

```sh
claude mcp login blazium-games
```

To use a key instead, remove the server from Claude Code and add it with a header. A saved header turns browser sign-in off until you remove it.

```sh
claude mcp add --transport http blazium-games https://mcp.blazium.games/developer --header "Authorization: Bearer YOUR_KEY"
```

### When a sign-in ends

An expired or revoked token gets `401` with `error="invalid_token"`, and the client signs in again. Error `-32051` means the sign-in could not be checked for a moment and was kept: try again in 30 seconds.

### On the website

Website signup at [blazium.games/signup](https://blazium.games/signup) still works. OAuth consent, below, still works when the client opens the website.

## Option A: OAuth, no token (recommended)

Add the server URL only. Your client discovers the authorization server, opens a Blazium Games sign-in and consent page, and completes PKCE on its own.

On the consent screen you choose what the client may manage:

- **Account**: every project you own or administer.
- **A single project**: only that project. Account-level tools (profile, account, keys, setup, creating games, payments) return `403` with code `4030`.
- **What it may do**: a preset such as **Store page**, **CI**, **Crash triage**, **Bugs**, **Steam**, **Keys**, **Money**, **Anticheat**, **Read-only**, or **Full access**. See [Scopes](./reference.md#scopes). Read-only write calls return `403` with code `4031`.

Access renews automatically for 30 days from when you approved it, then the client asks you to sign in again. Each renewal replaces the refresh token; if an old one is ever used again, the whole chain is revoked and the client has to ask you again.

## Option B: API key

- **Account key**: create one at [blazium.games/settings/mcp](https://blazium.games/settings/mcp). It covers every project you own or administer.
- **Your key for one project**: create one from the project's edit page, MCP tab. It only controls that project.

Keep keys in the client's secret store. Never paste a key into a prompt or a shared configuration. Review [access and keys](./access-and-keys.md) before using this option.

## Next

- [Access and keys](./access-and-keys.md): what account and project access can do, admins, and rotation
- [OAuth and discovery](./oauth.md): OAuth details for client authors
- [Reference](./reference.md): every tool, prompt, and resource
- [Player MCP](./player.md): the player server, its scopes, and player keys
- [Events](./events.md): bug tickets, crashes, sales, reviews, scans and approvals by poll, stream, or signed webhook
- [Skills over MCP](./skills.md): load the agent skills straight from the server
- [Versioning](./versioning.md): what can change and how much notice you get
- [Deploy builds](../deploy.md) and [Crash reporting](../crash-reporting.md)
