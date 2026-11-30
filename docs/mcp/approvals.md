---
title: Approvals
sidebar_position: 5
description: When an agent has to ask you first, how you answer in your AI client or by email, and the standing choices you can save.
---

# Approvals

Some agent actions need your approval before they happen. You can answer in your AI client, or from the email we send.

## Which actions ask

Actions that need your approval include:
- purchases past your agent spending limit
- donations and pledges
- cash-outs and payout address changes
- rotating or deleting deploy and MCP keys
- promoting a build to stable
- deleting a game or build
- granting a large batch of keys (over 100)
- adding an admin
- creating or changing a project sign-in application
- changing a game's Steam sign-in settings, chat or anticheat bans, and a few others

See the [MCP reference](./reference.md) for each tool.

Your agent spending limit (ask every time, unlimited, or a budget up to $1,000) is set on the website only. An agent can't change it, and neither can an agent turn developer mode on or off.

## Answer in your AI client

When your client uses MCP protocol `2026-07-28` or later and supports the `elicitation` capability, the tool returns an [input-required result](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#input-required-tool-results). Your client shows one prompt with four choices:

| Choice | What it does |
| --- | --- |
| Yes | Allow this one call. |
| No | Refuse this one call. |
| Always yes | Allow this call and save a standing allow for this agent and action. |
| Always no | Refuse this call and save a standing deny for this agent and action. |

The agent repeats the call with your answer. The answer is tied to the exact tool, arguments, and connection it was asked for, and it expires after 15 minutes, so it can't be reused for a different call. The server never sends a separate `elicitation/create` request; every prompt arrives this way.

## Answer on the website

Some approvals only the account owner can give, such as rotating a key, deleting a game, or a spend over the agent's limit. When your client supports URL elicitation (`elicitation.url`), it opens the Blazium Games approval page for you instead of showing choices. Payout setup, the account finish page and password settings open the same way. Only `https://blazium.games/` pages are opened. The agent never sees what you type there.

## Answer by email

A client that does not support prompts gets `approval_required` with an approval id and a confirm link, and we email you. You approve or decline from that email or from the website. The agent checks with `get_approval` and tries the call again, with the same `idempotency_key`, once you approve.

Each approval is decided once. After it is approved, denied or expired, the link and `confirm_approval` no longer change it. On its own an agent can only deny its pending request; approving needs your answer to the prompt, the website, or the emailed code. An agent connected to the [Events](./events.md) feed can wait for `approval.decided` instead of polling `get_approval`.

## Always ask

Some actions always ask, with no Always yes: cash-out, payout address changes, key changes (rotating or deleting deploy and MCP keys), adding an admin, deleting a game, and creating or changing a project sign-in application. These stay one-time decisions. Your client doesn't show the prompt for them; you answer by the email link or on the website.

## Agreements and account steps

An agent that acts for you can accept the Terms of Service, Privacy Policy and Developer Terms, finish account setup, skip the authenticator choice and turn on developer mode. It names itself with `on_behalf_of_user: true` and `agent_assumes_responsibility: true` on every step; without both the call is refused with `4115`.

- **Standing allow.** The actions `accept_agreement` and `complete_account_steps` are allowed for one agent only by you: in [Settings > Standing choices](https://blazium.games/settings/choices), with the box on the OAuth consent page, or by creating the account through the agent. An agent can't save these allows itself, and your client doesn't show an Always yes prompt for them.
- **One step at a time.** Without a standing allow the call answers `approval_required` and emails you a link and code. Approve it, then the agent retries with the same `idempotency_key`.
- **Never delegated.** Enrolling, replacing or turning off an authenticator, security codes, payouts and cash-outs, payment details, and linking GitHub, Discord, X or Steam stay with you. The agent hands you a link.
- **Record.** Each acceptance stores the agreement, version, time, the agent's name, the server (developer or player) and the two statements, and you are emailed. See **Agreements accepted** on the choices page.

## Standing choices

Always yes and Always no are remembered for one agent key and one action. When the action is about one game, that game is part of the choice. A standing choice lasts until you change or remove it, or the agent key is revoked.

- A standing allow skips the approval for that action. It never skips an always-ask action, and it does not skip your spending limit: a purchase past the limit still needs a one-time yes.
- A standing deny always wins. The agent's call is refused with `4213`, "This agent is not allowed to do that."
- See, add, and revoke them at [Settings > Standing choices](https://blazium.games/settings/choices).
- An agent can list them with `list_standing_choices`, save one with `set_standing_choice`, and remove one with `revoke_standing_choice`. It cannot save an allow for an always-ask action or for `accept_agreement` and `complete_account_steps`.
