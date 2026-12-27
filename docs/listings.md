---
title: Listings and search
sidebar_position: 2
description: Listing types, who can see draft and owner pages, parent games for tools, mods and plugins, taxonomy fields, community tags, the listing check that must pass before a page goes public, build scan states, similar titles, links to other stores, and how players and agents search the catalog.
---

# Listings and search

A public listing has to describe the game well enough for players and agents to find it and to know what they are installing. You fill in the taxonomy on the **Listing** tab of the edit page (or with the `update_game_taxonomy` MCP tool), and the listing check tells you what is still missing.

Creating listings needs [developer mode](./developer-mode.md). Adult content and the generative AI disclosure follow the [content rules](./content-rules.md), and [SEO and indexing](./seo-and-indexing.md) covers what search engines see. A new listing starts as a `draft` with `indexable` on, unless it is created with `indexable: false`. It can't become public until the checks below pass.

## Publishing with a team

The owner can publish from **Launch** once the checklist passes. When an admin chooses **Launch now**, schedules a launch or changes its time, the owner gets a request by default. Wait for approval, then repeat the same action with the same details. The page stays as it was while the request is pending. For an existing schedule, the previous date still applies.

By default, a game [linked to a school class](./schools.md#control-link-only-sharing) also follows this approval process when an admin selects **Link only**. The class lead can turn the rule off. A pending request leaves the existing page alone. After approval, select **Link only** on **Launch** and submit it again. Approval for a link cannot make the page public.

Only the owner can change **Admins can publish without asking** on **Launch**. This setting applies to website admins. See [team permissions](./storefront/team-and-keys.md) and [MCP approvals](./mcp/approvals.md).

## Listing types

Pick the type on the **Settings** tab of the edit page, or pass `asset_type` to `create_game` or `update_game`.

| Type | What it is | Parent game |
|---|---|---|
| `game` | A game | None |
| `application` | Standalone software, such as a launcher or music tool | Optional |
| `tool` | A tool or utility for one game, such as a level editor or save manager | Required to go public |
| `mod` | Changes a game's content | Required to go public |
| `plugin` | Extends a game or engine without changing its content | Required to go public |
| `game_asset` | Art, audio or other content for making games | None |
| `dev_asset` | Code, shaders, plugins for engines and other development assets | None |
| `rom` | A standalone title, published and shown with games | None |
| `screensaver` | A Windows screensaver (`.scr`). The launcher runs it full screen, opens its settings, and can set it as your screensaver | None |
| `live_wallpaper` | A Windows live wallpaper (`.exe`) that runs behind your desktop icons. The launcher runs it and can stop it | None |

A screensaver or live wallpaper is a zip with its `.scr` or `.exe` file at the top level. The launcher picks that file as the launch file. Unsigned programs can trigger a virus-scan false positive. When that happens, the rejected upload shows the file name, the signature name, and the file's SHA256. Blazium staff can approve that exact file by its SHA256, and the same file then passes the scan. A change to the file means a new SHA256, so it is scanned again.

## Visibility

Every new project starts as a draft. Launch it on the **Launch** tab of the edit page, which also has the listing check, the release date and who can open the page before launch. Agents pass `visibility` to `create_game` or `update_game`.

For projects outside a class, these settings decide who can open the page.

| Visibility | Who can open the store page |
|---|---|
| `draft` | You and the project's admins who accepted their invite |
| `owner` | You and the project's admins who accepted their invite. The site calls it **Team only** |
| `invisible` | Anyone with the link. It stays out of search, browse and the sitemap |
| `public` | Everyone. It needs the [listing check](#listing-check) to pass |

Draft and owner pages show a notice saying who can see them, ask search engines not to index them, and can't be bought. Visitors without access get the same response as for a missing page.

**Class projects.** Students on the [assigned team](./class-enrollment.md#work-on-your-team-project) and their teachers can open the private page without becoming project admins. The owner can [enable a browser build](./schools.md#let-the-class-play-a-browser-build) while keeping the page private. [Downloading a desktop build](./unreal-course.md#play-and-mark-a-desktop-build) has separate rules.

### Schedule a release

To go public at a set date and time, open the **Launch** tab, choose the date and time in your own time zone, and click **Schedule launch**. Agents use the `schedule_release` MCP tool. The page goes public by itself within about a minute of that time.

- The time can be up to one year ahead. You can move or cancel it until then, and launching by hand ends the schedule.
- You can schedule an unfinished page. The [listing check](#listing-check) runs again at the release time, together with the owner's verified email and the daily limit on new public pages.
- If something is missing at that time, the page stays as it is, the Launch tab says what stopped it, and the owner gets one email. The release is tried again every minute for 24 hours, so a virus scan that finishes late still releases. After that the schedule is removed.
- The owner gets an email when the page goes public.
- The release date in the [press kit](./press-kit.md) is only text. It does not release anything.
- A scheduled release makes the page public. It does not move a build to stable: [promote the version](./storefront/builds-and-reports.md) you want players to get first.

`GET /api/v1/private/games/{uid}/release` returns `visibility`, `release_at`, `release_error` and the listing check. `PUT` to the same path takes `{"release_at": "2027-01-15T17:00:00Z"}`, or `null` to cancel. The time needs an offset. A time that is missing its offset, in the past or more than a year ahead, or a page that is already public, returns `4276`.

## Parent games, tools, mods and plugins

Tools, mods and plugins name the game they are for; applications may. The parent is either a game, an application or a ROM on Blazium Games, or an external game with a name and an `https://` link. Set it on the **Settings** tab, or with `parent` on `create_game` and `update_game` (`{"game": "uid-or-vanity"}` or `{"external_name": "...", "external_url": "https://..."}`). A parent that isn't a game, an application or a ROM, the listing itself, an external parent without an https link, or another developer's listing that isn't public returns `4233`. Changing the type to one without a parent drops it. A game, application or ROM that still has a public child can't be deleted, removed with its owner's account, or changed into a tool, mod or plugin (`4233`). When the listing check hides that parent, its public children are hidden at the same time.

The parent's store page shows public children in two rows, each item marked **From the developer** (the parent's owner or admins) or **Community**; the full lists split them into **From the developer** and **From the community**:

- **Tools and utilities**: tools and applications. The full list is at `/<game>/tools`.
- **Mods and plugins**: mods and plugins. The full list is at `/<game>/mods`.

The child's page links back under **For**. `GET https://api.blazium.online/api/v1/public/games/{uid}/children?kind=mods` (or `tools`, or empty for both) lists children with `same_creator`, and the listing's `has_mods` and `has_tools` say whether there are any. The player MCP `list_game_addons` tool reads the same list.

### Mod settings

Mods and plugins can add install details, shown on their store page under **Install**: an `install_path` relative to the game folder (for example `mods/my-mod`, no absolute paths or `..`), a `loader` slug such as `bepinex`, and markdown `instructions` up to 8000 characters. Fill them in on the **Mod settings** tab or with the `set_mod_settings` MCP tool. Invalid values return `4234`.

You can also say which versions of the parent game the mod was made for, with **Made for game version, from** and **To** on the same tab (`game_min_version` and `game_max_version`). Both are optional and take digits and dots, such as `1.2`. The store page shows them under **Made for**, and [Works with](#works-with) checks them against the game's current build. Choosing another parent game clears both. When the parent is a game elsewhere, the page shows the versions but nothing checks them.

How a game made with Blazium Engine or Godot loads a mod is on [Mods for your game](./mods.md).

## Taxonomy

| Field | Values |
|---|---|
| `genres` | Up to 3 of: action, adventure, arcade, card, casual, fighting, horror, idle, management, platformer, puzzle, racing, rhythm, roguelike, rpg, sandbox, shooter, simulation, sports, stealth, strategy, survival, tower-defense, visual-novel, educational, tool, utility, other |
| `tags` | 3 to 20 free lowercase slugs up to 32 characters, for example `co-op` or `pixel-art`. Spaces and underscores become dashes |
| `tone` | Optional. Up to 3 of: cozy, dark, funny, relaxing, tense, wholesome, weird, serious, chaotic. This is the vibe of the game, used by browse and search. It is not required to go public |
| `inputs` | keyboard_mouse, gamepad, touch, vr, motion |
| `content_warnings` | violence, gore, sexual, nudity, language, drugs, gambling, horror, flashing_lights |
| `engines` | Up to 5 engine slugs, for example `blazium` or `godot` |
| `session_bucket` | How long one sitting usually lasts: `15m`, `30m`, `1h`, `3h`, or `endless` |
| `net` | `offline`, `local`, `online`, or `local_online` |
| `players_min`, `players_max` | 1 when multiplayer is off. When multiplayer is on, each is 1 to 64 and the maximum is at least the minimum |
| `authorship` | `human`, `human_agent`, or `agent_heavy`. See [Made with](#made-with) |
| `authorship_credit` | Optional credit line, up to 120 characters |
| `ai_uses` | Parts made with generative AI: art, audio, code, text, voice, runtime. See [Generative AI disclosure](./content-rules.md#generative-ai-disclosure) |
| `ai_use_note` | Optional. What AI was used for, in your words, up to 500 characters |

A value outside these lists returns `4071`.

The tags field on the Listing tab suggests popular tags as you type. `GET https://api.blazium.online/api/v1/public/tags/popular?prefix=co&limit=20` returns the most used tags on public, non-adult listings (up to 50), with a count for each.

## Community tags

Players who own a game and have played it for at least an hour can suggest up to 5 tags for it, from the store page or with the player MCP `suggest_tag` tool. A tag appears under **Players say** on the store page once 3 players suggest it, up to 10 tags, most suggested first. With no public tags, the page says how to add one. Tags you already set yourself aren't repeated. The item market is omitted until inventory is on and the game has an item definition.

You can hide any suggested tag on the **Player tags** tab of the edit page or with the `hide_community_tag` MCP tool, and show it again later. Hiding keeps the votes. Search matches community tags along with your own.

Playtime comes from the play-time heartbeat of the launcher and the game. It will move to playtime verified by the Blazium SDK once that ships.

## Made with

The **Made with** field says who made the game, shown as a label on the store page and in search results:

| Value | Label |
|---|---|
| `human` | Made by people |
| `human_agent` | People with AI agents |
| `agent_heavy` | Mostly AI agents |

It is optional and never affects ranking. `authorship_credit` adds a short plain-text credit, for example "Art by Sam, code with Cursor". Players can filter search by it.

## Listing check

Changing a page to `public` runs the listing check. If anything in the errors column is missing, the change is refused with HTTP 422, code `4225`, and the full report under `data.lint`. Warnings never block.

| Check | Applies to | Level |
|---|---|---|
| At least 3 tags | all | error |
| At least 1 genre, a session length, a player count, a network mode, and at least 1 input | games and ROMs | error |
| At least 1 engine | mods, plugins, game assets, dev assets | error |
| A parent game. On a public page the parent is public, and is a game, an application or a ROM | tools, mods, plugins | error |
| A sexual or nudity content warning | adult pages | error |
| At least 4 gallery images | all | error |
| A cover image (1024x576 to 2048x1152, 16:9) and a thumbnail (960x540 to 1920x1080, 16:9). An image over the limit can be scaled with `chauffeur media cover cover.png --fit` | all | error |
| At least one build that passed the virus scan | all | error |
| A tagline of at least 50 characters | all | error |
| A description of at least 50 characters | all | error |
| Similar titles | all | warning |
| A minimum of 1 player when the page has the `singleplayer` tag | games and ROMs | warning |

Run it any time from the Listing tab, with `GET /api/v1/private/games/{uid}/lint`, or with the `validate_listing` tool.

Pages that were already public on September 28, 2026 have a 30-day grace period. When it ends, a page that still fails the check is switched to `invisible` (reachable by link, left out of search). While a page is public, a save that would leave it failing the listing check is refused. That includes a taxonomy edit that fixes one field and clears another, deleting a gallery image that would leave fewer than 4, and deleting the last build that passed the virus scan.

## Similar titles

List up to 10 public games, applications, or ROMs that players of yours would also like, most similar first. They show on your store page and feed recommendations. A title that isn't public, or your own game, returns `4072`.

## Other stores

If the game is also sold elsewhere, link its pages there and the store page lists them under **Also on**. Add them on the **Links** tab of the edit page (**Other stores**), or with the `get_store_links` and `set_store_links` MCP tools. Saving replaces every link; leave a store empty to remove it.

Each link must be an `https://` link on that store's own site, one per store:

| Store | `platform` | Links on |
|---|---|---|
| Steam | `steam` | store.steampowered.com |
| GOG | `gog` | gog.com |
| Epic Games Store | `epic` | store.epicgames.com |
| itch.io | `itch` | a game page on a creator subdomain, such as `you.itch.io/game` |
| Humble Store | `humble` | humblebundle.com |
| Microsoft Store | `microsoft` | xbox.com, apps.microsoft.com, or a microsoft.com store or product page |
| PlayStation Store | `playstation` | store.playstation.com |
| Nintendo eShop | `nintendo` | www or store on nintendo.com and Nintendo's regional sites |
| App Store | `apple` | apps.apple.com |
| Google Play | `google_play` | play.google.com |
| Game Jolt | `gamejolt` | gamejolt.com |

A link on another site, an `http://` link, a second link for the same store, or a link over 255 characters returns `4238`. Links are kept without the part after `#`.

`GET /api/v1/private/games/{uid}/store-links` returns the links and every supported store with its allowed hosts; `PUT` the same path with `{"store_links": [{"platform": "steam", "url": "https://..."}]}` to replace them (an empty list clears them). Public listings return them as `store_links`, each with `platform`, `label`, and `url`.

## Dependencies, compatibility and license

These are set over the developer MCP (`declare_dependency`, `declare_engine_compat`, `declare_license`; see the [reference](./mcp/reference.md#dependencies-compatibility-and-license)).

- **Dependencies** link your listing to other public listings: it `uses` an asset pack or plugin, `supports` a game or tool (for mods and plugins), or was `made_with` a tool. Your page shows them under **Uses**, and the other listing shows yours under **Used by**. Up to 50 links.
- **Engine compatibility** lists up to 10 engine version ranges, each with an optional renderer and platform. A `max_version` of `4.3` covers `4.3.x`. The store page shows them as **Works with**.
- **License kind** is one of `cc0`, `cc-by`, `cc-by-sa`, `paid`, `source-available`, or `proprietary`, shown as **License**.

## Works with

A mod that `supports` a game is checked against that game's current builds. The check compares the mod's engine compatibility ranges with each build's `engine_version` (set with `chauffeur build --engine-version` or `engine_version` in build.yml), per platform.

| Status | Meaning |
|---|---|
| `compatible` | The build's engine version is inside one of the mod's ranges |
| `incompatible` | The mod has ranges for this engine and platform, and none cover the build |
| `unknown` | The build has no engine version, or the mod has no range for this engine or platform |

When the mod says [which versions of its parent game](#mod-settings) it was made for, the version of that game's build is checked as well:

| The version of the build | Status |
|---|---|
| Outside the versions the mod names | `incompatible` |
| One of the versions the mod names | `compatible`, unless the engine check says `incompatible` |
| Not a number, such as a commit hash | `unknown`, unless the engine check says `incompatible` |

An upper version of `1.4` also covers `1.4.1` and later 1.4 versions. A suffix such as `-beta` in the version of a build is ignored. Other games that the mod supports are checked by engine only. `reason` says what decided the status: `engine` or `game_version`. The check only informs. It never blocks a download.

A game's overall status is the worst across its platforms. The mod's store page shows it for each supported game's stable build, and `GET /api/v1/public/games/{uid}` returns it as `mod_compat`. The mod's developers can see the stable and beta builds per platform with the MCP `mod_compat` tool or `GET /api/v1/private/games/{uid}/mod-compat`.

## Bundle check

Every uploaded build records a SHA-256 for each file inside its zip. The bundle check compares the files of 1 KB or more in one of your builds against the files of asset packs (game and dev assets) on the store, so you can confirm you have the right to ship what you bundled. It never blocks anything and players never see it.

| Status | Meaning |
|---|---|
| `owned` | The pack is yours |
| `licensed` | You bought a license for it, or it is `cc0` |
| `attribution` | It is `cc-by` or `cc-by-sa`: credit the author |
| `unlicensed` | No license on record. Buy one, or remove the files |

Open **Symbols and bundle check** under a build on the Builds tab, or use the MCP `bundle_check` tool. Each match lists up to 5 of your file paths.

## Launch health

Games that send the [standard events](./crash-reporting.md#standard-events) get a launch health band for each build, recomputed every hour:

| Band | Store label | Rule |
|---|---|---|
| `excellent` | Launches reliably | At least 98% of devices sent `boot_ok`, at most 1% crashed before it, and at least 99% never crashed |
| `healthy` | Launches well | At least 93% `boot_ok`, at most 3% crash on boot, at least 97% never crashed |
| `mixed` | Mixed launch reports | At least 80% `boot_ok`, at most 10% crash on boot, at least 90% never crashed |
| `problematic` | Launch problems reported | Below mixed |
| `unrated` | Not enough launch data | Too few launches to say, see below |

There are two bands, with the same rules:

- **Your band** counts every installation that sent events in the last 30 days, and needs 20 of them. Anyone can send those events, so only you see this band, for each build on the Builds tab. It goes back to `unrated` about two days after the last of a build's launches is more than 30 days old.
- **The public band** counts only [signed-in players who hold the game](./crash-reporting.md#launches-that-count-for-the-store). The store page, search and shelves use this band. Each version needs 20 such players, on all platforms together. There is no time limit: every stored launch counts, and we store launches for five years. Until the newest stable version has its 20 players, the store keeps the band of the last stable version that had them. A game without such a version is `unrated`. A version you rolled back does not count, and deleting a version does not remove its band. An unrated game keeps its normal place in search, and is not on the shelves that need a good band.

The Builds tab shows each build's band, distinct device count and the share of counted devices that had no crash in the last 30 days. **Limited sample** means a counting limit affected the result. Each game can count up to five new installations per network address in 24 hours. The MCP `get_build_health` tool also returns the raw counts, the median session length, and `public_band` with `verified_players` for each build.

## Shelves

The home page is built from shelves. Every shelf only takes public listings with a clean stable download (for the player's OS when one is given) from a verified owner, and never shows adult listings. Shelves without their own order change order daily.

| Shelf | What qualifies | Order |
|---|---|---|
| `featured` (Featured) | Games and ROMs with a thumbnail and a newest stable build whose public band is `excellent` or `healthy` | Daily |
| `new` (New releases) | Games, applications, and ROMs published in the last 30 days | Newest first |
| `recently_updated` (Recently updated) | Games, applications, and ROMs | Newest clean stable upload first |
| `made_with_blazium` (Made with Blazium) | Games, applications, and ROMs that list the Blazium engine in [Made with](#made-with) | Daily |
| `in_development` (In development) | Games and ROMs with the status `development`, `prototype`, `alpha`, or `beta`. Alpha and beta are a [listing stage](./storefront/alpha-beta.md) | Daily |
| `browser_playable` (Play in your browser) | Games and ROMs with a clean stable `web` build | Daily |
| `community` (From the community) | Games, applications, and ROMs with reviews in the last 90 days or [community tags](#community-tags) | Most reviews and tags first |
| `tools_and_assets` (Tools, mods & assets) | Tools, mods, plugins, game assets and dev assets | Daily |
| `tonight` (Something for tonight) | Games and ROMs with a 15-minute session length and a newest stable build rated `excellent` or `healthy` | Daily |
| `unheard_of` (Unheard of) | Games, applications, and ROMs published in the last 60 days that pass the listing check and that fewer than 50 accounts have downloaded or played. Launch events have no effect | Daily |

`GET https://api.blazium.online/api/v1/public/shelves/{shelf}?os=windows&limit=12` returns a shelf without sign-in, and the player MCP `get_shelf` tool reads it. `limit` is 1 to 24 (default 12). An unknown shelf is a `404`, and a `limit` outside 1 to 24 is a `400`.

Each listing on a shelf has its `uid`, `name`, `asset_type`, `status`, `tagline`, `vanity_name`, `thumbnail`, `price_cents`, `session_bucket`, `authorship`, launch `health`, the developer's `username` and `creator_avatar`, and four play fields: `has_browser_build` (a clean stable `web` build), `has_downloads` (a clean non-web build), `web_play_requires` (`sign_in` when a signed-out visitor must sign in, `none` when anyone can play, or empty with no browser build), and `has_browser_demo` (a demo build is set for the browser player).

## Build scans

Every uploaded file is virus-scanned before it can be downloaded. The scan state shows on the store page next to each download, with the file's SHA-256 checksum, and on the Builds tab of the edit page.

| State | Meaning |
|---|---|
| `clean` | Passed the scan and can be downloaded |
| `scanning` | Waiting for or in the scan |
| `infected` | The scanner found a threat; the file was removed |
| `error` | The scan failed; the file was removed. Upload it again |

The Builds tab also lists files removed in the last 30 days because their scan didn't pass, with the scanner's findings. Only clean files count as a platform in search, and agents can only install clean files.

## Search

`GET https://api.blazium.online/api/v1/public/search` needs no sign-in. The [Browse](https://blazium.games/browse) page and the player MCP `search_catalog` tool use it.

List filters take several values, comma-separated or with the parameter repeated. A listing matches a filter if it has any of its values, and it has to match every filter you give. The `exclude_` filters leave out listings that have any of their values, and win over the matching include. Unknown values are ignored.

On [Browse](https://blazium.games/browse) each filter is a group of checkboxes: tick values to show only listings with any of them, or tick **hide** to leave them out. Content warnings only have **hide**.

| Parameter | Notes |
|---|---|
| `q` (or `search`) | Free text across name, tagline, and description |
| `asset_type` (or `type`) | List of `game`, `application`, `tool`, `mod`, `plugin`, `game_asset`, `dev_asset`, `rom`, `screensaver`, `live_wallpaper` |
| `genres`, `tags`, `tone` | Lists. `tags` also matches community tags |
| `ai_uses` | List. Only listings that disclose generative AI for any of them |
| `session_bucket`, `net`, `authorship` | Lists. `authorship` is `human`, `human_agent`, or `agent_heavy`; it filters only and never changes ranking |
| `os` | List. Only games with a clean build for any of these platforms |
| `exclude_types`, `exclude_genres`, `exclude_tone`, `exclude_tags` | Lists. `exclude_tags` also checks community tags |
| `exclude_warnings` | List of content warnings |
| `exclude_ai_uses` | List. Leaves out listings that disclose generative AI for any of them |
| `players` | Only games that support this many players |
| `arch` | With `os`, only builds for this architecture |
| `engine` | Listings made with this engine (`engines`) or declaring compatibility with it |
| `engine_version`, `renderer` | Only listings whose declared compatibility covers this version or renderer |
| `license` | One license kind |
| `sort` | `relevance` (default, best match): listings with launch problems last, then the best text and tag match, then newest. `newest` or `updated` sort by date. Any other value means `relevance` |
| `page`, `page_size` | `page_size` is 1 to 50, default 20 |

Each result also has `creator_avatar` and the same play fields as [shelves](#shelves): `has_browser_build`, `has_downloads`, `web_play_requires`, and `has_browser_demo`.

Adult listings are left out unless the signed-in player turned on adult content (see [Content rules](./content-rules.md#adult-content)).

Each result has the listing fields, `engines`, `license_kind`, `authorship`, `adult`, `content_warnings`, `ai_uses`, `health` (the launch health band), `scan` (the best scan state across the game's files), `platforms` (clean builds only), `score`, and `matched_tags`.

`GET /api/v1/public/games/{uid}` returns one listing with its taxonomy, made-with fields, `ai_uses`, `ai_use_note`, `website_url`, `wiki_url`, `trailer_url`, `latest_changelog` (the newest build notes), `community_tags`, `adult`, `indexable`, `parent`, `has_mods` and `has_tools`, launch health, editions (`skus`), license kind, engine compatibility, dependencies (`relations.uses` and `relations.used_by`), `mod_compat` for mods, `mod_settings` for mods and plugins, `store_links` (see [Other stores](#other-stores)), files, scan states, checksums, similar titles, and newest changelog. `GET /api/v1/public/games/{uid}/relations` returns just the dependencies, license kind, and compatibility.
