---
title: Skills over MCP
sidebar_position: 8
description: Read the Blazium Games agent skills straight from the MCP servers with skills/list, skills/get and skill:// resources.
---

# Skills over MCP

Both MCP servers implement the [Skills extension](https://modelcontextprotocol.io/extensions/skills/overview) (`io.modelcontextprotocol/skills`). An agent connected to Blazium Games can load the same [agent skills](https://blazium.games/skill.md) listed in [Connectors](../connectors.md#included-skills), without downloading anything first. No sign-in is needed.

| Server | Skills |
|--------|--------|
| Developer (`/developer`, `/mcp`) | Every skill except `blazium-games-player` and `blazium-games-purchases` |
| Player (`/player`) | `blazium-games-get-started`, `blazium-games-player`, `blazium-games-purchases` |

## Methods

| Method | What it returns |
|--------|-----------------|
| `skills/list` | Each skill's `uri` (`skill://<name>/SKILL.md`), its front matter (`name`, `description`, `license`) and a manifest of its files with a `sha256:` digest and size for each |
| `skills/get` | The same entry for one skill, by `uri` |
| `resources/read` on `skill://<name>/<path>` | Any file in a skill, such as `skill://blazium-games-get-started/references/tools.md` |
| `resources/directory/read` on `skill://<name>/` | The files in a skill folder |
| `completion/complete` on `skill://` | Skill names and file paths |

Read the file itself with `resources/read`. The digests match the site's index at `https://blazium.games/.well-known/agent-skills/index.json`, so an agent can tell when its copy is stale. Skill reads are marked `public` with a one-hour `ttlMs`.

## Where the files come from

The skills live in the [games_skill](https://github.com/blazium-games/games_skill) repository and are mirrored into these docs. The MCP server embeds the same bytes when it is built, so a skill on the server, in the plugin and on the website is the same file. Do not edit the copy on a server; change games_skill.
