---
title: Alpha and beta
sidebar_position: 2.5
description: Apply or join an alpha or beta listing, what a preview seat allows, and how a developer can turn those seats into ownership.
---

# Alpha and beta

Alpha and beta are listing stages. While a game is in one, play and download are closed except for the owner, an accepted admin, someone who bought access, or someone accepted into that stage. When the stage takes applications and is not for sale, only accepted people get its builds, also if they already have the game.

This is not the release channel. Alpha and beta are also real release channels. A player follows exactly one of stable, alpha, or beta. **Get alpha builds**, **Get beta builds**, **Switch to alpha builds**, **Switch to beta builds**, and **Use stable builds** change which builds they download. Those controls stay hidden until the visitor has a seat, when the listing is in a stage. Access opens the channel of the stage by itself, so a seat or an access edition shows its builds at once. A channel you chose before you got access does not hide them. A channel you choose afterwards stays, also when the listing moves from alpha to beta.

## Join or apply

On the store page, an alpha or beta game shows **Alpha** or **Beta**.

- Signed out, the page says **Log in to apply** or **Log in to join**.
- When the developer lets people join without approval, the button is **Join the alpha** or **Join the beta**. Joining grants a seat immediately.
- Otherwise the button is **Apply for the alpha** or **Apply for the beta**. The page then says the application is pending. A declined person can apply again.
- Once you are in, the page says **You're in the alpha** or **You're in the beta**. Play and download work on the store page, in your library, and in BlaziumLauncher, and you can leave. Leaving drops the seat.
- When applications are off and the channel is not for sale, the page says the channel is invite only. You cannot apply.
- The owner, an accepted admin, and anyone who can already use the builds of the stage do not see Apply. Someone who has the game but not those builds can apply.

Applying needs a verified email, the same bar as a download. A draft page stays with the owner, so there is nothing to apply for. A page that is reachable by link can take applications.

## Buy access

When the developer sells access, the store page has an edition for it. The text under the edition says what you get:

- "Includes the full game and its alpha builds." You own the game, and you get the alpha builds.
- "Alpha builds only. The full game is not included." You get the alpha builds and do not own the game. The page says this again before you pay: "You are buying alpha access only. The full game is not included." If you already have the game, it says "You are buying alpha access. You keep the game you already own."

For a beta, the texts say beta. For a free game, they say "The full game is free." instead: the access costs money, the game does not.

Access without the full game is paid access, not a seat:

- There is no **Leave** button, and the access stays after the game is released.
- You get the builds of that channel only, not the stable builds and not the other channel. The stable builds of a free game stay open to everyone after release.
- You can buy the full game later at its full price. What you paid for the access is not taken off.
- You cannot post a review until you own the game.

Owning the game does not include a paid alpha or beta, whatever your edition cost. The access is added to your copy: you keep the edition you have, and [a refund](../payments/refunds.md#alpha-or-beta-access) takes back only the access. If you got the game for free, you pay the full price of the access. If you paid for the game, you also pay the full price, unless the developer subtracts what you already paid or lets people who paid in. When the developer also takes applications, you can apply instead.

## A seat is not a purchase

A preview seat lets you play and download. It is not ownership. It lasts until you leave, an owner or admin removes you, or the game leaves both alpha and beta. Switching between alpha and beta keeps every seat. There is no calendar expiry.

Buying still works when the game has a price. The buy panel says the seat is not a purchase. Paying replaces the seat with ownership and keeps your play time.

You cannot post a store review from a preview seat. A review waits until you own the game. Bug reports stay open. In chat, a voice during alpha or beta follows the seat: guests follow the existing guest switch, and a stranger without a seat does not get a voice on a free alpha or beta.

## For the developer

On the project's Settings tab, set the status to **Alpha** or **Beta**. Each channel has the same controls:

- **Sell access** puts an `alpha_access` or `beta_access` edition on sale. Set a price when you turn it on. Turning it off takes that edition off sale. A seat in alpha does not unlock a sold beta, and the reverse.
- **Include the full game with alpha access** (or beta) shows while access is sold, and is on by default: buyers also own the full game. Off: buyers get only the builds of that channel, and the store page says so before they pay. A change affects later purchases only. A change here applies to all alpha (or beta) editions of the game. If some include the full game and some do not, the page says so, and they stay as they are until you change the switch. To change one edition, edit it under **Editions** on the Pricing tab. Agents set `alpha_access_only` or `beta_access_only` to `true` for off.
- **Subtract what people already paid from the alpha price** (or beta) shows while access is sold, and is off by default. On: people who paid for the game pay only the difference, at least $0.50. Off: they pay the full price. People with a free copy always pay the full price. Agents set `alpha_credit_paid` or `beta_credit_paid`.
- **Let people who paid for the game into the alpha** (or beta) is off by default. On: they get the builds without applying. If you sell access, this covers only people who paid at least its price. Off: they apply or buy access like everyone else. It does nothing while selling and applications are both off, because the channel is then invite only. Agents set `alpha_for_buyers` or `beta_for_buyers`.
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

A public alpha or beta does not wait on a passed virus scan. Download still waits until a file is clean, and a priced game still needs a clean build before someone can pay. For alpha or beta access, a clean build on that channel is enough. Every other edition needs a clean stable build.
