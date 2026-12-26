---
title: Publish a school game on Legends of Learning
sidebar_position: 4.25
description: Connect a Web export to Legends of Learning, and pack it so that it fits into the 30 MB limit.
---

# Publish a school game on Legends of Learning

[Legends of Learning](https://www.legendsoflearning.com/) offers short learning games to schools in the United States. A game must report its progress, save its state, take its texts from a file and be able to read them aloud. This page adds that to a Web export from the Blazium Engine.

Create a developer account there, choose a learning goal and get your design approved before you build the game. You upload the game by hand.

We tested these steps with Blazium 0.9.142 in a normal browser, against a page that answers as Legends of Learning describes it. We have not published a game there yet.

## 1. Prepare the game

- Set the window to 1024 x 576 in **Project Settings > Display > Window**. Legends of Learning asks for 16:9.
- The game cannot use multiplayer, or anything from other servers.
- Put every text into a language file, and use only its keys in the game:

```json
{
  "_meta": { "maxChars": { "welcome": 50 } },
  "en": { "welcome": "Welcome!" }
}
```

You upload this file together with the game. Legends of Learning sends the texts to the game in the language of the player.

## 2. Add the script

Save this as `legends.gd`. Then add it in **Project Settings > Globals > Autoload** with the name `Legends`.

```gdscript
extends Node
## Connects the game to Legends of Learning.

signal started # The texts are here. Show the first screen now.
signal state_loaded(data: Variant) # The answer to load_state. It is null for a new player.
signal paused
signal resumed

var language_code := "en"
var texts := {}

var _page: JavaScriptObject
var _callback: JavaScriptObject # Keep this, or the browser cannot call back.
var _start_arrived := false


func _ready() -> void:
	if not OS.has_feature("web"):
		return
	_page = JavaScriptBridge.get_interface("legends")
	if _page:
		_callback = JavaScriptBridge.create_callback(_on_message)
		_page.listen(_callback)
		_send("gameIsReady", {"aspectRatio": "16:9", "resolution": "1024x576"})


func text(key: String) -> String:
	return texts.get(key, key)


func speak(key: String) -> void:
	_send("speakText", {"key": key})


## Both numbers are whole steps. "maximum" stays the same in the whole game.
func submit_progress(current: int, maximum: int) -> void:
	_send("progress", {"currentProgress": current, "maximumProgress": maximum})


func save_state(current: int, maximum: int, data: Dictionary) -> void:
	_send("saveState", {"currentProgress": current, "maximumProgress": maximum, "data": data})


func load_state() -> void:
	if _page:
		_page.send("loadState", "*")


func complete() -> void:
	_send("complete", {})


func _send(message: String, payload: Dictionary) -> void:
	if _page:
		_page.send(message, JSON.stringify(payload))


func _on_message(args: Array) -> void:
	var payload: Variant = JSON.parse_string(args[1])
	match args[0]:
		"language":
			if payload is Dictionary:
				texts = payload
				_try_start()
		"start":
			if payload is Dictionary:
				language_code = payload.get("languageCode", "en")
			_start_arrived = true
			_try_start()
		"loadState":
			var data: Variant = null
			if payload is Dictionary and payload.get("data") != null:
				data = payload.data
				submit_progress(int(payload.get("currentProgress", 0)), int(payload.get("maximumProgress", 1)))
			state_loaded.emit(data)
		"pause":
			paused.emit()
		"resume":
			resumed.emit()


func _try_start() -> void:
	if _start_arrived and not texts.is_empty():
		_start_arrived = false
		started.emit()
```

Use it in the first scene like this:

```gdscript
const STEPS := 10


func _ready() -> void:
	Legends.started.connect(_on_started)
	Legends.state_loaded.connect(_on_state_loaded)
	Legends.paused.connect(func(): get_tree().paused = true)
	Legends.resumed.connect(func(): get_tree().paused = false)


func _on_started() -> void:
	$Welcome.text = Legends.text("welcome")
	Legends.submit_progress(0, STEPS)
	Legends.load_state()


func _on_state_loaded(data: Variant) -> void:
	$NewGame.show()
	$Continue.visible = data != null
```

- Send the first progress at the start. Without it, Legends of Learning does not show the game.
- Send at least 8 steps of progress in the whole game. The number must never go down during a game.
- Call `save_state` at the start of each level, and `complete` at the end. Without `complete`, the student cannot go on.
- Give each text a button that calls `speak`. For children from 5 to 8, call it as soon as the text appears.

## 3. Export and pack the game

Make a Web export preset and leave **Thread Support** off. Turn off **HTML > Export Icon** too, because the name of that file has a `-`, and Legends of Learning warns about this character. Paste this into **HTML > Head Include**:

```html
<script>
window.legends = (() => {
  // The game is packed, because the upload may have only 30 MB.
  const load = window.fetch;
  window.fetch = async (url, options) => {
    if (typeof url !== "string" || !url.endsWith(".wasm")) return load(url, options);
    const answer = await load(url + ".bin", options);
    if (!answer.ok) return load(url, options);
    const file = await new Response(answer.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    return new Response(file, { headers: { "content-type": "application/wasm" } });
  };
  const early = [];
  let tell = (...message) => early.push(message);
  window.addEventListener("message", ({ source, data }) => {
    if (source !== window.parent || !data || !data.messageName) return;
    const { messageName, payload } = data;
    tell(messageName, typeof payload === "string" ? payload : JSON.stringify(payload ?? null));
  });
  return {
    listen: (callback) => { tell = callback; early.forEach((message) => callback(...message)); },
    send: (message, payload) => window.parent.postMessage({ message, payload }, "*"),
  };
})();
</script>
```

Export the game as `index.html` into an empty folder. Then:

1. Pack `index.wasm`, which alone is larger than 30 MB, and delete the original.
   - On macOS and Linux: `gzip -9 -c index.wasm > index.wasm.bin && rm index.wasm`
   - On Windows, with [7-Zip](https://www.7-zip.org/): `7z a -tgzip -mx9 index.wasm.bin index.wasm`, then `del index.wasm`
2. Save this as `lol_spec.json` in the same folder: `{ "lol_sdk_version": "5.2" }`
3. Make a ZIP file with `index.html` and `lol_spec.json` at its root.

All files together must stay under 30 MB **before** you zip them, and Legends of Learning recommends at most 15 MB. An almost empty game already has 14.9 MB, so keep pictures and sounds small.

## 4. Test and upload

Legends of Learning has a **Test Harness** in its [developer portal](https://developers.legendsoflearning.com/). Start a web server in the exported folder, such as `python -m http.server 8000`, enter its address there and add your language file. **View Message Logs** shows everything that the game sends.

Then upload the ZIP file and the language file, and mark at least two thirds of the learning concepts. The review takes 3 to 7 days.

Official documentation: [Guidelines](https://docs.legendsoflearning.com/guidelines), [JavaScript API](https://docs.legendsoflearning.com/vanilla-javascript-api/api), [Submission](https://docs.legendsoflearning.com/submission-1).
