---
title: Crash reporting
sidebar_position: 5
description: Send crash reports, dumps, and logs from your game to Blazium Games.
---

# Crash reporting

Games send crashes to `https://api.blazium.online/api/v1/public/crashes`. Reports appear on your game's dashboard, through the MCP tools `list_game_crashes` and `get_crash`, and in a terminal or CI job through [`chauffeur crashes`](./cli/reference/crashes.md). Player-written bug tickets are separate: see [In-game bug reporter](./bug-reporter.md). Crash scopes do not list or update those tickets. For the unified consent flow (crashes, script errors, performance metrics, and usage), field inventory, and install-ID export/deletion across engines, see [Know how your game runs](./telemetry.md) and [Store privacy forms](./store-privacy-forms.md).

For frame time, memory and other measurements, see [Performance metrics](./metrics.md).

## What your game needs

A game identifies itself with two values. Neither is a secret, so both can ship inside the game. Players do not sign in and do not enter a code.

| Header | Value |
|--------|-------|
| `X-App-Id` | The app ID (game uid) |
| `X-Build-Id` | The build's `build_id`, or the `external_id` you registered for that target |

Open **Edit → Builds** on the listing. Under **Crash reports**, copy **App ID**. Under **Uploaded builds**, choose **Manage** on the build you are testing and copy **Build ID**. If the list is empty, [register a build](./cli/index.md#quickstart) first. Both IDs are also in the upload response, `get_deploy_info` and `list_game_builds`. If you use an `external_id` such as a version or a commit, send the original `os`, `arch` and `channel` with each report, so the service can find the right build. The report is stored under that build's `build_id`.

A build that is not registered to that app is refused with `4030`. Every OS, arch and channel is its own build.

Ask the player before you send a report, and never put a secret in the game or in Project Settings.

## What each platform captures

| Platform | Crashes with a stack | Errors | How |
| --- | --- | --- | --- |
| Windows, Linux | Yes | Script errors. From 0.9.182 also [runs without a normal end](#runs-without-a-normal-end) | Blazium Engine, in export templates built with the crash reporter. See [Blazium Engine](#blazium-engine) |
| Browser player | No | Uncaught errors, rejected promises, aborts, out of memory and a lost graphics context | The page asks the player. See [Errors in the browser player](./script-errors.md#errors-in-the-browser-player) |
| Android | From Blazium Engine 0.9.155, on Android 11 and newer. See [Android](#android) | Script errors | Blazium Engine or the Godot plugin |
| macOS | From Blazium Engine 0.9.155. See [macOS](#macos) | Script errors. From 0.9.182 also [runs without a normal end](#runs-without-a-normal-end) | Blazium Engine or the Godot plugin |
| iOS | From Blazium Engine 0.9.182. See [iOS](#ios) | Script errors | Blazium Engine or the Godot plugin |
| Stock Godot | With the native extension, on Windows, Linux, macOS, Android and iOS. See [Stock Godot](#stock-godot) | Script errors and unclean exits, with the Godot plugin. See [Collect them with stock Godot](./script-errors.md#collect-them-with-stock-godot) | The [native extension](https://github.com/blazium-games/games_godot) and the Godot plugin |
| Unity | No | Uncaught C# exceptions in standalone players | [Unity package 2.7.0 or newer](./script-errors.md#unity) with Unity 2021.3 or newer. Requires player consent. |
| Unreal | Windows x64 with a reduced dump | Only what you send | [Native crash reports](#unreal-on-windows) are optional in plugin 2.12.0 and later. `ReportBug` creates a separate [player bug ticket](./bug-reporter.md). |
| Defold | Only what you send | Only what you send | `error_event` records an analytics event. It does not create a report on the **Errors** page. |
| Other engines | Only what you send | Only what you send | [Custom reporter](#custom-reporter) or [Send errors](./script-errors.md#send-errors) |

**Publishing a browser game?** Use the browser player row above, including for Unity WebGL. Turn on **Ask browser players for error reports** under **Edit → Webhooks**. The hosted page asks for permission and handles browser errors without changes to your game.

For native games without built-in capture, a developer can [send a crash report](#custom-reporter) or [send script errors](./script-errors.md#send-errors). Check [which engine and plugin versions support script errors](./script-errors.md) before adding your own handler.

The crash-free share needs crash capture. Build health returns `crash_capture` for each build: `full`, `partial`, `errors` or `none`. `partial` is an Android build that can record crashes, but not on every device and not always with a stack, a macOS build from 0.9.155, which records crashes but no freezes, or an iOS build from 0.9.182, which cannot tell when iOS ends the game itself. For `partial`, `errors` and `none` it has no `crash_free_rate`, unless the game sent a `crash` event itself. On Android the engine sends crash reports, but not this event yet. The share of sessions without a crash (`crash_free_session_rate`) follows the same rule: without a recorded crash it is left out for these builds.

Build health does not know if a game made with stock Godot has the native extension. It shows `full` for Windows and Linux and `none` for macOS, Android and iOS, with and without it.

### Unreal on Windows

The [Unreal plugin](./engines.md#unreal) can ask about a crash the next time the player opens the same packaged Windows x64 build. This feature is off by default. It requires plugin 2.12.0 or later and runs outside the editor. Keep it off for class projects and whenever you cannot confirm that the player is an adult playing outside a class. Permission to record gameplay or send a bug ticket does not give permission to send a crash report.

1. **Start the session.** Restore the current player first. Call **Begin Native Crash Session** once on startup with the [app ID and registered build ID](#what-your-game-needs), a local player GUID and a numeric release version such as `1.0.0`. Generate a random GUID once for each local player, keep it on the device and reuse it for that player. Supply three separate answers. Has the project enabled reporting? Is this player an eligible adult outside a class? Has this player opted in to crash reporting? Treat an unknown answer as no.
2. **Ask about this crash.** On **Awaiting Decision**, call **Show Native Crash Form** with the same local player GUID. Bind **Check Permission** to a function that confirms the GUID still belongs to the current player and all three answers are still yes. The form checks again before showing and before sending. It asks once about a matching crash in the previous run, up to seven days later. **No thanks** is the default. Escape or Back declines. **Send report** shares the details of this crash. **Include a reduced crash dump** starts unchecked and applies only to this report.
3. **Check the result.** Read **Native Crash State** while the request is pending. **Sent Details** confirms the report alone. This can happen when the player left the box unchecked, the plugin could not make the smaller file or the upload was never confirmed. **Sent With Dump** confirms both. The plugin does not retry a failed send.
4. **End the session.** Call **End Native Crash Session** before switching players, signing out, turning off reporting or changing eligibility. This clears the plugin's local record. Unreal Engine can write its own crash files even if the player declines. The plugin leaves those files on the device. Configure any separate Unreal crash uploader independently.

In C++, include `BlaziumNativeCrashes.h` and use `UBlaziumNativeCrashes`. If you build your own form, use `AnswerNativeCrash` instead of the built-in form. Recheck the local player and all three permissions, then pass the two choices separately. Start both choices off and decline both if the player closes the form.

The anonymous report includes a random report ID, the game and build IDs, game and engine versions, build type, operating system, processor architecture, crash and submission times and whether a reduced dump is available to send. The optional dump adds the exception code, the game executable’s name and size in memory, symbol identifiers and code locations on the crashing thread. The plugin sends no player ID, original dump, raw memory, paths or logs. See [Unreal symbols on Windows](./cli/symbols.md#unreal-on-windows) to read native function names.

### Android

Blazium Engine 0.9.155 and newer can read Android's own record of how the last run of your game ended. It does this at the next start.

1. In **Project Settings → Application → Crash Reporter**, turn on **Enabled** and **Android Exit Record**, and set **Upload Mode** to **InEngine** or **Both**. Android has no reporter window.
2. Ask the player for permission, for example with the engine's consent window. Nothing is read or saved before the player agrees.
3. Tell your players about it in your privacy policy.

| What happened | Android 12 and newer | Android 11 | Android 10 and older |
| --- | --- | --- | --- |
| Native crash | Report with a stack | Report without a stack | Nothing |
| Java crash | Report without a stack | Report without a stack | Nothing |
| Not responding | Saved with a stack, sent after the player agrees | Saved with a stack, sent after the player agrees | Nothing |
| Ended by Android because memory ran out, while the player was using the game | From 0.9.182, a report without a stack | From 0.9.182, a report without a stack | Nothing |

The report about memory is called "Out of memory". Some devices do not name this reason, and then there is no report. We have not tested it with a real lack of memory yet.

A game that is closed by the player, or by Android in the background, gives no report. A game that crashes at every start before the engine runs cannot send one.

A freeze is never sent by itself. Ask the player at the next start:

```gdscript
func _ready():
    var freezes := CrashReporter.get_freeze_reports()
    if not freezes.is_empty():
        $AskFreeze.set_meta("id", freezes[0].id)
        $AskFreeze.popup_centered()

func _on_ask_freeze_confirmed():
    # A crash report can be on its way at the start.
    while CrashReporter.is_uploading():
        await get_tree().process_frame
    CrashReporter.upload_report($AskFreeze.get_meta("id"))

func _on_ask_freeze_canceled():
    CrashReporter.discard_report($AskFreeze.get_meta("id"))
```

The signal `freeze_report_ready` says the same shortly after the start.

### macOS

Blazium Engine 0.9.155 and newer save a report when your game crashes on a Mac, with Apple silicon or Intel.

1. In **Project Settings → Application → Crash Reporter**, turn on **Enabled** and set **Upload Mode** to **InEngine** or **Both**. There is no crash window for macOS yet.
2. Ask the player for permission. The game sends the report at its next start, and only after a yes.

Freezes are not reported on macOS yet. Build health shows `partial` for macOS builds from 0.9.155, so there is no crash-free share until the game sends a `crash` event. The engine sends this event itself on macOS when you turn on `application/analytics/record_crash_events` and the player agrees.

### iOS

Blazium Engine 0.9.182 and newer save a report when your game crashes on iOS. The game sends it at the next start. We tested this in the iOS simulator, not on an iPhone or iPad yet.

1. In **Project Settings → Application → Crash Reporter**, turn on **Enabled** and set **Upload Mode** to **InEngine** or **Both**. An app on iOS cannot open a crash window.
2. Ask the player for permission, for example with the engine's consent window. With the default settings, nothing is saved before the player agrees.
3. Tell your players about it in your privacy policy, and fill in Apple's form. See [Store privacy forms](./store-privacy-forms.md#apple-app-privacy-app-store-connect).
4. Archive the game in Xcode and [upload its `.dSYM`](./cli/symbols.md). Reports need it to show the names of functions.

| What happened | Report |
| --- | --- |
| Crash on any thread, or `abort()` | Saved with a stack, sent at the next start |
| No new frame for five seconds | Saved if **Detect Hangs** is on, sent only after you ask the player |
| Ended by iOS, for example because memory ran out | Not reported |
| Closed by the player | Not reported |

Time in the background does not count as a freeze. For a freeze, ask the player at the next start with the same code as on [Android](#android).

If several threads abort at the same moment, the report can be lost. Reports wait in the folder of the game and are left out of iCloud and computer backups. To test a crash, start the game from the Home Screen, because Xcode's debugger catches it first.

### Runs without a normal end

A game can end without a crash report, for example when memory runs out, the power fails or the player ends it in a task manager. From Blazium Engine 0.9.182, a game on Windows, Linux or macOS can tell you about this at its next start.

Turn on `application/crash_reporter/report_unclean_exits` in the project settings. It is off by default. Crash reports must be on too, with an **Upload Mode** other than **Disabled**.

- You find it on the **Errors** page as `UNCLEAN_EXIT`, with the build, the last scene, the time, the system and the engine version. It does not say why the game ended, and it does not count as a crash.
- It contains nothing about the player, and is sent only if the player agreed to crash reports.
- A game that is still open when the computer shuts down can be listed too, and so can a server that you stop with a signal.
- The report comes about half a minute after the next start. If the player closes the game sooner, a later start sends it.
- If two copies of the game are open and one stands still for more than about 80 seconds, it can be listed by mistake.
- Runs in the editor or with a debugger are not reported.

For stock Godot, the plugin does this. See [Collect them with stock Godot](./script-errors.md#collect-them-with-stock-godot).

### Stock Godot {/* #stock-godot */}

The [native extension](https://github.com/blazium-games/games_godot) reports crashes of games made with stock Godot 4.1 to 4.8. It works on Windows x86-64, Linux x86-64 and arm64, macOS and Android, and on iOS from Godot 4.2. We tested Android in an emulator and iOS in the simulator, not on a real phone yet.

1. Download the [latest version](https://github.com/blazium-games/games_godot/releases/latest). `blazium_games_godot-<version>.zip` also has the [Blazium Games addon](./engines.md#godot). If you have the addon already, take `blazium_games_native-<version>.zip`.
2. Unpack it into your project folder and restart the editor.
3. Set **Game UID** in **Project Settings → Blazium → Game**, and [upload a build](./deploy.md). The game needs its build ID. For Android, put it into `blazium/game/build_id`.
4. Ask the player, and save the answer with `BlaziumCrash.set_consent(true)` or `false`. With the addon, use its consent window or `set_consent()` instead. Nothing is saved or sent before a yes.
5. Tell your players about it in your privacy policy.
6. Call `BlaziumCrash.induce_crash()` in an exported game, then start the game again. The report is sent at that start.

Reports of a frozen game are off by default, and work on Windows and Linux. The [README of the extension](https://github.com/blazium-games/games_godot#readme) has every setting, what a report contains, and the known limits.

## Who sent a report

Each crash and bug ticket has an `origin`, so you can tell players from your own testing and servers. The service decides it.

| `origin` | Meaning |
|----------|---------|
| `player` | A build on the stable channel, or whose version was promoted to stable before the report |
| `tester` | A build on any other channel, such as `beta`, that never reached stable |
| `developer` | The editor, a game started with **Play**, a debug build, or a developer's own computer |
| `test` | A setup test. It creates no upload addresses, webhooks or notices, and has its own small daily allowance |
| `server` | Your own server, using a server key |

A game can mark its report with `"editor_test": true`, `"editor": true`, `"debug_build": true` or `"origin": "developer"`. It cannot claim to be a server. App IDs and build IDs are public, so treat `player` and `tester` as a description, not as proof. The Crash reports and Bug reports pages can filter by origin, and so can `list_game_crashes` and `list_bug_tickets`. The list of crashes on the website starts with players.

If reports were sorted wrongly, open the problem and use **Correct sender**. It changes the reports the problem has now, and the history keeps who changed it. New reports are sorted as before. Each corrected report keeps the first value as `first_origin`.

## Send reports from your own server

A dedicated server uses a server key, so its reports are marked `server` and have their own limits. Create the key on **Edit -> Server keys** with **Send reports** ticked, or with `request_server_key` and `scopes: ["reports"]`. It is shown once. Keep it on the server: never put it in a build that players download.

| Route | Sends |
|-------|-------|
| `POST /api/v1/server/crashes` | The same body and answer as `/public/crashes` |
| `POST /api/v1/server/events` | The same body as `/public/events`. Funnels must list the key's role as a writer |
| `POST /api/v1/server/metrics` | The same body as [`/public/metrics`](./metrics.md) |
| `POST /api/v1/server/bugs` | A [bug ticket](./bug-reporter.md#file-a-report-without-signing-in) |

Send the key in `X-Server-Key` and the build in `X-Build-Id`. `X-App-Id` is optional and must match the key's game. A key can send 120 reports a minute. It cannot read reports.

A key made before this right existed, or a key for player-run servers, cannot send reports until the owner allows it on **Server keys**. Until then the answer is `4033`.

To pass on a report that came from a player's game, add `"origin": "player"`. Without it the report counts as the server's:

```bash
curl -X POST https://api.blazium.online/api/v1/server/crashes \
  -H "X-Server-Key: $BLAZIUM_SERVER_KEY" \
  -H "X-Build-Id: $BUILD_ID" \
  -H "Content-Type: application/json" \
  -d '{"origin": "player", "os": "windows", "metadata": {"message": "Lost the save file"}}'
```

Do not add the player's name, email or address.

A server has no player install, so do not send `boot_ok` or `crash` launch events from it. Record your own steps as [funnels](./progress.md#funnels) instead.

### The older ingest secret

A backend that already sends `X-Ingest-Secret` keeps working. Use a server key for anything new. **Edit -> Webhooks** shows when the old secret was last used. The owner can remove it there, and a server that still sends it is then refused.

If a project changes owner through a [project ownership handover](./storefront/team-and-keys.md#project-ownership-handover), all active server keys are revoked, the older `X-Ingest-Secret` is cleared, and crash notification webhooks are removed and disabled immediately. The new owner generates fresh server keys and re-adds webhooks after accepting.

## Official apps

For a crash in the [Blazium Editor](https://blazium.app/download), Blazium Hub or Blazium Games Launcher, open the standalone crash reporter. It lists the reports waiting on this computer.

1. Select a report. Leave attachments off unless you want to include the memory dump and any matching log. They may contain personal information.
2. Choose **View details** to read what will be sent.
3. Add an optional description and select **Send Report**.

If sending fails, the report stays on the computer. **Discard** deletes the local report and its attachments. Crash reporter 0.1.11 and earlier still ask for a code for these three apps. Update the app, or choose **Get report code** and follow the page.

## Blazium Engine

Official export templates from **0.9.125+** (Blazium 4.8 line) include both `CrashReporter` and `Analytics` on Windows and Linux, and `Analytics` on Web, macOS, Android, and iOS. From 0.9.155 on, the macOS and Android templates include `CrashReporter` too, and from 0.9.182 on the iOS templates. Both modules stay off until you enable them, so a project that leaves crash reporting and analytics unchecked writes and sends nothing. The Blazium 4.3 line has no public release with both modules. To verify any exported game at runtime, check `Engine.has_singleton("CrashReporter") and Engine.get_singleton("CrashReporter").is_available()` for crash reports and `Engine.has_singleton("Analytics")` for analytics.

Desktop official template archives also carry verified **crash reporter 0.1.13+** binaries for Windows and Linux (`x86_64` and `x86_32`). Earlier crash reporter releases (0.1.12 and older) can close as soon as they open and are rejected by the exporter.

### Connect a game in the Hub

1. Close the project in the Editor. In Blazium Hub, open **Connect Project to Blazium Games**, select your game, and tick **Set up reporting for this project**. New projects start with both reporting boxes unchecked.
2. Choose **Offer crash reports**, **Allow anonymous analytics after player consent**, or both, and enter your game's HTTPS privacy policy URL.
   - Crash reports set `upload_mode` to `Both` and turn on `android_exit_record`. On Windows and Linux, the crash window asks the player before it sends. macOS, Android and iOS have no crash window, so the game sends the report itself at its next start. In both cases, your game must first ask the player for permission, for example with the engine's consent window.
   - Under crash reports, **Include scene and recent actions** (`capture_context` and `include_scene_tree`) adds the active scene path, scene tree outline, and recent breadcrumbs before the crash (no screenshots).
   - **Include the log** (`include_logs`) adds the last 64 KB of the game log, redacted for tokens, emails, and secrets.
   - Analytics asks for player consent in game before you call `Analytics.set_consent(true)` and leaves installation tracking off by default.
3. Click **Connect Project** and reopen the project in Blazium Editor. If `application/config/version` was blank, the Hub sets it to `0.1.0`. Leave `build_id` empty so exports inherit the current project version.

If an older Hub connected your game, it only sends crash reports from Windows and Linux. Open **Connect Project to Blazium Games** again, tick **Also send crash reports from macOS, Android and iOS**, and click **Connect Project**. The Hub changes `upload_mode` to `Both` and turns on `android_exit_record`. Your other reporting settings stay as they are. Then export the game again.

### Export and register the build

1. Open **Project > Export** and pick a Windows, Linux, or Web preset. The export dialog displays separate warnings if any required piece is missing:
   - Missing game ID (link the project in Blazium Hub)
   - Missing or invalid project version / build ID
   - Template missing `crash_reporter` or `analytics` (upgrade to templates `0.9.125+`, or select a custom template built with `crash_reporter=yes analytics=yes`)
   - Missing or outdated (`< 0.1.13`) crash reporter binary
2. On Windows and Linux presets, **Blazium > Bundle Crash Reporter** defaults to **Use project setting**, which automatically locates, verifies (PE/ELF architecture, minimum version `0.1.13`, and SHA-256), and copies `crash_reporter.exe` or `crash_reporter` beside the exported executable and inside `.zip` exports. You can also point **Crash Reporter Source Path** at a verified local binary.
3. Export the game. When manifest generation is enabled, the Editor writes `<game>.blazium-build.yml` beside the exported executable or archive without overwriting hand-written manifests.
4. Register the build with [`chauffeur build`](./cli/reference/builds-and-files.md#chauffeur-build) using your game's deploy credentials (keep deploy credentials out of the game and exported files):

```bash
chauffeur build --asset NightShift.exe.blazium-build.yml
```

#### Two builds with one version

The generated manifest uses `application/config/version` as `external_id` and records a `# export_sha256:` fingerprint comment for the exported file.

- If you export changed files while keeping the same `application/config/version` and target (`os`, `arch`, `channel`), the Editor warns that the build contents changed under the same `external_id`. Uploading again updates that single build row, so crashes and analytics from both binaries are grouped under one build.
- If you keep the same `external_id` across two *different* `version` strings for the same target, the service refuses the upload with HTTP `409` (`4090`) so older telemetry is never silently redirected.
- Bump `application/config/version` (up to 32 characters) for each release, or stamp a unique `build_id` such as `1.0.0+gitsha` in CI before each export.

### Check the connection

Check the connection without crashing your game. Use the same game and build you just registered.

1. In Blazium Editor, open **Project > Tools > Send test report...**. Choose the Windows or Linux preset and select **Send test report**.
2. Copy the report ID from the receipt. In the game's dashboard, open **Crashes > Single reports**.
3. Paste the ID into **Support code or report ID** and select **Show**. Check that the matching report says **Setup test**.

If you lost the receipt, clear the search box, change **Sent by** from **Players** to **Setup tests** and select **Show**. Check the build and time to find your test.

If you use the [command line](./cli/reference/crashes.md#chauffeur-crashes-test), you can send the same test with `chauffeur crashes test --app-id GAME_UID --build-id BUILD_UID`. Replace both placeholders with the IDs from **Builds**.

The test sends a marker with your public app and build IDs. It needs no sign-in or approval code. A matching receipt confirms that this build can reach the service. The test skips attachments, webhooks and player totals. Check an exported build separately before release.

| What you see | What to do |
| --- | --- |
| A receipt but no player crashes | Look under **Setup tests**. Switch back to **Players** when you want to see reports from a public release. |
| Unknown app or build | Compare the project and build IDs with **Builds**. Check that the exported manifest was registered for the same OS, architecture and channel. See [Export and register the build](#export-and-register-the-build). |
| Reporting disabled | Check the project settings and any school restrictions. Respect the player's consent choice. Changing the build ID will not enable reporting. |
| Too many requests | Open **Crashes > Limits and storage**. Check the setup test allowance and reset time. If the limit is still available, wait before trying again. |
| A report arrived without a dump or log | Setup tests have no files. For a real crash, first check what the player chose to include and whether the file allowance was reached. Keep any unsent files for a retry. |

**Crashes > Set up** shows each part with the last time it worked: a build, a launch, a setup test, a crash, its dump, symbols and a readable stack. It also names the reports that were refused in the last week, with the fix.

### Manual Project Settings reference

If you configure settings by hand or in CI instead of the Hub wizard, set these under `application/crash_reporter/`:

| Setting | Value |
|---------|-------|
| `enabled` | `true` |
| `upload_mode` | `Both` (3) for all systems, `InEngine` (1) to always send from the game, or `Sidecar` (2) for the crash window only, which exists on Windows and Linux |
| `android_exit_record` | `true` for crash reports on Android 11 and newer. See [Android](#android) |
| `endpoint` | `https://api.blazium.online/api/v1/public/crashes` |
| `app_id` | The game uid |
| `build_id` | Leave blank to inherit `application/config/version`, or set a registered build UUID / external ID |
| `app_version` | Leave blank to inherit `application/config/version`, or set the build version |
| `build_channel` | `stable`, `beta`, and so on |
| `require_user_consent` | `true` (recommended) |
| `privacy_policy_url` | Your game's HTTPS privacy policy |
| `capture_context` / `include_scene_tree` | Optional (`true` to include active scene path, outline, and recent breadcrumbs) |
| `include_logs` | Optional (`true` to include redacted 64 KB log tail) |

For the sidecar consent UI without the auto-bundle option, place [crash reporter](https://github.com/blazium-games/blazium_crash_reporter) **0.1.13 or later** next to the game executable. With `Sidecar`, nothing is uploaded until the player confirms. With `Both`, the game sends the report itself if the crash window is missing or does not start, and only if the player agreed to crash reports.

### Desktop crash capture in 0.9.149

If a Windows game closes without a report after a worker thread crashes, install the **0.9.149 export templates** and export the game again. Updating the editor alone leaves the old engine in an existing game.

The [desktop crash test](https://github.com/blazium-games/blazium/tree/v0.9.149/misc/scripts/crash_capture) produced one dump per fault on these x86-64 debug and release exports with local capture enabled.

- **Windows** recorded the faulting thread for both main-thread and worker-thread crashes. Only a main-thread crash triggered `NOTIFICATION_CRASH` in the Windows callback tests. Save important progress during play.
- **Linux** recorded the faulting thread for main-thread and worker-thread crashes. Both builds also saved a dump on `SIGABRT`.

**Windows native extensions.** In separate tests on the same exports, a stack overflow in a native extension saved one dump on both the main thread and a worker. The dump identified the thread that ran out of stack space. A game callback may never run in this situation.

An extension that calls `abort()` can close the game without a dump. This happened on both threads with a DLL that linked its own copy of the Microsoft C runtime. If you maintain an extension, return an error to the game when recovery is possible. If you use a third-party extension, include its version and the steps that trigger the exit when asking its maintainer for help.

### Known problems in engine 0.9.141 and 0.9.142

Engine 0.9.149 fixes all of these. Update the export templates and export your game again. If you cannot update yet:

| Problem | What to do |
|---|---|
| Windows: a crash outside the main thread, for example in `WorkerThreadPool`, ends the game without a report | Only the update helps |
| With `upload_mode` set to `InEngine`, the report arrives without its dump and log, so it has no stack | Set `upload_mode` to `Sidecar` and ship the crash window with your game |
| 0.9.141: an exported Linux game does not send its crash | Use engine 0.9.142 or later |
| `HTTPRequest` with `use_threads` on, and `HTTPClient` with `blocking_mode_enabled` on, fail when they send more than about 64 KB over HTTPS | Leave both off for larger uploads |

Engine 0.9.125 has the same upload code as 0.9.141, so expect the upload problems there too.

### Lines from `print()` are missing in the log

Lines from `print()` just before a crash can be missing in the log of a release export, in every version. The engine writes them to the file later, to save time. Turn on **Application > Run > Flush Stdout on Print** in the Project Settings if you need them.

## Custom reporter

Create the report from the game.

```http
POST https://api.blazium.online/api/v1/public/crashes
X-App-Id: <game uid>
X-Build-Id: <build_id>
Content-Type: application/json

{ "id": "<random id for this crash>", "has_dump": true, "has_log": true,
  "reads_upload_refusals": true, "app_name": "My Game", "app_version": "1.0.0",
  "engine_version": "4.8", "os": "windows", "arch": "x86_64",
  "user_message": "It froze on level 3", "anonymous": true, "metadata": {} }
```

Send `has_dump` and `has_log` for the files you hold. This route takes no files itself and refuses a form that carries one with `4150`, so do not delete a file until its upload finishes.

`id` is your own ID for the crash, 16 to 64 letters, digits, `-` or `_`. Sending the same `id` again returns the first report with `200` and `repeated: true`, plus an address for each file that has not arrived. Use it to retry without creating a second report.

The engine, the Blazium Crash Reporter, the Unity package and our service test against the same [example reports](https://docs.blazium.games/schemas/report-format-v1.json). Use them to check a reporter of your own.

### When, where and which installation

These fields are optional. Send each one only when the player's choice covers it.

| Field | Meaning |
|-------|---------|
| `report_format` | `1` |
| `crashed_at` | When the game crashed, as an RFC 3339 time. The page then shows this time beside the time of arrival |
| `sent_at` | The time of sending, from the same clock. The service uses the distance between the two, so a wrong clock does no harm |
| `metadata.context.scene` | The scene the player was in |
| `install_id` | The random installation ID of [launch health](./telemetry.md), 32 lowercase hex characters. Only when the player agreed to launch health. The service keeps a keyed hash |
| `play_session_id` | The `session_id` of your launch events. Only when the player agreed to usage statistics |
| `country_agreed` | `true` when the player saw that the country of the connection is stored. The address itself is never stored |

The last three are ignored in an anonymous report, a report from a server, a setup test and a class project.

A text that is too long is shortened. A `metadata.context` above 64 KB, with more than 50 steps or 24 tags, is left out. The crash is stored either way, and `truncated` names what is missing.

### Support codes

The `201` response has a `support_code` such as `3F9A-01BC`. Show it to the player after sending. If they contact you, enter the code under **Single reports** to open their report. It is the start of the report's ID, so it says nothing about the player.

The `201` response contains the report `id` and an `uploads` object with a `dump` and/or `log` entry:

| Field | Meaning |
|-------|---------|
| `url` | Single-use upload URL |
| `method` | `PUT` |
| `expires_at` | 24 hours after creation |
| `max_bytes` | 64 MB |
| `filename` | `dump.dmp` or `log.txt` |

Upload each file with `PUT` to its `url`, as the raw body or a multipart `file` part. Each game has a daily limit on upload URLs. Past it, a sender that set `reads_upload_refusals` gets the report stored with an empty `uploads` and `uploads_refused: "daily_file_limit"`: keep the files and send the same `id` again the next day. Any other sender gets `4290`, and nothing is stored.

| Code | Meaning |
|------|---------|
| `4001` | Invalid JSON body |
| `4000` | Missing or oversized `X-App-Id` or `X-Build-Id` |
| `4010` | The server key, ingest secret or report code you sent is not valid |
| `4033` | Crash reporting is off for this project, or the server key may not send reports |
| `4090` | That `id` is already used by another build's report, or the report code was already used |
| `4150` | The form carries a file. Send JSON, then upload each file (`415`) |
| `4030` | Unknown app id, or a `build_id` that does not belong to that app |
| `4130` | `metadata` has more than 64 keys (`413`) |
| `4290` | A limit was reached (`429`). Keep the report and try again later |

One network address can send a game 20 crash reports an hour and 100 a day. A game accepts 60 a minute and 5,000 a day. Common personal details, such as email addresses, tokens and home folder names, are removed from the text before it is stored.

## Custom events

Events have their own pages now. Start with [Send your first event](./analytics/first-event.md). The names, fields and samples are in the [event list](./analytics/events.md), and your own names are in [Custom events](./custom-events.md).

## Standard events

Six event names have fixed meanings. Send them from every build and the Builds tab shows a [launch health band](./listings.md#launch-health) for it. Launches of [signed-in players](#launches-that-count-for-the-store) also count for the band on your store page.

| Event | When | Fields |
|-------|------|--------|
| `session_start` | The game process started | |
| `boot_ok` | The first frame of the main menu or first scene rendered | `install_id` (required), `ms` since start (optional, 0 to 600000) |
| `first_input` | The player's first key, click or touch | `ms` since start (optional, 0 to 600000) |
| `session_end` | The game is closing normally | `seconds` played this session (required, whole number 0 to 86400) |
| `quit` | The player chose to quit | |
| `crash` | On the next launch after a confirmed native crash, with consent | `install_id` (required) |

If any standard event in a request has a missing or out-of-range field, the whole request is refused with `4158` and the message names the event's index. Other names are built in, registered as [Custom events](./custom-events.md), or steps of a [funnel](./progress.md#funnels). Unknown names are refused.

A `crash` before an installation's first `boot_ok` counts as a crash on boot. A build needs 20 counted installations within 30 days for your own health band. Repeated launches from one install count once. We count up to five new installations per network address per game over 24 hours. The Builds tab shows **Limited sample** if a limit affected the result. Test with 20 isolated user folders across four test addresses in a local test service. An event from a sixth new installation on one address remains uncounted.

### Launches that count for the store

The app ID and build ID are public, so anyone can send launch events with them. Those events fill your own numbers on the Builds tab. They never change the band on your store page, your place in search, or the shelves your game is on.

A launch counts for the store when the player is signed in:

1. Ask for a [scoped token](./standalone-sign-in.md#the-http-calls) with the `events` audience.
2. Send it as `Authorization: Bearer <token>` with the events.
3. Set `anonymous` to `false`, and only do so if the player agreed to it.

Only `boot_ok` and crash events change the band. `session_start` alone does not. These SDKs send the token for you:

| SDK | From version | What the game does |
|-----|--------------|--------------------|
| Godot addon | 1.4.0 | Set `anonymous_analytics` to `false`, sign the player in before `start_session()`, then record `boot_ok` |
| Web SDK on a Blazium play page | 1.4.0 | Call `analytics.setConsent(true)` when the player agrees, then `analytics.track({ name: 'boot_ok', fields: { ms: 900 } })` |
| Unity package | 2.5.0 | Call `RecordLaunch` on `BlaziumPlayerSession`, not in WebGL |
| Unreal plugin | 2.5.0 | Call `RecordLaunch` on `UBlaziumPlayerSession`, not in browser builds |

They send it only for a signed-in player who agreed to analytics. Browser exports of Godot, Unity and Unreal, and the analytics built into Blazium Engine, do not send it yet. Neither do players who signed in with Steam only.

The player must hold the game in their library, have a confirmed account, and not work on the game. One player counts once, on however many devices they play. Each version needs 20 such players for a band, on all platforms together. There is no time limit: a launch counts for as long as we store it, which is five years. Until a new version has its 20 players, the store shows the band of the last stable version that had them. Up to five new players per network address count for a game each day. We store a keyed hash of the account for this game, not the account itself.

The reply has `verified: true` when the events count for the store. Otherwise the events are stored as usual and `verified` is `false`. Tokens last about ten minutes, so ask for a new one before you send a queue of older events.

### Send launch events

How to send these events from Godot, a browser game, Blazium Engine or your own code is in [Launch events](./analytics/launch-events.md).

## Symbols

Reports with a minidump are stackwalked with the Breakpad symbols uploaded for their build. Without symbols, stacks only show addresses. Upload them with `chauffeur symbols`; see [Symbols](./cli/symbols.md).

A report names what is still missing. `missing_modules` lists each file of the crashed thread without symbols, with the `debug_id` a matching upload must have. Symbols of official Blazium engine versions are used for every game, so you upload only your own files. Official Windows and Linux versions have them from 0.9.125 on: so far 0.9.125, 0.9.141, 0.9.142 and 0.9.149. Older versions have none. When `engine_symbols` is `false`, this engine version has no official symbols, and an upload cannot name its lines. It is `null` when the engine version is not known.

## Pause reports for one game

As the project owner, open **Edit → Webhooks → Crash reports and notifications**. Select **Pause reports** and confirm. A notice on the **Crash reports** page links back to this setting. To start accepting reports again, choose **Resume reports** and confirm. A teacher can also manage reporting for a class project.

- A pause blocks new crash and bug reports, script errors, events and metrics sent by the game or its server. Existing reports stay available. Sign-ins and lobby joins still count.
- While reporting is paused, players who request configuration get the normal values without an A/B test assignment.
- Reports submitted during a pause may be lost. Resuming keeps the player's privacy choices in place.

To turn off notifications alone, clear **Send crash notifications** and save the crash webhooks. This leaves report collection unchanged.

## Crash webhooks

Webhook settings control notifications after Blazium Games accepts a report. They have no part in sending reports. `web_errors` in the same settings is a separate switch: it lets the browser player [ask players for error reports](./script-errors.md#errors-in-the-browser-player). A separate per-game setting can notify your own receiver. It is off until you turn it on from the listing's **Edit -> Webhooks** tab, or with `get_crash_reporter` and `set_crash_reporter`. `mcp:crash.read` returns the settings and delivery status. It never returns the signing key. With `mcp:crash.write`, you can also change the webhooks and refresh the key. Save a newly issued key securely when you receive it. The bug reporter uses a separate key.

You can store up to five `https` URLs. `http` is allowed only for `localhost`. A Discord webhook URL gets an embed and no file. A Slack webhook URL (`https://hooks.slack.com/services/...`, or `hooks.slack-gov.com`) gets the same words as text. Every other URL gets JSON. [Check the signature](#check-a-webhook-signature) before you trust it. `crash_id` is the idempotency key: a later delivery for the same crash can add a URL once that file exists.

```json
{
  "game_uid": "game uid",
  "game_name": "My Game",
  "event": "crash.ready",
  "crash_id": "report id",
  "build_id": "build uid",
  "app_version": "1.0.0",
  "os": "windows",
  "arch": "x86_64",
  "has_dump": true,
  "has_log": true,
  "has_stack": false,
  "expires": 1760000000,
  "settings_url": "https://blazium.games/edit/<game uid>/webhooks#telemetry-alerts",
  "dump_url": "https://api.blazium.online/api/v1/games/<game uid>/crashes/<crash id>/dump?Expires=1760000000&Signature=...",
  "log_url": "https://api.blazium.online/api/v1/games/<game uid>/crashes/<crash id>/log?Expires=1760000000&Signature=..."
}
```

A URL is included only for a file that is already stored. `dump_url`, `log_url`, and `stack_url` use the same signature as a private object: base64 HMAC-SHA1 of `GET\n\n\n{expires}\n/{path}`, with `path` like `games/<game uid>/crashes/<crash id>/log`. `GET` that URL to download the file. A bad or expired signature is rejected. If the file is not stored yet, the response is not found.

A report with no files is delivered as soon as it is accepted. A report with files is delivered once they have arrived and its stack is read, at most two minutes later. Each URL is posted up to three times, and a 2xx stops the retries. If that fails, the message is sent again each minute, up to eight rounds in all. Turning the setting off, or having no key or no webhooks, skips delivery. The report is still stored.

#### An address that stops working

When nothing has arrived at an address for more than a day and at least ten rounds failed, the address is paused and gets no more messages. The others go on. **Edit -> Webhooks** shows since when it is paused and the last answer, and `last_delivery` in `get_crash_reporter` has the same as `paused_at`, `failures` and `failing_since`. Repair the receiver, then press **Send test alert**: a test that arrives turns the address on again. Messages from the time of the pause are not sent later.

### Crash and build alerts

An alert is one message when a problem starts and one when it ends, not one for every report. They go to the webhooks above and to the [MCP events](./mcp/events.md). Emails to the owner are off until the owner or a manager turns them on. Set the limits, quiet hours and values on **Edit -> Webhooks**.

- **`crash_group.created`**: a crash that the game did not have before.
- **`crash_group.regressed`**: a crash that you marked as fixed is back on a newer build. The message links to the builds, where you can go back to an older one. Blazium never does that on its own.
- **`error_group.created`**: a [script error](./script-errors.md) that the game did not have before.
- **`launch_health.dropped`** and **`crash_free.dropped`**: fewer starts of a build work, or more devices crash. They end when the build is better.
- **`performance.regressed`**: a build is slower, stutters more or uses more memory than the stable build before it, in the same scene on the same kind of graphics card and system. It needs enough devices to be more than chance.

Problems that were already there when alerts were turned on give no message. You get one when they end and come back.

You can turn each of these messages off on its own under **Send a message about**, and also `crash.ready`, the message about every single report. The MCP events always have all of them.

#### Your own crash alerts

Under **Your own crash alerts** you choose what else you want to hear about. The event is **`crash_rule.matched`**, with `rule_id`, `rule_name` and `when` in `details`.

| `when` | You get an alert when |
|--------|------------------------|
| `problem` | One problem has at least `count` crash reports within `hours`. There is one alert for each problem. Ignored problems are left out |
| `all` | All crashes together reach `count` reports within `hours` |
| `symbols` | A build on one of your channels crashed with a minidump in the last 7 days, and no symbols were uploaded for it |
| `daily_limit` | 80% of a daily limit for crash reports is used up |

`count` is from 2 to 1000000 and `hours` from 1 to 168. The first two can be limited to a `version`, a `channel` and a `platform`, and `symbols` to a channel and a platform. Only crashes of players count, not your own runs, tests or game servers. The rules are checked every five minutes. An alert about a number ends when it is below half of `count`, so it does not repeat while the number moves around your limit. A game can have 25 rules, together with the [rules about player numbers](./analytics-alerts.md).

#### Alerts that were held back

In quiet hours, or over your limit for an hour or a day, an alert is stored but not sent. As soon as messages may go out again, one message tells what you missed, at most once an hour. Its `event` is **`alerts.held_back`**, with `count`, `reasons` and the list `alerts`; `over` is true for a problem that ended in the meantime. [Alerts about player numbers](./analytics-alerts.md) wait on their own and are not in it. A message about a single crash report that is over the limit is not sent later.

#### What changed for your webhooks

In December 2026 alerts were turned on for every game. If a script of yours reads the messages, check these points:

- The same addresses now also get the alerts above and [`analytics.alert`](./analytics-alerts.md). Read the field `event` to tell them from a crash, and ignore names you do not know. `transition` is `opened`, `reopened` or `resolved`.
- A crash message now has `"event": "crash.ready"`, a `settings_url`, and details of its crash group when it has one. It comes once the files are there, so up to two minutes later than before.
- A crash with only a log is sent too.

To get crashes only, turn the other messages off under **Send a message about** on **Edit -> Webhooks**.

### Check a webhook signature

Every JSON delivery has the header `X-Blazium-Signature-256: t=<unix time>,v1=<hex>`. The value is HMAC-SHA256 of the time, a dot and the raw body, using the signing key. The body has no signature field. Discord and Slack webhooks are not signed. Bug report webhooks use the same header with the bug reporter's own key.

```js
import { createHmac, timingSafeEqual } from "node:crypto";

// rawBody is the request body exactly as it arrived, before JSON.parse.
export function isFromBlazium(header, rawBody, signingKey) {
  const match = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(header ?? "");
  if (!match || Math.abs(Date.now() / 1000 - Number(match[1])) > 300) return false;
  const expected = createHmac("sha256", signingKey).update(`${match[1]}.`).update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(match[2], "hex"));
}
```

An agent connected over MCP can watch `crash.created` (optionally for one `build_id`) from the [Events](./mcp/events.md) feed. It needs `mcp:crash.read` and sends no file URLs; read the crash with `get_crash`. A deploy key can read the same event with `chauffeur events tail --event crash.created`. These crash webhooks and their signing key are separate from event subscriptions.

## Crashes on the website

Open your game, then **Crashes and bugs**. The main views are:

- **Overview** compares the last 7 or 30 days with the days before: reports, installations, problems and new problems, with the reports by system, version and scene. It counts players only. More players also means more crashes.
- **Problems** lists crash groups: reports with the same cause. Search in the title and the top lines of the stack. Filter by status, build, system, time, sender and who it is assigned to. Sort by the newest report, the newest problem, the most reports or the most installations. Small bars show the reports of the last 14 days. Tick problems to mark them fixed, ignore them or open them again together.
- **Single reports** lists every report, newest first, with its files.
- **Builds** shows how many devices ran each build without a crash, how many reached the game, how many crashed on start, and the median session. It uses launch events from the last 30 days. A build with fewer than 20 devices shows "Not enough data".

Open a problem to read the stack of the crashed thread, the player's message, the steps before the crash, the scene, the hardware, all its reports, and its history. The steps and the hardware need `capture_context` in the game. When there is no readable stack, the page says why and what to do, for example the command that uploads missing symbols.

**Affected installations** counts the copies of the game that a problem hit. One player who crashes 200 times is 200 reports and one installation. It counts only players who agreed to launch health, and the page says how many reports do not name an installation. An installation has no name. Its reports are linked to each other, not to an account.

Below the crashed thread you can open the other threads and the list of loaded files, with the ones that have no symbols. Lines of the operating system and its drivers are marked, because you can rarely fix those. **Copy as Markdown** copies the report for your issue tracker.

A dump is usually read within a few minutes. If reading fails for a reason that can pass, Blazium tries again up to three times within a few hours. After that, **Read the dump again** starts it once more.

A report with a log has **Show the log**. The page then shows the last 512 KB of it with line numbers. Errors and warnings are marked, and you can filter by level and search in the text. The file links of the report give you the whole log.

**Download this list as CSV** on **Single reports** saves the list you see, with your filters, for a spreadsheet. A file has at most 10,000 rows, newest first. It holds what the page shows, including the players' messages, so keep it private. We do not keep a copy.

Lists, counts and dates of reports stop at your plan's history. The first date a problem was seen stays the real one.

### What was removed from a report

We look for email addresses, IP addresses, Steam IDs, passwords, keys and the user name in a folder path, and take out what we recognise before we store the message, the tags, the custom data, the steps and the log. A mark such as `<email>`, `<user>` or `<redacted>` stays in its place. The page of a report names what was removed. A name, an address or a password written in an unusual form can stay, so do not write secrets into your game's log.

**Remove fields of your own.** Under **Edit -> Webhooks -> Fields to remove from crash reports**, name up to 50 fields, one per line, such as a tag or a key of your custom data. The field goes from each new crash report before it is stored, at every depth, and capital letters make no difference. An AI tool can set the list with `set_crash_reporter` and `redact_fields`. Reports that are already stored, the dump and the log do not change. Fields the service needs, such as `scene` or `tags`, cannot be removed.

A **memory dump** is stored as the game wrote it. It holds the call stacks and a part of the game's memory at that moment, so it can hold a chat message, a file path, a name or a token that the game had in use. Only the owner, accepted project managers and the keys they make can download it. Keep it private, and delete the report when you no longer need it.

A daily clean-up deletes a report with its files five years after it arrived. The page of a report shows the date.

### Which fields you can filter

| Field | Filter | Where |
|---|---|---|
| Build, scene, sender, time | yes | **Problems**, **Single reports**, `list_crash_groups`, `list_game_crashes` |
| System | yes | **Problems**, **Single reports**, `list_crash_groups`, `get_crash_overview` |
| Country, if the player agreed | yes | `list_crash_groups`, `list_game_crashes` |
| Support code, installation of a known report | yes | **Single reports**, `list_game_crashes` |
| Title and top lines of the stack, status, assignee | yes | **Problems**, `list_crash_groups` |
| Time of the crash, play session, engine version, processor, graphics card, message, tags, custom data | shown only | the page of a report, `get_crash` |

The time filters use the time a report arrived.

### Delete reports

Open a problem and choose **Delete this report** or **Delete this problem**. The second deletes the problem with all its reports, also those older than your plan shows. The memory dumps, logs and pictures go too. You confirm first, and it cannot be undone.

The owner of the game can do this at once. When a project manager asks for it, the owner has to approve it. We keep a record of who deleted what and when, but nothing from the reports. If the same crash happens again, it starts as a new problem.

To delete many reports, open **Limits and storage** and choose a version, some days, or both. The page first counts the reports and files, also those older than your plan shows. Then you type the name of the game. For one installation, open a report of it, choose the link to the other reports from this installation, and then **delete the reports of this one**. The same rules apply: a manager needs the owner's yes, and AI tools cannot do it.

Bug tickets stay, but a dump, log or picture they shared with a deleted report is gone.

### Status of a problem

| Status | Meaning |
|---|---|
| Open | Nobody has dealt with it yet. |
| Fixed | Fixed in a build you chose, or in the next version you release. |
| Came back | It was fixed, and a report arrived from a later release. |
| Ignored | Hidden from the open list until you open it, until a time, or until a number of new reports. Then it opens again by itself. |

Releases are ordered by when they were uploaded or promoted to a channel, not by version number. Reports from the fixed version or an older one do not bring a problem back.

The owner and accepted project managers can change the status, assign a problem to somebody on the team, write a note, and correct who sent the reports. Every change is kept in the history.

### Play sessions

A play session is one run of the game, from start to end. It answers what crash reports alone cannot: how many runs ended without a crash, and what happened in a run before its crash.

**Blazium Engine 0.9.155 and newer send play sessions by themselves.** Turn on `application/analytics/enabled` and `application/analytics/install_health` in **Project Settings**, and ask the player with [the engine's consent window](./analytics/consent.md#with-the-consent-window-of-blazium-engine). A yes counts only for the current text of that window, so ask again after an update of the engine. With an older or another engine, or with a window of your own, [send them from your own code](#send-play-sessions-from-your-own-code). Until your game sends sessions, the list is empty.

**Play sessions** in the row of crash views opens the list. Each session shows its start, length, version, system, last scene, crashes, errors and ending:

| Ending | Meaning |
|--------|---------|
| Closed normally | The game said that it closes |
| Crashed | The game crashed, or a crash report names this session |
| Froze | The game stopped responding and was closed |
| Ended without closing | The game went silent, for example after a power cut. If the player was only offline, the ending is corrected when the missing data arrives |
| Running | The game sent something in the last minutes |

Open a session to see its launch events, game events, crashes and bug reports in the order they happened. A crash report whose run was recorded links to its session.

A session never says who played. Only players who agreed to a record of play sessions are counted, and class projects have none. Sessions stop at your plan's history and are deleted after five years, or with the player's data.

#### Send play sessions from your own code

Ask the player first. Agreeing to usage statistics in an older version of your game does not cover this record, so show the choice again. [A text that you can use](./analytics/consent.md#ask-about-play-sessions-and-the-random-id).

1. Send your [launch events](./analytics/launch-events.md) in a `partial` batch with `session_id`, `install_id` and `anonymous`, and add `"sessions_agreed": true` beside `events`.
2. Send the event `session_alive` with the same `session_id` once a minute while the game runs. Put `scene` and `errors`, the number of script errors so far, in its `properties`. It does not count toward your event limit and is not kept as an event.
3. Send `session_end` when the game closes.
4. Add `play_session_id` to a crash report. It joins the session that the launch events made. A crash report alone makes no session, so send `session_start` before the game does anything else.

After three missing signs of life the session counts as ended without closing. A game that never sends `session_alive` gets six hours.

## Reading crashes

With the MCP server connected, ask your agent to list recent crashes. It uses:

- `get_crash_overview` for the last days against the days before, and `get_crash_setup` for what has never worked
- `list_crash_groups` for reports grouped by cause, most recently seen first (up to 100 a page), with status and counts per build
- `get_crash_group` for one group with its history, and `update_crash_group` to set its status, assignee or note
- `compare_builds` for the crash groups that only the newer of two builds has
- `list_game_crashes` for recent reports
- `list_bug_tickets` for bug reports players filed, 50 a page (`next_page`), with a `crash_id` when they attached a dump or log
- `get_bug_ticket`, `request_bug_screenshot` (a link, not the image), and `get_bug_log` (one page; follow `next_offset`)
- `update_bug_ticket` to mark a player bug report `fixed`, `unidentified`, or `closed`, or reopen it with `open`
- `get_crash` for metadata, the player's message, and whether a stack exists
- `get_crash_stack` for the whole stackwalk, one page at a time (follow `next_offset`)
- `request_crash_download` with `kind` `stack`, `log`, or `dump` for a private link valid for 1 hour
- `request_symbol_download` for a private link to one Breakpad symbol file of a build (from `list_build_symbols`)

`list_game_crashes` takes `group`, `build_id`, `origin`, `since` and `limit` (1 to 100), and returns a `next` cursor for the following page.

Reports with a minidump are stackwalked on the server, and grouped by their top stack frames. Until then they are grouped by the crash message and OS, so the same crash in two versions is one group. A new report can take a few minutes to join a group.

In a [connected client](./connectors.md), the `blazium-games-debug-crash` skill runs this whole flow and maps the stack to your code.

### Daily limits

Reports from players, from your own servers and from setup tests have their own daily limits, and so do the files. **Crashes > Limits and storage** shows how much of each is used, when there is room again, and how many reports of the last 30 days were refused and why. It also shows how many reports are stored, how old the oldest one is, since when your plan shows them, when the daily clean-up last ran, and what was deleted last. The page shows a notice when a limit is nearly full.

## Pulling crashes with chauffeur

For automation, CI and offline debugging, [`chauffeur`](./cli/index.md) saves crash files with the game's [deploy key](./cli/authentication.md). It reads only that game's crashes, inside the plan's retention window, and cannot change or delete anything.

```bash
chauffeur crashes --since 24h                       # list the last day
chauffeur crashes overview                          # the last 7 days against the 7 before
chauffeur crashes groups                            # crash groups with counts
chauffeur crashes stack <crash-id>                  # print the stack trace
chauffeur crashes pull --since 24h --dir ./crashes  # dump, log, stack and metadata per crash
chauffeur builds symbols pull <build-id> --dir ./symbols
```

`crashes pull` writes `<id>-crash.json`, `<id>-dump.dmp`, `<id>-log.txt` and `<id>-stackwalk.txt` for each crash, plus an `index.json`. A file already in the directory is kept, so a scheduled job downloads only what is new. Downloads stream to disk, resume after a dropped connection and are checked before they replace anything. `builds symbols pull` saves a build's symbols as `<module>/<DEBUG_ID>/<module>.sym`, the layout `minidump_stackwalk` reads. The download links the service hands out last an hour, so a job that stalls longer asks for a new one.

A dump is a raw minidump and can hold memory from a player's machine. Keep pulled dumps private, and see [Privacy](./legal/privacy-policy.md) for what players are told. To wake a job when a crash arrives, use `chauffeur events tail --event crash.created`, or an MCP event subscription. The [CI recipes](./cli/ci.md) show a nightly pull. The commands are in the [Crashes reference](./cli/reference/crashes.md).
