---
title: In-game bug reporter
sidebar_position: 5.2
description: Let a game file a bug with a Blazium login or a Steam session, and deliver it to your webhooks.
---

# In-game bug reporter

The reporter is off until you turn it on for that game. A Blazium Engine game files an in-game report with `BlaziumGames.report_bug`. That singleton is not the Godot addon node. A licensed Blazium player can still file a ticket from the store with `report_bug`. The in-game route is only available when the reporter is on. For how bug reports fit alongside crashes, script errors, performance metrics, and player consent, see [Know how your game runs](./telemetry.md).

## Turn it on

On the listing's **Edit -> Webhooks** tab (under **In-game bug reporter**), or with `set_bug_reporter`:

- `enabled`
- `daily_cap`, from 1 to 10000, default 10. The store route and the in-game route share this cap, per game and per reporter.
- up to five `https` webhook URLs. A sixth is rejected. `http://127.0.0.1` is accepted only for a local receiver.

The first time the reporter is turned on, that game gets its own signing key. It is returned once, in the reply to that save, so copy it into your receiver then. Reading the settings later (`get_bug_reporter` or the tab) never returns it. **Refresh signing key** (`refresh_signing_key`) replaces only that game's key and returns the new key once. A signature from one game does not verify another game's webhook or screenshot.

`get_bug_reporter` needs `mcp:bugs.read`. `set_bug_reporter` and `update_bug_ticket` need `mcp:bugs.write`. `mcp:crash.read` does not cover these.

## File a report from the game

`POST /api/v1/games/{game_uid}/bugs` accepts a Blazium player JWT or a Steam session for that same game. The body is multipart:

| Field | Limit |
|---|---|
| `message` | required, 4000 characters |
| `client_version`, `os`, `arch`, `build_id` | optional. `build_id` is the fallback when `X-Build-Id` is absent |
| `log` | 512 KiB. The service redacts a SteamID64, `discord_id`, a bearer token, an API key, an email address, and a session cookie before the log is stored. The text is stored with the ticket and is not put in the webhook |
| `screenshot` | one PNG, JPEG, or WebP, up to 32 MiB, stored at the size the game sent |

Send `X-App-Id` and `X-Build-Id` with the report, the same headers crash ingest uses. `X-App-Id` is the game uid and must match the path. `X-Build-Id` is that game's build uid or its registered version. The signed webhook JSON and the Discord embed include `app_id` and `build_id` next to the version.

Over the daily cap returns code `4291`.

The Godot plugin's `report_bug`, the Unity package's `ReportBug`, and the Unreal plugin's `ReportBug` always send the in-game report. An empty build id, log, or screenshot path leaves that part out. On the native library, `ReportInGameBug` sends every field and `ReportBug` sends the log without a build id or screenshot. On the engine, `report_ingame_bug` is the in-game call and `Blazium.report_bug` is the short store-style report (message, OS, architecture) that the launcher uses. A screenshot path has to sit under the game's user directory, and the read stops at 32 MiB. They send the Blazium JWT, or the Steam session from `sign_in_with_steam_ticket`, and they do not link Steamworks. See [Engines](./engines.md).

## File a report without signing in

`POST /api/v1/public/bugs` takes a report from a player who is not signed in. The player does not enter a code. Send `X-App-Id` and `X-Build-Id`, as for a [crash report](./crash-reporting.md#what-your-game-needs). The reporter must be on for the game. The body is JSON, or a multipart form with files:

| Field | Limit |
|---|---|
| `message` | required, 4000 characters |
| `client_version`, `os`, `arch`, `channel` | optional. Send `os`, `arch` and `channel` when `X-Build-Id` is an `external_id` |
| `log` | 512 KiB, as text in JSON or as a file. Redacted as above |
| `screenshot` | one PNG, JPEG, or WebP, up to 2 MiB, only in a form |

The ticket has no reporter account, so the player gets no notice when you close it. The report cannot carry a contact email. Each network address can file 10 a day for a game. These tickets have their own share of the game's allowance, 100 a day and 300 open at once, so a flood of them cannot stop signed-in players from reporting. Over a limit returns `4291` or `4290`.

A dedicated server sends the same body to `POST /api/v1/server/bugs` with a [server key](./crash-reporting.md#send-reports-from-your-own-server).

Every ticket has an [`origin`](./crash-reporting.md#who-sent-a-report): `player`, `tester`, `developer`, `test` or `server`.

## From the browser player

A player of the browser build can report a bug from the **Report a bug** tab in the player (see [Browser player](./web-player.md#report-a-bug-from-the-player)). The tab appears only when the reporter is on for the game. It uses the play session, so it needs no Blazium login: signed-in and anonymous players can both report.

The ticket goes through the same checks as an in-game report: the 4000-character message, the 512 KiB log, the per-game limits, the redaction of tokens and email addresses, and the webhooks. What differs:

- The ticket has `source` `web_player`, `os` `web`, the build, and the engine and browser the page reported. `play_session` identifies the play session.
- The log is the game's console output, with the page's tokens removed.
- The screenshot is capped at 2 MiB.
- An anonymous report has no reporter account. `contact_email` is set only if the player typed one, and only you and our staff can see it. You can reply to a signed-in reporter, or to that email.
- Anonymous reports are limited to 3 per network address per game per day, one per play session every 5 minutes, and the usual per-game limits still apply. A daily cap per reporter does not apply to them.

`list_bug_tickets`, `get_bug_ticket`, `get_bug_log`, and `chauffeur bugs` return these tickets with the extra fields.

## Webhooks

A new report is delivered to every URL. Each URL is posted up to three times with the same signed body, and a 2xx stops the retries. The settings response includes `last_delivery` for each URL: the time, the HTTP status or error, and whether it succeeded.

- A Discord webhook (`https://discord.com/api/webhooks/` or `https://discordapp.com/api/webhooks/`) gets an embed with the game, ticket id, version, and whether a log or screenshot exists. The file is not attached.
- Any other URL gets JSON. The header `X-Blazium-Signature-256` signs it; see [Check a webhook signature](./crash-reporting.md#check-a-webhook-signature). The body has a time-limited `screenshot_url` when there is an image.

The screenshot URL is signed the same way Spaces signs a private object: base64 HMAC-SHA1 over `GET\n\n\n{expires}\n/{path}`, carried as `Expires` and `Signature`. Your service checks that signature with this game's key and can download the image without a Blazium login. Refreshing the key invalidates older signatures for that game only.

## Notices

When a ticket is marked `fixed` or `unidentified`, the player who filed it can read it from `GET /api/v1/games/{game_uid}/bugs/notices` and acknowledge it with `POST .../notices/ack`. `fixed` means the bug was fixed. `unidentified` means the report could not be pinned down, and it does not say the bug was fixed. A `closed` ticket stays silent in the game. A stable build's changelog uses the same pull: `GET /api/v1/games/{game_uid}/patch/notices` and `POST .../patch/notices/ack`. See [Deploy builds](./deploy.md).

## On the website

A developer triages tickets at `/edit/<game>/bugs` and sets `open`, `fixed`, `unidentified`, or `closed`. A player reads their own reports, including closed ones, at `/bugs`. The player cannot change status.

## From MCP and chauffeur

`list_bug_tickets` returns 50 tickets a page. Follow `next_page`. `origin` filters by who sent them. `get_bug_ticket` reads one. `request_bug_screenshot` returns a one-hour link, not the image. `get_bug_log` returns at most 16 KiB; call it again with `next_offset` until that field is absent.

An agent that should hear about new tickets can use the MCP [Events](./mcp/events.md) feed instead of a webhook: `bug.created` for the game, by poll, stream, or its own signed webhook. The event carries the ticket id and triage fields only, never the player's message. Hosts that support MCP Apps show the tickets in the bugs view, where a click sets the status.

`chauffeur bugs` lists the same tickets with the game's deploy key. `chauffeur bugs screenshot`, `chauffeur bugs log`, and `chauffeur bugs pull` save the files. The deploy key cannot change status. `chauffeur bugs pull --with-crash` also saves the dump, log and stack trace of the crash linked to a ticket; see [Pulling crashes with chauffeur](./crash-reporting.md#pulling-crashes-with-chauffeur).
