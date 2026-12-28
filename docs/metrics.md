---
title: Performance metrics
description: Send frame time, memory and other measurements from your game, and compare builds.
---

# Performance metrics

Metrics answer questions such as "is the new build slower?" Your game adds up its own measurements and sends a summary, called a **window**, about once a minute.

Anyone who knows your app ID and build ID can send windows, so treat every number as **player-reported**. Blazium Games never uses them for payouts or public rankings.

Ask the player before you collect performance data. Do not put names, emails, account IDs or file paths in any field.

## Collect them with Blazium Engine

:::note
This needs a Blazium Engine 4.8 build that lists `application/analytics/performance` in **Project Settings**. In other versions, [send the windows yourself](#send-windows).
:::

Turn on `application/analytics/enabled` and the groups you need under `application/analytics/performance`. All of them are off at first, and nothing is measured until the player accepts `performance` in the [consent dialog](./telemetry.md#blazium-engine).

| Group | Measures |
| --- | --- |
| `frame` | Frame time, frames over budget, and hitches over 50, 100 and 500 ms |
| `cpu_gpu` | Process, physics, render and GPU time |
| `rendering` | Draw calls, primitives, objects, video memory and shader compilations |
| `memory` | Memory of the process, objects and nodes |
| `network` | Peers. With ENet also ping, packet loss and traffic |
| `loading` | Time to the first frame, and how long a scene change takes |

Frames are summed up every 60 seconds and everything else every 5 minutes. Time in the background is left out. Windows wait in a file on the device, at most 1 MB, until they are sent.

Name your quality setting to compare it later, and use a filter to change or drop a batch before it is stored:

```gdscript
Analytics.set_performance_quality("high")
Analytics.set_performance_filter(func(batch):
	batch.erase("gpu_family")
	return batch)
```

Return `null` to drop the batch. Set the filter in an autoload, so that it is still there when the last batch is stored.

## Measure your own numbers

Blazium Engine from version 0.9.149, the Godot addon from version 1.7.0, the Unity package from version 2.8.0 and the Unreal plugin from version 2.7.0 have three calls for numbers of your own. They add the values up, send them every 5 minutes and try again after a failed request. The other engines [send the windows themselves](#send-windows).

| Call | Use it for |
| --- | --- |
| count | Things that add up, such as shots fired |
| gauge | A level that goes up and down, such as enemies alive |
| distribution | Anything you want percentiles of, such as a loading time |

In Blazium Engine, turn on `application/analytics/enabled` and `application/analytics/performance/custom` in **Project Settings**. Then call:

```gdscript
Analytics.set_metric_attributes({"difficulty": "hard"})
Analytics.count("shots_fired", 1, "count", {"weapon": "bow"})
Analytics.gauge("enemies_alive", 12)
Analytics.distribution("level_load_time", 840, "ms")
```

In Godot, with the `BlaziumGames` node in the scene:

```gdscript
$BlaziumGames.set_metric_attributes({"difficulty": "hard"})
$BlaziumGames.count("shots_fired", 1, "count", {"weapon": "bow"})
$BlaziumGames.gauge("enemies_alive", 12)
$BlaziumGames.distribution("level_load_time", 840, "ms")
```

In Unity:

```csharp
BlaziumAnalytics.Configure("<game_uid>", "<build_id>");
BlaziumMetrics.Enable();
BlaziumAnalytics.SetConsent(crashes: false, errors: false, performance: true, usage: true);   // after you asked the player
BlaziumMetrics.SetAttributes("{\"difficulty\":\"hard\"}");

BlaziumMetrics.Count("shots_fired", 1, "count", "{\"weapon\":\"bow\"}");
BlaziumMetrics.Gauge("enemies_alive", 12);
BlaziumMetrics.Distribution("level_load_time", 840, "ms");
```

In Unreal, also as Blueprint nodes under **Blazium > Metrics**:

```cpp
FBlaziumMetrics::Enable(TEXT("<game_uid>"), TEXT("<build_id>"));
FBlaziumApi::Get().SetConsent(TEXT("{\"crashes\":false,\"errors\":false,\"performance\":true,\"usage\":true}"));   // after you asked the player
FBlaziumMetrics::SetAttributes(TEXT("{\"difficulty\":\"hard\"}"));

FBlaziumMetrics::Count(TEXT("shots_fired"), 1, TEXT("count"), TEXT("{\"weapon\":\"bow\"}"));
FBlaziumMetrics::Gauge(TEXT("enemies_alive"), 12);
FBlaziumMetrics::Distribution(TEXT("level_load_time"), 840, TEXT("ms"));
```

- **Attributes** set once, such as the difficulty, go with every value. Use a few fixed values, up to 8 attributes for each metric.
- **Consent:** all of them follow `performance`, and a no deletes what waits on the device. Since Blazium Engine 0.9.193, `Analytics.reset_install_id()` and `Analytics.delete_my_data()` delete it as well. Blazium Engine, Unity and Unreal keep nothing before the player answers. In Godot, turn on `require_analytics_consent` for that.
- **Devices:** a comparison of two builds needs [20 devices in each](#how-sure-is-the-answer). In Godot, set `anonymous_analytics = false` to send the install ID of players who accept `usage`. Unity and Unreal send it on Android, iOS and macOS, but not on Windows and Linux.
- **Not counted?** A call returns `false`, and the Output panel, the Console or the Output Log says why.
- `flush_metrics()` in Godot and `BlaziumMetrics.Flush()` in Unity and `FBlaziumMetrics::Flush()` in Unreal send at once, which helps in a test.
- The Unity and Unreal calls do not work in a browser game.

## Send windows

Send a `POST` to `https://api.blazium.online/api/v1/public/metrics` with the same `X-App-Id` and `X-Build-Id` headers as [crash reports](./crash-reporting.md#what-your-game-needs). An unregistered build is refused.

```json
{
  "os": "windows",
  "arch": "x86_64",
  "channel": "stable",
  "session_id": "5f0c7a1e9b2d4c6f8a3e1d7b0c9f2a44",
  "gpu_family": "rtx 40",
  "scene": "harbor",
  "attributes": { "quality": "high" },
  "windows": [
    {
      "id": "0d9b1c5e7f3a42688c1de0f4a7b29356",
      "name": "frame_time",
      "type": "distribution",
      "unit": "ms",
      "start": 1766534400,
      "end": 1766534460,
      "count": 4,
      "sum": 66,
      "min": 12,
      "max": 21,
      "buckets": [[109, 1], [112, 1], [114, 1], [116, 1]]
    }
  ]
}
```

- `id` is a new random 32-character lowercase hex value for each window. Keep it when you send a window again. A repeated window is stored once.
- `session_id` is a random value for one run of the game. Send the same one in your crash report's `metadata`, and a slow window leads you to its crash. Blazium Engine adds it when the player allowed both usage data and performance data, since 0.9.193 also with **Capture Context** off. If the player allows usage data later in the same run, the number changes at that moment, and what was measured before keeps the old one.
- `start` and `end` are Unix seconds. A window covers at most one hour, is at most seven days old and cannot be in the future.
- `session_id`, `scene`, `gpu_family` and `attributes` can also be set on one window. It then ignores the batch's value.
- A batch holds up to 200 windows and 512 KiB. A batch or window can have up to 16 attributes.

| Type | Use it for | Needs |
| --- | --- | --- |
| `counter` | Things that add up, such as hitches | `count`, `sum`, `min`, `max` |
| `gauge` | A level, such as memory in use | `count`, `sum`, `min`, `max` |
| `distribution` | Anything you want percentiles of, such as frame time | The same, and `buckets` |

A metric name keeps the type and unit it was first sent with.

### Buckets

Every distribution uses the same buckets, so windows from any player and day can be added together. Send pairs of bucket index and count, and leave out empty buckets.

For a value `v` in the metric's unit:

- `v` up to 2<sup>-10</sup> goes in bucket 0
- otherwise the index is `ceil(8 * log2(v)) + 80`, up to 400
- anything above 2<sup>40</sup> goes in bucket 401

Each bucket is about 9% wide, so a percentile is accurate to about 9%.

### Count devices

To learn how many different devices an answer is based on, add an `install_id`: a random 32-character lowercase hex value that you keep on the device. Send it only if the player agreed. The service stores a scrambled number that is different in every game, never the ID. Without it, windows still count and the number of devices stays 0.

### Read the answer

The answer is `202` when the batch was read.

| Field | Meaning |
| --- | --- |
| `count` | Accepted windows, including ones you sent before |
| `inserted` | Windows stored by this request |
| `rejected` | Refused windows by `index`, each with a reason. Do not send them again |
| `limited` | Labels that were dropped or stored as `other` |

On `429` or `503`, wait and send the same windows again with the same IDs.

On `403` with code `4033`, stop sending. Windows from [school projects and child sessions](./telemetry.md#school-projects-and-child-sessions) are never stored. If your game knows that a child is playing, do not send windows. You can also mark the request with `"child_session": true`, and it is refused.

### From your own server

A dedicated server sends the same body to `/api/v1/server/metrics` with its [server key](./crash-reporting.md#send-reports-from-your-own-server). Those windows have origin `server` and their own daily allowance.

## Limits

Every plan can use every metrics report. A plan only changes how far back you can look and how many windows you can send.

| | Free | Grow | Scale |
| --- | ---: | ---: | ---: |
| History | 45 days | 1 year | 5 years |
| Hourly detail | 45 days | 45 days | 45 days |
| Single windows, for the worst list | 7 days | 7 days | 7 days |
| New windows a day | 25,000 | 250,000 | 1,000,000 |

One network address can send at most half of a game's daily windows, and 120 requests a minute.

If a plan ends, older days are hidden at once and deleted 30 days later.

A game can use 64 metric names, 8 attribute names, 32 values for each attribute, 200 scenes and 64 GPU families in 45 days. The attribute names that Blazium Engine sends by itself do not count towards the 8. Further values are stored as `other`. Use a few fixed values, such as `low`, `medium` and `high`.

## Read your metrics

New windows appear within an hour. Use one of these:

- **A developer login or MCP token** with `mcp:analytics.read`: `GET /api/v1/private/games/{game_id}/metrics`
- **A deploy key**, for CI: `GET /api/v1/tool/metrics`, which always reads the key's own game. [`chauffeur metrics`](./cli/reference/health-and-performance.md) reads the same

Add the rest of the path to either one.

| Path | Answers |
| --- | --- |
| `/metrics` | Which metrics exist, their units, when they were last seen, and the label values in use |
| `/metrics/query` | One metric over time |
| `/metrics/compare` | One metric in two builds |
| `/metrics/worst` | The 20 worst windows of today and the six days before (UTC), with their session and its crashes |

```text
GET /api/v1/tool/metrics/query?metric=frame_time&statistic=p95&group_by=scene&from=2026-12-01
GET /api/v1/tool/metrics/compare?metric=frame_time&build_a=BUILD_1&build_b=BUILD_2&scene=harbor
```

- `statistic` is `average`, `min`, `max`, `sum`, `count`, `p50`, `p75`, `p90`, `p95` or `p99`.
- `step` is `day` or `hour`. `from` and `to` are dates or RFC 3339 times. Without them you get 30 days, or one day by the hour.
- Filter with `build`, `scene`, `os`, `gpu_family`, `sent_via`, `origin` or `attributes.quality`. Group by any one of them with `group_by`.
- To compare versions of the graphics driver, group by `attributes.gpu_driver`. Blazium Engine 0.9.155 or newer sends it when you turn on `application/analytics/performance/gpu_driver` and the player accepted performance metrics in the engine's consent window. It is off by default. The list of the worst windows never shows it, and you cannot filter that list by it.
- Without an `origin` you get players and testers. Your own editor and debug runs, setup tests and servers are left out. Use `origin=all` to include them. The origins are the same as for [crash reports](./crash-reporting.md#who-sent-a-report).

### How sure is the answer?

Every measurement comes with its number of `windows`, `samples` and `devices`. Above 64 devices the number is an estimate, and `devices_estimated` is true.

A comparison needs 20 devices and 50 windows in both builds. Below that, `verdict` is `not_enough_data` and no change is given. Otherwise it is `higher`, `lower`, or `no_clear_change` for a change under 10%. It tells you that the numbers differ, not why: the builds may have been played on different devices.
