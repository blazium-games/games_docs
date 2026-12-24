---
title: Send events from your server
sidebar_position: 6
description: Send analytics events from a dedicated server or backend to Blazium Games with a server key.
---

# Send events from your server

A dedicated server or a backend sends events with a server key. They are marked `server`, so you can look at them alone, and they have their own limits.

Use this for things only the server knows for sure, such as the result of a match.

## 1. Make a key

1. Open your game on blazium.games and choose **Edit -> Server keys**.
2. Make a key and tick **Send reports**.
3. Copy the key. It is shown once.

An agent can do the same with the MCP tool `request_server_key` and `scopes: ["reports"]`.

Keep the key on the server. Read it from an environment variable or your secret store. Never put it in a build that players download, because anyone can take it out again.

## 2. Send an event

```bash
curl -X POST https://api.blazium.online/api/v1/server/events \
  -H "Content-Type: application/json" \
  -H "X-Server-Key: $BLAZIUM_SERVER_KEY" \
  -H "X-Build-Id: YOUR_BUILD_ID" \
  -d '{"events": [{"event": "match_end", "anonymous": true, "properties": {"mode": "ranked", "map": "harbor", "result": "win", "seconds": 412, "players": 8}}]}'
```

The key already says which game it is for. `X-App-Id` is optional, and must match the key's game if you send it. The build must be a registered build of the game, such as the build of your server.

The body and the answer are the same as in [Send your first event](./first-event.md#2-check-the-answer).

## 3. Read it

Open **Analytics**, then **Results and settings** under **Custom events**, and set **Sent by** to **Servers**.

**Players** and **Everyone** include your servers too. Send each thing from one side only. If the server sends `match_end`, the game should not.

## Rules

- A key can send 120 requests a minute, with up to 100 events each.
- [Built-in events](./events.md) and [events you registered](../custom-events.md) work without more setup. A [funnel](../progress.md#funnels) step must list the key's role as a writer.
- Do not send `boot_ok` or `crash` from a server. They describe a player's own computer.
- A key without **Send reports** gets the status 403 with code `4033`. The owner can allow it on **Server keys**. A wrong or deleted key gets 401 with code `4010`.

The same key can send crashes, bugs and performance numbers. See [Send reports from your own server](../crash-reporting.md#send-reports-from-your-own-server).
