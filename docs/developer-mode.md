---
title: Developer mode
sidebar_position: 1.5
description: Turn on developer mode to create projects, join project teams, and use deploy keys and the developer MCP server.
---

# Developer mode

Every Blazium Games account can play, buy, review, and use the [player MCP](./mcp/player.md). Publishing needs **developer mode**, which you turn on once in your account settings by accepting the developer terms.

Teachers joining a school can accept the developer terms while reviewing their [teaching invitation](./schools.md). A teaching role alone does not give access to another person's projects.

## Turn it on

1. Open [Settings](https://blazium.games/settings#developer) and find **Developer mode**.
2. Read the [developer terms](https://blazium.games/terms-of-service#19-developer-terms) and tick the box to accept them.
3. Click **Turn on developer mode**.

The header menu then shows **Dashboard** and **Analytics**, and [New project](https://blazium.games/new) opens the project form. Without developer mode the menu shows **Publish your games** instead, which links to this setting.

Accounts that already owned a project, helped run one as an admin, or held a developer MCP key on September 30, 2026 were switched on automatically. Settings asks them to accept the current terms with **Accept the new terms**, and shows **Turn off developer mode** only after that.

## What needs it

| Action | Without developer mode |
|---|---|
| Creating a project (website, `create_game`, or `POST /api/v1/private/games`) | `4105` |
| Accepting an admin invitation | Accepting the developer terms with the invitation turns on developer mode. Without acceptance the API returns `4106`. |
| Accepting a [Developer invitation](./storefront/team-and-keys.md#developer-access), where available | Turn on developer mode and accept the current developer terms before accepting the invitation or resuming work. You can still leave the project. |
| Creating or rotating a project's deploy keys | `4105` |
| [Importing from Steam](./steam-import.md) | `4105` |
| Creating or rotating developer MCP keys, project MCP keys, and signing in to the [developer MCP server](./mcp/index.md) | `4105` |

`4105` is HTTP 403 with `data.error` set to `developer_mode_required` and `data.developer_terms_version` set to the current terms version. The error also lists `mcp_next_steps` and `settings_url`. An agent you delegated your account to can accept the developer terms and turn developer mode on in one run, without a trip to the website.

## Accepting an admin invite

Helping run a project needs developer mode, so accepting an admin invite turns it on. If it is off, the invite on your [Dashboard](https://blazium.games/dashboard) shows an **I accept the developer terms** box that you tick before **Accept**. Through the API, send `{"accept_developer_terms": true}` with `PUT /api/v1/private/invite/{invite_uid}`; without it the answer is `4106` with `data.error` set to `developer_terms_required`. Declining never needs the terms.

## Turn it off

Open [Settings](https://blazium.games/settings#developer) and choose **Turn off developer mode**. Your earnings and past sales stay on your account.

If you see `4107`, check your [Dashboard](https://blazium.games/dashboard) before trying again.

- **Projects you own** keep developer mode on. Hand over or delete your projects before turning developer mode off. Adding another admin does not change ownership; handing over ownership immediately revokes active project keys and webhooks (see [Project ownership handover](./storefront/team-and-keys.md#project-ownership-handover)).
- **Projects you help run** also keep developer mode on. Open the project’s team settings to leave. If the owner needs to approve your request, return to the same screen and finish leaving after approval.
- **Active memberships on your page** must reach the end of their paid period.

If you are leaving a school, review project ownership with your colleagues before closing your account. Keep projects that students still need.

## Terms versions

The current developer terms are version `2026-12-27`. They add your responsibility for exported events and the rules for anonymous benchmarks. The version you accepted is stored with your account. When the terms change, Settings asks you to accept the new version with **Accept the new terms**. Turning developer mode on without accepting the current version returns `4106`.

If you accepted version `2026-09-30`, your projects, class projects, approved computers and guest links keep working. These features need version `2026-12-27`, and answer `4106` until it is accepted:

- [Exporting events](./analytics/index.md) and saving a daily copy to your own storage. You and the owner of the game both need to accept. A daily copy that is already set up waits, and goes on after the owner accepts.
- Anonymous benchmarks. The public games of owners who have not accepted are not counted.

## API

`POST /api/v1/private/account/developer` with `{"enabled": true, "accept_terms": true}` turns it on, and `{"enabled": false}` turns it off. It returns `developer`, `developer_enabled_at`, `developer_terms_version` (what you accepted), and `current_developer_terms_version`. It only works with a website session; MCP tokens are refused. An agent you delegated your account to uses `enable_developer_mode` on the developer server instead, after `accept_agreement` for the Developer Terms. See [Agents acting for you](./account-security.md#agents-acting-for-you).
