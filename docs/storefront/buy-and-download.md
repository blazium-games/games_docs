---
title: Buy and download a game
sidebar_position: 3
description: Buy a game by card or from your balance, pick an edition, donate to a free game, download builds, choose an older version, and join a beta.
---

# Buy and download a game

![A store page with the price panel](/img/storefront/store-page.png)

Every game has a store page at `developer.blazium.games/game`. The top shows the name, tagline, developer, platforms, price and typical session length. Below are the screenshots, **About**, **What's new**, reviews and similar games. The panel on the right is where you buy and download.

## Before you start

- **Sign in.** Signed-out visitors see **Log in to buy** or **Log in to donate**, which brings you back to the page after you sign in.
- **Verify your email.** Until you do, the button reads **Verify your email to buy** and opens [Verify email](https://blazium.games/settings/verify). Downloads need a verified email too.

## Buy a paid game

1. If the game has more than one edition, pick one under **Edition**. Each edition says what it includes, for example "Includes the full game and its beta builds." An edition that says "Beta builds only. The full game is not included." gives you [access to the beta](./alpha-beta.md#buy-access) and not the game. The page says so again before you pay.
2. Choose how to pay:
   - **Buy for $X by card** opens a secure checkout. Card payments add a processing fee, shown at checkout before you pay.
   - **Pay from balance ($X available)** uses money you added to your [wallet](../payments/wallet-and-cash-out.md). A summary shows the price, tax and total. Click **Confirm $X from balance** to finish.
3. After a card payment you land on a confirmation page. It says "Payment received. The game is in your library." once the payment clears. After buying only alpha access it says "Payment received. You have alpha access. The full game is sold separately." If it is still processing, the game is added as soon as the payment is confirmed.

If your balance is too low, the panel says "Not enough balance. Add funds or pay by card."

Once you own the game, the panel says "You own this game." or "You own the Deluxe edition." While a refund is still possible it also shows the deadline, and **Request a refund**. Alpha or beta access you bought beside your copy has its own. See [Refunds](../payments/refunds.md).

### Upgrade to another edition

If you already own an edition, the panel shows **Upgrade to** with the editions above yours. You only pay the difference. Alpha or beta access without the full game does not lower the price of the game.

Alpha and beta access are not upgrades. You see them as an offer when your copy does not include them, also when your edition cost more. You pay the full price, unless the developer subtracts what you already paid. You keep the edition you have.

The developer can change what an edition includes. If that happens while you are buying, the page says so, for example "This edition no longer includes the full game. Check the new offer before you pay", and shows the new offer. You are not charged.

### Donate to a free game

Free games can accept donations. Enter an **Amount (USD)** and click **Donate by card** or **Donate from balance**. Donations are not refundable.

## Download

![The store page sidebar with downloads, the beta panel and game facts](/img/storefront/downloads.png)

Each platform has its own button, such as **Download for windows amd64**. Builds from the beta channel say **(beta)**. Under each button you see:

- The version and the date it was uploaded.
- The virus scan result, such as **Virus scan passed** or **Virus scan in progress**.
- A checksum, so you can check the file you downloaded.

Paid games say "Downloads unlock after you buy the game." until you own them. If you bought only alpha or beta access, you see the builds of that channel. A [preview seat](./alpha-beta.md) in an alpha or beta is not a purchase: you can play, and the buy button stays.

To get an earlier build, open **Older versions** and pick one from **Choose an older build**. Some developers only offer the latest build, and then this menu is missing.

Some free projects allow downloads without an account. They say "No account needed. Sign in to keep it in your library."

Games marked **Play in browser** have a browser pack. A web demo is marked **Demo**. Web files are hosted and are not download buttons. Download buttons are Windows, Linux, content packs, and a non-web demo labeled **Download Demo**. A host name appears only when that build is assigned and the page may offer it. Steam, GOG, Epic, and itch stay on **Also on**.

The control at the top of the store page follows whether this visitor can start that build. **Play in browser** opens the full game. **Demo** opens the demo. A priced game's store demo needs an account, so a signed-out visitor sees **Sign in to play**. **Sign in to play**, **Verify your email to play**, and **Buy to play** go to those steps and do not start a session. The player beside the page uses the same address. From the library, **Play** opens that control. **Download** still opens the download list. A mini-game pack is not **Play in browser**.

## Alpha and beta builds

These controls follow newer builds. They are not an [alpha or beta listing](./alpha-beta.md). You follow one channel. Switching replaces the other. You see stable files plus that channel, never both.

- On stable, the buttons are **Get alpha builds** and **Get beta builds**.
- On alpha, they are **Use stable builds** and **Switch to beta builds**.
- On beta, they are **Use stable builds** and **Switch to alpha builds**.

While the listing is in a stage and you still need a seat, these buttons stay hidden. A channel that is for sale says so and does not switch you. An invite-only channel says so and does not switch you. A seat in one stage does not unlock the other sold channel.

While the game is in alpha or beta, an edition that includes that channel shows its builds right after you buy it. You do not have to switch first. Once the game is released, you start on stable and can still pick the channel your edition includes.

Alpha or beta builds then appear in your download list, marked with that channel. The public web build stays stable. If you follow alpha or beta and that channel has a web build, playback uses it.

## What can go wrong

- **"Purchases are not available for this project right now."** The game's purchase details could not be loaded. Try again later.
- **"Checkout was canceled. You have not been charged."** You left the card checkout before paying.
- **"The payment failed. You have not been charged."** Try again or use another card.
- **A download sends you to the login page.** Downloads need you to be signed in, unless the project allows downloads without an account.
