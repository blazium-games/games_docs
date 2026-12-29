---
title: Team and keys
sidebar_position: 16
description: Choose a project role, invite a team member, manage keys and share gift links.
---

# Team and keys

## Who can do what

Testers, reviewers and contributors can work on **Draft** and **Team only** projects. To invite someone, the owner opens **Admins** and chooses **invite a project member**. Where Developer invitations are enabled, the page is called **Project team**. Otherwise it is called **Testers, reviewers and contributors**.

For development builds and private Git, see [Developer access](#developer-access) below the table. A limited role ends when it expires, the owner removes access or the member leaves.

In a [class](../schools.md), the class lead and staff have the rights of a reviewer in the projects of the class. Students have the rights of a contributor in the project of their own team. They have none in the projects of other teams.

| | Tester | Reviewer | Contributor | Admin | Owner |
| --- | --- | --- | --- | --- | --- |
| **Website** | | | | | |
| Play the browser build, send feedback | Yes | Yes | Yes | Yes | Yes |
| Read bug reports, crash reports and analytics | No | Yes | Yes | Yes | Yes |
| Edit name, tagline and description of a private project | No | No | Yes | Yes | Yes |
| Edit everything else, change bug and crash tickets | No | No | No | Yes | Yes |
| Publish, create a deploy key, delete a build | No | No | No | [After approval](#when-the-owner-has-to-approve) | Yes |
| Invite people to limited roles, delete the project | No | No | No | No | Yes |
| **Command line** | | | | | |
| Upload to `dev` and `beta` with a personal upload key | No | No | Yes | No | No |
| Upload with a [deploy key](#deploy-keys) | No | No | No | Yes | Yes |
| **AI tools (MCP)** | Same as on the website | Same as on the website | Same as on the website | Same as on the website, unless the owner turns it off | Same as on the website |
| **Project chat** | Take part | Take part | Take part | Moderate | Moderate |
| **Multiplayer and Scripted API** | Play | Play | Play | Play and manage | Play and manage |

- An AI tool never gets more rights than the person it works for, and [some actions always need a person](../mcp/approvals.md).
- Projects of a class have no project chat and no [lobby chat](../multiplayer.md).
- No limited role sees keys, prices, payouts or the raw memory file of a crash.

## Developer access

If **Developer** appears under **Invite someone**, the owner can invite a person to test development builds. Class projects do not offer this role. Both people must accept the current Privacy Policy. Turning on Git also gives an accepted Developer access to the **whole repository and its history**, including names and email addresses in commits. Choose a tester instead if the person only needs to play the shared browser build and send feedback.

1. **Owner.** Enter the username, select **Developer** and choose **Review invitation**. Check the access and end date, then choose **Send invitation email**. An admin or someone with a pending admin invitation cannot take this role on the same game.
2. **Recipient.** Turn on [developer mode](../developer-mode.md) and accept the current developer terms. Open **Shared projects**, choose **Review and accept** and then **Accept invitation**. Turning on developer mode alone gives no project access.
3. **Developer.** Open the project under **Shared projects**. Play the shared browser build, send feedback or install a development build that passed the virus scan. You can see bug and crash counts without player details.

If the owner enables Git, open **Source code** to [connect your own device](../cli/reference/game-repositories.md#developer-device-access). You can clone the full history, pull and push signed commits to any branch, including `main`. Admin status alone gives no Git access.

A Developer cannot manage the repository, change the listing or billing, manage admins, see keys or publish. To end access, the owner chooses **Remove access**, or the member chooses **Leave project**. This stops future Git connections. A build download link already issued can work for up to five minutes. The member keeps any copies they downloaded.

### Web editor setup

If **Web editor** appears on the game’s edit page, the owner can review the setting for that private Git repository. Web editing starts off. To opt in, check **Allow web editing for this repository.** and choose **Turn on web editing**. Browser sessions are unavailable during setup. The setting leaves editor MCP off.

To withdraw permission, check **End editor access for this project.** and choose **Turn off web editing**. The owner can do this even when the site cannot check Git.

Turning on web editing does not open a room. If your project is in the private trial, see [Edit a 2D scene together](./web-editor.md) to share moves and save them to Git.

## Admins

Admins can edit the project, upload builds and manage keys. They can open the store page before it is public, at the owner's address (`owner.blazium.games/game`). Only the owner can delete the project or change who may use MCP.

### When the owner has to approve

An admin needs the owner's approval to create or delete a deploy key, delete a build, promote a build to stable, make the page public or set or move a public launch. The website shows the request and emails the owner a link to approve or deny it.

On **Launch**, the owner can select **Admins can publish without asking** and save the permission. It starts off and applies to website admins only. The owner can always publish directly on the website. An [MCP publication request](../mcp/approvals.md) still needs a separate decision, including when the agent acts for the owner.

For a [school class](../schools.md#control-link-only-sharing), changing a linked project to **Link only** follows these publication rules by default. The class lead can disable that requirement separately. Existing visibility stays the same until someone saves an authorized change.

| Request | The owner has | The admin then has |
| --- | --- | --- |
| Create or delete a deploy key | 6 hours to answer | 6 hours to do it again |
| Anything else | 30 minutes to answer | 30 minutes to do it again |

After the owner approves, the admin does the same thing again and it goes through. For a deploy key, that second click shows the token and the secret. One approval works once, and only for the admin who asked. If the time for a deploy key runs out, the next click sends the owner a new request.

If the owner can't be reached, the admin can ask [Blazium support](mailto:support@blazium.games). Staff can approve a new deploy key for an accepted admin, and we email the owner when they do. Staff never see the key, and can't approve it if the owner denied that admin's last request.

### Invite an admin

1. On the edit page, open the **Admins** tab.
2. Enter a username or user ID in **Add an admin**.
3. Click **Add admin**.

Accepting turns on [developer mode](../developer-mode.md) for the person if it isn't on yet.

### Accept an invite

Invites appear at the top of your Dashboard under **Admin invites**, as "Name invited you to help manage Game". Click **Accept** or **Decline**. If developer mode is off, tick **I accept the developer terms** first; accepting then turns it on. After you accept, the project is in your Dashboard list with the **Admin** badge.

### Remove an admin

On the **Admins** tab, click **Remove** next to their name and confirm. This also revokes their MCP key for the project and any deploy key they created, and cancels their open deploy key requests.

## Project ownership handover

The owner can transfer a project to another verified Blazium Games account from **Edit -> Team**. The owner offers the handover on the website, and nothing changes until the recipient accepts on their **Dashboard** within 14 days. Agents, MCP keys, and deploy keys cannot initiate or accept a handover.

### What happens to keys and webhooks

Because server keys, mint keys, upload keys, the crash ingest secret, and webhooks belong to the project rather than a single person, accepting a handover revokes and removes all of them immediately in the same step as the ownership change:

- **Game server keys** are revoked immediately (servers stop writing progress, calling the Scripted API, and sending reports).
- **Item mint keys** are revoked immediately.
- **Upload and deploy keys** (including personal upload devices), **anticheat server keys**, and **project MCP keys** are revoked immediately.
- **Crash ingest secret** (`X-Ingest-Secret`) is cleared immediately.
- **Webhooks and signing keys** for bug reports, crash notifications, sales, reviews, and MCP event subscriptions are removed and disabled, and queued webhook retries are dropped.

Both the outgoing owner and the incoming owner are shown a pre-handover warning with exact counts of active keys and webhooks on the website and by email before anything changes. Plan a brief window for live game servers, upload pipelines, and webhook receivers so the new owner can create fresh keys in **Server keys**, **Upload keys**, and **Webhooks** right after accepting.

### Project links

The address of a project contains the username of its owner. After a handover, links and printed QR codes with the previous address open the project at its new address.

### Hand a class project to a student

At the end of a course, a team project can go to one student of the team. The person who owns the projects makes the offers. In a school, that is the owner of the school. In a personal class, it is the class lead.

1. Finish marking first. A project leaves the project table of the class when it is handed over.
2. Open **Schools**, find the class, and open **Hand over projects to students**. The list shows what blocks a project, such as a paid plan, unsettled sales or a copyright claim.
3. Choose a new owner for each project, then click **Check the offers** and **Send offers**.
4. Every other member of the team opens their **Dashboard** and chooses **I agree** or **I don't agree**. One objection ends the offer. You see how many have agreed, not who is missing.
5. When everyone has agreed, the student accepts on their **Dashboard**. An offer ends after 14 days.

The members who agreed stay on the project as administrators and keep their credit. The keys and webhooks of the project stop working.

With the handover the project leaves the class:

- The rules for class projects end, such as no selling and the class rule for AI tools. Teachers can no longer open the project, unless it is public.
- Usage data about players is stored from then on, like for any other project. Class projects don't store it.
- The project leaves the school plan and is on [Free](../plans.md) from that moment. Nothing is deleted, but the limits of Free apply: for example, Free shows the latest 45 days of history, and what needs Grow or Scale is paused. Guest links end.
- By default, the game leaves the [class showcase](../schools.md#run-a-class-showcase). When accepting the offer, the new owner can choose to keep it there until the event ends. Team members can still withdraw the game under **Your showcase choices** on [Schools](https://blazium.games/schools).
- The school keeps the hand-ins, receipts and marks of the class.

Protections for children's accounts follow the person. They stay the same in every project.

## Deploy keys

A deploy key is two values for one project: an access token and a secret. chauffeur and CI need both.

1. Open the **Deploy keys** tab.
2. Click **New deploy key** and confirm. If you are an admin and not the owner, [the owner has to approve](#when-the-owner-has-to-approve) first. Creating a new deploy key replaces the previous one. Uploads that used the old key stop working.
3. Copy the secret before you leave the page. It is shown once. It cannot be shown again. The access token is `BLAZIUM_ACCESS_TOKEN`, sent as `X-Access-Token`. It stays on the Deploy keys tab. The secret is `BLAZIUM_SECRET_KEY`, sent as `X-Secret-Key`. The short code in the table is the start of the access token and is not enough to upload.

A deploy key has no expiry date. It works until it is replaced or deleted, or the admin who created it leaves the project.

To remove a key, click **Delete** next to it. Uploads that used it stop working. How to upload is covered in [Deploy](../deploy.md).

## Game keys and gift links

A game key adds the game to the library of a player without a payment on Blazium Games. Use keys for press, bundles or giveaways. You may also sell keys for your own games on other platforms, at a price you choose. It can differ from your price here. Each code works once.

Only the developer of a game may sell its keys. Everyone else may not sell or trade them.

1. Open the **Game keys** tab.
2. Create a pool: enter a name such as "Press", optionally a campaign, and click **New pool**.
3. To make keys, enter how many (1 to 5000) and click **Create keys**.
4. Download the CSV straight away. It works once and expires after an hour, because codes are stored in a form we can't read back.

For a single person, click **Gift link** instead. You can add a note in **For (optional)**. The link is shown once, so copy it before leaving the page.

The pool table shows how many keys were created and redeemed. Players use keys and links on the [Redeem](./redeem-a-key.md) page.
