---
title: Publish to web game portals
sidebar_position: 4.2
description: Connect a Web export to Kongregate, Y8, Armor Games, GameMonetize, Lagged, Arkadium, Poki, CrazyGames, Newgrounds, GameDistribution, Playgama, GamePush, YouTube, Discord, Telegram and Facebook.
---

# Publish to web game portals

A Web export from the Blazium Engine runs on game portals as it is. The player's name, scores and ads need the SDK of the portal.

- **Kongregate, Y8, Armor Games, GameMonetize, Lagged and Arkadium:** one script for all of them, in the steps below. Outside these portals, the script does nothing.
- **Poki, CrazyGames, Newgrounds, GameDistribution and Playgama:** the engine has an export preset for each, with the SDK already in it. See [below](#4-portals-with-an-export-preset).
- **YouTube, Discord, Telegram and Facebook:** also with an export preset. See [below](#5-youtube-discord-telegram-and-facebook).
- **GamePush and GamePix:** they have their own plugin.
- **WeChat, Douyin and TikTok mini games:** from Blazium Engine 0.9.NEXT. A game exports, starts, draws, reacts to touch, plays sound, keeps its saves, reaches a server and takes text from the keyboard. We tested this with a stand-in for the platforms, not in the real apps. In 0.9.155, a game only starts, draws and reacts to touch. In 0.9.149 and older the export stops with an error.
    - **Size:** WeChat and TikTok allow 30 MB for the whole exported folder, and Douyin 20 MB. About 10 MB of that is the engine. The export warns you when the folder is too large.
    - **Saves:** WeChat allows 200 MB for each game. We found no number for Douyin and TikTok mini games. The saves are on the device of the player and are gone when the player removes the game or clears its data.
    - **Servers:** register the address of your server with the platform first. WeChat accepts only `https://` and `wss://` addresses, and Douyin accepts only `https://` for requests. WeChat allows 10 requests and 5 WebSocket connections at the same time.
    - **Keyboard:** the player types into a line that the platform shows above its keyboard. Text in a password field is readable there.

You need a developer account on the portal, and you upload the game there by hand.

## 1. Add the script

Save this as `portal.gd`. Then add it in **Project Settings > Globals > Autoload** with the name `Portal`.

```gdscript
extends Node
## Ads, scores and the player's name on web game portals. Does nothing anywhere else.

signal signed_in(name_on_portal: String)
signal ad_started # Pause the game and mute the sound here.
signal ad_finished(rewarded: bool) # Also sent when no ad was shown.

var player_name := "" # Empty until somebody is signed in.

var _portal: JavaScriptObject
var _callback: JavaScriptObject # Keep this, or the browser cannot call back.


func _ready() -> void:
	if not OS.has_feature("web"):
		return
	_portal = JavaScriptBridge.get_interface("portal")
	if _portal:
		_callback = JavaScriptBridge.create_callback(_on_event)
		_portal.listen(_callback)


## Call this from a button. Browsers block a sign-in window that nobody clicked for.
func sign_in() -> void:
	if _portal:
		_portal.signIn()


## "board" is the name of a statistic on Kongregate, of a leaderboard on Y8 and Lagged, and of a quest on Armor Games.
## Arkadium has one score for each game and ignores it.
func submit_score(board: String, score: int) -> void:
	if _portal:
		_portal.score(board, score)


func show_ad(rewarded := false) -> void:
	if _portal:
		_portal.ad(rewarded)
	else:
		ad_finished.emit.call_deferred(false)


func _on_event(args: Array) -> void:
	match args[0]:
		"signed_in":
			player_name = str(args[1])
			signed_in.emit(player_name)
		"ad_started":
			ad_started.emit()
		"ad_finished":
			ad_finished.emit(bool(args[1]))
```

## 2. Add the SDK of the portal

Make one Web export preset for each portal. Leave **Thread Support** off. Paste the part for the portal into **HTML > Head Include**.

### Kongregate

```html
<script src="https://cdn1.kongregate.com/javascripts/kongregate_api.js"></script>
<script>
window.portal = (() => {
  let api, tell = () => {};
  const user = () => api && !api.services.isGuest() && tell("signed_in", api.services.getUsername());
  if (window.kongregateAPI) kongregateAPI.loadAPI(() => {
    api = kongregateAPI.getAPI();
    api.services.addEventListener("login", user);
    user();
  });
  return {
    listen: (callback) => { tell = callback; user(); },
    signIn: () => api && api.services.showRegistrationBox(),
    score: (board, points) => api && api.stats.submit(board, points),
    ad: () => setTimeout(() => tell("ad_finished", false)),
  };
})();
</script>
```

- Set up the statistics of your game on Kongregate first.
- Kongregate's JavaScript documentation names no call for ads, so `ad_finished` comes at once with `false`.

### Y8

```html
<script src="https://cdn.y8.com/minimal-sdk/2-0/y8.min.js" async></script>
<script>
window.portal = (() => {
  let api, name, tell = () => {};
  const user = () => name && tell("signed_in", name);
  window.addEventListener("y8sdk.ready", () => {
    if (api) return;
    api = y8.sdk();
    api.onAuth((player, error) => { name = !error && player && player.nickname; user(); });
    api.init({ appId: "YOUR_APP_ID", autoLogin: true }, { gameId: "YOUR_GAME_ID", preloadAdBreaks: "on", sound: "on" });
  });
  if (window.y8 && window.y8.emitReadyEvent) window.y8.emitReadyEvent();
  return {
    listen: (callback) => { tell = callback; user(); },
    signIn: () => api && api.login(),
    score: (board, points) => api && name && api.saveLeaderboardScore({ table: board, points }).catch(console.error),
    ad: (rewarded) => {
      let earned = false, done = false;
      const end = () => { if (!done) { done = true; tell("ad_finished", earned); } };
      if (!api) return setTimeout(end);
      Promise.resolve(api.showAd({
        type: rewarded ? "reward" : "next",
        name: rewarded ? "reward" : "break",
        beforeAd: () => tell("ad_started"),
        beforeReward: (show) => show(),
        adViewed: () => { earned = true; },
        adBreakDone: end,
      })).catch((error) => { console.error(error); end(); });
    },
  };
})();
</script>
```

- Replace `YOUR_APP_ID` and `YOUR_GAME_ID` with the ids from the Y8 developer site.
- Scores are saved only for players who are signed in.
- To test on your computer, open the game through `http://localhost`. Automatic sign-in works only on Y8.

### Armor Games

Send the game to mygame@armorgames.com first, with instructions for playing it. Armor Games takes HTML5 games only, and asks you to say whether you used generative AI, which one and what for.

After it accepted the game, download `ag.min.js` from its [developer portal](https://developers.armorgames.com/) and put it next to the exported `index.html`.

```html
<script src="ag.min.js"></script>
<script>
window.portal = (() => {
  let api, name, tries = 0, tell = () => {};
  const user = () => name && tell("signed_in", name);
  if (!window.ArmorGames) console.error("ag.min.js is missing next to index.html");
  try { document.domain = "armorgames.com"; } catch (error) {} // Only possible on Armor Games.
  const connect = () => {
    try {
      if (window.parent !== window && parent.agi) {
        api = new ArmorGames({
          user_id: parent.apiAuth.user_id,
          auth_token: parent.apiAuth.auth_token,
          game_id: parent.apiAuth.game_id,
          api_key: "YOUR_API_KEY",
          agi: parent.agi,
        });
        api.authenticateUser().then((player) => { name = player && player.username; user(); }).catch(console.error);
        return;
      }
    } catch (error) {} // The page around the game belongs to another site, or is not ready.
    if (tries++ < 240) setTimeout(connect, 250);
  };
  connect();
  return {
    listen: (callback) => { tell = callback; user(); },
    signIn: () => {},
    score: (board, points) => api && api.submitQuest(board, points / 100).catch(console.error),
    ad: () => setTimeout(() => tell("ad_finished", false)),
  };
})();
</script>
```

- Replace `YOUR_API_KEY` with the key from the settings of your game on the developer portal.
- Armor Games has quests instead of scores. `submit_score("quest-id", 40)` sets the quest to 40 percent, and 100 completes it.
- Its documentation names no call for ads, so `ad_finished` comes at once with `false`.

### GameMonetize

```html
<script>
window.portal = (() => {
  let tell = () => {}, busy = false, forReward = false, timer;
  const end = (earned) => {
    const wasBusy = busy;
    busy = forReward = false;
    clearTimeout(timer);
    if (wasBusy) tell("ad_finished", earned);
  };
  window.SDK_OPTIONS = {
    gameId: "YOUR_GAME_ID",
    onEvent: ({ name }) => {
      if (name === "SDK_GAME_PAUSE") { busy = true; clearTimeout(timer); tell("ad_started"); }
      if (name === "SDK_GAME_START" && !forReward) end(false);
    },
  };
  return {
    listen: (callback) => { tell = callback; },
    signIn: () => {},
    score: () => {},
    ad: (rewarded) => {
      if (busy) return;
      busy = true;
      forReward = rewarded;
      const api = window.sdk;
      if (rewarded && api && api.showRewarded) api.showRewarded().then((result) => end(result.rewarded), () => end(false));
      else if (!rewarded && api && api.showBanner) { timer = setTimeout(end, 10000, false); api.showBanner(); } // It tells nobody when no ad comes.
      else setTimeout(end, 0, false);
    },
  };
})();
</script>
<script src="https://api.gamemonetize.com/sdk.js" id="gamemonetize-sdk" async></script>
```

- Replace `YOUR_GAME_ID` with the ID from the page of your game on GameMonetize.
- It has no names and no scores, so `sign_in` and `submit_score` do nothing.
- Show ads only after a click, a tap or a key press. GameMonetize leaves out ads that come too soon after each other, and does not say so. The script then sends `ad_finished` after 10 seconds.
- On GameMonetize, choose **Verify Game** first and then **Request activation**.

### Lagged

```html
<script src="https://lagged.com/api/rev-share/lagged.js"></script>
<script>
window.portal = (() => {
  const api = window.LaggedAPI;
  let name, tell = () => {};
  const user = () => name && tell("signed_in", name);
  if (api) {
    api.init("YOUR_DEV_ID", "YOUR_PUBLISHER_ID");
    api.User.get((answer) => { if (answer.user && answer.user.id > 0) { name = answer.user.name; user(); } });
  }
  return {
    listen: (callback) => { tell = callback; user(); },
    signIn: () => {},
    score: (board, points) => api && api.Scores.save({ board, score: points }, (answer) => answer.success || console.error(answer.errormsg)),
    ad: (rewarded) => {
      const end = (earned) => setTimeout(tell, 0, "ad_finished", earned === true);
      if (!api) return end(false);
      if (!rewarded) { tell("ad_started"); return api.APIAds.show(() => end(false)); }
      api.GEvents.reward((ready, show) => { if (ready) { tell("ad_started"); show(); } else end(false); }, end);
    },
  };
})();
</script>
```

- Replace `YOUR_DEV_ID` with your developer ID from Lagged and `YOUR_PUBLISHER_ID` with your Google AdSense publisher ID.
- `submit_score` needs the ID of the leaderboard from Lagged.
- Lagged names no call for a sign-in window, so `sign_in` does nothing.

### Arkadium

Send a link to the playable game through the [developer site](https://developers.arkadium.com/submitgame) first. Add this part after Arkadium accepted the game.

```html
<script src="https://developers.arkadium.com/cdn/sdk/v2/sdk.js"></script>
<script>
window.portal = (() => {
  let api, name, running = false, inAd = false, tell = () => {};
  const user = () => name && tell("signed_in", name);
  const profile = async () => { name = ((await api.auth.getUserProfile()) || {}).username; user(); };
  const begin = async () => { // The loading screen of Arkadium stays until this.
    if (!api || !running) return;
    await api.lifecycle.onTestReady();
    await api.lifecycle.onGameStart();
  };
  document.addEventListener("DOMContentLoaded", async () => {
    try {
      const sdk = await window.ArkadiumGameSDK.getInstance();
      const { GAME_PAUSE, GAME_RESUME } = sdk.lifecycle.LifecycleEvent;
      sdk.lifecycle.registerEventCallback(GAME_PAUSE, () => { if (!inAd) tell("ad_started"); sdk.lifecycle.onPauseReady(); });
      sdk.lifecycle.registerEventCallback(GAME_RESUME, () => { if (!inAd) tell("ad_finished", false); });
      api = sdk;
      await begin();
      api.auth.onAuthStatusChange(profile);
      await profile();
    } catch (error) { console.error(error); }
  });
  return {
    listen: (callback) => { tell = callback; running = true; begin().catch(console.error); user(); },
    signIn: () => api && api.auth.openAuthForm().catch(console.error),
    score: (board, points) => api && api.lifecycle.onChangeScore(points),
    ad: async (rewarded) => {
      let earned = false;
      if (api) {
        inAd = true;
        tell("ad_started");
        try {
          if (rewarded) earned = (await api.ads.showRewardAd()).value > 0;
          else await api.ads.showInterstitialAd();
        } catch (error) { console.error(error); }
        inAd = false;
      }
      setTimeout(() => tell("ad_finished", earned));
    },
  };
})();
</script>
```

- Arkadium can also pause the game without an ad. That comes as `ad_started`, and the end of the pause as `ad_finished` with `false`.
- Save the player's progress only with the [Persistence](https://arkadiumsdk.z19.web.core.windows.net/docs/features/persistence) part of the SDK. Arkadium does not allow other ways, and this script has no call for it.
- The first download should be under 15 MB, and the whole game under 100 MB.

### iWin

iWin takes HTML5 games that you host yourself. Write to devs@iwin.com with the address of the game. The full documentation of its [SDK](https://iwin.com/developers/iwin-sdk) for coins, ads and leaderboards is for registered developers only, so this page has no script for it.

### GamePix

GamePix has its own [plugin for Godot 4](https://partners.gamepix.com/sdk/doc/godot-plugin). Use that instead of this script. We tested it once with a development build of Blazium Engine from the 4.8 line and a stand-in for GamePix, not with a public release, and we have not published a game there yet.

### GamePush

GamePush sends one game to several portals. It has its own [plugin for Godot 4](https://github.com/GamePushService/GamePush-Godot-plugin). Use that instead of this script.

1. Copy its `addons` folder into your project.
2. In **Project Settings > Globals > Autoload**, add `res://addons/gamepush/game_push.gd` with the name `GP`.
3. Turn on the plugin in **Project Settings > Plugins**, and enter the project ID and the token from GamePush.

Do step 2 before step 3, or the editor shows many errors about a missing `GP`. We exported and started a Web build with version 2.0.2 of the plugin, but did not test it with a GamePush account.

## 3. Use it in your game

```gdscript
func _ready() -> void:
	Portal.signed_in.connect(func(player: String): $Name.text = player)
	$Name.text = Portal.player_name


func _on_game_over(score: int) -> void:
	Portal.submit_score("level_1", score)


func _on_extra_life_pressed() -> void:
	Portal.show_ad(true)
	if await Portal.ad_finished:
		lives += 1
```

- Pause the game and mute the sound on `ad_started`. Go on after `ad_finished`.
- Give the reward only when `ad_finished` says `true`.
- The name comes from the player's browser. Do not use it to prove who somebody is.

## 4. Portals with an export preset

Add the preset with the name of the portal in **Project > Export** instead of the Web preset, and leave out the script above. The preset loads the SDK of the portal, and the game talks to it through the class with the same name, such as `Poki`. A C# project cannot use these presets.

Up to engine 0.9.149, wait one frame before the first call to such a class: `await get_tree().process_frame`. Otherwise `paused` and `resumed` never reach a game that calls the class in the `_ready` of its first scene.

### Poki

```gdscript
func _ready() -> void:
	Poki.paused.connect(func(): AudioServer.set_bus_mute(0, true))
	Poki.resumed.connect(func(): AudioServer.set_bus_mute(0, false))


func start_level() -> void:
	if Poki.is_on_host():
		Poki.gameplay_start()


func finish_level() -> void:
	if Poki.is_on_host():
		Poki.gameplay_stop()
		Poki.commercial_break()
		await Poki.break_done
	# Load the next level here, then call start_level().
```

- Poki reviews every game before you can upload it. After that, [upload it with blazium-cli](./store-uploads.md#poki).
- Up to engine 0.9.142, `rewarded_break` does not tell the game whether the player earned the reward. Use only `commercial_break` with these versions.

### CrazyGames

```gdscript
func _ready() -> void:
	CrazyGames.paused.connect(func(): AudioServer.set_bus_mute(0, true))
	CrazyGames.resumed.connect(func(): AudioServer.set_bus_mute(0, false))
	CrazyGames.result.connect(_on_crazygames_result)


func start_level() -> void:
	if CrazyGames.is_on_host():
		CrazyGames.gameplay_start()


func _on_extra_life_pressed() -> void:
	if CrazyGames.is_on_host():
		CrazyGames.request_rewarded_ad()


func _on_crazygames_result(json: String) -> void:
	var answer: Dictionary = JSON.parse_string(json)
	if answer.method == "rewarded" and answer.payload == "finished":
		lives += 1
```

- Call `gameplay_start` as soon as the player can play. CrazyGames measures the first download until then: at most 50 MB, or 20 MB for its home page on phones. The whole game may have 250 MB and 1,500 files.
- Ads run only after CrazyGames moved the game from the Basic Launch to the Full Launch.
- You upload the exported folder by hand on the developer portal.

### Newgrounds

Create a project on Newgrounds, enter its **App ID** and **encryption key** in the preset, and upload the exported folder as a ZIP file with `index.html` at its root.

Up to engine 0.9.142, medals, scores, cloud saves and the sign-in of the `Newgrounds` class do not work: Newgrounds refuses what the engine sends. The game itself runs.

### GameDistribution

Enter the **Game ID** from GameDistribution in the preset.

```gdscript
func _ready() -> void:
	GameDistribution.paused.connect(func(): AudioServer.set_bus_mute(0, true))
	GameDistribution.resumed.connect(func(): AudioServer.set_bus_mute(0, false))


func _on_play_pressed() -> void:
	if GameDistribution.is_on_host():
		GameDistribution.show_ad()
	# Start the level here.
```

- Call `show_ad` from a button. Do not wait for `resumed` before you go on: when an ad blocker stops the SDK, neither signal comes.
- Up to engine 0.9.149, the class has no rewarded ads.
- The game needs an English version. Ads and tracking from other companies are not allowed.

### Playgama

Playgama sends one game to several portals. The preset needs no ID.

```gdscript
func _ready() -> void:
	Playgama.paused.connect(func(): AudioServer.set_bus_mute(0, true))
	Playgama.resumed.connect(func(): AudioServer.set_bus_mute(0, false))
	Playgama.result.connect(_on_playgama_result)
	await get_tree().process_frame
	if Playgama.is_on_host():
		Playgama.game_ready()
		$ExtraLife.visible = Playgama.is_rewarded_supported()


func _on_extra_life_pressed() -> void:
	if Playgama.is_on_host():
		Playgama.show_rewarded()


func _on_playgama_result(json: String) -> void:
	var answer: Dictionary = JSON.parse_string(json)
	if answer.method == "rewarded" and answer.payload == "rewarded":
		lives += 1
```

- `show_interstitial` shows an ad between levels. `save_data` and `load_data` keep the progress of the player.
- On your own computer, Playgama uses a test mode without ads: every ad answers `failed`.
- The ZIP file may have 300 MB, with `index.html` at its root and only Latin letters in file names.

## 5. YouTube, Discord, Telegram and Facebook

Add the preset with that name in **Project > Export**. For Facebook Instant Games, it is called **Meta**. The classes are `YouTube`, `Discord`, `Telegram` and `Meta`, and a C# project cannot use these presets.

Ask `is_on_host()` at the start. It tells the game whether it runs on that platform, and from then on the signals `paused`, `resumed` and `result` arrive. Up to engine 0.9.149, they arrive only after the game has made one more call, and that call must not come in the first frame.

### YouTube Playables

```gdscript
var progress := ""


func _ready() -> void:
	if YouTube.is_on_host():
		YouTube.result.connect(_on_youtube_result)
		YouTube.paused.connect(func(): get_tree().paused = true)
		YouTube.resumed.connect(func(): get_tree().paused = false)
		AudioServer.set_bus_mute(0, not YouTube.is_audio_enabled())
		YouTube.load_data()


func _on_youtube_result(json: String) -> void:
	var answer: Dictionary = JSON.parse_string(json)
	if answer.method == "loadData" and answer.payload is String:
		progress = answer.payload # Empty for a new player.
```

- YouTube chooses who can publish. Fill in its [interest form](https://developers.google.com/youtube/gaming/playables) first.
- The export tells YouTube that the game is ready as soon as the main scene has started. So the player must be able to play from there.
- Call `save_data` only after `load_data` has answered.
- Up to engine 0.9.149, you cannot upload the export: the file `index.wasm` is larger than the 30 MiB that YouTube allows for one file. `audio_enabled` is never sent either, and `get_language()` is always empty.

**Ads** need Blazium Engine 0.9.NEXT or newer. YouTube allows no ads of other services in a Playable.

```gdscript
func _on_extra_life_pressed() -> void:
	YouTube.request_rewarded_ad("extra-life")


# Call this from _on_youtube_result().
func _on_ad_answer(answer: Dictionary) -> void:
	if answer.method == "requestRewardedAd" and answer.payload.get("rewarded", false):
		lives += 1
	elif answer.method == "requestInterstitialAd":
		get_tree().paused = false # Go on with the next level here.
```

- Ask for a rewarded ad only when the player wants one, and let the player go on without it. Always use the same text for the same reward, and put no data about the player in it.
- Call `request_interstitial_ad()` only at a break, for example between two levels. Go on with the game after every answer, also after an error. Give no reward for it, because YouTube does not tell whether it showed an ad.
- Only some players see ads. To turn the kinds of ads on or off, use YouTube's developer portal.

### Discord Activities

Enter the **Client ID** of your Discord app in the preset. Host the exported folder on HTTPS and add its address under **URL Mappings** in the Discord Developer Portal.

To know who plays, sign the player in with `DiscordEmbeddedAppClient`: wait with `await client.is_ready().finished`, call `authorize`, exchange the code for a token on your own server, and call `authenticate` with the token.

Up to engine 0.9.149, this preset does not work. It loads Discord's SDK from another site, which Discord's rules block, so the game does not start. The class `Discord` is also missing in the Web build.

### Telegram Mini Apps

Create a bot with [BotFather](https://t.me/botfather), host the exported folder on HTTPS, and set its address as the Mini App of the bot.

- Send `Telegram.get_init_data()` to your server and check its signature there before you trust the player.
- `send_data` works only when the game was opened from a keyboard button, and it closes the game.
- Up to engine 0.9.149, `paused` and `resumed` are never sent, and `request_fullscreen` fails in Telegram apps from before November 2024.

### Facebook Instant Games

Meta must approve your company before the launch. Then upload the exported folder as a ZIP file in the app dashboard, or [with blazium-cli](./store-uploads.md#facebook-instant-games).

- Facebook no longer gives games the player's name and photo, so `get_player_name()` and `get_player_photo()` are empty.
- Up to engine 0.9.149, `paused` and `resumed` are never sent, and the loading screen of Facebook closes before the game is downloaded.

## 6. Settings and code for one platform

A game from one of the export presets knows its platform by the name of the preset in small letters: `discord`, `youtube`, `telegram`, `reddit`, `newgrounds`, `crazygames`, `poki`, `meta`, `gamedistribution`, `betacade`, `playgama`, `wechat`, `douyin` or `tiktok`. The last three also have the name `minigame`.

Use the name in your code:

```gdscript
if OS.has_feature("youtube"):
	$ShareButton.hide()
```

Or add it to a project setting, such as `analytics/enabled.reddit=false` in `project.godot`. The setting then counts only on that platform.

Up to engine 0.9.155, the game does not know these names by itself. Write the name into **Custom Features** of the export preset, for example `reddit`. You can leave it there after an update.

Official documentation: [Kongregate](https://docs.kongregate.com/docs/javascript-api), [Y8](https://docs.y8.com/sdk/intro/), [Armor Games](https://developers.armorgames.com/docs/introduction/overview/), [Poki](https://developers.poki.com/guide), [CrazyGames](https://docs.crazygames.com/), [Arkadium](https://arkadiumsdk.z19.web.core.windows.net/docs/getting-started), [Newgrounds.io](https://www.newgrounds.io/help/), [GameMonetize](https://gamemonetize.com/sdk), [Lagged](https://lagged.dev/sdk), [GameDistribution](https://gamedistribution.com/developers/faq/), [Playgama](https://wiki.playgama.com/), [GamePush](https://docs.gamepush.com/), [YouTube](https://developers.google.com/youtube/gaming/playables/reference/sdk), [Discord](https://docs.discord.com/developers/activities/overview), [Telegram](https://core.telegram.org/bots/webapps), [Facebook](https://developers.facebook.com/documentation/games/sdk-reference/v8.0).
