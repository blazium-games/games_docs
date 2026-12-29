---
title: Ads in your game
description: Set up an optional sponsored placement, preview it locally and understand when an impression earns money.
---

# Ads in your game

A placement is a spot where your game can show a sponsor. Start with a small text card on a menu. Make sure the menu still works if the player closes the card, the request times out or no ad is available.

## Check whether your game can use ads

Blazium Games currently supports its own games and games approved by staff. The owner chooses whether to turn on ads. An accepted game administrator can inspect the settings and report. A person reviews each campaign before it can run.

**Never show ads in education or class projects, in games made for children, or to school, class or teacher accounts.** A former class project stays ineligible even after the school removes its records. Locked games and games with ads turned off cannot show them either. Adult games can show only campaigns whose advertiser has explicitly opted in to adult games. Always honor the service decision, even if the same player saw an ad in a previous session.

Show the whole ad unchanged and label it as an ad. Keep it away from controls to prevent accidental clicks. Never require or reward clicks, click your own ads or generate artificial views. See [section 29 of the Terms of Service](https://blazium.games/terms-of-service#29-ads-in-games).

## Set up a placement

1. Open your game's advertising settings and check its eligibility. Review the audience and block any categories you want to exclude.
2. Choose a placement name and a stable key, such as `main_menu`. Use 1 to 40 lowercase letters, digits or underscores. Enable only the formats your game can present and dismiss.
3. Enter the lowest price in US dollars per 1,000 qualifying impressions. For a 25-cent minimum, enter 0.25. Check the current minimum for each format in the settings.
4. Test with the owner or an accepted administrator. Test impressions earn nothing and do not appear in the revenue report. Keep a way to stop all ads for the game while you investigate a problem.

| Format | What to display | When an impression qualifies |
| --- | --- | --- |
| Text | Headline and body | At least half visible for one second |
| Image | PNG | At least half visible for one second |
| World | PNG on an object in the game | At least half visible for one second |
| Audio | OGG or MP3 with an on-screen label and skip control | Two seconds of playback |
| Video | OGV or MP4 with a poster and skip control | Two seconds of playback |

Keep **Sponsored** visible throughout the ad. A player must be able to close or skip it at any time. Never cover a game control or require a click to continue.

## How payments work

Only a qualifying impression costs money. For example, if another advertiser pays $1.00 for 1,000 qualifying impressions in your game, you earn $0.90 and Blazium keeps $0.10.

Requests, clicks, test ads and views below the threshold earn nothing. The same applies to views that break the rules and ads you pay for from your own advertiser account. Blazium credits whole cents. Fractions can carry over between days for the same campaign, game and payee.

The report groups impressions, clicks and earnings by UTC day. If traffic looks unusual, staff can review a day's charges before the game earns anything from them. A canceled charge earns nothing. For an approved charge, the developer's 90% share stays pending for 168 hours from the time it is booked. It then becomes available.

Blazium can correct a day’s earnings if the count was wrong. The usual cash-out rules and fees apply. See [section 29 of the Terms of Service](https://blazium.games/terms-of-service#29-ads-in-games).

## Request and display one card

Use your engine's HTTP client. These calls need no additional advertising SDK.

**Check the player's sign-in before requesting a pass.** Every request needs proof from Blazium Games, even for a guest. This lets the service exclude school and class accounts. If proof is missing, expired, rejected or for a different game, leave the slot empty. Never retry a signed-in player as a guest.

- **In a browser**, send the game's player token in the `Authorization` header using the `Bearer` scheme. With the Godot addon, use `request_scoped_token("sapi")`. Guests also need a token. Blazium Games issues guest tokens only on its own play pages for free games that allow guests and have the Scripted API enabled. Adult games cannot have guests.
- **On desktop**, use the player's existing sign-in through the addon. Players who are signed out get no ads.

Send sign-in information only to Blazium Games. Never send it to the ad server or an advertiser. Keep a valid pass in memory until `expires_at` (six hours) or a change of player. Never share a pass between accounts. The service limits pass requests to 30 per minute from one address.

Copy the **App ID** from your game’s Advertising page. The game UID identifies a different record. Use the App ID for the pass, configuration and ad request below.

1. Request a pass from Blazium Games with `POST /api/v1/public/ads/pass`. Send the App ID in the `app` field. Stop on refusal, an expired pass or an unexpected response. If the player has disabled ads, leave the placement empty.
2. Read `GET /v1/apps/{app_uid}/config` from the ad server. Check that both the placement and your format are enabled. Refresh within 60 seconds. A disabled response means the slot stays empty.
3. Call `POST /v1/decide` with the same App ID, placement, supported formats, platform, language, pass, a fresh random UUID for this play session and the player's `no_ads` choice. Keep the UUID in memory. Never substitute a player ID, device ID, contact details or a saved identifier.
4. If the decision returns HTTP 403, request a new pass once. Retry the decision with the same session UUID and a valid replacement pass. Stop if the new pass is refused or the retry fails. Show the card only when `fill: true`, the `test` flag matches the pass, and the creative, label and delivery are valid. Treat errors, missing fields and timeouts as an empty slot. Media links expire after 15 minutes. Load the media promptly and discard it when the delivery expires.
5. For a live delivery, send qualifying events to `POST /v1/events` in batches of at most 100. Each event has an `id`, the `delivery` and a `type`. Retry the same event with the same ID. Count an impression once. Use the supplied click URL only when the player chooses to visit the sponsor. A **Close** button must never open a link.
6. When a live creative includes a `report_url`, offer a separate **Report ad** button. Check that the URL matches the ad server's HTTPS address and `/v1/report/{delivery}` for this delivery. Open that page only when the player asks to report the ad. Do not count a report as a sponsor click. Test ads have no report link.

## Tell players and stores

Before release, tell players where sponsored content can appear, how to dismiss it and what happens when they follow a link. Explain which request fields your game sends and what its session identifier is used for. Keep school, class and child-directed experiences ad-free. Check that your public privacy notice, audience settings and store disclosures match the game you actually ship. Include audio, video and in-world placements when answering questions about advertising.

Blazium checks eligibility separately from ad selection. It discards the random session ID and keeps delivery records, including view and click times, for two days without a player or device ID. Developers and advertisers see daily totals. A sponsor’s site has its own privacy policy. See [Blazium’s Privacy Policy](https://blazium.games/privacy-policy) for details about reports and request logs.

### Check each store listing

Review what each build and its third-party tools send. Include optional features such as sign-in, chat, purchases, [telemetry and bug reports](./store-privacy-forms.md) wherever they ship.

**Google Play**

- If the game can show these ads, choose **Yes** under [App content → Ads](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en).
- In [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en), review all versions currently distributed on Google Play. Include ad views and clicks under **App activity → App interactions** for **Advertising or marketing**. Check sharing separately.
- Mark collection optional only if every player can prevent it and still play. Dismissing an ad comes too late to prevent its request.

**Apple App Store**

- Declare paid ads in the [age rating questionnaire](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions). Keep ads age-appropriate. Let players see how each ad was chosen and [report inappropriate ads in the app](https://developer.apple.com/app-store/review/guidelines/#software-requirements).
- In [App Privacy](https://developer.apple.com/app-store/app-privacy-details/), include retained views under **Advertising Data** and clicks under **Product Interaction**. Choose **Third-Party Advertising** for outside sponsors or **Developer’s Advertising or Marketing** for your own promotions.
- Check whether you or your partners link data to a player or use it for tracking. Get [App Tracking Transparency permission](https://developer.apple.com/app-store/user-privacy-and-data-use/) before tracking or accessing Apple’s advertising identifier.

**Steam**

Remove these paid placements and their requests from your Steam build, including in-world ads. Never require or reward ad views. [Steam distinguishes paid advertising from appropriate product placement](https://partner.steamgames.com/doc/marketing/advertising).

## Try the examples locally

Use the [four example projects](https://github.com/blazium-games/games_docs/tree/master/examples/ads) from the same revision. The local server plays the part of both Blazium Games and the ad server. It offers one fictional text placement on your computer. You do not need an SDK, an account or an advertising budget. Each preview sends a fixed local marker to simulate a guest token or desktop sign-in. Never put a real token in these examples. Keep them separate from the game you ship.

From `examples/ads`, start the server with Python 3.

```sh
python webgodot/mock_ads.py
```

Leave the terminal open. The server listens only on `127.0.0.1:8090`. Each preview should show **Sponsored**, **Pocket Orchard**, and **Grow a tiny garden.** Choose **Close**. Your game must still be usable.

### Web

Open `http://127.0.0.1:8090/`. The [browser example](https://github.com/blazium-games/games_docs/blob/master/examples/ads/webgodot/index.html) uses a fictional guest token to request a test pass without cookies. It renders the two lines as plain text. Press Tab and then Enter to dismiss the card with the keyboard.

### Godot

Import `webgodot/project.godot` into Godot 4.3 and run the main scene. The [script on the empty container](https://github.com/blazium-games/games_docs/blob/master/examples/ads/webgodot/Main.gd) keeps the slot hidden until it has a valid pass, an enabled placement and a matching text response.

### Unity

On Windows, copy [LocalSponsor.cs](https://github.com/blazium-games/games_docs/blob/master/examples/ads/native/LocalSponsor.cs) into the Assets folder of a test project. Use the .NET Framework compatibility level. Attach the component to an empty GameObject, enter Play mode and choose **Preview local sponsor**. The component runs in the Windows editor.

### Unreal Engine

Use a Win64 test project with C++ enabled. Follow the [module setup](https://github.com/blazium-games/games_docs/tree/master/examples/ads/native#unreal-editor-on-windows) to build and link the Windows client. In the editor's Output Log, enter `LocalSponsor.Preview`. The [editor example](https://github.com/blazium-games/games_docs/blob/master/examples/ads/native/UnrealSponsor.cpp) requests the card in the background and displays it in a window you can close.

### Test a refusal

Stop the server with Ctrl+C and restart it with `--case deny`. Run the same example again. There should be no card and no request for a creative. Then try `--case timeout`, `--case no-fill` and `--case missing-label`. Each must leave the game usable.

These examples accept only test passes. They never submit events or open sponsor links. Even the `live` test case is a fictional reply from the local server. It checks that a preview refuses a non-test pass.
