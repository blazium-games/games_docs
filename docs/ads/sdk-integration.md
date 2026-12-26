---
title: SDK and API integration (planned)
sidebar_label: SDK and API integration
sidebar_position: 3
description: Planned HTTP API, C API calls and Blazium engine module support for requesting, showing and reporting ads.
---

# SDK and API integration (planned)

:::caution Planned
The ads API, the C API calls and the engine module support below are planned. Endpoints and names can change before launch.
:::

There are three ways to integrate, all planned:

| Way | Use it when |
|---|---|
| **HTTP API** | Any game, any engine or platform, including web, mobile and console builds. This is the base everything else uses |
| **Blazium SDK (C API)** | Your game already uses the Blazium SDK |
| **Blazium engine module** | Your game is built with the Blazium engine |

Unity, Unreal and Godot addon wrappers, and native Android, iOS and console adapters, are not planned yet. Those games can use the HTTP API.

## HTTP API

Host: `https://ads.blazium.online`. Calls carry your app key.

| Method and path | What it does |
|---|---|
| `GET /v1/apps/{app_id}/config` | Your placements, enabled formats and the kill switch. Cache it; it changes within about a minute when you edit settings |
| `POST /v1/decide` | Ask for an ad for one placement. Returns `no_fill` or an ad with a `delivery_id`, a short-lived `delivery_token`, the creative (signed URLs) and the label `Sponsored` |
| `POST /v1/events/batch` | Report what happened to ads, up to 100 events per call. Each event has an `event_id`, so retries are safe |
| `POST /v1/rewards/verify` | Later: check a rewarded-ad token on your server |

### Decide request

```json
{
  "placement": "level_end",
  "formats": ["image", "video"],
  "platform": "windows",
  "language": "en",
  "child_directed": false,
  "ads_allowed": true,
  "context": { "session_id": "random-per-run" }
}
```

Send a random session ID made fresh for each play session. Do not send names, emails, account IDs, advertising IDs or device IDs.

### Events

| Event | When |
|---|---|
| `requested` | You asked for an ad |
| `rendered` | The ad was drawn or started playing |
| `viewable` | It met the visibility rule for its format (for example, half on screen for one second for images) |
| `progress` | Audio or video reached 25%, 50%, 75% |
| `completed` | Audio or video played to the end |
| `clicked` | The player clicked or tapped it |
| `skipped`, `closed` | The player skipped or closed it |
| `error` | It could not be shown |

Only valid impressions are billed. Events after the delivery token expires (15 minutes) are ignored.

## Blazium SDK (C API)

Planned calls, in the style of the existing flat API:

| Call | What it does |
|---|---|
| `BlaziumAPI_AdsConfig()` | Returns the config JSON |
| `BlaziumAPI_AdsRequest(placement, ctx_json)` | Returns the decide result JSON, with creative files downloaded to a local cache and given as local paths |
| `BlaziumAPI_AdsReport(delivery_id, event_json)` | Queues an event |
| `BlaziumAPI_AdsFlush()` | Sends queued events now |

When the game runs from the Blazium Games app, the app does the network calls. In standalone mode, the SDK calls the API over HTTPS itself.

## Blazium engine module

Games built with the Blazium engine get the same features through the engine, plus helpers for text and image placements, audio and video playback, and measuring whether an ad is actually visible.

## Privacy and your obligations

- Blazium Ads is contextual and does not collect personal data by default. See the planned Blazium Ads section of the [Privacy Policy](../legal/privacy-policy.md).
- You are responsible for your own game's privacy policy, consent where the law requires it, and store disclosures (Google Play Data safety, Apple privacy labels). Mention that your game uses Blazium Ads.
- Set `child_directed` truthfully. Child-directed requests get no ads.
- Give players a way to turn ads off if your consent setup needs it, and send `ads_allowed: false` when they do.
