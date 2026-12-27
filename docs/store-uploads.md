---
title: Upload to other stores
sidebar_position: 4.1
description: Upload a build with blazium-cli to Steam, itch.io, Epic, GOG, Google Play, the App Store, the Microsoft Store and other stores, and see which stores take builds by hand.
---

# Upload to other stores

`blazium-cli deploy` sends a finished build to other stores. It runs on your computer or in CI, with your own store accounts. Builds for Blazium Games go up with [chauffeur](./deploy.md) instead.

You need [blazium-cli](https://github.com/blazium-games/blazium-cli#get-it) 0.1.48 or newer.

| Store | Command | What you need first |
|---|---|---|
| Steam | `deploy steam upload` | A Steamworks app and a builder account |
| itch.io | `deploy itch push` | An itch.io project and an API key |
| Epic Games Store | `deploy epic upload` | The product in Epic's Developer Portal, and Epic's BuildPatch Tool |
| GOG | `deploy gog upload` | A game that GOG accepted, and GOG's [Pipeline Builder](https://docs.gog.com/pb-build-game/) |
| Google Play | `deploy google-play upload` | The first bundle uploaded by hand in Play Console, and a service account that may release the app |
| App Store, Mac App Store | `deploy app-store upload` | The app and an API key in App Store Connect, and a build signed on a Mac |
| Microsoft Store | `deploy microsoft-store pack` and `upload` | The first submission made by hand, the Windows SDK, and Microsoft's [msstore](https://learn.microsoft.com/windows/apps/publish/msstore-dev-cli/overview) |
| Samsung Galaxy Store | `deploy galaxy-store upload` | The app and a service account in Seller Portal |
| Huawei AppGallery | `deploy appgallery upload` | The app and a service account in AppGallery Connect |
| Amazon Appstore | `deploy amazon upload` | An app that is live, and a security profile |
| Aptoide | `deploy aptoide upload` | An Aptoide Connect account of the type Developer with its yearly subscription, and an API key |
| AltStore, SideStore, Feather | `deploy altstore source` | An `.ipa` made on a Mac, and a place on the internet for your files |
| Meta Horizon Store | `deploy meta upload` | The app in Meta's dashboard, and Meta's [ovr-platform-util](https://developers.meta.com/vr/resources/publish-reference-platform-command-line-utility/) |
| Poki | `deploy poki upload` | A game that Poki accepted, and Node.js 20.7 or newer |
| Nimble Fox | `deploy nimble-fox upload` | A Nimble Fox account, and Node.js 20 or newer |
| SideQuest | `deploy sidequest notify` | A listing, and the APK at an `https` address |
| Nexus Mods | `deploy nexus-mods upload` | A mod page with one file uploaded by hand, and your personal API key |
| STOVE | `deploy stove upload` | The product in STOVE Studio, and STOVE's [CLI Uploader](https://studiodocs.onstove.com/en/build-management/uploader-cli) |

These commands need blazium-cli 0.1.57 or newer. They are tested with stand-ins for the platforms, not yet with a real account, so look at the platform's own page after your first upload:

| Platform | Command | What you need first |
|---|---|---|
| Snap Store | [`deploy snap upload`](#snap-store) | A registered snap name, and `snapcraft` |
| Xbox and Xbox on PC | [`deploy xbox upload`](#xbox) | A product in Partner Center, and Microsoft's [Package Uploader](https://github.com/microsoft/PackageUploader) |
| Reddit | [`deploy reddit upload`](#reddit) | A Devvit project with your Web export, and Node.js 20 or newer |
| Facebook Instant Games | [`deploy facebook-instant upload`](#facebook-instant-games) | An app that Meta accepted |
| VIVERSE | [`deploy viverse upload`](#viverse) | The app in VIVERSE Studio, and Node.js 22.15 or newer |
| Gumroad, Fourthwall | [`deploy gumroad upload`, `deploy fourthwall upload`](#gumroad-and-fourthwall) | A product in your shop |
| IndieGala, Game Jolt | [`deploy indiegala upload`, `deploy game-jolt upload`](#indiegala-and-game-jolt) | The page of the game, and an upload token |
| OPPO App Market | [`deploy oppo upload`](#oppo-app-market) | A company account with access to OPPO's API |
| Telegram, LINE | [`deploy telegram set-url`, `deploy line set-url`](#telegram-and-line) | A bot or a LIFF app, and a server of your own for the game |
| WeChat, Douyin, TikTok, Meituan, Alipay, Bilibili, Zalo | [`deploy wechat upload` and others](#mini-games) | A verified account at the platform |

Which plan covers which platform is on [Plans](./plans.md#publishing-to-other-platforms).

## Try it first

Every command in this list has `--dry-run`. It shows the plan and uploads nothing. Except for Steam and itch.io, it also contacts nobody and starts no tool.

```bash
blazium-cli deploy google-play upload game.aab --package com.example.game --dry-run
```

## Epic Games Store

```bash
blazium-cli deploy epic upload ./build --version 1.2.0-windows --launch game.exe
```

1. In the [Developer Portal](https://dev.epicgames.com/portal), open your product, then **Epic Games Store > Artifacts and Binaries**. Download the BuildPatch Tool there. If it is not on `PATH`, put its path into `BLAZIUM_EPIC_BUILDPATCHTOOL`.
2. Copy the BPT client id and secret from **Product Settings > BPT credentials** into `BLAZIUM_EPIC_CLIENT_ID` and `BLAZIUM_EPIC_CLIENT_SECRET`.
3. Name your product with `--organization`, `--product` and `--artifact`, or keep the ids [in a file](#keep-the-settings-in-a-file).
4. Run the command. Every upload needs a new version name, also for another platform.
5. Attach the build to the artifact in the portal and send it to review.

## GOG

GOG chooses its games. Send yours in on [gog.com/indie](https://www.gog.com/indie) first. When GOG has accepted it, you get access to the Developer Portal and the Pipeline Builder.

```bash
blazium-cli deploy gog upload project.json --version 1.2.0 --branch beta
```

You need blazium-cli 0.1.53 or newer.

1. Make the project file once with GOG's Build Creator. It says which folder is uploaded. It also holds the client secret of your game, so do not publish it.
2. If the Pipeline Builder is not on `PATH`, put its path into `BLAZIUM_GOG_PIPELINE_BUILDER`.
3. Sign in once in the tool. In CI, set `BLAZIUM_GOG_USERNAME` and `BLAZIUM_GOG_PASSWORD` instead.
4. Run the command. `--branch` gives the build to a private branch for testers. If that branch has a password, put it into `BLAZIUM_GOG_BRANCH_PASSWORD`.
5. Publish the build to **Master**, the branch that players get, in the Developer Portal. No tool can do that step.

GOG tests that the build has no copy protection, and that single-player works offline and without GOG Galaxy. It must not mention or link to other stores.

:::caution
The Pipeline Builder takes passwords only as arguments. Other users of the same computer can see them while the upload runs. Use a computer or runner of your own.
:::

## Google Play

**Before you upload:** games exported with Blazium Engine 0.9.83 to 0.9.142 close at the start. Use 0.9.149 or newer, or add [this file](./engines.md#android-start-crash) first.

Export an Android App Bundle (AAB) with the Gradle build, then:

```bash
blazium-cli deploy google-play upload game.aab --package com.example.game --release-notes "en-US=New levels"
```

- The release is a **draft** on the **internal** track. Choose another track with `--track`.
- `--status completed` releases to everyone on the track. `--status inProgress --user-fraction 0.1` starts with 10% of the players.
- When Google is reviewing earlier changes, the upload stops. `--cancel-review` replaces what is in review.
- If the last step gets no clear answer, look in Play Console before you try again.

Put the JSON key of the service account, or the path of its file, into `BLAZIUM_GOOGLE_PLAY_SERVICE_ACCOUNT`.

### What Google asks of the build

| Google's rule | Blazium Engine 0.9.149 |
|---|---|
| New apps are uploaded as an AAB | Turn on **Gradle Build > Use Gradle Build** and set **Export Format** to **Export AAB** |
| Target [Android 16 (API level 36)](https://support.google.com/googleplay/android-developer/answer/11926878), for new apps and updates since 31 August 2026 | Met. Leave **Target SDK** empty |
| [16 KB memory pages](https://developer.android.com/guide/practices/page-sizes) on 64-bit devices. Google refuses updates without them from 1 February 2027 | Met for `arm64-v8a` and `x86_64` |

The last row covers the engine. If your game uses a GDExtension or an Android plugin with its own `.so` files, get a version of it with 16 KB pages from its maker.

If you have a personal account that was created after 13 November 2023, Google first wants a [closed test](https://support.google.com/googleplay/android-developer/answer/14151465) with 12 testers for 14 days.

### Google Play Games on PC

Players on Windows can get the same bundle. Turn on the architecture **x86_64** as well, so it runs without translation. The game has to be [playable with mouse and keyboard](https://developer.android.com/games/playgames/start), and it must not need permissions that a PC does not have, such as camera or location.

## App Store and Mac App Store

```bash
blazium-cli deploy app-store upload game.ipa --app-id 1234567890 --wait
blazium-cli deploy app-store upload game.pkg --app-id 1234567890 --version 1.2.0 --build 34
```

- `--app-id` is the Apple ID of the app, a number from **App Information**.
- The command runs on every system. Only signing the build needs a Mac.
- C# games for iPhone and iPad can only be exported with the editor for macOS, which is not available for download yet.
- The build appears in TestFlight. You send the version to review in App Store Connect.
- `--wait` waits until Apple has processed the build, and shows Apple's message if it is refused.

Create an API key in App Store Connect. Put the text of its `.p8` file, or the path, into `BLAZIUM_APP_STORE_KEY`, and its id into `BLAZIUM_APP_STORE_KEY_ID`. A team key also needs `BLAZIUM_APP_STORE_ISSUER_ID`.

For the Mac App Store, turn on **App Sandbox** in the macOS preset before you export. Turn on **Network Client** too if your game goes online, or every connection fails. Then sign the app on a Mac with your App Store certificates and pack it as a `.pkg` file. Apple explains this in [Packaging Mac software for distribution](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution).

## Microsoft Store

A Windows export is not an MSIX package. Pack it first, on Windows with the [Windows SDK](https://learn.microsoft.com/windows/apps/windows-sdk/downloads):

```bash
blazium-cli deploy microsoft-store pack ./build --launch game.exe --version 1.2.0 --logo logo.png --title "My Game" --identity-name 12345Studio.MyGame --publisher "CN=01234567-89AB-CDEF-0123-456789ABCDEF" --publisher-name "My Studio"
```

- You need blazium-cli 0.1.53 or newer for `pack`.
- The last three values are in Partner Center, on the page **Product identity** of your app. You can keep them [in a file](#keep-the-settings-in-a-file).
- `--title` is the name that you reserved in Partner Center. `--logo` is a square PNG of at least 150x150.
- The version has up to three numbers, and the first is not 0. It must be higher than the one in the Store.
- The result is `game.msix`. It is not signed, because the Store signs it. To install it on your own computer, you have to sign it yourself.
- An installed game cannot write into its own folder. Save to `user://`.

Make the first submission by hand in Partner Center. For every update after that:

```bash
msstore reconfigure
blazium-cli deploy microsoft-store upload game.msix --app-id 9NBLGGH4R315
```

`msstore reconfigure` signs in, once for each computer. The update stays a draft until you add `--submit`. It **replaces** a draft that is already open. If `msstore` is not on `PATH`, put its path into `BLAZIUM_MSSTORE_CLI`.

## Samsung Galaxy Store

```bash
blazium-cli deploy galaxy-store upload game.apk --content-id 000012345678
```

The build joins the update of your app and goes to the same devices as the newest build. Put the id of the service account into `BLAZIUM_GALAXY_STORE_ACCOUNT`, and its private key or the path into `BLAZIUM_GALAXY_STORE_KEY`.

## Huawei AppGallery

```bash
blazium-cli deploy appgallery upload game.aab --app-id 123456789
```

Set the countries of the app in AppGallery Connect first. `--mainland-china` also distributes the package on the Chinese mainland. Put the JSON of the service account, or the path of its file, into `BLAZIUM_APPGALLERY_SERVICE_ACCOUNT`.

## Amazon Appstore

```bash
blazium-cli deploy amazon upload game.apk --app-id com.example.game
```

- Amazon takes an APK here, no AAB.
- The command opens an upcoming version. If one is open already, it stops. `--use-open` puts the build into it.
- When the app has several APKs, choose the one to replace with `--apk`.

Put the client id and secret of the security profile into `BLAZIUM_AMAZON_CLIENT_ID` and `BLAZIUM_AMAZON_CLIENT_SECRET`.

## Aptoide

Aptoide takes APK files, not app bundles.

```bash
blazium-cli deploy aptoide upload game.apk --release-notes "en=New levels"
```

You need blazium-cli 0.1.55 or newer.

1. Upload the first version by hand in [Aptoide Connect](https://docs.connect.aptoide.com/), unless your game is on Google Play. Aptoide also checks there that the game is yours.
2. Put your API key into `BLAZIUM_APTOIDE_API_KEY`.
3. Run the command. Add an OBB file with `--obb`. Aptoide leaves out one with a wrong name, so the command checks the name first.
4. Approve the version in Aptoide Connect, or use `--submit` to send it to review at once.

Sign the APK with the same key as before and as on Google Play. Aptoide refuses a game with Google Play Billing. If you sell with Aptoide's SDK, add `--billing aptoide-sdk`.

## AltStore, SideStore and Feather

These apps install iOS games from a source: a JSON file that you host. Players add its address to their app. The command makes the file, and adds each new version to it:

```bash
blazium-cli deploy altstore source game.ipa --source source.json \
  --url https://example.com/game-1.2.0.ipa \
  --icon https://example.com/icon.png \
  --developer "My Studio" --description "A small game about frogs."
```

You need blazium-cli 0.1.55 or newer.

1. Export for iOS and make the `.ipa` on a Mac.
2. Run the command. It reads the version and the permissions from the `.ipa`, because AltStore refuses a game that asks for more than its source says. It sends nothing.
3. Upload the `.ipa` to the address of `--url`, and the source file next to it.
4. Give players the address of the source file.

For the next version, `--url` and `--notes` are enough. What you add to the file by hand stays, except the permissions, which the command reads again each time.

**AltStore PAL** is a store for the EU, Japan and Brazil. It needs a paid Apple Developer account and Apple's notarization. Follow [AltStore's guide](https://faq.altstore.io/developers/distribute-with-altstore-pal) to get the package from Apple and to host it unchanged. Then run the command with the address of its `manifest.json` as `--url`, with `--marketplace-id` (the Apple ID of the app) and with `--size` (the bytes of one file in the folder `variant`).

## Drafts and reviews

The Microsoft, Samsung, Huawei and Amazon commands leave a draft. Add `--submit` to send it to review. When an error starts with `outcome_unknown:`, the store gave no clear answer. Look there before you try again.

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

## Nimble Fox

Sign in once, then upload the folder of your Web export from the folder of your project:

```bash
npx nimblefox@0.1.3 login
blazium-cli deploy nimble-fox upload ./build --title "My game"
```

- The new version is **released at once**. There is no draft.
- `--visibility` is `private`, `unlisted` or `public`. Nimble Fox reviews a public listing.
- Nimble Fox's tool keeps the id of your game in `.nimblefox/state.json`. Keep that file, or the next upload makes a new game.
- In CI, put a token into `NIMBLEFOX_TOKEN`.

The upload runs Nimble Fox's own CLI, version 0.1.3. To use another one, put its path into `BLAZIUM_NIMBLEFOX_CLI`.

## SideQuest

SideQuest takes no file. The command tells it the new version code and where the APK is:

```bash
blazium-cli deploy sidequest notify --version-code 12 --url https://example.com/game.apk
```

With `--url`, SideQuest replaces the APK address of your listing. Copy the release webhook address from App Studio into `BLAZIUM_SIDEQUEST_WEBHOOK`. Keep it secret: who has it can change your listing.

## Nexus Mods

Nexus Mods hosts mods, not whole games. Use it for mods of your game. See [Mods](./mods.md).

```bash
blazium-cli deploy nexus-mods upload mod.zip --file-id 12345 --version 1.2.0
```

- You need blazium-cli 0.1.50 or newer.
- **The new version is public at once** when the mod page is public.
- Upload the first file by hand. Its id is in the Files tab of the mod page when **Advanced** is switched on.
- Put your personal API key in `BLAZIUM_NEXUS_API_KEY`.
- `--description` tells players what is new, in up to 255 characters.
- `--archive-old` archives the version before.
- `--set-mod-version` shows the new version number on the mod page too.

## STOVE

STOVE is a store for PC games from South Korea. Its CLI Uploader is a beta tool for Windows and Linux.

```bash
blazium-cli deploy stove upload ./build --game GM-20A5-67F4E943_IND --description "Version 1.2.0"
```

1. Create the project and the product in [STOVE Studio](https://studio.onstove.com/en). Copy the game id of the product.
2. Invite a second STOVE account to your group, only for uploads. It has to sign in with an email address and a password. The tool does not work with mobile OTP or with a Google or Naver sign-in.
3. Ask store.support@smilegate.com for the caller-detail key of the CLI Uploader.
4. Put the three values into `BLAZIUM_STOVE_USER`, `BLAZIUM_STOVE_PASSWORD` and `BLAZIUM_STOVE_CALLER_DETAIL`. If the tool is not on `PATH`, put its path into `BLAZIUM_STOVE_UPLOADER`.
5. Export your game for Windows into a folder of its own and run the command. `--description` takes up to 60 characters.
6. In STOVE Studio, choose the program that starts the game, then send the build to review.

You need blazium-cli 0.1.54 or newer.

## Snap Store

```bash
blazium-cli deploy snap upload my-game_1.0.0_amd64.snap --release edge
```

Without `--release`, no channel gets the snap. Sign in once with `snapcraft login`. In CI, put the text from `snapcraft export-login` into `BLAZIUM_SNAPCRAFT_CREDENTIALS`. How to make the snap is on [Publish on the Snap Store](./snap-store.md).

## Xbox

```bash
blazium-cli deploy xbox upload game.msixvc --product 9NBLGGH4R315 --branch Main
```

Released Blazium editors cannot export this package. It needs an editor built with the Xbox module and Microsoft's Game Development Kit. For Windows PCs, the [Microsoft Store](#microsoft-store) is the easier way.

Put the values of an Entra application that Partner Center knows into `BLAZIUM_XBOX_TENANT_ID`, `BLAZIUM_XBOX_CLIENT_ID` and `BLAZIUM_XBOX_CLIENT_SECRET`. The package goes to a branch, or to a flight with `--flight`. You publish it in Partner Center.

## Reddit

```bash
blazium-cli deploy reddit upload ./devvit-project
```

Name the folder of the Devvit project, not of the export. The new version is private. `--publish` sends it to Reddit's review, **together with the source code of the project**. Sign in once with `npx devvit@0.15.9 login`. In CI, put the content of `~/.devvit/token` into `BLAZIUM_REDDIT_TOKEN`. How to make the project is on [Publish a game on Reddit](./reddit.md).

## Facebook Instant Games

```bash
blazium-cli deploy facebook-instant upload bundle.zip --app-id 1234567890
```

The ZIP file needs `index.html` and `fbapp-config.json` at its top level. Put an access token into `BLAZIUM_FACEBOOK_TOKEN`, best one of a System User. Then test the bundle in Meta's App Dashboard under **Web Hosting**, and push it to players there.

## VIVERSE

```bash
blazium-cli deploy viverse upload ./build --app-id APP_ID
```

Name the folder of your Web export. The sign-in comes from `BLAZIUM_VIVERSE_EMAIL` and `BLAZIUM_VIVERSE_PASSWORD`, or from [VIVERSE's own tool](https://docs.viverse.com/standalone-app-publishing/publishing-to-viverse-with-the-cli). Then send the game to review in VIVERSE Studio.

## Gumroad and Fourthwall

```bash
blazium-cli deploy gumroad upload game.zip --product my-game --download
blazium-cli deploy fourthwall upload game.zip --product PRODUCT_ID
```

:::caution
Buyers get these files at once. On Fourthwall this counts for products that are public.
:::

- **Gumroad:** install [Gumroad's tool](https://github.com/antiwork/gumroad-cli) and sign in with `gumroad auth login`, or set `BLAZIUM_GUMROAD_TOKEN`. Without `--download`, the command takes a Web build for play in the browser. It goes live only with `--promote`.
- **Fourthwall:** put the two values of an API key into `BLAZIUM_FOURTHWALL_USERNAME` and `BLAZIUM_FOURTHWALL_PASSWORD`. Older files stay on the product until you remove them.

## IndieGala and Game Jolt

```bash
blazium-cli deploy indiegala upload ./build --os win
blazium-cli deploy game-jolt upload game.zip --game 12345 --package 67890 --version 1.2.0
```

- **IndieGala:** install [galaK](https://docs.indiegala.com/dev_showcase/galak.html). Set `BLAZIUM_INDIEGALA_EMAIL`, and `BLAZIUM_INDIEGALA_TOKEN` with the upload token of the game. You enable the build on the page of the game. The command takes Windows and Linux builds.
- **Game Jolt:** install [gjpush](https://github.com/gamejolt/cli) and set `BLAZIUM_GAMEJOLT_TOKEN`. Only testers get a token from Game Jolt. Add `--browser` for a Web build. **Players may get the build at once** if the package is visible. Without a token, add a release with your ZIP file on the page of your game.

## OPPO App Market

```bash
blazium-cli deploy oppo upload game.apk
```

OPPO gives access to its API only to companies and partner games. Set `BLAZIUM_OPPO_CLIENT_ID` and `BLAZIUM_OPPO_CLIENT_SECRET`. Make the first version by hand. The command only sends the file to OPPO, because OPPO has no draft. To send a version to review, add `--submit`, `--package`, `--version-code` and `--details`, a JSON file with the texts and pictures that [OPPO asks for](https://open.oppomobile.com/documentation/page/info?id=10999).

## Telegram and LINE

You host the Web export on your own server. These commands tell the platform where it is:

```bash
blazium-cli deploy telegram set-url https://example.com/game/ --text Play --chat-id 42
blazium-cli deploy line set-url https://example.com/game/ --liff-id 1234567890-AbcdEfgh --production
```

- **Telegram:** put the token from BotFather into `BLAZIUM_TELEGRAM_BOT_TOKEN`. `--chat-id` changes the button in one chat, for a test. `--production` changes it for every player.
- **LINE:** set `BLAZIUM_LINE_CHANNEL_ID` and `BLAZIUM_LINE_CHANNEL_SECRET`. The new address counts at once for everyone.

## Mini games

```bash
blazium-cli deploy wechat upload ./build --app-id wx0123456789 --version 1.2.0 --notes "New levels"
```

Each command makes a development or test version. You send it to review on the platform's own page.

| Platform | Command | Secrets | What to know |
|---|---|---|---|
| WeChat | `deploy wechat upload` | `BLAZIUM_WECHAT_KEY` | Put the address of your computer on the list beside the upload key |
| Douyin | `deploy douyin upload` | `BLAZIUM_DOUYIN_TOKEN` | `project.config.json` has to name the same app |
| TikTok | `deploy tiktok upload` | `BLAZIUM_TIKTOK_EMAIL` and `BLAZIUM_TIKTOK_PASSWORD` | Uses `--client-key` in place of `--app-id`, and no `--version` |
| Meituan | `deploy meituan upload` | `BLAZIUM_MEITUAN_APP_SECRET` | Takes the WeChat export, and no `--version` |
| Alipay | `deploy alipay upload` | `BLAZIUM_ALIPAY_IDENTITY_KEY` | Blazium has no export for Alipay |
| Bilibili | `deploy bilibili upload` | `BLAZIUM_BILIBILI_TOKEN` | Uses `--user` in place of `--app-id`, and no `--version`. One package may have 4 MB, which is less than the engine needs |
| Zalo | `deploy zalo upload` | `BLAZIUM_ZALO_TOKEN` | No `--version`. Files up to 3 MB, so the engine has to load from your own server |

The exports for WeChat, Douyin and TikTok do not work in Blazium Engine up to 0.9.155.

:::caution
The tools of VIVERSE, IndieGala, Douyin and Zalo take a password or token as an argument. Other users of the same computer can see it while the upload runs. Bilibili's tool does not check the certificate of the server while it sends the token. Use a computer or runner of your own.
:::

## Steam and itch.io

```bash
blazium-cli deploy steam upload
blazium-cli deploy itch push ./build --target user/game:windows
```

After the first upload of a Web export to itch.io, open the edit page of your game there once. Set the kind of project to **HTML**, and mark the upload as playable in the browser.

The setup for both is in the [blazium-cli README](https://github.com/blazium-games/blazium-cli#deploy-stores).

### Play your Steam game on GeForce NOW

GeForce NOW streams games to people with weak computers. It takes the build from Steam, so there is nothing more to upload.

1. In Steamworks, turn on Steam Cloud for your game. A player can get a new computer each time, and without Steam Cloud the progress is lost.
2. With Steam Auto-Cloud, choose the root `WinAppDataRoaming` and the subdirectory `Blazium/app_userdata/<name of your project>`. A Windows game saves `user://` there, unless you turned on **Use Custom User Dir** in the project settings.
3. The owner of the Steamworks account signs the Steam Cloud Gaming Addendum.
4. On the store page of your game, open **Basic Info** and tick both boxes under **Cloud Play**. Then publish the change.

NVIDIA checks the game before it appears, and Valve takes only a limited number of games. You are paid as for any other sale on Steam. [Valve's page](https://partner.steamgames.com/doc/features/cloudgaming) has the details and the link to the addendum.

## Register your Android game with Google

Google checks who made an Android app, also when it does not come from Google Play. The check started on September 30, 2026 in Brazil, Indonesia, Singapore and Thailand. It covers installs from Google Play, Samsung, Xiaomi, OPPO, HONOR, vivo and Palm Store. In 2027 it comes to all countries. Google also wants to add all other Android stores soon.

A game that is not registered cannot be installed there in the normal way. So do this before you release:

1. **Your game is on Google Play:** use your Play Console account. It registers that game for you. You can also add games there that you give out in other places.
2. **It is not:** open an account in the Android Developer Console. It costs $25 once, and Google asks for proof of who you are.
3. Register the package name of your game with an APK that is signed with your key. Keep that key safe, because every update needs it.

For a class or a small group of testers, a free account without an identity check covers up to 50 devices. Installing over USB with `adb` works as before. Read [Google's guide](https://developer.android.com/developer-verification/guides) for the details.

## Stores where you upload by hand

**Shops that sell keys.** Some shops sell activation keys, most often for Steam. Your build stays on Steam, and there is nothing to upload. You write to the shop, agree on terms, and send keys:

| Shop | How to ask |
|---|---|
| Fanatical | publish@fanatical.com, from its [About page](https://www.fanatical.com/en/about-us) |
| Green Man Gaming | bizdev@greenmangaming.com, from its [publishing page](https://www.greenmangaming.com/company/publishing/) |
| Nuuvem (Latin America) | The form on its [partner page](https://www.nuuvem.com/partners) |
| MacGameStore and WinGameStore | The form on its [publisher page](https://www.macgamestore.com/information/Publishers/) |
| GamersGate | Its [contact page](https://www.gamersgate.com/contact/) |

Read Valve's [rules for Steam keys](https://partner.steamgames.com/doc/features/keys) first. Valve looks at every request for keys. Players on Steam must not get a worse deal than players of another shop. For your first game, you wait three weeks after you create the app before you can ask for keys.

**Shops for plain downloads.** These shops hand a file to the buyer. They have no launcher and no updates. Export your game for each system, put each export into its own ZIP file, and upload the ZIP files to one product. Add a short text file that says how to start the game.

| Shop | What you can sell | Largest file | Adult games |
|---|---|---|---|
| [Gumroad](https://gumroad.com/help/article/289-file-size-limits-on-gumroad) | Paid and free games | 20 GB, or 250 MB for all files of a free product | No |
| [Payhip](https://help.payhip.com/article/59-uploading-your-digital-product) | Paid and free games | 5 GB | No pornography |
| [Fourthwall](https://docs.fourthwall.com/guides/create-digital-products) | Games next to merchandise | 1 GB, or 25 MB on a free plan | No |
| [Ko-fi](https://more.ko-fi.com/terms) | Games next to tips and memberships | Look in the shop's form | No |
| [BOOTH](https://booth.pm/guide) (Japan) | Paid and free games | Look in the shop's form | Yes, with an R-18 mark |
| [Freem!](https://www.freem.ne.jp/information/policy_contents_guideline) (Japan) | Free games for Windows only | 2 GB | No |

- Windows may warn people about a game that is not signed. A Mac blocks a game that is not notarized until the player allows it.
- Gumroad and Fourthwall also take files [from blazium-cli](#gumroad-and-fourthwall).
- Freem! checks every game. It must run without the internet and without a sign-up, and it needs a readme file with the name of its author. Tell players what your game sends, for example crash reports, and ask them first.

**Licence keys of Gumroad and Payhip.** The shop makes one key for each buyer. Your game can ask the shop if a key is valid:

- **Gumroad:** the [check](https://gumroad.com/help/article/76-license-keys) needs the id of the product and the key of the buyer. Neither is a secret of yours, so the game can ask by itself. Set `increment_uses_count` to `false`, or each start counts as a use.
- **Payhip:** the [check](https://payhip.com/api-reference) also needs a secret key. Never put that into a game, because players can read it there. Ask from a server of your own.
- Let people play when the shop cannot be reached. Remember a key that was valid once.

**Your keys for blazium.games in other shops.** You may sell [game keys](./mcp/reference.md#game-keys) of your own game in other shops, at your own price. A buyer enters the key at [blazium.games/redeem](https://blazium.games/redeem) and gets the game with all updates. Each buyer needs a different key. Gumroad and Payhip make their own keys, which do not work on blazium.games. So send each buyer a key by hand, or let a server of yours send it after a sale. Never put a list of keys into the file that all buyers get.

**Kongregate, Y8 and GamePix.** Upload your Web export on the page of the portal. For scores and ads, see [Publish to web game portals](./web-portals.md).

**Zoom and Microsoft Teams.** You host the Web export on your own server. See [Show a Web export in Zoom or Microsoft Teams](./web-meeting-apps.md).

**Ghost and beehiiv.** Show your Web export inside a post on your site. See [Put a web game into a post](./web-game-in-a-post.md).

**Headsets and TVs.** PICO, VIVEPORT, LG and Samsung take your game by hand. For the settings and a check of your build, see [Publish on headsets and TVs](./headsets-and-tv.md).

**Flathub.** Flathub builds your game from a text file, the manifest, that you send as a pull request on GitHub. People review it. You write the manifest, the request and your answers yourself, because Flathub does not take them from AI tools. If the source code of your game is public, Flathub builds the game from that code. Start with [Flathub's requirements](https://docs.flathub.org/docs/for-app-authors/requirements).

**F-Droid.** This store takes free software only: the code, and every library in the game, need a free license. F-Droid builds the game and the engine from source code. You send a recipe as a merge request, and people review it. Your project should have at least 6 months of public work behind it. Start with [F-Droid's rules](https://f-droid.org/en/docs/Inclusion_Policy/).

**Other Android stores.** These take your Android export on their website. blazium-cli has no command for them:

| Store | What to know |
|---|---|
| [TapTap](https://developer.taptap.io/docs/store/store-creategame/) | APK only. Texts in English are required for a worldwide release. Your page can collect sign-ups before the game is ready |
| [ONE Store](https://onestore-dev.gitbook.io/dev/eng/docs/apps/register-app) (South Korea and other countries) | APK or AAB, up to 2 GB. Private persons can join too. The fee is 20% |
| [QooApp](https://open.qoo-app.com/intro/) | APK. The editors prefer anime games. You get 75% of the sales |
| [Uptodown](https://www.uptodown.dev/) | Free. People test every game before it is published |
| [PhonePe Appstore](https://developer.phonepeappstore.com/) (India) | APK or AAB. Listing is free. It was called Indus Appstore before |
| [vivo](https://developer.vivo.com/doc/detail?id=203) | Only games that earn with ads. Agree with vivo first |

**WeGame.** This store for mainland China takes games from companies only, and no VR games. A company from another country needs a Chinese publisher, who gets the approval of the government for the game. See [WeGame's questions and answers](https://developer.wegame.com/developer/faq_en.html).

**Any other store.** Export with the preset of its platform and upload the file on the page of the store.

## Keep the settings in a file

Put a `blazium-deploy.yml` next to your game, so the commands need fewer flags. Secrets stay in environment variables:

```yaml
epic:
  organization_id: o-example
  product_id: example-product
  artifact_id: example-artifact
  client_id: ${BLAZIUM_EPIC_CLIENT_ID}
  client_secret: ${BLAZIUM_EPIC_CLIENT_SECRET}

gog:
  username: ${BLAZIUM_GOG_USERNAME}
  password: ${BLAZIUM_GOG_PASSWORD}

google_play:
  package: com.example.game
  service_account: ${BLAZIUM_GOOGLE_PLAY_SERVICE_ACCOUNT}
  track: internal

app_store:
  app_id: "1234567890"
  key: ${BLAZIUM_APP_STORE_KEY}
  key_id: ${BLAZIUM_APP_STORE_KEY_ID}
  issuer_id: ${BLAZIUM_APP_STORE_ISSUER_ID}

microsoft_store:
  app_id: 9NBLGGH4R315
  identity_name: 12345Studio.MyGame
  publisher: CN=01234567-89AB-CDEF-0123-456789ABCDEF
  publisher_name: My Studio

galaxy_store:
  content_id: "000012345678"
  account: ${BLAZIUM_GALAXY_STORE_ACCOUNT}
  key: ${BLAZIUM_GALAXY_STORE_KEY}

appgallery:
  app_id: "123456789"
  service_account: ${BLAZIUM_APPGALLERY_SERVICE_ACCOUNT}

amazon:
  app_id: com.example.game
  client_id: ${BLAZIUM_AMAZON_CLIENT_ID}
  client_secret: ${BLAZIUM_AMAZON_CLIENT_SECRET}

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
