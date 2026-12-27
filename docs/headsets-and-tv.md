---
title: Publish on headsets and TVs
sidebar_position: 4.2
description: Export a Blazium game for Meta Quest, PICO, Android TV and TV browsers, check the build, and see what each store asks for.
---

# Publish on headsets and TVs

Meta Quest, PICO and Android TV run your Android export. LG and Samsung TVs run your Web export in their browser.

Every store here needs a developer account. You open it yourself, and a person at the store looks at the game.

:::warning Blazium 0.9.83 to 0.9.142
Android games exported with these versions close as soon as they start. Use 0.9.149 or newer, or [add this file](#games-of-blazium-0983-to-09142-close-at-start).
:::

## Check your build first

```bash
blazium-cli deploy check game.apk --for meta
```

This needs blazium-cli 0.1.56 or newer. Use `meta`, `pico` or `android-tv`. The command lists what the store would refuse and names the setting that fixes it. It sends nothing. It does not replace a test on the device.

## Prepare the Android project

You need the Gradle build for all of these stores:

1. In the Android export preset, turn on **Use Gradle Build**.
2. Choose **Project > Install Android Build Template**. This adds the folder `android/build` to your project.
3. Set your own release keystore in the preset.
4. With Blazium 0.9.142, delete the folders `android/build/dataLib/src/main/res/values-*`. Otherwise your game is called `godot-project-name-en` on an English device.

## Meta Quest and PICO

Set these values in the preset:

| Setting | Value |
|---|---|
| `xr_features/xr_mode` | OpenXR |
| `gradle_build/export_format` | APK |
| `gradle_build/min_sdk` | `32` |
| `gradle_build/target_sdk` | `34`. Meta refuses other values for a VR game |
| `package/exclude_from_recents` | On |
| `architectures/arm64-v8a` | On, the others off |

In `android/build/src/main/AndroidManifest.xml`, add this line above `<application`:

```xml
<uses-feature android:name="android.hardware.vr.headtracking" android:required="true" android:version="1" />
```

The stores want two more entries. Save this as `addons/android_headset/plugin.gd`:

```gdscript
@tool
extends EditorPlugin

var _export := HeadsetExport.new()

func _enter_tree() -> void:
	add_export_plugin(_export)

func _exit_tree() -> void:
	remove_export_plugin(_export)


class HeadsetExport extends EditorExportPlugin:
	func _get_name() -> String:
		return "AndroidHeadset"

	func _supports_platform(platform: EditorExportPlatform) -> bool:
		return platform is EditorExportPlatformAndroid and get_option("xr_features/xr_mode") == 1

	func _get_android_manifest_application_element_contents(_platform: EditorExportPlatform, _debug: bool) -> String:
		return """
        <meta-data android:name="com.oculus.supportedDevices" android:value="quest2|questpro|quest3|quest3s" />
        <meta-data android:name="pvr.app.type" android:value="vr" />
"""

	func _get_android_manifest_activity_element_contents(_platform: EditorExportPlatform, _debug: bool) -> String:
		return """
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="com.oculus.intent.category.VR" />
            </intent-filter>
"""
```

Save this next to it as `plugin.cfg`, and turn the plugin on in **Project Settings > Plugins**:

```ini
[plugin]
name="Android headset"
description="Manifest entries for Meta Quest and PICO"
author="You"
version="1.0"
script="plugin.gd"
```

Name only the headsets you tested in `com.oculus.supportedDevices`. We checked such a build with `deploy check`. We have not run it on a headset.

Then:

- **Meta Horizon Store:** upload with [`deploy meta upload`](./store-uploads.md#meta-horizon-store). Read [Meta's list of checks](https://developers.meta.com/horizon/resources/publish-quest-req/) before you send the game to review.
- **SideQuest:** make a listing with the address of your APK. After an update, run [`deploy sidequest notify`](./store-uploads.md#sidequest).
- **PICO Store:** upload the APK in the [PICO developer console](https://developer.picoxr.com/).
- **VIVEPORT:** upload the APK in the [VIVE developer console](https://developer.vive.com/resources/viveport/).

## Android TV and Google TV

It is the same app and upload as on [Google Play](./store-uploads.md#google-play). Set these values in the preset:

| Setting | Value |
|---|---|
| `package/show_in_android_tv` | On |
| `gradle_build/export_format` | AAB |
| `architectures/armeabi-v7a` and `architectures/arm64-v8a` | Both on. Google wants 32 and 64 bit for TV |

A TV has no touchscreen and shows a banner in place of the icon:

1. Draw a banner of 320x180 pixels with the name of your game. Save it as `android/build/res/drawable-xhdpi/banner.png`.
2. In `android/build/src/main/AndroidManifest.xml`, add the banner and two lines:

```xml
<uses-feature android:name="android.software.leanback" android:required="false" />
<uses-feature android:name="android.hardware.touchscreen" android:required="false" />

<application
    android:banner="@drawable/banner"
```

Every menu has to work with the arrow keys, OK and Back:

- Call `grab_focus()` on the first button of each menu. Then the arrows and OK work without more code.
- Back sends `NOTIFICATION_WM_GO_BACK_REQUEST` and closes the game. For your own behaviour, turn off `application/config/quit_on_go_back`.

We tried this with a small game on Google's Android TV 14 emulator. It starts from the TV launcher, and the arrows, OK and Back work. In the Play Console you turn on the TV form factor and add the TV pictures.

## LG and Samsung TVs

These TVs show your Web export in a browser, and its version depends on the year of the TV. We tried a small 2D game, exported with 0.9.142, in the same browser versions on a computer:

| TV from | Browser | Normal Web export | With the small template |
|---|---|---|---|
| 2024 and newer | Chromium 108 and up | Starts | Starts |
| 2023 | Chromium 94 | Starts, but use the small template to be safe | Starts |
| 2022 | Chromium 85 (Samsung), 87 (LG) | Does not start | Starts |
| 2021 and older | Chromium 79 and older | Does not start | Does not start |

Nobody has tried it on a real TV yet, and 3D games are not tested. Try your game on your oldest TV before you plan a release.

**Use the small template for TVs from 2022 and 2023.** It has no threads and no SIMD, so expect heavy games to be slower:

1. Find `web_nothreads_release.zip` and `blazium_host_release.zip` in the folder of your export templates.
2. Copy the first file, and replace `blazium.js` and `blazium.wasm` in the copy with those from the second file.
3. Set the copy as `custom_template/release` in your Web preset, and turn off `variant/thread_support`.

**Make the Back button work.** The engine does not know the Back key of these TVs. Paste this into `html/head_include` of the preset. Back then acts like Escape, which is `ui_cancel` in your game:

```html
<script>
addEventListener('keydown', function (e) {
  if (e.keyCode !== 461 && e.keyCode !== 10009) return; // LG, Samsung
  e.preventDefault();
  e.stopImmediatePropagation();
  ['keydown', 'keyup'].forEach(function (type) {
    document.getElementById('canvas').dispatchEvent(new KeyboardEvent(type, { key: 'Escape', code: 'Escape', bubbles: true }));
  });
}, true);
</script>
```

In the first menu, Back has to leave the game. On LG, call `window.close()` after you ask the player.

**LG.** Put the Web export on your own `https` server, then make a folder with two icons (80x80 and 130x130 pixels) and these two files. LG calls this a [hosted web app](https://webostv.developer.lge.com/develop/getting-started/web-app-types):

```json title="appinfo.json"
{
  "id": "com.example.mygame",
  "version": "1.0.0",
  "vendor": "Your name",
  "type": "web",
  "main": "index.html",
  "title": "My Game",
  "icon": "icon.png",
  "largeIcon": "large.png",
  "disableBackHistoryAPI": true
}
```

```html title="index.html"
<!doctype html>
<meta charset="utf-8">
<script>location.replace('https://example.com/my-game/index.html')</script>
```

Pack the folder with `ares-package` from [LG's tools](https://webostv.developer.lge.com/develop/tools/cli-installation), try it on a TV in developer mode, and upload it in LG Seller Lounge.

**Samsung.** Make the package with Tizen Studio and upload it in the [TV Seller Office](https://developer.samsung.com/tv-seller-office). Without [partner status](https://developer.samsung.com/tv-seller-office/guides/membership/becoming-partner.html) you can release only in the United States.

## Platforms that do not work yet

- **AirConsole:** the page has to run in [Chrome 66](https://developers.airconsole.com/airconsole-checklist). Our Web exports need Chromium 85 or newer.
- **Apple Vision Pro:** the engine can export for visionOS. Our releases have no template for it, but we can build one on request.
- **Apple TV:** the engine has no export for tvOS.

## Games of Blazium 0.9.83 to 0.9.142 close at start

Save this as `android/build/src/main/java/com/godot/game/app/BlaziumApp.java` and export again:

```java
package com.godot.game.app;

public class BlaziumApp extends com.godot.game.BlaziumApp {
}
```

Delete the file when you update to 0.9.149 or newer.
