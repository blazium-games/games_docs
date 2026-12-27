---
title: Alpha and beta
sidebar_position: 2.5
description: Apply or join an alpha or beta listing, what a preview seat allows, and how a developer can turn those seats into ownership.
---

# Alpha and beta

Alpha and beta are listing stages. While a game is in one, play and download are closed except for the owner, an accepted admin, someone who already owns the game, or someone accepted into that stage.

This is not the release channel. Alpha and beta are also real release channels. A player follows exactly one of stable, alpha, or beta. **Get alpha builds**, **Get beta builds**, **Switch to alpha builds**, **Switch to beta builds**, and **Use stable builds** change which builds they download. Those controls stay hidden until the visitor has a seat, when the listing is in a stage. Access opens the channel of the stage by itself, so a seat or an access edition shows its builds at once. A channel you chose before you got access does not hide them. A channel you choose afterwards stays, also when the listing moves from alpha to beta.

## Join or apply

On the store page, an alpha or beta game shows **Alpha** or **Beta**.

- Signed out, the page says **Log in to apply** or **Log in to join**.
- When the developer lets people join without approval, the button is **Join the alpha** or **Join the beta**. Joining grants a seat immediately.
- Otherwise the button is **Apply for the alpha** or **Apply for the beta**. The page then says the application is pending. A declined person can apply again.
- Once you are in, the page says **You're in the alpha** or **You're in the beta**. Play and download work on the store page, in your library, and in BlaziumLauncher, and you can leave. Leaving drops the seat.
- When applications are off and the channel is not for sale, the page says the channel is invite only. You cannot apply.
- The owner, an accepted admin, and anyone who already owns the game do not see Apply.

Applying needs a verified email, the same bar as a download. A draft page stays with the owner, so there is nothing to apply for. A page that is reachable by link can take applications.

## A seat is not a purchase

A preview seat lets you play and download. It is not ownership. It lasts until you leave, an owner or admin removes you, or the game leaves both alpha and beta. Switching between alpha and beta keeps every seat. There is no calendar expiry.

Buying still works when the game has a price. The buy panel says the seat is not a purchase. Paying replaces the seat with ownership and keeps your play time.

You cannot post a store review from a preview seat. A review waits until you own the game. Bug reports stay open. In chat, a voice during alpha or beta follows the seat: guests follow the existing guest switch, and a stranger without a seat does not get a voice on a free alpha or beta.

## For the developer

On the project's Settings tab, set the status to **Alpha** or **Beta**. Each channel has the same three controls:

- **Sell access** puts an `alpha_access` or `beta_access` edition on sale. Set a price when you turn it on. Turning it off takes that edition off sale. A seat in alpha does not unlock a sold beta, and the reverse.
- **Allow people to apply** is on for a new game. Off, together with sell off, makes that channel invite only. Apply then returns `4272`.
- **Join without approval** grants a seat as soon as someone joins, and only while applications are on. Turning it on does not accept people who are already waiting.

The **Alpha / Beta applicants** section has **Invite by username**. An invite writes an accepted application and a preview seat. It is not ownership, and it does not unlock the other channel. You can also invite someone who owns the game but cannot use this channel. They keep the game when the stage ends.

The **Alpha / Beta applicants** section lists applications: username and when they applied, and whether they hold a preview seat or now own the game. People who are waiting come first. It does not show an email. The owner or an accepted admin can **Accept**, **Decline**, **Remove**, or **Give ownership** for one person. Accept grants the seat. Decline and Remove take it away.

### Hearing about applicants

- The section name and the project card on your dashboard show how many people are waiting.
- The owner and every accepted admin get an email when someone applies, at most one a day for each game. More people applying that day do not send another, so check the count. Someone who joins without approval has nothing to answer, so no email is sent.
- An applicant gets an email when they are accepted or invited. Declining does not send one.
- An agent can watch `application.created` on the [Events](../mcp/events.md) feed.

If the list is empty, the section says whether applications are on and links the store page.

**Give ownership to everyone in the alpha** or **beta** covers people who hold a seat now. Pending, declined, and withdrawn applications are left alone. Someone who already owns the game is skipped. The button asks you to confirm and names the count. On a priced game, those people own it without paying. Do this before you change the status away: leaving both stages drops every preview seat and does not create ownership. Giving ownership does not undo itself when you leave the stage. Running it again gives ownership to nobody new.

Anonymous downloads stay off during alpha and beta, and they cannot be turned on while the stage is on.

A public alpha or beta does not wait on a passed virus scan. Download still waits until a file is clean, and a priced game still needs a clean stable build before someone can pay.
