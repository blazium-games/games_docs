---
title: Events
sidebar_position: 7
description: Watch bug tickets, crashes, sales, refunds, reviews, build scans and approvals over MCP with poll, push (SSE) or a signed webhook.
---

# Events

Both MCP servers implement the [Events extension](https://modelcontextprotocol.io/extensions/events/overview) (`io.modelcontextprotocol/events`). An agent can learn that something happened without asking the same tool over and over. The server lists the extension under `capabilities.extensions` only while events are turned on. When they are off, `events/list`, `events/poll`, and `events/subscribe` are not registered and return method not found. `list_game_events`, `list_event_subscriptions`, and `revoke_event_subscription` are the tools that answer that MCP events are not turned on yet. `events/poll` requires `name`. Developer names are `analytics.first_event`, `bug.created`, `crash.created`, `sale.completed`, `refund.created`, `review.created`, `application.created`, and `build.scanned`. The names of the [alerts](../crash-reporting.md#crash-and-build-alerts) are listed only once alerts are turned on: `crash.ready`, `crash_group.created`, `crash_group.regressed`, `launch_health.dropped`, `crash_free.dropped`, `performance.regressed`, `error_group.created`, `crash_rule.matched` and `analytics.alert`.

Events carry ids and a few triage fields, never text a player wrote. Read the details with the tool named in each event's description, for example `get_bug_ticket` for `bug.created`.

`application.created` arrives when someone applies to or joins an [alpha or beta](../storefront/alpha-beta.md). It carries `game_uid`, `user_uid`, `username`, `stage` and `auto_joined`, which is true when the seat was given at once. An invite does not send it.

## Event types

| Event | Server | Arguments | Scope | Read it with |
|-------|--------|-----------|-------|--------------|
| `analytics.first_event` | developer | `game_uid`, optional `build_id` | `mcp:analytics.read` | `list_recent_events` |
| `bug.created` | developer | `game_uid` | `mcp:bugs.read` | `get_bug_ticket` |
| `crash.created` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `get_crash`, or `chauffeur crashes pull <crash_id>` |
| `crash.ready` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `get_crash`. The files of a crash arrived, or two minutes passed. Needs alerts |
| `crash_group.created` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `get_crash_group`. Needs alerts |
| `crash_group.regressed` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `get_crash_group`. Needs alerts |
| `launch_health.dropped` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `get_build_health`. Needs alerts |
| `crash_free.dropped` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `get_build_health`. Needs alerts |
| `performance.regressed` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `compare_builds`. Needs alerts |
| `error_group.created` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | `list_script_errors`. Needs alerts |
| `crash_rule.matched` | developer | `game_uid`, optional `build_id` | `mcp:crash.read` | The [crash alerts you set yourself](../crash-reporting.md#your-own-crash-alerts). Needs alerts |
| `analytics.alert` | developer | `game_uid` | `mcp:analytics.read` | `get_analytics_alerts`. An [alert about player numbers](../analytics-alerts.md) started or ended. Needs alerts |
| `sale.completed` | developer | `game_uid` | the `list_game_sales` scope | `list_game_sales` |
| `refund.created` | developer | `game_uid` | the `list_game_sales` scope | `list_game_sales` |
| `review.created` | developer | `game_uid` | `mcp:read` | `list_reviews` |
| `application.created` | developer | `game_uid` | `mcp:read` | `list_preview_applications` |
| `build.scanned` | developer | `game_uid` | `mcp:read` | `scan_status` |
| `approval.decided` | developer and player | none | `mcp:read` or `player:read` | retry the call with the same `idempotency_key` |
| `purchase.completed` | player | none | `player:read` | `get_library` |
| `friend.request` | player | none | `player:read` | `list_friends`, then `respond_friend_request` when the person asks |
| `library.game_updated` | player | optional `game_uid` | `player:read` | `check_update` |

`events/list` returns the same list with each event's arguments, payload schema and delivery modes. `game_uid` accepts a uid or a vanity name. The scope and access to the game are checked again at every poll, at subscribe, and before every webhook delivery. A project-bound key only sees its own project.

## Delivery modes

| Mode | Method | When to use it |
|------|--------|----------------|
| Poll | `events/poll` | Any client. Send `{name, arguments, cursor}`; the answer has `events`, a new `cursor`, `hasMore`, `truncated` and `nextPollMs` (10000). Send `cursor: null` the first time to start from now |
| Push | `events/stream` | Clients that keep an HTTP connection open. The answer is an SSE stream: `notifications/events/active`, then each event, a heartbeat every `heartbeatMs` (default 30 seconds, 10 to 55), and a final result after 15 minutes. Open it again with the last cursor. Five streams per token at a time |
| Webhook | `events/subscribe`, `events/unsubscribe` | A service with a public `https` URL. Blazium Games POSTs each event to it, signed |

A cursor replays at most 30 days. An older cursor, or one older than `maxAgeMs`, returns `truncated: true` and starts at the oldest event still kept. `maxEvents` is at most 100 (default 50). Each token may poll one event name 120 times a minute.

## Webhooks

`events/subscribe` takes `name`, `arguments`, `delivery: {mode: "webhook", url, secret}` and an optional `ttlMs`.

- `url` must be `https`, and its host must resolve to public addresses. The address is checked again at every connection, and redirects are not followed.
- `secret` is a [Standard Webhooks](https://www.standardwebhooks.com/) secret: `whsec_` followed by base64 of 24 to 64 random bytes. You create it; Blazium Games stores it sealed and never returns it.
- Before the first delivery to a new URL, Blazium Games POSTs `{"type": "verification", "challenge": "..."}`. Answer `200` with `{"challenge": "<the same value>"}`. A URL that already answered for your key or grant is not asked again.
- Each delivery has the headers `webhook-id`, `webhook-timestamp`, `webhook-signature` and `X-MCP-Subscription-Id`. Verify the signature with any Standard Webhooks library and reject a timestamp more than 5 minutes old.
- The subscription lasts `ttlMs`: at least 5 minutes, at most 24 hours, 1 hour by default. Call `events/subscribe` again before `refreshBefore` with the same name, arguments and URL to extend it. A new `secret` on refresh is used at once; the old one also signs for 10 more minutes.
- A failed delivery is retried 4 times within 15 minutes (after 30 seconds, 1, 2 and 4 minutes), then skipped. Ten skipped events in a row stop delivery until the next refresh. `410 Gone` and `413` are not retried.
- When access ends (the key is revoked, the scope or the game is removed), Blazium Games sends a signed `{"type": "terminated"}` and deletes the subscription.
- An account may hold 50 subscriptions.

The [MCP settings page](https://blazium.games/settings/mcp) and the game's MCP tab list every subscription with its event, game, callback host, agent and last delivery, and can revoke one. The URL path and the secret are never shown.

## Tools for the same feed

The developer server also has tools, for agents and MCP Apps views that cannot call `events/*`:

| Tool | Inputs | Notes |
|------|--------|-------|
| `list_event_subscriptions` | optional `uid` | This account's webhook subscriptions. Never returns a callback URL or a secret |
| `list_game_events` | `uid`, optional `event`, `cursor` | The same answer as `events/poll` for one game event (default `bug.created`). The first call starts from now |
| `revoke_event_subscription` | `sub_id` | Stops one subscription |

The `watch_game_events` prompt walks an agent through choosing events and a delivery mode.

A game's deploy key can read `bug.created`, `build.scanned` and `crash.created` for its own game with `chauffeur events list` and `chauffeur events tail`, which suits CI. See [Bug reports and events](../cli/reference/bugs-and-events.md#chauffeur-events).

## Errors

| Code | Meaning |
|------|---------|
| `-32601` | The method is not registered ("Method not found"). `list_game_events`, `list_event_subscriptions`, and `revoke_event_subscription` say events are not turned on |
| `-32602` | A missing or invalid argument, a callback URL that is not `https`, or a secret that is not `whsec_` |
| `-32023` | Unknown event name, game or subscription |
| `-32024` | The token lacks the scope or the game |
| `-32025` | A limit was reached (streams, polls, subscriptions, verification attempts) |
| `-32026` | The delivery mode is not supported |
| `-32027` | The callback URL could not be reached (including a host that resolves to a private address) or did not echo the verification challenge. `data.reason` says which |
