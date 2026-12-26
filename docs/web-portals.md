---
title: Publish to web game portals
sidebar_position: 4.2
description: Connect a Web export to Kongregate, Y8, Armor Games, Poki, CrazyGames and Newgrounds for the player's name, scores and ads.
---

# Publish to web game portals

A Web export from the Blazium Engine runs on game portals as it is. The player's name, scores and ads need the SDK of the portal.

- **Kongregate, Y8 and Armor Games:** one script for all three, in the steps below. Outside these portals, the script does nothing.
- **Poki, CrazyGames and Newgrounds:** the engine has an export preset for each, with the SDK already in it. See [below](#4-poki-crazygames-and-newgrounds).

You need a developer account on the portal, and you upload the game there by hand.

## 1. Add the script

Save this as `portal.gd`. Then add it in **Project Settings > Globals > Autoload** with the name `Portal`.

```gdscript
extends Node
## Ads, scores and the player's name on Kongregate, Y8 and Armor Games. Does nothing anywhere else.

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


## "board" is the name of a statistic on Kongregate, of a leaderboard on Y8, and of a quest on Armor Games.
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

### iWin

iWin takes HTML5 games that you host yourself. Write to devs@iwin.com with the address of the game. The full documentation of its [SDK](https://iwin.com/developers/iwin-sdk) for coins, ads and leaderboards is for registered developers only, so this page has no script for it.

### GamePix

GamePix has its own [plugin for Godot 4](https://partners.gamepix.com/sdk/doc/godot-plugin). Use that instead of this script. We have not tested it with Blazium.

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

## 4. Poki, CrazyGames and Newgrounds

Add the **Poki**, **CrazyGames** or **Newgrounds** preset in **Project > Export** instead of the Web preset, and leave out the script above. The preset loads the SDK of the portal, and the game talks to it through the classes `Poki`, `CrazyGames` and `Newgrounds`. A C# project cannot use these presets.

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

Official documentation: [Kongregate](https://docs.kongregate.com/docs/javascript-api), [Y8](https://docs.y8.com/sdk/intro/), [Armor Games](https://developers.armorgames.com/docs/introduction/overview/), [Poki](https://developers.poki.com/guide), [CrazyGames](https://docs.crazygames.com/), [Newgrounds.io](https://www.newgrounds.io/help/).
