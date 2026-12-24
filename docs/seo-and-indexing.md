---
title: SEO and indexing
sidebar_position: 2.6
description: Which store pages search engines and AI crawlers may index, how to turn indexing off, and the sitemaps, robots.txt, llms.txt and structured data Blazium Games publishes.
---

# SEO and indexing

Search engines and AI crawlers may index a store page when all of these are true:

- The listing is `public`.
- It isn't marked [adult](./content-rules.md#adult-content).
- **Let search engines and AI crawlers index this page** is ticked on the **Settings** tab (on by default), or `indexable` is `true` over the API or MCP. A new page starts indexable. Send `indexable: false` when you create it to keep it out of search from the start. A new page also stays a draft until the listing checks pass and the owner makes it public.

The Settings tab says whether the page can be indexed right now. Other pages still reach the listing through links; turning indexing off only asks crawlers to stay away. To hide a listing from people too, make it `invisible`, `draft` or `owner` (see [visibility](./listings.md#visibility)).

## What changes when a page isn't indexable

- The store page, its press page, and its tools and mods pages send `<meta name="robots" content="noindex, nofollow">` and an `X-Robots-Tag: noindex` header.
- The listing is left out of every sitemap and llms.txt file.
- The page has no structured data.

## Sitemaps and robots.txt

| URL | Contents |
|---|---|
| `https://blazium.games/sitemap.xml` | The platform's public pages, including `/blog` and each published post, every developer profile with an indexable listing, and every indexable store page |
| `https://<you>.blazium.games/sitemap.xml` | Your profile, and your indexable store pages and their press pages |
| `https://blazium.games/robots.txt` | Points to the root sitemap and keeps crawlers off signed-in routes. Public pages stay allowed |
| `https://<you>.blazium.games/robots.txt` | Points to your sitemap and the root sitemap, and keeps crawlers off embed pages (`/<game>/embed`) |

Sitemaps list listings whose owner has a verified email and a finished account. The data behind them refreshes every ten minutes, and responses may be cached for up to an hour. `GET https://api.blazium.online/api/v1/public/sitemap` returns the same data as JSON.

## llms.txt

[llms.txt](https://llmstxt.org) files give AI agents a plain-text summary:

- `https://blazium.games/llms.txt` describes the platform, its APIs, the blog, and its MCP servers. It is a map for agents, not a search-ranking file. The blog is [https://blazium.games/blog](https://blazium.games/blog), the articles API is [https://api.blazium.online/api/v1/public/articles](https://api.blazium.online/api/v1/public/articles), and the feed is [https://cdn.blazium.online/articles/rss.xml](https://cdn.blazium.online/articles/rss.xml). The other files machines read are on [Discovery files](./discovery.md).
- `https://<you>.blazium.games/llms.txt` lists your indexable listings with a link to each one's summary.
- `https://<you>.blazium.games/<game>/llms.txt` summarizes one indexable listing: type, price, platforms, genres, tags and community tags, generative AI use, content warnings, parent game, and links to the store page, press kit, tools and mods pages, and the listing JSON. It returns 404 for a listing that can't be indexed.

## Search

Agents search a host at `https://{host}/.well-known/search?q={query}` (`GET`, Markdown). The store and a developer site answer that URL. To search the documentation, use `https://blazium.games/.well-known/docs-search?q={query}`. Guides link `/guides/{slug}.md`. A blog post links its Markdown file when the article has one. Each docs page links a `.md` twin. The human search box stays `https://blazium.games/browse?search={search_term_string}`. Details are on [Discovery files](./discovery.md).

## Structured data

Indexable store pages include [JSON-LD](https://json-ld.org): a `VideoGame` for games, mods and plugins, or a `SoftwareApplication` for everything else, with the tagline, cover image, developer, genres, price, operating systems, player count (games, mods and plugins), tags and community tags as keywords, the review rating when there are reviews, and `isBasedOn` when the parent game is on Blazium Games. The same graph adds the https URLs from the "Also on" list as `sameAs`, the developer as `offers.seller`, one `Offer` per public edition when the page shows more than one, `creditText` for the visible authorship credit and a generative-AI line when the page shows one, `contentRating` for the content warnings already shown, `playMode` when the player count is 1 or more, `softwareRequirements` for the "Works with" lines, and `isRelatedTo` for related listings that have a URL. `/blog` is a `Blog`. Each post is a `BlogPosting` and links to its markdown file.

Profiles also publish `ProfilePage` / `Person` structured data. The profile description is the same line as the share card. Embed pages describe the project and stay out of the index. A listing that is not indexable has no graph.

Docs pages publish one `@graph` with `TechArticle`, `BreadcrumbList`, `WebSite`, and `Organization`. The organization `@id` is `https://blazium.games/#org`. The docs home is a `CollectionPage` whose main entity is the intro. The docs `WebSite` has no `SearchAction`. The store `WebSite` keeps its `SearchAction` aimed at `/browse?search={search_term_string}`.

## Share titles

Each public page publishes an Open Graph and Twitter card: a title, a short description, and an https image. `twitter:card` defaults to `summary_large_image` and `og:type` defaults to `website`.

| Page | Title | Description |
|---|---|---|
| Home | Blazium Games | Blazium Games is a game publishing platform, with an infrastructure focus. |
| Browse | Browse Blazium Games | Find games, applications, mods, and assets to play. |
| Desktop app | BlaziumLauncher — Download | Download BlaziumLauncher for Windows and Linux. Install, update, and launch your games library. |
| Profile | `{display name} (@{username}) on Blazium Games` | Up to three project names, then "and N more". Two names use "A and B." None: `{display name} on Blazium Games.` Square card. |
| Project | `{name} on Blazium Games` | The tagline, or one plain line of the description, or `{Type} by {username} on Blazium Games.` |
| Press kit | `{name} press kit` | The tagline, or `Press kit for {name} by {developer}: facts, screenshots, logos and contacts.` |
| Mods | `Mods and plugins for {name} on Blazium Games` | The count. One item is "1 mod or plugin". |
| Tools | `Tools and utilities for {name} on Blazium Games` | The count. One item is "1 tool or utility". |
| Embed | The same title and description as the project | `noindex` |

`(@username)` is left off a profile title when the display name and the username are the same after trimming.

Images are https only, at most 2048 characters, with no userinfo. A project page uses the cover, then the thumbnail. A profile uses the avatar. A URL whose path is `/favicon.ico` is skipped. A resizable cover or avatar is a JPEG on `https://blazium.games/img/`, with width, height, and `og:image:type`. An SVG is a 1200×630 PNG from `/og/raster`. A static card such as `https://blazium.games/og/default.png` stays as it is. A cover's alt text is `Cover art for {name}`; a thumbnail's is `Thumbnail for {name}`. A playable game sends `twitter:card=player` only to Twitterbot. Every other crawler gets `summary_large_image`. A game page may add up to three screenshot images after the cover. `GET /oembed?url=` returns an oEmbed 1.0 `link` document with the same title and thumbnail and no HTML body. Indexable pages add `max-image-preview:large`.
