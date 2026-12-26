---
title: Publish to web game portals
sidebar_position: 4.2
description: Connect a Web export to the SDK of Kongregate or Y8 for the player's name, scores and ads, and see how GamePix works.
---

# Publish to web game portals

A Web export from the Blazium Engine runs on game portals as it is. The player's name, scores and ads need the SDK of the portal. This page connects **Kongregate** and **Y8** with one script. Outside these portals, the script does nothing.

You need a developer account on the portal, and you upload the game there by hand.

## 1. Add the script

Save this as `portal.gd`. Then add it in **Project Settings > Globals > Autoload** with the name `Portal`.

```gdscript
extends Node
## Ads, scores and the player's name on Kongregate and Y8. Does nothing anywhere else.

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


## On Kongregate, "board" is the name of a statistic. On Y8, it is the name of a leaderboard.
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

Official documentation: [Kongregate](https://docs.kongregate.com/docs/javascript-api), [Y8](https://docs.y8.com/sdk/intro/).
