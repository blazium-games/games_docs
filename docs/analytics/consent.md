---
title: Consent and children
sidebar_position: 8
description: What the Blazium Games SDKs and service do with consent and with children today, and sample windows to ask a player.
---

# Consent and children

This page says what our SDKs and our service do. It is not legal advice. Which rules apply to your game depends on your players and your country, so check that yourself.

## What each SDK does before the player chooses

| SDK | Before a choice | After "no" |
|---|---|---|
| Godot addon 1.3.0 | Sends events without an install ID. With the consent setting on, it sends and saves nothing | Sends nothing. Deletes the waiting events and the install ID on the device |
| Browser games | Sends events, and saves an install ID in the browser. When the browser blocks storage, it sends without one. With `require_consent: true` it sends nothing and saves no install ID | Sends nothing. Deletes the waiting events and the install ID in the browser |
| Unity 2.6.0 on Android, iOS, tvOS and macOS | Sends and saves nothing, unless you turn off **Require Consent** | Sends nothing. Deletes the waiting events and the install ID on the device |
| Unity and Unreal 2.5.0 on Windows and Linux | Sends events. With `"require_consent": true` in `game.blaze` it sends and saves nothing | Sends nothing. Deletes the waiting events and the install ID on the device |
| Unity and Unreal in a browser | Like browser games. Call `SetConsent` at each start | Like browser games |
| Your own code | Your code decides | Your code decides |

**The setting is off when you start.** If you want to ask first, turn it on as shown below.

## Ask the player in Godot

In **Project Settings**, turn on `blazium/analytics/require_user_consent`. Then show a window once:

```gdscript
extends Node

@onready var blazium: BlaziumGames = $BlaziumGames

func _ready() -> void:
	if not blazium.is_consent_set():
		ask()

# Call this from your settings menu too, so players can change their mind.
func ask() -> void:
	var window := ConfirmationDialog.new()
	window.title = "Help us improve the game?"
	window.dialog_text = "May we record how you play, such as the levels you finish?\nWe do not record your name. The game works the same if you say no."
	window.ok_button_text = "Yes, record it"
	window.cancel_button_text = "No"
	window.confirmed.connect(func(): blazium.set_consent({"usage": true, "errors": true}))
	window.canceled.connect(func(): blazium.set_consent({"usage": false, "errors": false}))
	add_child(window)
	window.popup_centered()
```

`usage` covers all events except `error_event`, which needs `errors`. The addon saves the choice, so you ask only once. `set_consent(false)` turns everything off.

## Ask the player in Unity

Call `BlaziumAnalytics.SetConsent` with the player's answer. The **Analytics** sample of the package has a small question that keeps the answer in `PlayerPrefs`.

```csharp
void Choose(bool allowed)
{
    PlayerPrefs.SetInt("analytics_allowed", allowed ? 1 : 0);
    PlayerPrefs.Save();
    BlaziumAnalytics.SetConsent(allowed ? "{\"usage\":true,\"errors\":true}" : "false");
}
```

Call it again with the saved answer at each start, because a browser build keeps a refusal of errors only for the run. On Windows and Linux, also set `"require_consent": true` in `game.blaze`.

## Ask the player in a browser game

```html
<dialog id="ask">
  <h2>Help us improve the game?</h2>
  <p>May we record how you play, such as the levels you finish? We do not record your name. The game works the same if you say no.</p>
  <button id="yes">Yes, record it</button>
  <button id="no">No</button>
</dialog>
```

```js
// analytics() is the small function from "Send your first event".
await analytics("configure", { app_id: "YOUR_GAME_ID", build_id: "YOUR_BUILD_ID", require_consent: true });

const ask = document.querySelector("#ask");
async function choose(allowed) {
  await analytics("setConsent", { analytics: allowed });
  ask.close();
}
document.querySelector("#yes").onclick = () => choose(true);
document.querySelector("#no").onclick = () => choose(false);
ask.oncancel = event => event.preventDefault(); // Escape is not an answer.

const state = await analytics("getState");
if (state.data.consent !== "granted" && state.data.consent !== "denied") ask.showModal();
```

Change the text to what your game really records. Make both buttons equally easy to press.

Blazium Engine has its own consent settings and window. See [Know how your game runs](../telemetry.md).

## Ask about play sessions and the random ID

The windows above ask about events. If your game also sends [play sessions](../crash-reporting.md#play-sessions), or puts an `install_id` or a `play_session_id` into crash reports, the player has to know that before a yes. A yes to an older text does not count, so ask again. You can use this text:

> Send play sessions, launch health, and gameplay events with a random ID for this installation. Crash reports you send get the same ID, so a crash can be matched to its play session. If you are signed in, the game can also count your launch for its store page.

Leave the last sentence out if your game has no Blazium Games sign-in.

Send `"sessions_agreed": true` only after a yes to this text. If the player says no, leave out `sessions_agreed`, `install_id` and `play_session_id`.

## Delete what was stored

A player can ask you to delete their events. There are two parts:

1. **On our servers.** This works for events that were stored with an `install_id`, as browser games send them. Send that ID to `POST https://api.blazium.online/api/v1/public/telemetry/delete`. It deletes the events of that install in your game. The [request is described here](../telemetry.md#delete-stored-telemetry-rows).
2. **On the device.** Call `delete_my_data()` in the Godot addon, or `analytics("deleteMyData")` in a browser game. This deletes the waiting events and the install ID, and sets the choice to no. It does not delete anything on our servers.

Do them in this order. After the second step the install ID is gone. In a browser game, it is `data.install_id` in the answer of `analytics("getState")`. In its normal setting the Godot addon sends no ID, so its stored events cannot be found for one player.

The same is true for events that we stored without the device, because the address had reached the [limit for new devices](./numbers.md#events). Daily totals that we already counted for launch health and performance do not change.

## Children and school projects

Our service refuses events in these cases, with the status `403` and code `4033`:

- the game is linked to a school class, or the class project is paused
- the signed-in player is a child or a student whose age is not confirmed
- your game says that a child is playing

Our service does not know the age of a player who is not signed in. If your game knows that a child is playing, do not send events. You can also mark the request with the header `X-Child-Session: 1`, or with `"child_session": true` next to `events`. The whole request is then refused and nothing is stored.

The Godot addon and the web SDK have no setting for children. Use the consent call with "no" for them.

## What we store

We store the event, its fields, its time and the build. We store a keyed hash of `install_id`, not the ID itself. We do not add the IP address or the name of the player to an event. An event that is sent with a player's sign-in and `"anonymous": false` is also tied to that account. Everything else in an event is what your game puts there, so [keep personal details out](./what-to-track.md#names-and-fields-that-stay-useful). The full list is in the [data field inventory](../telemetry.md#telemetry-data-field-inventory).

For the privacy questions of Google Play, the App Store and Steam, see [Store privacy forms](../store-privacy-forms.md).
