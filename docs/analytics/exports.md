---
title: Export your data
sidebar_label: Export data
sidebar_position: 10
description: Download tables as CSV, or make a file of every event of your game.
---

# Export your data

You can take the numbers of your game with you. All of them are on every plan, and there is no limit on how many exports you make. The plan only decides how far back the events go.

| | What you get | Where |
|---|---|---|
| CSV | One table or chart, for a spreadsheet | **Download CSV** next to the table |
| Raw export | One file with every single event of the days you choose | **Analytics -> Raw exports** |
| Daily copy | One file for each day, in storage that you own | Not turned on yet |

:::caution[You are responsible for your copies]
Every copy that you make is yours to look after. When a player asks for deletion, delete their events there too. Deleting a player's data on Blazium Games does not reach your copies.
:::

Class projects cannot export events.

You and the owner of the game both have to accept the [developer terms](../developer-mode.md) of December 27, 2026 first. Until then an export answers `4106`.

## How far back

| Plan | Events |
|---|---|
| Free | 45 days |
| Grow | 1 year |
| Scale | 5 years |

A week before your oldest events reach that limit, the page tells you, so that you can save them first. If you ask for older days, the file starts at the first day your plan keeps and is marked as limited by the plan.

## Make a file of events

1. Open your game's **Analytics** page and choose **Raw exports**.
2. Choose the days (UTC) and the format. You can name one event to get only that one.
3. Choose **Start export**. The file is made in the background, and the link appears in the list.

You can download the file for 24 hours. After that we delete it, and you can make it again. Up to five exports of a game can wait or run at the same time.

| Format | Good for |
|---|---|
| `jsonl.gz` | Scripts, DuckDB, `jq`. One event on each line |
| `parquet` | BigQuery, Snowflake, DuckDB, Spark, Polars |

### What is in an event

| Field | |
|---|---|
| `event_id`, `game_uid`, `event` | Which event |
| `occurred_at`, `received_at` | When it happened and when it arrived, in UTC |
| `build_id`, `app_version`, `engine_version`, `sdk_name`, `sdk_version` | Which version sent it |
| `install_hash` | Tells the installations of this game apart. The same player has another value in every other game |
| `session_id` | The random identifier of the play session |
| `anonymous`, `origin`, `source` | Whether the player was signed in, if it came from a player or from your own tests, and where the game ran |
| `platform`, `os_version`, `arch`, `country`, `language` | The device and the country, if they are stored for your game |
| `config_version` | The remote config the player had |
| `payload` | The fields your game sent |

An export never holds an IP address, an account or a device fingerprint. Fields in the payload with a name such as `user_id`, `email` or `device_id` are left out. We cannot recognize personal data that your game puts in a field with another name, so do not send any.

## Get a copy every day

:::note[Not turned on yet]
Daily copies are not turned on yet. Until then the page does not offer them, and the routes answer that they are not turned on. You can already make a file of events yourself.
:::

A daily copy writes one file with the events of the day before to your own storage. It works with every storage that speaks S3, such as AWS S3, Cloudflare R2, DigitalOcean Spaces or Backblaze B2. Only the owner and managers of the game can set it up.

1. Make a key that may only write, for AWS that is `s3:PutObject`, and only for the bucket or folder you want to use.
2. Enter the address, region, bucket and key under **Daily copy to your own storage**.
3. Choose **Save daily copy**. With **Also copy the events you already have** it starts with the oldest day your plan keeps.

- The address must be a public `https://` address.
- We store the key encrypted and never show it again. **Delete the copy and its keys** removes it.
- When the account that set up the copy is deleted, the copy stops and its key is removed.
- If your storage does not answer, the last error is shown on the page and the day is tried again.

## Who may export

The owner and managers can export. People who only read reports cannot, until the owner allows it for each person under **Who may export**. They still cannot see or change the daily copy.

## Command line

```bash
# Make a file, wait for it and save it
chauffeur analytics export --game <game_uid> --from 2026-12-01 --to 2026-12-23 --format jsonl.gz --out events.jsonl.gz

# See earlier exports, or save one of them
chauffeur analytics export --game <game_uid> --list
chauffeur analytics export --game <game_uid> --job <export_uid> --out events.jsonl.gz
```

See [`chauffeur analytics export`](../cli/reference/analytics.md#chauffeur-analytics-export).

## Ask an agent

`start_analytics_export`, `get_analytics_export_status` and `list_analytics_exports` of the [developer MCP server](../mcp/reference.md) make and list exports. The answer has the state, the size and a private link that works for 15 minutes. The events themselves never appear in the chat.

## API

Send the requests with your developer sign-in. All paths start with `/api/v1/private/games/{game_id}/analytics`.

| Request | What it does |
|---|---|
| `POST /exports` | Starts an export: `from`, `to`, `format`, optional `event`, `build_id`, `origin`. Answers `202` |
| `GET /exports` | The latest exports, and a warning when events will soon be deleted |
| `GET /exports/{export_uid}` | The state, and a download link once it is `done` |
| `GET /exports/{export_uid}/download` | The file |
| `GET`, `PUT`, `DELETE /export-schedule` | The daily copy. Not turned on yet |
| `GET`, `PUT /export-permissions` | Who may export. Only for the owner |
