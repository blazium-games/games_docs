---
title: Authentication
sidebar_position: 2
description: How chauffeur authenticates with a game's deploy key, where it reads the key from, and how to rotate it.
---

# Authentication

chauffeur uses the game's **deploy key**. A deploy key is two values for one project: an access token and a secret. chauffeur and CI need both. It sends the access token as `X-Access-Token` and the secret as `X-Secret-Key`, over HTTPS only. The access token is `BLAZIUM_ACCESS_TOKEN`. It stays on the Deploy keys tab. The secret is `BLAZIUM_SECRET_KEY`. It is shown once. Copy it before you leave the page. It cannot be shown again.

## Deploy keys and MCP keys

| | Deploy key | MCP key |
|---|---|---|
| Used by | chauffeur, CI, the upload API | Agents through the MCP server |
| Scope | Upload builds, symbols and store images for one game; read that game's info, builds, bug reports and crash reports, and download their files | Manage store pages, read analytics and crashes, and more, depending on scopes |
| Can upload files | Yes | No |
| Issued on | The game's edit page, **Deploy keys** tab, or MCP `request_deploy_key` | Settings, or MCP `request_mcp_key` |

An MCP key can't upload, and a deploy key can't change the store page's text, price or channels. A deploy key also can't change or delete a bug ticket or a crash, and can't read another game's data. Its crash downloads are limited to 300 a minute per game, and every download is logged.

### Keeping keys safe

Keep each secret in a CI secret store, a password manager, your shell environment, or a gitignored `.env` file. Don't write it to a temp file, a log, or a file that gets committed. A secret is shown once, so if you lose it, rotate the key and update every place that uses it.

## Where chauffeur reads the key

Flags win over environment variables, and environment variables win over the defaults.

| Setting | Flag | Environment variable | Default |
|---------|------|----------------------|---------|
| Access token | `--access` | `BLAZIUM_ACCESS_TOKEN` | none |
| Secret key | `--secret-stdin` or `--secret` | `BLAZIUM_SECRET_KEY` | none |
| API URL | `--url` | `BLAZIUM_API_URL` | `https://api.blazium.online/api/v1` |
| Upload URL | `--upload` | `BLAZIUM_UPLOAD_URL` | `https://uploader.blazium.online/api/v1` |

Service URLs must use `https` (plain `http` is allowed only for `localhost`) and can't contain a user name or password.

### Passing the secret

- **Environment variable** (recommended in CI): set `BLAZIUM_SECRET_KEY` from your CI's secret store.
- **stdin**: `--secret-stdin` reads the first line of stdin, which keeps the secret out of the process list and shell history:

  ```bash
  pass show blazium/deploy-secret | chauffeur --secret-stdin info
  ```

- **`--secret`**: works, but any user on the machine can read command-line arguments, so chauffeur prints a warning. Avoid it on shared machines and in CI logs.

chauffeur never prints the secret, including in error messages and `--json` output.

## Developer login

A deploy key cannot change some game settings or read analytics. `chauffeur progress apply`, `chauffeur analytics sync`, `query`, `export` and `metrics` sign in as a person who owns or administers the game.

| Setting | Flag | Environment variable |
|---------|------|----------------------|
| Login token or API key | none, because arguments are visible to other users | `BLAZIUM_BEARER_TOKEN` |
| Game UID | `--game` | `BLAZIUM_GAME_UID` |

The value is a developer login token, or an API key from [Settings](https://blazium.games/settings/mcp). A key you create there covers every command. If you limit what a token can do, `progress apply` needs `mcp:catalog.write`, `analytics sync` needs `mcp:write`, and `analytics query`, `export` and `metrics` need `mcp:analytics.read`. These commands never use the deploy key, even when it is set.

## Rotating the key

Issue a new deploy key on the **Deploy keys** tab or with MCP `request_deploy_key`. Creating a new deploy key replaces the previous one. Uploads that used the old key stop working. `request_deploy_key` returns both values once, after the project owner approves. The owner has 6 hours to approve, and the key has to be collected within 6 hours of that. The access token can be copied later from the Deploy keys tab. The secret cannot.

A deploy key has no expiry date. It works until it is replaced or deleted, or the admin who created it leaves the project.

Rotate the key if it may have leaked, when someone with access leaves the project, or on a schedule.

## Checking a key

```bash
chauffeur info
```

prints the game the key belongs to, its store URL, what still blocks a public listing, and the upload limits. A rejected key exits with code `2` and error `4025`.

The game owner's email must be verified before uploads are accepted (`4096`).
