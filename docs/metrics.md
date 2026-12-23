---
title: Performance metrics
description: Send performance windows to Blazium Games and compare registered builds using sample sizes and merged histograms.
---

# Performance metrics

Use performance metrics to answer questions such as “Did frame time rise after the last release?” A window summarizes many observations. Send one window for a minute of frame measurements instead of sending every frame.

All measurements are **player-reported**. Anyone who knows the public identifiers can submit data. Blazium Games excludes these numbers from payouts and public rankings. Use the sample sizes and origin filter when you investigate a change.

## Send a window

Register the build first. Send a POST request to `https://api.blazium.online/api/v1/public/metrics` with `X-App-Id` and `X-Build-Id`. Use the build UID or its registered external ID. With an external ID, include the OS, architecture and channel to distinguish releases. Unknown builds are refused.

Ask the player for permission before collecting performance measurements. Generate a random 32-character lowercase hexadecimal window ID for every window. Generate a separate, equally random session ID when the game starts. Keep that session ID across the launch and any related crash reports. Never use an account ID, login token, email, hardware serial or file path for any field.

This example sends a gauge that summarizes four frame measurements. It uses the browser’s clock and random generator to construct the JSON. Send the request from your game or a trusted client that can set the headers.

```js
const randomId = () => crypto.randomUUID().replaceAll("-", "")
const end = Math.floor(Date.now() / 1000)
const sessionId = randomId()
const batch = {
  os: "windows",
  arch: "x86_64",
  channel: "stable",
  windows: [{
    id: randomId(),
    session_id: sessionId,
    name: "frame_time",
    type: "gauge",
    unit: "ms",
    start: end - 60,
    end,
    count: 4,
    sum: 66,
    min: 12,
    max: 21,
    scene: "harbor",
    gpu_family: "integrated",
    attributes: { difficulty: "hard" }
  }]
}
```

Use Unix seconds. A window must span at most one hour, fall within the last seven days and end no later than the server clock. A batch can contain 1–100 windows within 256 KiB. Pick the type and unit once for each metric name.

| Type | Use | Required values |
| --- | --- | --- |
| `counter` | Nonnegative increments such as items crafted | Count, sum, minimum and maximum |
| `gauge` | Observations such as memory use | Count, sum, minimum and maximum |
| `distribution` | Percentiles such as p95 frame time | All four values plus 37 histogram counts |

### Fixed distribution buckets

Use one count for each successive upper bound below. Include values equal to the upper bound. Put values above the last bound in a final overflow bucket. All 37 counts must add up to `count`. To compute a percentile across windows, Blazium Games adds each corresponding bucket first and then finds the requested rank.

```text
-1024, -128, -16, -1, 0, 0.125, 0.25, 0.5, 1, 2, 4, 8,
12, 16, 20, 24, 28, 32, 40, 48, 64, 80, 96, 128, 192, 256,
384, 512, 768, 1024, 2048, 4096, 16384, 65536, 1048576, 1000000000
```

For the four samples 12, 15, 18 and 21 milliseconds, use one count in each of the buckets ending at 12, 16, 20 and 24. Leave every other count at zero. The reported percentile is an upper bound capped at the highest observed value.

### Optional device counts

To estimate distinct installations, obtain separate opt-in and send `install_consent: true` with a random, resettable `install_id`. Use 32 lowercase hexadecimal characters. The service derives a private digest scoped to the game and retains no raw installation ID. Omit both fields if the player declines or the feature is unavailable. Those windows still contribute observations and leave the device count unchanged.

## Read the receipt

HTTP 202 means the server processed the batch. Check `rejected` for zero-based indexes, codes and reasons. `count` includes acknowledged retries. `inserted` counts new windows only. `limited` identifies attributes omitted or grouped into `other`. On temporary errors, retry with backoff using the original IDs. Resending an accepted window with its original ID does not add to totals.

Each game can use 64 metric names, eight custom attribute keys and 32 distinct values per key. Choose short lowercase labels such as `difficulty=hard`. Avoid free text. The server can group excess values into `other` and omit excess keys.

| Limit | Free | Premium | Business |
| --- | ---: | ---: | ---: |
| Windows per UTC day | 25,000 | 250,000 | 1,000,000 |
| Raw history | 7 days | 7 days | 7 days |
| Hourly and daily history | 45 days | 360 days | 5 years |

Each game is limited to 120 requests per minute. The public analytics sender limit also applies. HTTP 429 means you reached a limit. Follow `Retry-After` when supplied.

## Query your game

Use a developer login with project reporting access. An authorized developer integration uses `mcp:analytics.read`. A project deploy key starts without metrics access. The owner can PUT `{"analytics.read":true}` to `/api/v1/private/games/{game_id}/metrics/access/{key_uid}`. Send `false` to revoke access. Never include a deploy secret in a game or browser.

Use `GET /api/v1/private/games/{game_id}/metrics` to list names, types, units and last observed times. Append a suffix to that path to read the measurements.

- `/query` returns hourly or daily values.
- `/compare` compares two builds with their sample sizes.
- `/worst` returns up to 20 highest raw maxima, with session IDs and matching report references.

For a deploy key, use `/api/v1/tool/metrics` and the same suffixes. The key selects its own game. New windows enter the rollups hourly. Worst windows come from the last seven days of raw data.

Example query for a distribution named `frame_time_distribution`, grouped by scene.

```text
GET /api/v1/tool/metrics/query?metric=frame_time_distribution&statistic=p95&step=day&group_by=scene&origin=players
```

Use `from` inclusive and `to` exclusive, as ISO dates or UTC timestamps aligned to the step. The default query covers 30 calendar days. Select `hour` or `day` and choose `average`, `min`, `max`, `sum`, `count`, `p50`, `p95` or `p99`. Percentiles require a distribution. Filter or group by `build`, `scene`, `os`, `gpu_family`, `origin` or `attribute.difficulty`. The server classifies builds pinned to a live stable release as `players` and other registered builds as `internal`.

For comparisons, pass `build_a` and `build_b` as registered UIDs. The change is the second value minus the first. It remains empty until each side has at least 50 windows and 20 opted-in devices. `devices_estimated` becomes true when the bounded distinct-device sample fills. Meeting the minimum supports a descriptive comparison. It does not establish causation.

Use the returned report references to investigate [crash details](./crash-reporting.md) with appropriate project permissions.
