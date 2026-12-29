---
title: Patron memberships
sidebar_position: 6
description: How developer tiers, locked posts, and membership payments work.
---

# Patron memberships

A developer can sell tiers on their public page. A higher tier includes every lower tier's games, locked posts, and patron-only sales. A page can have at most 12 tiers.

Monthly tiers renew by card. One-time tiers are paid by card or from the wallet balance. The service fee is the same as on a game: 8% plus $0.25 on top of the tier price, on every payment, and the developer gets the full tier price. Tax and the card fee are added at checkout. The price you pay is copied onto the membership. A membership that started before the service fee was added keeps its old total, and the fee still comes out of the tier price. A later price change applies only to new pledges.

## Posts

Developers can write posts on their public page. A post is public, or only for members of the tiers you choose. It starts as a draft. Write one with [`chauffeur patron post`](../cli/reference/patron.md) or over MCP with `create_post`. Posts belong to the developer's page, not to one game. News about a build goes into its changelog.

## Refunds and access

A membership payment is not refundable, including by staff. Cancel does not return the money. It stops the next renewal. Access that lasts only while you belong continues until the paid period ends.

Access starts after a 12 hour payment check. Until that check finishes, the games are listed in your library as pending and are not playable. If the check fails, a first pledge is not granted. A missed later month removes only while-you-belong games. A permanent or lifetime game from a month that was paid stays. A card dispute is different: that charge was never paid, so every game that charge unlocked is removed, including a permanent one.

Buying a higher tier charges that tier's full price. There is no credit for time left on the lower tier. The lower pledge ends when the new charge is confirmed.

One game can be pooled onto one tier of another developer's page. The page developer has to accept the link before anyone is granted the game. Removing the link does not take away licenses already issued.

See [Wallet and cash-out](./wallet-and-cash-out.md) for USDC payouts.
