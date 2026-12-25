---
title: Upload to other stores
sidebar_position: 4.1
description: Upload a build to Steam, itch.io, Google Play, the Meta Horizon Store and Poki with blazium-cli, and tell SideQuest about a new version.
---

# Upload to other stores

`blazium-cli deploy` sends a finished build to other stores. It runs on your computer or in CI, with your own store accounts. Builds for Blazium Games go up with [chauffeur](./deploy.md) instead.

You need [blazium-cli](https://github.com/blazium-games/blazium-cli#get-it) 0.1.44 or newer. Steam and itch.io also work in older versions.

| Store | Command | What you need first |
|---|---|---|
| Steam | `deploy steam upload` | A Steamworks app and a builder account |
| itch.io | `deploy itch push` | An itch.io project and an API key |
| Google Play | `deploy google-play upload` | The first bundle uploaded by hand in Play Console, and a service account that may release the app |
| Meta Horizon Store | `deploy meta upload` | The app in Meta's dashboard, and Meta's [ovr-platform-util](https://developers.meta.com/vr/resources/publish-reference-platform-command-line-utility/) |
| Poki | `deploy poki upload` | A game that Poki accepted, and Node.js 20.7 or newer |
| SideQuest | `deploy sidequest notify` | A listing, and the APK at an `https` address |

Which plan covers which platform is on [Plans](./plans.md#publishing-to-other-platforms).

## Try it first

Every command in this list has `--dry-run`. It shows the plan and uploads nothing. For Google Play, Meta, Poki and SideQuest it also contacts nobody and starts no tool.

```bash
blazium-cli deploy google-play upload game.aab --package com.example.game --dry-run
```

## Google Play

Export an Android App Bundle (AAB) with the Gradle build, then:

```bash
blazium-cli deploy google-play upload game.aab --package com.example.game --release-notes "en-US=New levels"
```

- The release is a **draft** on the **internal** track. Choose another track with `--track`.
- `--status completed` releases to everyone on the track. `--status inProgress --user-fraction 0.1` starts with 10% of the players.
- When Google is reviewing earlier changes, the upload stops. `--cancel-review` replaces what is in review.
- If the last step gets no clear answer, look in Play Console before you try again.

Put the JSON key of the service account, or the path of its file, into `BLAZIUM_GOOGLE_PLAY_SERVICE_ACCOUNT`.

## Meta Horizon Store

```bash
blazium-cli deploy meta upload game.apk --app-id 1234567890 --channel alpha --age-group TEENS_AND_ADULTS
```

- `--age-group` is `TEENS_AND_ADULTS`, `MIXED_AGES` or `CHILDREN`.
- The channel `store` is what players get. It needs `--production`.
- Put the app secret into `BLAZIUM_META_APP_SECRET`. If the tool is not on `PATH`, put its path into `BLAZIUM_OVR_PLATFORM_UTIL`.

:::caution
Meta's tool takes the secret only as an argument. Other users of the same computer can see it while the upload runs. Use a computer or runner of your own.
:::

## Poki

Sign in once in a browser, then upload the folder of your Web export:

```bash
npx @poki/cli@0.3.0 auth login
blazium-cli deploy poki upload ./build --game your-game-id --wait
```

This makes a new version. It does not make the version live, you do that on Poki. The upload runs Poki's own CLI, version 0.3.0. To use another one, put its path into `BLAZIUM_POKI_CLI`.

Poki refuses an `index.html` with a `Content-Security-Policy` meta tag. The command checks that before it uploads.

## SideQuest

SideQuest takes no file. The command tells it the new version code and where the APK is:

```bash
blazium-cli deploy sidequest notify --version-code 12 --url https://example.com/game.apk
```

With `--url`, SideQuest replaces the APK address of your listing. Copy the release webhook address from App Studio into `BLAZIUM_SIDEQUEST_WEBHOOK`. Keep it secret: who has it can change your listing.

## Steam and itch.io

```bash
blazium-cli deploy steam upload
blazium-cli deploy itch push ./build --target user/game:windows
```

The setup for both is in the [blazium-cli README](https://github.com/blazium-games/blazium-cli#deploy-stores).

## Keep the settings in a file

Put a `blazium-deploy.yml` next to your game, so the commands need fewer flags. Secrets stay in environment variables:

```yaml
google_play:
  package: com.example.game
  service_account: ${BLAZIUM_GOOGLE_PLAY_SERVICE_ACCOUNT}
  track: internal

meta:
  app_id: "1234567890"
  app_secret: ${BLAZIUM_META_APP_SECRET}
  channel: alpha
  age_group: TEENS_AND_ADULTS

poki:
  game: your-game-id

sidequest:
  webhook: ${BLAZIUM_SIDEQUEST_WEBHOOK}
```

Never write a secret into this file.
