---
title: Ordered funnels
sidebar_position: 5.5
description: Follow players or sessions through up to 10 ordered steps, measure drop-off and time between steps, compare builds, and export CSV.
---

# Ordered funnels

Ordered funnels follow individual players or sessions through a sequence of up to 10 events, so you can see where players drop off and how long each step takes.

Funnels are included on **every plan** (including Free), with no limit on the number of saved funnels. Your plan only sets [how far back](../plans.md) a query can look: 45 days on Free, 1 year on Grow, and 5 years on Scale.

## Ready-made funnels

Every game comes with two built-in funnels under **Analytics → Funnels**:

- **First session** (`builtin:first_session`): `session_start` → `boot_ok` → `first_input` → `tutorial_step` → `level_complete` (strict order, 24-hour window, counting unique players).
- **Store to first play** (`builtin:store_to_play`): `store_visit` → `download` → `first_play` (strict order, 7-day window).
  - **Linkage honesty:** Store page visits are recorded by anonymous browser session and cannot be linked to individual players or downloads. Signed-in downloads are strictly linked in order to signed-in first play; anonymous visits, anonymous downloads, and anonymous plays are reported separately as unlinked period totals, never fabricated into fake conversion rates.

## Custom funnels

You can build and save custom funnels with **2 to 10 ordered steps** on the **Analytics → Funnels** page, through MCP, or with `chauffeur analytics funnels`:

- **Step event and filters:** Choose any built-in event, allowed event, or custom event. Each step can add up to 10 property filters (`eq`, `neq`, `contains`, `gt`, `gte`, `lt`, `lte`, `exists`), such as `mode = ranked` or `score >= 100`.
- **Order mode:**
  - **Strict order (`strict`, default):** Step *k* only counts when the same player (or session) performed step 1, then step 2, ..., then step *k* in timestamp order. A player who performs step 2 before step 1 does **not** count.
  - **Any order (`any`):** Step *k* counts when the player completed steps 1 through *k* within the conversion window regardless of order.
- **Conversion window (`window_seconds`):** Maximum time allowed between step 1 and step *k* (from `0` for the full query period up to 90 days).
- **Counting unit (`count_unit`):** Count unique **players** (install ID / player ID) or **sessions**.

## Reading the numbers

Every conversion and drop-off rate includes **both the percentage and its exact numerator and denominator**, so small sample sizes are always clear:

- **Step conversion:** Players reaching step *k* divided by players who reached step *k - 1*.
- **Overall conversion:** Players reaching step *k* divided by players who entered step 1.
- **Drop-off:** Players who reached step *k - 1* but did not reach step *k* within the window.
- **Biggest drop:** Highlights the single step transition with the highest drop-off rate.
- **Time between steps:** Median and average seconds from the previous step, plus median seconds from step 1.

## Filters, breakdowns, build comparison, and CSV

You can filter any funnel query by **date range** (UTC), **origin** (`players`, `all`, `tester`, `developer`, `server`), **build**, **country**, **platform**, **first build** (`first_build`), or where the game ran (`source`: `player` (the launcher or an exported game), `web` (a browser) or `server`). **From the store to the first play** has no `source`, because store visits happen before the game runs.

- **Player group (`segment`):** Follow only the players of one [saved group](./player-groups.md). A step with too few players of the group is hidden, not 0. **Store to first play** and the comparison of two builds have no group.
- **Breakdown (`breakdown`):** Split the funnel by `build`, `country`, `platform`, or `first_build` to compare conversion across segments.
- **Side-by-side build comparison (`compare_builds`):** Pick two builds to view per-step counts, conversion rates, and percentage-point (`pp`) deltas side by side.
- **CSV export:** Download results from the Funnels page, send `Accept: text/csv` (or `format: "csv"`) to the query endpoint, or run `chauffeur analytics funnels query --csv`.

## Allowed events (legacy `/funnels` endpoints)

The older `/api/v1/private/games/{game}/funnels` route, `progress.yml`'s `funnels:` section, and the `get_funnels` / `set_funnels` MCP tools manage your game's list of **allowed events** and which writers (`client`, `game_server`, `private_server`, `scripted_lobby`, `scripted_api`) may record them. Those routes and tool names continue to work unchanged and are available on the **Free** plan too. See [Progress and allowed events](../progress.md#funnels).

## API, MCP, and CLI

### REST API

Routes under `/api/v1/private/games/{game}/analytics/funnels` (developer login; `mcp:analytics.read` for reads/queries, `mcp:analytics.write` for writes) and `/api/v1/tool/analytics/funnels` (deploy key):

| Method and path | Purpose |
|---|---|
| `GET /funnels` | List built-in funnels, saved funnels, allowed events, and plan history window |
| `POST /funnels` | Create a saved custom funnel (2 to 10 steps) |
| `GET /funnels/{uid}` | Read one built-in or saved funnel definition |
| `PUT /funnels/{uid}` | Update a saved custom funnel |
| `DELETE /funnels/{uid}` | Delete a saved custom funnel (stored events are kept) |
| `POST /funnels/query` | Run a saved, built-in, or ad-hoc funnel query (`Accept: text/csv` for CSV) |

### MCP tools

An agent can use `list_funnels`, `query_funnel`, `create_funnel`, and `delete_funnel`. See the [MCP reference](../mcp/reference.md).

### CLI

Run [`chauffeur analytics funnels`](../cli/reference/analytics.md#chauffeur-analytics-funnels) from a terminal or CI:

```bash
chauffeur analytics funnels list
chauffeur analytics funnels query --funnel builtin:first_session --from 2026-12-01 --breakdown platform
chauffeur analytics funnels query --funnel builtin:first_session --compare-builds 1.1.0,1.2.0 --csv --out funnel.csv
chauffeur analytics funnels create --name "Onboarding" --step session_start --step tutorial_step --step level_complete:world=1
```
