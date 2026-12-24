---
title: OAuth and discovery
sidebar_position: 3
description: OAuth 2.1, PKCE, dynamic client registration, and discovery endpoints for the Blazium Games MCP server.
---

# OAuth and discovery

This page is for MCP client authors. For client setup and sign-in instructions, start with [Connectors](../connectors.md).

## OAuth details

- PKCE `S256` is required, and the `code_verifier` must be 43 to 128 unreserved characters (RFC 7636). `resource` is optional; when sent it must be `https://mcp.blazium.games/developer`, `https://mcp.blazium.games/mcp`, or `https://mcp.blazium.games` (or `https://mcp.blazium.games/player` for the player server) (RFC 8707).
- Access tokens last one hour. The token response includes a refresh token, rotated on every use, so clients renew without asking you to sign in again. Rotation keeps the original 30-day expiry: after 30 days the user signs in again.
- Each refresh token works once. Presenting a spent one revokes every token from that sign-in, so a stolen refresh token stops working as soon as either party uses it.
- Authorization codes work once and expire after 10 minutes.
- The consent page is protected against cross-site requests: Allow and Deny only work from the page itself.
- Scopes: `mcp:read`, `mcp:write`, and the narrower `mcp:catalog.write`, `mcp:build.write`, `mcp:crash.read`, `mcp:crash.write`, `mcp:analytics.read`, `mcp:analytics.write`, `mcp:bugs.read`, `mcp:bugs.write`, `mcp:steam.manage`, `mcp:keys.manage`, `mcp:money`, and `mcp:anticheat` (see [Scopes](./reference.md#scopes)). `mcp:read mcp:write` is granted when the client asks for none, unless the user ticks **Read-only access** or picks a preset on the consent page. That default does not include `mcp:anticheat`. The **Anticheat** preset grants only `mcp:anticheat`. The player server uses `player:read`, `player:write`, and `player:buy`, and has no anticheat scope.
- Authorization responses include `iss` (RFC 9207). Errors and Deny are sent back to the client as `error=...` (RFC 6749).
- Dynamic Client Registration (RFC 7591) at `https://mcp.blazium.games/oauth/register` accepts https redirects, loopback `http://127.0.0.1` and `http://localhost` on any port, and app schemes such as `cursor://` and `vscode://` (RFC 8252). Public clients use `none`; confidential clients may use `client_secret_post` or `client_secret_basic`.
- Client ID Metadata Documents (an https `client_id`) are supported; only the document's `redirect_uris` are accepted.
- Loopback redirect URIs also work without registering a client.
- An empty body, or a call that is not a JSON-RPC request, is HTTP `401` with `WWW-Authenticate`. A real `tools/call` that needs an account is HTTP `200` with JSON-RPC error `-32001`. A rejected token adds `error="invalid_token"`.

## Discovery

Clients and agents can find the server without any configuration:

- Server cards ([SEP-2127](https://modelcontextprotocol.io/community/seps/2127-mcp-server-cards)): see [Server cards and the AI Catalog](#server-cards-and-the-ai-catalog).
- Protected resource metadata (RFC 9728): `https://mcp.blazium.games/.well-known/oauth-protected-resource/mcp`.
- Authorization server metadata (RFC 8414): `https://mcp.blazium.games/.well-known/oauth-authorization-server` (also `/.well-known/openid-configuration`). The path-suffixed forms `/.well-known/oauth-authorization-server/mcp` and `/player` also work; as RFC 8414 requires, they report the suffixed URL as `issuer` and set `authorization_response_iss_parameter_supported` to `false`.
- Player server: `https://mcp.blazium.games/.well-known/oauth-protected-resource/player` and `https://mcp.blazium.games/.well-known/oauth-authorization-server/player`.
- [llms.txt](https://blazium.games/llms.txt) lists the server for AI agents.

## Server cards and the AI Catalog

| URL | What it is |
|-----|------------|
| [`https://mcp.blazium.games/developer/server-card`](https://mcp.blazium.games/developer/server-card) | Server card v1 for the developer server (`application/mcp-server-card+json`): name, version, endpoint, supported protocol versions, extensions and authorization. Tools, prompts and resources come from the live server |
| [`https://mcp.blazium.games/player/server-card`](https://mcp.blazium.games/player/server-card) | The same for the player server |
| [`https://mcp.blazium.games/.well-known/ai-catalog.json`](https://mcp.blazium.games/.well-known/ai-catalog.json) | AI Catalog listing both cards. The same catalog is at `https://blazium.games/.well-known/ai-catalog.json` |
| `https://mcp.blazium.games/.well-known/mcp/server-card.json`, `/.well-known/mcp/player-server-card.json` | Legacy cards that still list every tool, prompt and resource at 1.33.0. They carry `_meta["games.blazium/legacy"]`. `https://mcp.blazium.games/.well-known/mcp.json` and `https://blazium.games/.well-known/mcp.json` lead to the legacy developer card |

The v1 cards and the catalog carry an `ETag` and answer `304` to `If-None-Match`. All cards are generated from the running server, so they always match the [reference](./reference.md).
