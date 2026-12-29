---
title: Store privacy forms
sidebar_position: 4.95
description: Copy-ready guidance for filling out Google Play Data Safety, Apple App Privacy, and Steam store disclosures for games using Blazium Games telemetry.
---

# Store privacy forms

When you ship a game on Google Play, the Apple App Store, or Steam, each storefront asks what data your game collects, whether it is linked to a user identity, and how players can delete it.

The tables below map Blazium Games' four telemetry categories (`crashes`, `errors`, `performance`, `usage`) and in-game bug reports to each storefront's form. **Only declare the categories your game turns on**—if your game leaves crash reporting or analytics off, omit those rows. If your game also uses other SDKs (ads, third-party analytics, or your own backend), include those too.

For the full field-by-field list, see [Know how your game runs](./telemetry.md#telemetry-data-field-inventory) and the [Privacy Policy](./legal/privacy-policy.md).

## Before you fill out any store form

- **Set a Privacy Policy URL** in your store listing and in `application/crash_reporter/privacy_policy_url`.
- **Keep consent enabled** (`application/analytics/require_user_consent = true` and `application/crash_reporter/require_user_consent = true`) so all four telemetry categories are optional user choices.
- **Wire up deletion** in your game's settings menu by calling `POST https://api.blazium.online/api/v1/public/telemetry/delete` with the local `install_id` followed by `Analytics.reset_install_id()`, and link players with Blazium accounts to `privacy@blazium.games`.
- **Zero tracking:** Blazium Games telemetry never sells player data, never uses hardware identifiers, and never tracks players across apps or websites for advertising.

---

## Google Play Data Safety

Use these answers in Play Console under **App content -> Data safety**:

| Form question | Recommended answer (Blazium telemetry only) |
| --- | --- |
| Does your app collect or share any of the required user data types? | **Yes** if any of `crashes`, `errors`, `performance`, `usage`, or in-game bug reports is enabled; **No** if all are disabled. |
| Is all of the user data collected by your app encrypted in transit? | **Yes** (HTTPS / TLS to `api.blazium.online` with `verify_tls = true`). |
| Do you provide a way for users to request that their data is deleted? | **Yes** — link to your privacy page explaining in-game install-ID deletion (`POST /api/v1/public/telemetry/delete`) and Blazium account deletion (`privacy@blazium.games`). |
| Is data shared with third parties (as defined by Google Play)? | **No** for Blazium Games telemetry acting as your service provider/processor (we do not sell data or use it for ads). |

### Data types by telemetry toggle

| Blazium toggle enabled | Google Play Data Type | Collected | Shared | Optional (user can opt out)? | Purpose |
| --- | --- | --- | --- | --- | --- |
| `crashes` | **App info and performance -> Crash logs** | Yes | No | Yes (consent toggle) | App functionality / Diagnostics |
| `errors` | **App info and performance -> Diagnostics** | Yes | No | Yes (consent toggle) | App functionality / Diagnostics |
| `performance` | **App info and performance -> Diagnostics** (or **Other app performance data**) | Yes | No | Yes (consent toggle) | Analytics / Diagnostics |
| `usage` (events / launch health) | **App activity -> App interactions** | Yes | No | Yes (consent toggle) | Analytics |
| `usage` (`install_health = true`) | **Device or other IDs** (random per-game resettable ID; never a hardware or advertising ID) | Yes | No | Yes (consent toggle + reset/delete) | Analytics / Fraud prevention (per-network install cap) |
| In-game bug reporter | **App info and performance -> Diagnostics** (+ **Photos and videos** only if the player opts to attach a screenshot; **Personal info -> User IDs** only if signed in) | Yes (only on submission) | No | Yes (player-initiated) | App functionality / Developer communications |

---

## Apple App Privacy (App Store Connect)

Use these answers in App Store Connect under **App Privacy**:

- **Tracking:** **No** — Blazium Games telemetry is **not** used to track users across apps or websites owned by other companies and does not access IDFA.
- **Linked to User:**
  - Select **Data Not Linked to You** when `application/analytics/anonymous = true` and players are not required to sign in for telemetry.
  - Select **Data Linked to You** for `Product Interaction` / `User ID` only if your game sends identified events (`anonymous = false`) or signed-in bug tickets tied to a Blazium account.
  - For crash data, select **Data Not Linked to You** if your game has no accounts. If players sign in to your game, select **Data Linked to You**.

### Categories by telemetry toggle

| Blazium toggle enabled | App Store Connect Category -> Data Type | Used for Tracking? | Linked to User? | Purpose |
| --- | --- | --- | --- | --- |
| `crashes` | **Diagnostics -> Crash Data** | No | No, unless your game has accounts | App Functionality |
| `errors` | **Diagnostics -> Other Diagnostic Data** | No | No | App Functionality |
| `performance` | **Diagnostics -> Performance Data** | No | No | Analytics / App Functionality |
| `usage` (standard or custom events) | **Usage Data -> Product Interaction** | No | No when `anonymous = true`; Yes if identified | Analytics |
| `usage` (`install_health = true`) | **Identifiers -> Device ID** *(note: random resettable per-game ID hashed server-side, not IDFV/IDFA)* | No | No when `anonymous = true` | Analytics |
| `crashes` with **Capture Context** or **Detect Hangs** on (iOS) | **Diagnostics -> Performance Data** | No | No, unless your game has accounts | App Functionality |
| In-game bug reporter | **User Content -> Customer Support** (and **Other Diagnostic Data** if logs attached) | No | Yes if player is signed in; No for anonymous public reports | App Functionality |

### Privacy manifest

Apple also reads a file inside the app, `PrivacyInfo.xcprivacy`. Blazium Engine 0.9.182 and newer add crash data to it when **Application → Crash Reporter → Enabled** is on. They also add performance data when **Capture Context** or **Detect Hangs** is on. Both are marked as not linked to the player and not used for tracking.

If your game has sign-in and a crash report can be matched to a player's account, turn on **Collected** and **Linked to User** for crash data under **Privacy → Collected Data** in the iOS export settings, choose a purpose there, and give the same answer in App Store Connect. The export uses your own entries as they are.

---

## Steam (Steamworks Store Page & Privacy Disclosure)

Steam does not have a fixed checkbox matrix like Google Play or Apple, but Steamworks expects your store page privacy link and in-game disclosures to accurately explain what data leaves the player's machine:

1. **Privacy Policy URL:** Add your game's privacy policy URL (or `https://blazium.games/privacy-policy` if Blazium Games is your only telemetry service) in Steamworks under **Edit Store Page -> Basic Info -> Privacy Policy**.
2. **In-game consent:** Show `TelemetryConsentDialog` (or your equivalent four-toggle UI) on first start before collecting crashes, script errors, performance metrics, or usage events, and allow reopening it from Settings with gamepad navigation (including Steam Deck).
3. **Steam Auth vs. Telemetry:** If you also use [Steam auth verification](./steam-auth.md), note clearly that Steam session verification is separate from optional telemetry—declining telemetry never blocks playing or signing in with Steam.
4. **Copy-ready disclosure snippet for your store page or privacy policy:**

> *This game offers optional, privacy-focused telemetry powered by Blazium Games (Divine Games, Inc.). On first launch and at any time in Settings, you can independently enable or disable **Crash Reports**, **Script Errors**, **Performance Metrics**, and **Usage & Launch Health**. No hardware identifiers are collected, and nothing is recorded before you choose. Turning any option off deletes unsent local reports immediately, and you can export or permanently delete stored telemetry tied to your random local installation ID from Settings at any time.*
