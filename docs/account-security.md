---
title: Account security and sign-in
sidebar_position: 6.5
description: Passwords, the second sign-in step, authenticator apps, recovery codes, accepting changed terms, and what to do when a code doesn't arrive.
---

# Account security and sign-in

Signing in to [blazium.games](https://blazium.games) takes two steps: your password, then a second step. The second step is a code from your authenticator app if you set one up, or otherwise a 6-digit code we email you. For email-and-password sign-in without an authenticator, a browser that verified an emailed code is remembered for 30 days and isn't asked again. An authenticator code, and the second step of a GitHub, X, or Discord sign-in, are asked for every time. Signing in with GitHub, X, or Discord works the same way. See [Linked accounts and sign-in](./linked-accounts.md).

## Usernames

A username is 4 to 32 letters, digits, and hyphens, and does not start or end with a hyphen. It is also your chat nick and your developer site address, `<username>.blazium.games`, so some names are kept back for the platform:

- Names the platform uses or plans to use as an address, such as `api`, `admin`, `mcp`, `status`, `docs`, `cdn`, and `support`, and the labels of its own services.
- The brand words Blazium Games uses for itself. A name that only starts with one, such as `blazium-fan`, is allowed.
- A deployment prefix on a kept-back name, such as `dev-api` or `staging-admin`.
- A look-alike spelling of a kept-back name, such as `adm1n` or `supp0rt`.

These rules apply when you sign up, finish setting up an account made through GitHub, X, or Discord, or rename your account. A name that is kept back is refused with error `4028` and no account is created. An account that already has a name keeps it and keeps signing in, chatting, and publishing. Choose another name if yours is refused.

## Passwords

- 10 to 128 characters. A password that matches your email or username is refused.
- Passwords that have appeared in known data breaches are refused. Only the first 5 characters of the password's SHA-1 hash leave our servers for that check (the [Have I Been Pwned](https://haveibeenpwned.com/Passwords) range API), never the password itself.
- Change it at [Settings > Password](https://blazium.games/settings/password). If you forget it, use **Forgot password** on the login page, or **Email me a reset code** on the password settings page if you are still signed in.

### Changing or setting a password

1. Open [Settings > Password](https://blazium.games/settings/password).
2. Enter your current password and the new one. If the account has no password yet (some accounts made through GitHub, X, or Discord), the page says **Set a password** and asks only for the new one.
3. Choose **Email me a code**, then enter the 6-digit code we email you, valid for 10 minutes, and choose **Save password**.

Saving signs out every session, including the one you used, so log in again with the new password.

### Resetting a forgotten password

You do not need the current password for this, and it works whether you are signed in or not.

1. On [blazium.games/password/forgot](https://blazium.games/password/forgot), enter your email and choose **Email me a code**.
2. We email a 6-digit password reset code, valid for 10 minutes. Enter it on the same page, or open **Reset your password** in the email, which takes you back to that page, where you enter your email again.
3. Choose a new password and select **Reset password**. Every session of the account is signed out, including the one you used.

A reset does not turn off your authenticator app. The next sign-in still asks for its code or a recovery code. Recovery codes stand in for the app and cannot reset a password.

The page answers the same way whether or not the email has an account, so it never reveals who has one. An account that only signed in through GitHub, X, or Discord and never had a password gets a code too; the reset sets its first password. If no code arrives, check your spam folder for mail from noreply@blazium.games, then use **Send a new code**. A code meant for a password reset doesn't work as a sign-in code.

## After you sign in

Before the site opens, you may be asked to finish up to three things, in this order. Each one takes you to [blazium.games/account/finish](https://blazium.games/account/finish), and when you're done you continue to the page you were going to. **Log out instead** is always there if you want to stop.

1. **Accept changed terms.** If the [Terms of Service or Privacy Policy](./legal/index.md) changed since you last accepted them, you'll see a short summary of each change with a link to the full text. Tick the box and choose **Accept and continue**. If the terms change again while the page is open, you'll be asked to review the newer version instead.
2. **Finish setting up your account.** Accounts created through GitHub, X, or Discord before passwords were required choose a username and a password here. If your email isn't verified yet, we email a code to confirm it.
3. **Choose whether to use an authenticator app.** Set one up (see below) or choose **Skip for now**. Either way, your choice is recorded and you won't be asked again. You can set one up later from settings.

Until these are done, the website's account pages answer with the matching error code (see [Error codes](#error-codes)) and send you back to this page. MCP keys and connected agents keep working; they can see which step is open but never finish it for you.

## Authenticator app

An authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, Authy, or any app that supports time-based codes) shows a new 6-digit code every 30 seconds. Once it is set up, sign-in asks for that code after your password.

### Set it up

1. Choose **Set up an authenticator app**, either during sign-in or at [Settings > Authenticator app](https://blazium.games/settings/authenticator). From settings, or if you signed in more than 15 minutes ago, confirm your password first.
2. Scan the QR code with the app, or type in the secret shown under it.
3. Enter the code the app shows and choose **Turn on the authenticator**.
4. Save the 10 **recovery codes**. They are shown only once. Each works once in place of an authenticator code if you lose your phone.

Each new setup shows a new QR code. An earlier one you didn't finish stops working.

### Skipped it? Set it up again

If you chose **Skip for now** (or turned the authenticator off), [Settings > Authenticator app](https://blazium.games/settings/authenticator) shows the date you skipped it and **Set up an authenticator app again**. That shows a new QR code. Confirm it with a code from the app and you get new recovery codes.

### Replace or turn it off

From [Settings > Authenticator app](https://blazium.games/settings/authenticator):

- **Replace the authenticator** (for example, on a new phone) needs your password and a code from the current app or a recovery code. The old app keeps working until you confirm the new one.
- **Turn off the authenticator** needs your password and an authenticator or recovery code. Sign-in goes back to emailed codes, your recovery codes stop working, and the choice is recorded as skipped.
- **Generate recovery codes** replaces your recovery codes with 10 new ones.

### Phone not with you? Use a recovery code

Wherever an authenticator code is asked for, you can use one of your recovery codes instead. Each works once. An emailed code does not work in place of an authenticator code, at sign-in or in settings.

### Lost your phone and your recovery codes

Sign in with your password. When the page asks for an authenticator code, choose **Ask us to remove the app**.

1. Enter your password again, then the 6-digit code we email you.
2. Prove that the account is yours. If you linked GitHub, Discord or X to it at least 30 days ago, start by signing in with that account. Somebody on our staff may still have to approve the request. If you have no such account, or set a new password in the last 30 days, write to [support@blazium.games](mailto:support@blazium.games) with the reference from the page, such as `AR-12`. Two people on our staff check the request. We never ask for an ID, a photo, a password or a card number.
3. We remove the app seven days after the request is approved.

We email you at every step. If your Discord account is linked, we may also send you a message there. Each email before the removal has a link that stops the request. You can also stop it on any page while you are signed in, or by signing in with your app or a recovery code.

When we remove the app:

- all your sessions end, and MCP keys, connected agents and personal upload keys stop working. Keys that belong to a project keep working.
- your password stops working. Set a new one with **Forgot password**, then sign in with an emailed code. You can set up a new app right after that.
- cash-outs wait for 48 business hours.

You can't ask for this if your email address was confirmed or changed in the last 30 days, if a request was stopped or refused in the last 30 days, if your app or a recovery code was used in the last day, or if the account is banned. Accounts of schools, teachers and students, and accounts with earnings, need one more approval. A request that nobody approves ends after 30 days.

## Signed out once

Session cookies are now limited to the exact site that set them (blazium.games, each developer's store page, and the MCP server each have their own). Everyone was signed out once when this changed. Sign in again and the store pages and MCP connections pick up your session as you visit them. The cookies are listed under [Permissions & Scopes > Cookies](./legal/permissions.md#cookies).

## Logging out

**Log out** on the website ends that browser's session and sends you to the home page. It works from any page, including after you were idle, and it clears your cookies even if the session had already ended. It does not sign your AI tools out.

Your [connected AI tools](./connectors.md) keep their own access until you end it. On **Settings, AI tools**, **Sign out of all AI tools** revokes every MCP key, access token and refresh token for the account, and each tool has to ask you to approve it again. Use it when you lose a laptop or an agent misbehaves. It leaves your website sessions alone. **Sign out everywhere** (`sign_out_everywhere`) ends every website session and leaves the AI tools as they are.

## MCP activity log

**Settings, AI tools** also lists the tool calls your agents made: the tool, whether it worked, the error, how long it took, the client, and the arguments with secrets removed. The tool's results are not stored. Calls are kept for 30 days, and you can download them. See the [MCP reference](./mcp/reference.md#mcp-activity-log).

## MCP event subscriptions

An agent can ask for events (a new bug report, a sale, a finished virus scan) to be sent to a web address it chooses. **Settings, AI tools** lists each of these event subscriptions: the event, the game, the host it sends to, the agent that made it, whether the address was verified, when it expires, and the last delivery error. A game's **MCP** tab lists that game's. **Revoke** stops it at once, and the receiver is told it ended. Subscriptions expire within 24 hours unless the agent renews them, and signing out of all AI tools or revoking the key ends them too. Report a subscription you did not set up to [support](https://github.com/blazium-games/support/issues); staff can end it. See [MCP events](./mcp/events.md).

## Your timezone

Your timezone sets when daily limits and reports roll over. New accounts take it from your browser. Change it at [Settings](https://blazium.games/settings). Agents connected over MCP can set it with `set_timezone`, using your timezone, never the timezone of the machine they run on.

## Troubleshooting

**The email with my code didn't arrive.** Check spam and any filters for `@blazium.games`. Wait 30 seconds, then ask for another code. Each new code replaces the last one. Delivery is usually under a minute. If it takes longer, check [status.blazium.games](https://status.blazium.games) for an email delay, or contact [support](https://blazium.games/support).

**The authenticator code is refused.** Make sure your phone's clock is set automatically; codes depend on the time. Each code can be used once, so wait for the next one. Or use a recovery code.

**I lost my phone.** Sign in with a recovery code, then replace the authenticator from settings with another recovery code. No recovery codes left? See [Lost your phone and your recovery codes](#lost-your-phone-and-your-recovery-codes).

**"Too many attempts".** Wait a minute and try again. Sign-in, signup, and code checks are limited per address and per network.

**I keep being sent back to "Finish signing in".** One of the steps above is still open. Finish it or choose **Log out instead**.

## For agents (MCP)

- `get_account` returns `legal_acceptance_required`, `legal_changes`, `setup_required`, `authenticator` (`on`, `skipped`, or `not_chosen`) and `gate` (the next open step, empty when none).
- `get_security_status` returns the authenticator `state`, `enabled_at`, `skipped_at`, `recovery_codes_left`, and `email_code_alternative`. It only reads.
- An agent you delegate your account to can accept the Terms of Service, Privacy Policy and Developer Terms, finish setup, skip the authenticator choice when you asked, and turn on developer mode. It says so on every step with `on_behalf_of_user: true` and `agent_assumes_responsibility: true`; without both the call is refused with `4115`. See [Agents acting for you](#agents-acting-for-you).
- Enrolling, replacing or turning off an authenticator, security codes, payouts, payment details and linking GitHub, Discord, X or Steam never go to an agent. When one of those steps is open, the agent sends you to [blazium.games/account/finish](https://blazium.games/account/finish).
- `list_agreements` returns each agreement with its `version`, `sha256`, a summary and `owed`. `accept_agreement` names what the agent accepts, so it can't accept text you were never shown. `continue_account_setup` clears every step you delegated, in order, and stops at the first one that needs you.

### Agents acting for you

You decide whether an agent may accept for you. You grant it once per agent:

- **Settings > Standing choices** (or **MCP settings**): allow `accept_agreement` and `complete_account_steps` for one agent, or allow both for every agent key and connected app you have now. A new connection needs its own allow.
- **OAuth consent**: a box to let the agent handle your account steps when you connect it.
- **Signup through the agent**: when an agent creates the account for you, you gave it the account, so its first key keeps the delegation.
- **One step at a time**: without a standing allow the call answers `approval_required` and emails you a link and code. Approve that step, then the agent retries with the same `idempotency_key`.

An agent can never grant this to itself. You can remove it at any time, and **Agreements accepted** on the choices page lists every agreement with the version, time, who accepted it (you or the agent's name and server) and what the agent stated. You are emailed each time an agent accepts or finishes a step for you. The Terms say that what an agent accepts this way is accepted by you.

The same delegation lets the agent approve the owner actions it asks for (keys, cash-outs, deleting a game, the Scripted API and so on) with `approve_request`; you are emailed each time and a standing no still wins. See [Approvals](./mcp/approvals.md#your-agent-approves-for-you).

See the [MCP reference](./mcp/reference.md).

## Error codes

| Code | HTTP | Meaning |
| --- | --- | --- |
| `4110` | 403 | Accept the changed Terms of Service and Privacy Policy first (`legal_required`) |
| `4111` | 403 | Finish setting up the account first (`setup_required`) |
| `4112` | 403 | Set up an authenticator app or skip it first (`authenticator_choice_required`) |
| `4115` | 400 | An agent must send `on_behalf_of_user` and `agent_assumes_responsibility`, both true |
| `4085` | 400 | The timezone is not a known IANA name |
| `4096` | 403 | Verify your email first |
| `4290` | 429 | Too many requests; wait a minute |

Only website sessions get `4110`, `4111`, and `4112`. Those responses include the open step in `data`, in the same fields as `get_account`.
