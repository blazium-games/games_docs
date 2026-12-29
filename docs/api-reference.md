---
title: Public API reference
sidebar_position: 2.95
description: The OpenAPI description of the public Blazium Games API, how to authenticate, the response envelope, error codes, rate limits, and the endpoints it covers.
---

# Public API reference

Blazium Games is a game publishing platform, with an infrastructure focus. The public API at `https://api.blazium.online` serves the catalog, the editor asset library, signed-out downloads, game telemetry, and build registration.

## OpenAPI description

The public endpoints, and the routes for a game's analytics, are described in OpenAPI 3.1:

- JSON: [https://api.blazium.online/api/v1/public/openapi.json](https://api.blazium.online/api/v1/public/openapi.json)
- YAML: [https://api.blazium.online/api/v1/public/openapi.yaml](https://api.blazium.online/api/v1/public/openapi.yaml)

Load either into Swagger UI, Redocly, Postman, or a client generator. The document is also linked from the [API catalog](./discovery.md#developer-discovery) as `service-desc`.

The analytics routes (`/api/v1/private/analytics` and `/api/v1/private/games/{game_id}/analytics`) take a developer sign-in or a developer key with `mcp:analytics.read`. Saving, changing or deleting a funnel needs `mcp:analytics.write`. A deploy key cannot use them. Most other signed-in account routes (`/api/v1/private/...`) are used by the website and the MCP servers and are not part of the document. Agents should use the [developer](./mcp/index.md) or [player](./mcp/player.md) MCP server instead.

Game chat isn't part of this API either. It is IRC at `irc.blazium.online`; see [Chat](./chat/index.md). Chat tokens are managed in Settings > Chat or with the player MCP chat tools, and the [client developer reference](./chat/client-developers.md) covers sign-in, capabilities, tags, and numerics.

## Authentication

Most public routes need no credentials. The rest take a header:

| Scheme | Header | Used by |
|---|---|---|
| Player key or player OAuth token | `Authorization: Bearer ...` (or the `BLAZIUM_GAMES` header) | Optional on the [editor asset library](./editor-asset-library.md). Needs `player:read`. |
| Deploy key | `X-Access-Token` and `X-Secret-Key` | Build registration. See [Deploy builds](./deploy.md). |
| Game id | `X-App-Id` and `X-Build-Id` | Crash, event and bug report ingest. Neither value is a secret. See [Crash reporting](./crash-reporting.md). |
| Steam auth key | `Authorization: Bearer ...` | The `server` routes of [Steam auth verification](./steam-auth.md), from your own servers. |
| Scoped game token | `Authorization: Bearer ...` | The [Scripted API](./scripted-api.md#tokens), a game's lobby routes, and [launch events that count for the store](./crash-reporting.md#launches-that-count-for-the-store). A short-lived token for one game and one audience, which the SDK or the web player requests for the signed-in player. Refused everywhere else. |

Player keys start with `bgames_play_` and are created at [blazium.games/settings/mcp](https://blazium.games/settings/mcp). Player OAuth tokens come from `https://mcp.blazium.games/.well-known/oauth-authorization-server/player`. See [Player MCP](./mcp/player.md).

Credentials are always headers. These routes never read cookies.

## Responses

Answers use the Blazium envelope:

```json
{ "success": true, "data": { } }
```

```json
{ "success": false, "error": { "code": 4040, "message": "File not found" } }
```

Some errors add a top-level `data` object. A download that needs a sign-in or a purchase, for example, adds `browse_url` and the price.

The editor asset library is the exception. Its successful answers are the raw objects the Godot and Blazium editors parse, with no envelope. Its errors still use the envelope.

### Common error codes

| Code | HTTP | Meaning |
|---|---|---|
| `4001` | 401 | Sign in to download (or sign in and buy). |
| `4023` | 402 | Buy this game to download it. |
| `4031` | 403 | The token lacks the scope this route needs (`player:read`). |
| `4033` | 403 | This kind of token can't use this route. |
| `4040` | 404 | Not found, or not public. |
| `4099` | 409 | The file is still being virus-scanned. |
| `4130` | 413 | Too many events or metadata keys in one request. |
| `5030` | 503 | The download link couldn't be signed. Try again. |

An invalid or expired token returns `401`. It is never treated as anonymous.

Codes `4300` to `4399` come from the [Scripted API](./scripted-api.md) at `sapi.blazium.online`, and pass through unchanged when the website, chauffeur or MCP reach it for you. The [Scripted API reference](./scripted-api-reference.md#error-codes) lists each one.

## Rate limits

Unless a row says otherwise, these limits are per IP address, per minute. Past a limit the answer is `429`.

| Routes | Limit |
|---|---|
| Asset library browsing (`configure`, `asset`, `asset/{asset_id}`) | 300 |
| Asset library download | 60 |
| Signed-out downloads (`/downloads/{file_uid}` and its `/redirect` route) | 60 shared across both routes and all files |
| Public browser player display (`GET /games/{game_id}/web-player`) | 60 |
| Signed-out browser play sessions (`POST /games/{game_id}/web-player/session`) | 60 |
| OpenAPI document | 120 |
| Press kit zip | 30 |
| Events (`POST /api/v1/public/events`) | 300, and 200,000 events a day per game |
| Crash reports (`POST /api/v1/public/crashes`) | 60 per game, and 20 an hour and 100 a day per IP address for a game |
| Metrics (`POST /api/v1/public/metrics`) | 120, and a [daily number of windows](./metrics.md#limits) per game |
| Bug reports (`POST /api/v1/public/bugs`) | 10 a day per IP address for a game, and 100 a day per game |
| Script errors (`POST /api/v1/public/errors`) | 60, and a [daily number of entries](./script-errors.md#limits) per game |
| Reports with a server key (`/api/v1/server/crashes`, `/events`, `/metrics`, `/errors`, `/bugs`) | 120 per key |

Shelves, tags, the sitemap, mods and tools, and press kits also have overall limits across all callers.

## CORS

The asset library, signed-out downloads, and the OpenAPI document allow any origin (`Access-Control-Allow-Origin: *`), without credentials. A browser tool on any site can call them.

## Endpoints

| Method and path | What it does |
|---|---|
| `GET /health`, `GET /ready` | Liveness and readiness. |
| `GET /api/v1/public/openapi.json`, `.yaml` | The OpenAPI document. |
| `GET /api/v1/public/asset-library/configure` | Editor categories and sign-in details. |
| `GET /api/v1/public/asset-library/asset` | Search editor packages. |
| `GET /api/v1/public/asset-library/asset/{asset_id}` | One editor package. |
| `GET /api/v1/public/asset-library/asset/{asset_id}/download` | Redirect to the package zip. |
| `GET /api/v1/public/downloads/{file_uid}` | A signed link for a file, without an account, when [anonymous downloads](./anonymous-downloads.md) are on. |
| `GET /api/v1/public/downloads/{file_uid}/redirect` | The same, answered with a redirect. |
| `GET /api/v1/public/search` | Catalog search. See [Listings](./listings.md). |
| `GET /api/v1/public/shelves/{kind}` | A home page shelf, such as `new`, `browser_playable`, or `tonight`. `limit` is 1 to 24. See [Shelves](./listings.md#shelves). |
| `GET /api/v1/public/tags/popular` | The most used tags. |
| `GET /api/v1/public/sitemap` | Indexable listings and developers. |
| `GET /api/v1/public/articles` | Blog posts, newest first. `limit` is 1 to 50 (default 20). `q` matches the title or description. See [Blog posts](#blog-posts). |
| `GET /api/v1/public/articles/{slug}` | One post with its markdown body. |
| `GET /api/v1/public/articles/{slug}/comments` | A post's comments. |
| `GET /api/v1/public/store-rules` | Price limits and fees. |
| `GET /api/v1/public/games/{game_id}` | A listing. |
| `GET /api/v1/public/games/{game_id}/reviews` | Its reviews. |
| `GET /api/v1/public/games/{game_id}/relations` | Its parent, dependencies, and similar titles. |
| `GET /api/v1/public/games/{game_id}/children` | Its mods and tools. |
| `GET /api/v1/public/games/{game_id}/press`, `/press.zip` | Its [press kit](./press-kit.md). |
| `GET /api/v1/public/games/{game_id}/files/{file_uid}/provenance` | Where a build file came from, and its scan state. |
| `GET /api/v1/public/user/{user_id}/games/{game_id}/files` | A listing's public files. |
| `POST /api/v1/public/crashes` | Send a crash report. |
| `POST /api/v1/public/events` | Send game events. |
| `POST /api/v1/public/metrics` | Send [performance metrics](./metrics.md). |
| `POST /api/v1/public/errors` | Send [script errors](./script-errors.md) that did not end the game. |
| `POST /api/v1/public/bugs` | File a bug report without signing in. See [In-game bug reporter](./bug-reporter.md#file-a-report-without-signing-in). |
| `POST /api/v1/server/crashes`, `/events`, `/metrics`, `/errors`, `/bugs` | The same reports from a dedicated server, with a server key in `X-Server-Key`. See [Crash reporting](./crash-reporting.md#send-reports-from-your-own-server). |
| `POST /api/v1/tool/upload/build` | Register a build with a deploy key. |
| `POST /api/v1/oauth/token` | Exchange a project's sign-in code, or refresh that access token. See [Sign in with a project's application](./project-oauth.md). |
| `GET /api/v1/oauth/userinfo` | The claims a player agreed to share. Accepts only an access token from the row above. |
| `POST /api/v1/steam/{game_uid}/auth`, `/refresh` | Trade a Steam session ticket for a session token, or refresh one. See [Steam auth verification](./steam-auth.md). |
| `POST /api/v1/steam/{game_uid}/server/verify`, `/server/revoke` | Check or revoke session tokens with the game's Steam auth key. |
| `GET /api/v1/steam/{game_uid}/server/ownership/{steam_id}` | Ask whether a Steam account owns the game, with the Steam auth key. |
| `POST /api/v1/steam/{game_uid}/tokens` | A Steam session whose Steam account is linked to a Blazium account asks for a short-lived `sapi`, `lobby`, or `server` token. See [Sign-in without the launcher](./standalone-sign-in.md). |
| `GET /api/v1/public/games/{game_id}/providers` | The sign-in methods, web origins, and return links the sign-in page uses for a game, and the game's name. |
| `POST /api/v1/public/token/refresh` | Renew a session. A renewed session ends the short-lived tokens made with the old one. |
| `POST /api/v1/private/games/{game_uid}/tokens` | A short-lived `sapi`, `lobby`, or `server` token for one game, for a signed-in player. |
| `POST /api/v1/private/irc/token` | A ten minute password for the Blazium IRC server, for a signed-in player with a username. |
| `POST /api/v1/server/verify-player` | A dedicated server or backend trades a player's `server` token for who they are. Send the game's server key in `X-Server-Key`. A token works once. |
| `GET /api/v1/private/games/{game_uid}/sign-in-stats` | Counts of sign-ins opened, pending, and finished per day and method, for the game's team. |

The sign-in service (`login.blazium.online`) has its own calls for a game that cannot hold a websocket: `POST /api/v1/session`, `GET /api/v1/session/{cid}`, and `DELETE /api/v1/session/{cid}`. See [Sign-in without the launcher](./standalone-sign-in.md#the-http-calls).

## Blog posts

Posts are written in the [games_articles](https://github.com/blazium-games/games_articles) repository and published to the CDN when a change merges. The API reads that catalog and caches it for about two minutes.

Each post has `slug`, `title`, `description`, `date`, `cover`, and `author`. `title` is the whole headline as one sentence. A post whose headline has two lines also has `title_line2`, the second line, so a page can set the lines apart. `title_line2` and `author` are left out when a post has none. The post at `/api/v1/public/articles/{slug}` adds the markdown body.

On [blazium.games/blog](https://blazium.games/blog), every second-level heading in a post has an anchor, so `/blog/{slug}#section-name` links to one section. The anchor is the heading in lowercase with everything except letters, digits, and spaces removed, and the words joined by hyphens. A heading that repeats gets `-2`, `-3`, and so on. Editing a heading changes its anchor, so link to a heading only when its wording is settled.

The same posts are in the [RSS feed](https://cdn.blazium.online/articles/rss.xml) (`application/rss+xml`, titles joined into one sentence). Every page on blazium.games links to the feed with a `rel=alternate` tag, so feed readers find it from any page.

File uploads go to `uploader.blazium.online` and are described in [Deploy builds](./deploy.md) and the [chauffeur CLI](./cli/index.md).
