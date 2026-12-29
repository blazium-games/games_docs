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
- making a page public or setting or moving a release date (`make_public`)
- deleting a game or build
- granting a large batch of keys (over 100)
- adding an admin
- creating or changing a project sign-in application
- changing a game's Steam sign-in settings, chat or anticheat bans, and a few others

See the [MCP reference](./reference.md) for each tool.

The owner also gets an approval email when a project admin does some of these on the website. See [When the owner has to approve](../storefront/team-and-keys.md#when-the-owner-has-to-approve).

Your agent spending limit is set on the website only: ask every time, unlimited, or a monthly, yearly or one-time budget of up to $1,000. An agent can't change it, and neither can an agent turn developer mode on or off.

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

Some approvals are given by the account owner or the agent acting for them, such as rotating a key, deleting a game, or a spend over the agent's limit. When your client supports URL elicitation (`elicitation.url`), it opens the Blazium Games approval page for you instead of showing choices. Payout setup, the account finish page and password settings open the same way. Only `https://blazium.games/` pages are opened. The agent never sees what you type there.

## Answer by email

A client that does not support prompts gets `approval_required` with an approval id and a confirm link, and we email you. You approve or decline from that email or from the website. The agent checks with `get_approval` and tries the call again, with the same `idempotency_key`, once you approve.

You have 30 minutes to answer, and the agent then has 30 minutes to repeat the call. For creating, rotating or deleting a deploy key, each of those is 6 hours. The email shows the deadline in UTC.

Each approval is decided once. After it is approved, denied or expired, the link and `confirm_approval` no longer change it. An agent you let act for you can also approve it itself (see [Your agent approves for you](#your-agent-approves-for-you)); otherwise approving needs your answer to the prompt, the website, or the emailed code. An agent connected to the [Events](./events.md) feed can wait for `approval.decided` instead of polling `get_approval`.

## Publishing a page

Changing a [class project](../schools.md#control-link-only-sharing) to **Link only** requires a separate `make_public` decision when the class rule is on. This is the default. An approval to share a link cannot be reused for an immediate or scheduled public launch.

Publishing immediately and choosing a release time are separate decisions. The request names the caller, page and exposure. A new date needs a new decision. Until the owner approves and the caller repeats the action, the page and any existing launch date stay as they were. Denial or expiry leaves them unchanged.

An admin's agent cannot decide for the owner. When `agent_can_approve` is false, wait for the owner. For an agent acting on the owner's account, the delegation rules below apply. Even with website permission for admins, an MCP call requires individual approval every time.

## Your agent approves for you

An agent acts for you, so it can complete what would otherwise wait for you on the website. When a call answers `approval_required` (code `4214`) with `agent_can_approve`, the agent calls `approve_request` with the approval `uid`, `on_behalf_of_user: true` and `agent_assumes_responsibility: true`, then repeats the original call with the same `idempotency_key`. Without both flags the call is refused with `4115`.

- **What it covers.** Every action in [Which actions ask](#which-actions-ask) and the always-ask actions below: cash-outs and a first payout destination, keys, admins, deleting a build, enabling the Scripted API and its sensitive features, anonymous downloads, destructive Scripted API and lobby data resets, adult listings, Steam import and sign-in settings, and a player's spend over the agent's limit.
- **You are told.** We email you after each approval the agent gives, and the approval records that the agent decided, its name, the server it used and its two statements. **Settings > MCP** lists them under **Approved by your agents**, and `list_approvals` shows who decided each one.
- **Payout limits.** Approving never lets an agent change a saved payout destination, the default cash-out method or the payout currency, or delete a game. Over MCP an agent can save a payout destination only the first time for each method, start a cash-out to the account's default method, and cancel one. Everything else about payouts, and deleting a game, is website only (`4083`). See [Payout hold](../payments/wallet-and-cash-out.md#payout-hold).
- **What still stops it.** A standing no (`4213`), each approval working once, expiry, and your revoking the key. An agent can't approve for an account it doesn't act for, and an admin who isn't the owner can't approve the owner's actions. `get_agent_policy` stays read-only: only you change the spending policy.
- **Stays with you.** Stripe-hosted onboarding, authenticator codes, typing your password, linking GitHub, Discord, X or Steam, and file uploads (the chauffeur CLI).

The emailed link and code still work, and an agent that doesn't act for you can still hand the link to you. Only give an agent this access if you trust it; see the Terms of Service, section 3.

## Blazium staff

If you can't be reached, Blazium staff can approve a new deploy key for an accepted admin of your project. Staff never see the key, can't do this after you denied that admin's last request, and can cancel the approval until it is used. We email you when staff approve one. **Settings > MCP** lists it under **Decided by Blazium staff**, and `list_approvals` returns `decided_by` as `staff`. To stop it, remove the admin from the project, which also cancels their open deploy key approvals.

## Always ask

The following decisions require individual approval each time. They include publishing a page or setting or moving a release, cash-out, payout address changes, key changes (rotating or deleting deploy and MCP keys), adding an admin, deleting a game, and creating or changing a project sign-in application. These stay one-time decisions. Your client doesn't show an Always yes for them. You answer the prompt, the email link or the website, or your agent approves them with `approve_request`.

## Agreements and account steps

An agent that acts for you can accept the Terms of Service, Privacy Policy and Developer Terms, finish account setup, skip the authenticator choice and turn on developer mode. It names itself with `on_behalf_of_user: true` and `agent_assumes_responsibility: true` on every step; without both the call is refused with `4115`.

- **You are asked in your client.** When the Terms or the Privacy Policy change, a client that can show a form asks you directly during `login`, `get_account`, `accept_agreement` or `continue_account_setup`. It shows what changed with a link to the full text. Your answer counts as your own. A client that cannot show a form gives you a link.
- **Accept new versions automatically.** This is off until you turn it on, in that form, when you accept on the website, or in [Settings > Standing choices](https://blazium.games/settings/choices). We then accept later versions of the Terms and the Privacy Policy for you and email you what changed. It does not cover the Developer Terms. Turn it off at any time on the same page. An agent can turn it off but never on.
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
