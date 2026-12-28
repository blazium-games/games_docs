---
title: Custom events
sidebar_position: 2.95
description: Name your own analytics events, give them fields, choose what happens when an event does not fit, and read the results by day and build. See events arrive live, and why some were refused.
---

# Custom events

Blazium Games is a game publishing platform, with an infrastructure focus. Your game can send its own events, such as a finished match, and you read the results on the game's **Analytics** page under **Events**.

Custom events are on every plan. The plan only decides [how far back](./plans.md) the results go.

## Which names are accepted

| Name | Set up |
|---|---|
| `level_start`, `level_complete`, `level_fail`, `item_acquired`, `item_used`, `currency_earned`, `currency_spent`, `match_start`, `match_end`, `tutorial_step`, `ui_action`, `purchase`, `ad_event`, `error_event` | None. These names are built in |
| An [allowed event](./progress.md#funnels) | The allowed-events list names who may send it |
| Any other name | Register it first, as below |

A name is made of lowercase letters, digits, `_`, `.` and `-`, starts with a letter, and has at most 64 characters. Names that Blazium Games records itself, such as `session_start` and `login_completed`, cannot be registered. A game can register 200 events.

If your game registered such a name before it was taken, the definition stays in your list but is not used, and the page says so. `session_start` and the other launch events are stored without checking your fields. Events with a sign-in or connection name are left out, counted under **Events that did not fit**, and do not stop the rest of the request. Register the event under another name, send that name from the game, and remove the old definition.

You can also register a built-in name or an allowed event to give it typed fields. To follow players through ordered steps across any of these events, see [Ordered funnels](./analytics/funnels.md).

## Send an event

[Send events](./analytics/first-event.md) with `POST /api/v1/public/events` from the game, or with `POST /api/v1/server/events` from a dedicated server. Put the fields in `properties`:

```json
{ "events": [ { "event": "match_end", "anonymous": true, "properties": { "score": 1200, "mode": "ranked" } } ] }
```

An event has at most 32 keys and 4,096 bytes, and `properties` holds at most one more level.

## Fields

| Type | Value |
|---|---|
| `int`, `duration_ms`, `currency_cents` | A whole number |
| `float` | A number |
| `bool` | `true` or `false` |
| `string` | Text |
| `enum` | One of `enum_values` |
| `ref:item` | The ID of a [reference](./cli/reference/analytics.md) with that entity type |

A field can be `required`. A number can have a `min` and a `max`.

## When an event does not fit

Each event has one of two settings:

- **Store it and count the problem.** Nothing is lost. This is the default, also for events registered before these checks existed.
- **Refuse it.** The event is not stored, and the answer names the field. Without `partial`, one refused event refuses the whole request.

Start with the first setting. Look at **Events that did not fit**, correct the game, then change the setting. A sent field that is not registered is stored and is not a problem.

## Results

For each event you see the count and the unique devices by UTC day and by build, and how many events did not fit. For each number field you also see the count, sum, average, lowest, highest, p50, p90, p95 and p99, in total, by build and by day. A value that does not fit its field is left out of those numbers.

Results count players only. Choose another sender to see testers, your own runs, or servers.

When the numbers cannot be worked out, the page says so, and the API returns `complete: false` with a `reason`. That is not the same as 0.

## Live events

Open **Analytics**, then **Live events**, to see events a few seconds after your game sends them. The page asks for new events every five seconds while you look at it. It stops when the tab is hidden, or when you choose **Pause**.

- **Your own runs** come first and are marked: runs from the editor, debug builds that say so, and setup tests with `"editor_test": true`. Testers and servers are marked too.
- Open an event to see its fields, copy it, or show **This session only**. **Raw view** shows events as JSON.
- Filter by event, build, platform, sender, source, session, player ID and date. An anonymous event never shows a player ID, and the page never shows an IP address. Class projects show no player IDs.
- Events can be read as far back as [your plan](./plans.md) keeps history.

Send a first event from a terminal:

```bash
curl -X POST https://api.blazium.online/api/v1/public/events \
  -H "Content-Type: application/json" \
  -H "X-App-Id: <game uid>" -H "X-Build-Id: <build_id>" \
  -d '{"editor_test": true, "events": [{"event": "session_start", "anonymous": true}]}'
```

### Refused

**Refused** lists what was turned away in the last seven days: the event, the build, the reason, how often, and how to fix it. For example: `boss_killed` was refused because it is not registered. Refused crash reports, bug reports and [performance metrics](./metrics.md) are in the same list.

The example beside a reason is made up. What a player sent in a refused event is not kept. Up to 100 unknown names a day are listed by name. Further names, and names that look like an ID, are counted together without the name.

A request with an unknown app ID cannot be listed, because it names no game. The same is true for a request over the limit of its network address. The answer to such a request has the reason.

### Setup check and today

**Setup check** shows whether events arrive under your app ID and from a registered build, the last event and session, how many launches share an install ID, and which SDK and engine versions sent events. **Today by the hour** compares sessions, new players and crashes with the same hours a week ago, in UTC and without your own runs.

## Change the list

On the **Events** page you can add or change one event, or upload the whole list as a JSON file. **Download the list** gives you a file in the same form:

```json
{
  "schemas": [
    {
      "event_name": "match_end",
      "description": "A match is over",
      "enabled": true,
      "warn_only": true,
      "fields": [
        { "name": "score", "type": "int", "required": true, "min": 0 },
        { "name": "mode", "type": "enum", "enum_values": ["ranked", "casual"] }
      ],
      "aggregations": ["avg(score)", "p95(score)"]
    }
  ]
}
```

An upload replaces the whole list. The page first shows what would be added, changed and removed, and asks before it removes an event. Removing an event does not delete the events that were stored.

The last ten versions of the list are kept, with who saved them. Choose **Restore** to go back to one.

## API

These routes need a developer login. Reading needs `mcp:analytics.read` and changing needs `mcp:analytics.write`; `mcp:read` and `mcp:write` cover them too.

| Route under `/api/v1/private/games/{game}/analytics` | Use |
|---|---|
| `GET /schemas` | The list |
| `PUT /schemas` | Replace the list. `dry_run: true` returns `added`, `changed` and `removed` and saves nothing |
| `PUT /schemas/{event_name}`, `DELETE /schemas/{event_name}` | Change or remove one event |
| `GET /schemas/versions` | The last ten versions |
| `POST /schemas/versions/{uid}/restore` | Go back to a version. Takes `dry_run` |
| `GET /events`, `GET /events/{event_name}` | Results. Takes `days`, `build` and `origin` |
| `GET /refusals` | What was refused, with `message` and `fix`. Takes `days`, `build`, `origin` (default `all`) and `kind` (`event`, `crash`, `error`, `bug` or `metric`) |
| `GET /today`, `GET /setup` | Today by hour, and the setup check |

`GET /api/v1/private/games/{game}/events` lists single events, newest first. It takes `event`, `build`, `platform`, `origin`, `sent_via`, `session`, `player`, `from`, `to` and `limit` (at most 200). Here `origin` is `all` unless you set it. Send `next` from the answer as `before` to read older events. With `own_first=1` your own runs are in `own_runs`. Without `from`, a search by session, player, platform or `sent_via` covers the last seven days.

With `expect_removed`, a list of names, `PUT /schemas` returns `409` with code `4090` when it would remove any other event, and changes nothing. Restoring a version takes it too. An empty list is refused unless `delete_all` is `true`.

`origin` is `players` (default), `all`, `player`, `tester`, `developer`, `test` or `server`.

An agent uses `get_event_definitions`, `set_event_definition`, `set_event_definitions`, `restore_event_definitions` and `get_event_results`. See the [MCP reference](./mcp/reference.md). From a terminal, use [`chauffeur analytics sync`](./cli/reference/analytics.md).
