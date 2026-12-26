---
title: Level report
sidebar_position: 5
description: See where players complete, fail, retry, and stop across every level in your game, compare two builds side by side, and export CSV.
---

# Level report

The **Level report** shows how players move through your levels: where they finish quickly, where they need several tries, and where they stop playing and never come back.

Open **Analytics → Levels** (`/edit/<game>/analytics/levels`) on the website, view the summary in Blazium Hub's Developer Dashboard, call the API directly, or ask an AI agent with `get_level_report`.

Every plan includes the Level report. Your plan sets how far back you can read: 45 days on Free, 1 year on Grow, and 5 years on Scale. See [Free, Grow, and Scale](../plans.md).

## Events to send

The report is built from three built-in progression events. You do not need to register a custom schema first.

| Event | When to send | Required | Useful optional fields |
|---|---|---|---|
| `level_start` | A player begins a level | `level` | `world`, `stage`, `attempt` |
| `level_complete` | A player finishes a level | `level` | `attempt`, `seconds`, `score`, `world`, `stage` |
| `level_fail` | A player fails or quits a level | `level` | `attempt`, `seconds`, `score`, `reason`, `world`, `stage` |

See [Event list](./events.md#level_start) for Godot, browser, Unity, Unreal, and HTTP examples.

### Attempts on the device or on the service

If your SDK sends `attempt` (1-based try count on the device), the Level report uses that number directly. When `attempt` is omitted, Blazium Games computes attempts to win on the server from each player's `level_start` and `level_fail` events before each `level_complete`, resetting cleanly after a win so replays count their own tries.

## What each column shows

- **Order of first play**: levels are ordered by median player progression order (which level players reach first, second, third, and so on), with earliest play time as tie-breaker.
- **Started, completed, failed**: distinct players who sent `level_start`, `level_complete`, or `level_fail` for that level in the selected window.
- **Stopped (never came back)**: distinct players who started or failed the level, never completed it, and recorded no later level events on any other level.
- **Largest drop-off highlights**: the top levels ranked by players stopped (with exact player counts behind each highlight) sit at the top of the report so difficulty spikes stand out immediately.
- **Win share and drop-off share**: always carry exact numerator and denominator player counts. Percentages stay hidden (`low_sample: true`) until at least 20 players attempt a level so small samples never mislead.
- **Time to win**: average, median, minimum, and maximum `seconds` on `level_complete`.
- **Score spread**: `min`, `p25`, `p50`, `p75`, `max`, and average `score` on `level_complete`.

## Level names and pictures

Event payloads carry the level identifier (for example `cinder_spire`). To show friendly display names and thumbnails in the Level report, sync Analytics References with `entity_type: "level"` and matching `entity_id` values via `PUT /api/v1/private/games/{game_id}/analytics/references`:

```json
{
  "references": [
    {
      "entity_type": "level",
      "entity_id": "cinder_spire",
      "name": "Cinder Spire",
      "category": "Act 2",
      "image_url": "https://cdn.example.com/levels/cinder-spire.png"
    }
  ]
}
```

Only public `https://` image URLs are accepted and displayed.

## Filters, build comparison, and CSV export

- **Filters**: date range (`from` / `to` or `days`, UTC), `build`, `country` (2-letter ISO code), `platform`, `world`, `source` for where the game ran (`player` (the launcher or an exported game), `web` (a browser) or `server`), and `origin` (`players` by default, which leaves out developer and test runs).
- **Compare two builds side by side**: pass both `build` (baseline) and `compare_build` (for example after a balance patch) to compare win share, drop-off, average attempts, and median time to win per level with exact percentage-point deltas.
- **CSV export**: click **Export CSV** on the website, or send `Accept: text/csv` (or `?format=csv`) to the API endpoint.

## API and MCP

- **HTTP API**: `GET /api/v1/private/games/{game_id}/analytics/levels` (requires a developer session or token with `mcp:analytics.read`; project contributors and reviewers with report access can also read it).
- **MCP tool**: `get_level_report` (`mcp:analytics.read`). Supports `uid`, `from`, `to`, `days`, `build`, `compare_build`, `country`, `platform`, `world`, and `origin`. See the [MCP reference](../mcp/reference.md).
