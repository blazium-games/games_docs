---
title: Export data (CSV, raw events, and scheduled copies)
sidebar_label: Export data
sidebar_position: 10
description: Take your analytics out of Blazium Games as CSV tables, scrubbed raw event archives (.jsonl.gz or Parquet), or scheduled daily copies to your own S3-compatible bucket.
---

# Export data: CSV, raw events, and scheduled copies

Your analytics belong to you. Every game on every plan can export data in three ways—without an arbitrary export count limit:

1. **CSV on every table and chart** for quick spreadsheet analysis.
2. **Asynchronous raw event exports** (`.jsonl.gz` or `.parquet`) over chosen UTC dates within your plan's history.
3. **Scheduled daily copies** delivered automatically to your own S3-compatible storage bucket.

:::caution Your responsibility for exported copies
Once analytics data leaves Blazium Games—whether through a CSV download, a raw event export, or a scheduled daily S3 copy—**you are responsible for those exported copies**, including securing them, honoring your retention commitments, and **handling player deletion requests** in your own copies and warehouses. Deleting a player's telemetry or account on Blazium Games removes rows stored inside Blazium Games, not files you have already copied to external storage.
:::

## Plan history window and expiry warnings

Every export option is available on Free, Grow, and Scale with **no arbitrary cap on how many exports you run**. Your plan only determines how far back raw events can be read:

| Plan | Raw event history |
| --- | --- |
| **Free** | 45 days |
| **Grow** | 1 year |
| **Scale** | 5 years |

When your oldest raw events are within 7 days of passing your plan's history cut-off, the **Analytics** page and the export API return a `history_warning` telling you how many events are approaching expiry so you can export them or upgrade before they roll off.

## 1. CSV exports on tables and charts

Every analytics chart and table on your project's **Analytics** page (`/edit/<game>/analytics`) and on [All analytics](https://blazium.games/dashboard/analytics) includes a **Download CSV** button.

You can also request CSV directly from the API by passing `Accept: text/csv` or `?format=csv`:

```bash
curl -sS -H "BLAZIUM_GAMES: $BLAZIUM_BEARER_TOKEN" \
  -H "Accept: text/csv" \
  "https://api.blazium.online/api/v1/private/games/<game_uid>/analytics?section=countries" \
  -o countries.csv
```

All CSV outputs escape cells per RFC 4180 and neutralize spreadsheet formula triggers (`=`, `+`, `-`, `@`, tab, CR).

## 2. Asynchronous raw event exports

Raw exports package matching rows from `game_analytics_events` for the UTC date range you pick (within your plan's history) into a compressed archive stored in private object storage with an expiring signed download link.

### Supported formats

- **`jsonl.gz`** (default): GZIP-compressed newline-delimited JSON. Easy to stream with `gzip -dc`, `jq`, DuckDB, Python, or Node.
- **`parquet`**: Apache Parquet v1 columnar binary file for BigQuery, Snowflake, DuckDB, Polars, or Spark.

### Privacy and PII scrubbing

Before a single row is written to an archive, Blazium Games scrubs direct personal identifiers:

- **Removed:** IP addresses, raw device fingerprints, account IDs (`user_id`, `account_id`, `player_id`), and any matching nested keys inside event `properties` or `context`.
- **Kept:** Event metadata (`event_id`, `event`, `build_id`, `app_version`, `build_channel`, `origin`, `anonymous`, `os_name`, `arch`, `locale`, `screen_size`, `window_size`, `renderer`, `seconds`, `ms`, `session_id`, `client_time`, `created_at`), scrubbed `properties`, and a **per-game `install_hash`** (a keyed HMAC unique to your game so you can measure retention and crash-free installs without correlating players across different games).

### API endpoints

| Method & Path | Purpose |
| --- | --- |
| `POST /api/v1/private/games/{id}/analytics/exports` | Queue an async raw export (`from`, `to`, `format`, optional `event`, `build_id`, `origin`). Returns `202 Accepted` with the job metadata. |
| `GET /api/v1/private/games/{id}/analytics/exports` | List recent export jobs, `history_warning`, and whether you can manage scheduled copies. |
| `GET /api/v1/private/games/{id}/analytics/exports/{export_uid}` | Poll job status (`queued`, `running`, `done`, `failed`, `expired`) and retrieve a fresh expiring download URL once `done`. |
| `GET /api/v1/private/games/{id}/analytics/exports/{export_uid}/download` | Download the archive directly with your auth token. |

## 3. Scheduled daily S3-compatible copies

Instead of manually kicking off exports, you can configure a daily background job that writes one scrubbed archive per UTC day to your own S3-compatible bucket (AWS S3, Cloudflare R2, DigitalOcean Spaces, Backblaze B2, or Google Cloud Storage S3 interoperability).

Configure it on your project's **Analytics** page under **Raw exports & scheduled copies** or through the API:

- `GET /api/v1/private/games/{id}/analytics/export-schedule`
- `PUT /api/v1/private/games/{id}/analytics/export-schedule`
- `DELETE /api/v1/private/games/{id}/analytics/export-schedule`

### Security guarantees

- **Encrypted at rest, write-only credentials:** Your access key ID and secret access key are sealed with authenticated encryption at rest and are **never returned** in any API response (only a 4-character `access_key_hint` is shown). Give Blazium Games an IAM credential restricted strictly to `s3:PutObject` on your target bucket/prefix—Blazium Games never lists, reads, or deletes objects in your bucket.
- **Strict SSRF refusal:** Endpoints must be public `https://` URLs. Blazium Games refuses HTTP URLs, embedded credentials, loopback/private/link-local/cloud-metadata IP ranges, and any internal or Blazium-owned hostnames both when saving the schedule and again when dialing the resolved IP address, with redirects disabled.

## 4. Team permissions

By default, **report-only team members (`reports` role) cannot start raw exports or download raw event archives**. Only the project owner (or an editor/admin) can export by default.

A project owner can explicitly grant or revoke raw export permission per team member from **Analytics -> Team export permissions**, or via:

- `GET /api/v1/private/games/{id}/analytics/export-permissions`
- `PUT /api/v1/private/games/{id}/analytics/export-permissions` (`{ "grant_uid": "...", "allow_analytics_export": true }`)

## 5. Exporting from the CLI (`chauffeur`)

Use [`chauffeur analytics export`](../cli/reference/analytics.md#chauffeur-analytics-export) with a developer login token (`BLAZIUM_BEARER_TOKEN`):

```bash
# Start a compressed JSON Lines export, wait for completion, and save locally
chauffeur analytics export --game <game_uid> --from 2026-12-01 --to 2026-12-23 --wait --out events.jsonl.gz

# Queue an Apache Parquet export for one event
chauffeur analytics export --game <game_uid> --format parquet --event level_complete

# Check existing jobs or download a completed job by UID
chauffeur analytics export --game <game_uid> --list
chauffeur analytics export --game <game_uid> --job aex_123 --out events.jsonl.gz
```

## 6. Starting and checking exports from MCP

The developer MCP server exposes three tools for raw analytics exports:

- `start_analytics_export`: queues a raw export job for a game and UTC date range.
- `get_analytics_export_status`: checks a job's status (`queued`, `running`, `done`, `failed`, `expired`), row count, byte size, and expiring download metadata.
- `list_analytics_exports`: lists recent export jobs and any plan-history expiry warning.

To protect your context window and keep raw player event streams out of chat transcripts, **MCP export tools only return job status and metadata—they never return raw event rows in chat**. Download the finished archive with `chauffeur analytics export`, the **Analytics** web page, or the signed download link.
