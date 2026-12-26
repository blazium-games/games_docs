---
title: Discovery files
sidebar_position: 2.7
description: The files machines read to crawl, trust, and find Blazium Games, and the files this site does not publish.
---

# Discovery files

Blazium Games is a game publishing platform, with an infrastructure focus. The files below tell crawlers, browsers, and agents where the public site, the docs, the APIs, and the MCP servers are.

`llms.txt` is a curated map for agents. It is not a search-ranking file, and publishing it does not grant crawl rights. Google does not use it for ranking. Crawlers follow `robots.txt` and the sitemaps. Share titles for each public page are on [SEO and indexing](./seo-and-indexing.md).

## Crawl

| URL | What it says |
|---|---|
| `https://blazium.games/robots.txt` | One group for `*` and the known AI crawlers, with `Allow: /`. Disallows the signed-in routes `/settings`, `/login`, `/signup`, `/setup`, `/logout`, `/password`, `/library`, `/friends`, `/redeem`, `/purchase`, `/approve`, `/dashboard`, `/edit`, and `/new`. Home, browse, the desktop app, support, the legal pages, `llms.txt`, `humans.txt`, and the sitemap stay allowed. |
| `https://<you>.blazium.games/robots.txt` | Allows the public developer site and disallows `/<game>/embed`. |
| `https://blazium.games/sitemap.xml` | The platform's public pages (including `/blog` and each published post), every developer profile with an indexable listing, and every indexable store page. |
| `https://blazium.games/blog` | The blog. Posts are also at `GET https://api.blazium.online/api/v1/public/articles` and `GET https://api.blazium.online/api/v1/public/articles/{slug}`, and in [the RSS file](https://cdn.blazium.online/articles/rss.xml). |
| `https://<you>.blazium.games/sitemap.xml` | That developer's profile, and their indexable store pages and press pages. |

## Trust

`https://blazium.games/.well-known/security.txt` is the vulnerability contact for the publishing platform (RFC 9116):

- Contact: `mailto:support@blazium.games`
- Contact: [https://github.com/blazium-games/support/security/advisories/new](https://github.com/blazium-games/support/security/advisories/new)
- Policy: [https://github.com/blazium-games/support/security/policy](https://github.com/blazium-games/support/security/policy)
- Canonical: `https://blazium.games/.well-known/security.txt`
- Preferred languages: `en`
- **Expires: `2027-09-29T00:00:00.000Z`.** Renew this date before it passes. Clients are expected to ignore an expired file.

The same contact is in the [security policy](https://github.com/blazium-games/support/blob/master/SECURITY.md). Developer sites do not serve this file.

Also published:

- [Privacy Policy](https://blazium.games/privacy-policy), [Terms of Service](https://blazium.games/terms-of-service), and [Permissions](https://blazium.games/permissions)
- [GitHub](https://blazium.games/github-api-disclosure), [X](https://blazium.games/x-api-disclosure), and [Discord](https://blazium.games/discord-api-disclosure) API disclosures
- [Subprocessors](https://blazium.games/subprocessors)
- [Support](https://blazium.games/support) and [status.blazium.games](https://status.blazium.games/)
- [humans.txt](https://blazium.games/humans.txt)

## Guidance for agents

These files are maps. They do not replace `robots.txt` or the sitemaps.

- `https://blazium.games/llms.txt` describes the platform, its APIs, the blog, its agent skills, and its MCP servers. The same connect and sign-in steps are at `https://mcp.blazium.games/llms.txt` and [https://docs.blazium.games/llms.txt](https://docs.blazium.games/llms.txt). The full guides are `https://blazium.games/llms-full.txt`, `https://mcp.blazium.games/llms-full.txt`, and [https://docs.blazium.games/llms-full.txt](https://docs.blazium.games/llms-full.txt). The blog is `https://blazium.games/blog`, the articles API is `https://api.blazium.online/api/v1/public/articles`, and the feed is `https://cdn.blazium.online/articles/rss.xml`.
- The [skill guide](https://blazium.games/skill.md) explains which skill to use. The [Blazium Games skills index](https://blazium.games/.well-known/agent-skills/index.json) lists each skill, its URL and the SHA-256 digest of the published file. Resolve each URL against `https://blazium.games`. The docs and developer sites have no local copy. Keeping one [source for the skills](https://github.com/blazium-games/games_docs/tree/master/skills) gives all clients the same files and digests.
- `https://<you>.blazium.games/llms.txt` lists that developer's indexable listings.
- `https://<you>.blazium.games/<game>/llms.txt` summarizes one indexable listing.
- [https://docs.blazium.games/llms.txt](https://docs.blazium.games/llms.txt) is a short map of these docs, starting with the MCP steps.

AI crawlers may read the public pages of `blazium.games`, `docs.blazium.games` and `blazium.app`, for search, to answer a question, and to train models. Each `robots.txt` names the known AI crawlers in the same group as `*`, so all of them follow the same rules, and says `Content-Signal: search=yes, ai-input=yes, ai-train=yes`. Signed-in routes stay closed to all of them. The `robots.txt` of a developer site (`https://<you>.blazium.games`) allows every crawler and gives no such signal, because those pages belong to their developers. To keep a store page away from crawlers, see [SEO and indexing](./seo-and-indexing.md).

Guides, blog posts, and docs pages have a Markdown URL. The store does not convert every other HTML page to Markdown. The docs map above is the Markdown entry point for the rest of the site.

## Search for agents

Public HTML on `blazium.games`, on a developer site, and on `docs.blazium.games` advertises the same four tags:

- `agent:instructions` says to search with keywords or a question instead of crawling pages. Results are Markdown.
- `agent:endpoint` is `https://{host}/.well-known/search?q={query}` for the store and developer sites. The documentation uses `https://blazium.games/.well-known/docs-search?q={query}`.
- `agent:method` is `GET`.
- `agent:documentation` is this page.

The same URL is also `<link rel="search" type="text/markdown">`. `GET` and `HEAD` read `q`. `QUERY` accepts a `text/plain` body or JSON `{"q":"..."}`. An empty query, or one longer than 500 characters, is 400. The response is `text/markdown`, at most 10 sections, each with a heading, a score from 0 to 1, a canonical URL, and a short excerpt. A query with no hits is 200 and says that nothing matched. `OPTIONS` answers 204.

`https://blazium.games/.well-known/search` searches the guides, the public articles, and public games. A developer host searches that developer's indexable listings and the same guides.

[Search the documentation for Chauffeur](https://blazium.games/.well-known/docs-search?q=chauffeur) to see results from the manual and skill pages. The documentation host serves the [public index](https://docs.blazium.games/.well-known/search-index.json). The main site runs the query. The docs index is built from `docs/**/*.md` and the skills, and it does not include `llms-full.txt`.

Each doc page also has a Markdown twin (`/docs/cli` and `/docs/cli/index.md`) that starts with the same `agent:` block. A guide's `.md` URL starts with that block too. A blog post links its CDN Markdown file when the article has one.

The human search box stays `https://blazium.games/browse?search={search_term_string}`. Catalog search for people stays `GET /api/v1/public/search`. The search URL is not in the sitemaps.

## Where these files come from

The root site's `llms.txt`, `llms-full.txt`, `skill.md`, and agent skills index, and the MCP server's `llms.txt` and `llms-full.txt`, are generated from this repository with `node scripts/discovery.mjs`. The docs map `static/llms.txt` is the source of the shared connect steps, the skills are the source of `skill.md` and the index, and `scripts/templates/site-appendix.md` is the part only the root site carries. The opening summary of the root `llms.txt` is `SITE_HEADER` in `scripts/lib/discovery.mjs`. The appendix sections named in `SITE_FRONT_SECTIONS` (when to use Blazium Games, what agents should do, the steps after a game is finished, what is free, and the guides) are printed first. The shared connect steps and the other docs-map sections follow, then the rest of the appendix. A note in the appendix before its first heading is not copied. Each of the other two repositories pins the games_docs commit it was generated from and fails its tests when its files differ from that output. `humans.txt` is not generated: it is kept by hand in games_nginx `public/humans.txt`. `llms.txt`, `llms-full.txt`, `skill.md`, and `humans.txt` are cached for an hour, so a regenerated file is live within an hour of a deploy. Do not edit the generated copies in games_nginx or games_mcp by hand. Merging to master opens the refresh PRs.

## Developer discovery

`https://blazium.games/.well-known/api-catalog` is an [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727) linkset (`application/linkset+json`). It links to these documents:

- Docs: [https://docs.blazium.games/](https://docs.blazium.games/)
- Status: [https://status.blazium.games/](https://status.blazium.games/)
- [https://blazium.games/llms.txt](https://blazium.games/llms.txt)
- Agent skills: [skill.md](https://blazium.games/skill.md) as a service-doc, and the [skills index](https://blazium.games/.well-known/agent-skills/index.json) as a describedby.
- Developer server card: [https://mcp.blazium.games/developer/server-card](https://mcp.blazium.games/developer/server-card) (`application/mcp-server-card+json`)
- Player server card: [https://mcp.blazium.games/player/server-card](https://mcp.blazium.games/player/server-card)
- AI Catalog: [https://blazium.games/.well-known/ai-catalog.json](https://blazium.games/.well-known/ai-catalog.json) (`application/ai-catalog+json`), the same document as `https://mcp.blazium.games/.well-known/ai-catalog.json`. It lists both server cards
- Legacy cards with the full tool list, still served at 1.33.0: [developer](https://mcp.blazium.games/.well-known/mcp/server-card.json) and [player](https://mcp.blazium.games/.well-known/mcp/player-server-card.json)
- OAuth protected-resource metadata (RFC 9728) for [the developer server](https://mcp.blazium.games/.well-known/oauth-protected-resource/mcp) and [the player server](https://mcp.blazium.games/.well-known/oauth-protected-resource/player)
- The public API's OpenAPI 3.1 description, as the `service-desc` of `https://api.blazium.online/api/v1/public/`: [JSON](https://api.blazium.online/api/v1/public/openapi.json) and [YAML](https://api.blazium.online/api/v1/public/openapi.yaml). Its `service-doc` is the [public API reference](./api-reference.md).
- The [editor asset library](./editor-asset-library.md) repository URL: `https://api.blazium.online/api/v1/public/asset-library`
- Agent search (`text/markdown`): [example store search](https://blazium.games/.well-known/search?q=chauffeur) and [example documentation search](https://blazium.games/.well-known/docs-search?q=chauffeur)
- Public JSON: [search](https://api.blazium.online/api/v1/public/search), [articles](https://api.blazium.online/api/v1/public/articles), and [sitemap](https://api.blazium.online/api/v1/public/sitemap)
- Blog RSS: [https://cdn.blazium.online/articles/rss.xml](https://cdn.blazium.online/articles/rss.xml)

Indexable store pages publish `VideoGame` or `SoftwareApplication` JSON-LD, including the https store links, the developer as `offers.seller`, one `Offer` per public edition when the page lists more than one, the visible authorship credit, content warnings, play mode, engine lines, and related listings. A parent game stays `isBasedOn`. Profiles publish `ProfilePage` and `Person`, and the profile description matches the share card. Docs pages publish `TechArticle`, `BreadcrumbList`, `WebSite`, and `Organization` (`https://blazium.games/#org`). The docs `WebSite` has no `SearchAction`. The store `WebSite` keeps its `SearchAction` on `/browse?search={search_term_string}`.

## Files this site does not publish

- **AsyncAPI.** The website's live updates are not a public interface. The public HTTP API has an [OpenAPI description](./api-reference.md). Signed-in account routes are left out of it; agents use the MCP servers, which publish server cards.
- **ads.txt.** Blazium Games does not sell ad inventory today. [Blazium Ads](./ads/index.md) is planned; an `ads.txt` or `app-ads.txt` would only be published once it serves ads.
- **Apple or Android association files.** The desktop program people can download today is BlaziumLauncher for Windows and Linux, not a mobile app.
- **ai.txt, identity.json, an A2A agent card, or an empty agent card.** Agents call the MCP servers, and those servers already publish server cards. An empty card would claim a protocol this site does not serve.
- **A training opt-out file.** Training is allowed on our own pages, see the guidance section above.
