---
title: Event list
sidebar_position: 3
description: Every built-in analytics event of Blazium Games, with its fields and a sample for Godot, browser games, Unity, Unreal and plain HTTP.
---

# Event list

These 14 names work in every game. You do not have to set anything up. For any other name, register it as a [custom event](../custom-events.md) first, or as a [funnel](../progress.md#funnels) step. An event with an unknown name is refused.

The list comes from the [shared event file](https://docs.blazium.games/schemas/sdk-event-api-v1.json) that our SDKs use. A check compares this page with it.

## How to read the samples

Each event has three samples:

- **Godot and Blazium Engine.** `blazium` is the `BlaziumGames` node of the [first sample](./first-event.md#godot-and-blazium-engine).
- **Browser game.** `analytics()` is the small function of the [browser sample](./first-event.md#browser-game).
- **Unity, Unreal, your server and everything else.** One entry for the `events` list of a request. In the [Unity](./first-event.md#unity) and [Unreal](./first-event.md#unreal) samples, pass the name and the part after `properties` to the send function.

Leave out the fields you do not need. You may add your own fields too. An event holds at most 32 fields and 4,096 bytes.

Today the service stores a built-in event also when a field is missing or has another type, unless you registered that name with [checks of your own](../custom-events.md#when-an-event-does-not-fit). Send the fields as listed, so your numbers stay correct.

## Which fields give numbers

For every event you see the count and the unique devices, and the count by day and by build. To get the average or the total of a number, such as `score`, register the same event name and [add that field](../custom-events.md#fields). Results are not split by a text field such as `level`. See [what to track](./what-to-track.md#count-each-level-on-its-own) for what to do instead.

## Events

### level_start

A player begins a level.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `level` | text | Yes | Name of the level |
| `world` | text | No | World or chapter |
| `stage` | text | No | Part of the level |
| `score` | number | No | Score at the start |
| `attempt` | whole number | No | Which try this is, from 1 |
| `seconds` | whole number | No | Time so far, in whole seconds |
| `reason` | text | No | Why it started |

```gdscript
blazium.level_start("1-1")
```

```js
await analytics("levelStart", { level: "1-1" });
```

```json
{ "event": "level_start", "anonymous": true, "properties": {"level": "1-1"} }
```

### level_complete

A player finishes a level.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `level` | text | Yes | Name of the level |
| `world` | text | No | World or chapter |
| `stage` | text | No | Part of the level |
| `score` | number | No | Score |
| `attempt` | whole number | No | Which try this is, from 1 |
| `seconds` | whole number | No | How long it took, in whole seconds |
| `reason` | text | No | Extra detail about the finish |

```gdscript
blazium.level_complete("1-1", 120)
```

```js
await analytics("levelComplete", { level: "1-1", score: 120 });
```

```json
{ "event": "level_complete", "anonymous": true, "properties": {"level": "1-1", "score": 120} }
```

### level_fail

A player loses or gives up a level.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `level` | text | Yes | Name of the level |
| `world` | text | No | World or chapter |
| `stage` | text | No | Part of the level |
| `score` | number | No | Score |
| `attempt` | whole number | No | Which try this is, from 1 |
| `seconds` | whole number | No | How long the try took, in whole seconds |
| `reason` | text | No | Why, such as `timeout` |

```gdscript
blazium.level_fail("1-1", 40, "timeout")
```

```js
await analytics("levelFail", { level: "1-1", score: 40, reason: "timeout" });
```

```json
{ "event": "level_fail", "anonymous": true, "properties": {"level": "1-1", "score": 40, "reason": "timeout"} }
```

### tutorial_step

A player reaches or finishes a step of the tutorial.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `step` | whole number | Yes | Number of the step, from 0 |
| `name` | text | No | Name of the step |
| `completed` | true or false | No | `true` when the step is done |

```gdscript
blazium.tutorial_step(2, "jump", true)
```

```js
await analytics("tutorialStep", { step: 2, name: "jump", completed: true });
```

```json
{ "event": "tutorial_step", "anonymous": true, "properties": {"step": 2, "name": "jump", "completed": true} }
```

### match_start

A match or round begins.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `mode` | text | No | Game mode |
| `map` | text | No | Map or arena |
| `result` | text | No | Not needed at the start |
| `score` | number | No | Score at the start |
| `seconds` | whole number | No | Not needed at the start |
| `players` | whole number | No | How many players |

```gdscript
blazium.match_start("ranked", "harbor")
```

```js
await analytics("matchStart", { mode: "ranked", map: "harbor" });
```

```json
{ "event": "match_start", "anonymous": true, "properties": {"mode": "ranked", "map": "harbor"} }
```

### match_end

A match or round is over.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `mode` | text | No | Game mode |
| `map` | text | No | Map or arena |
| `result` | text | No | Outcome, such as `win` |
| `score` | number | No | Score |
| `seconds` | whole number | No | How long it took, in whole seconds |
| `players` | whole number | No | How many players |

```gdscript
blazium.match_end("win", 21, 412, {"mode": "ranked"})
```

```js
await analytics("matchEnd", { result: "win", score: 21, seconds: 412, mode: "ranked" });
```

```json
{ "event": "match_end", "anonymous": true, "properties": {"result": "win", "score": 21, "seconds": 412, "mode": "ranked"} }
```

### item_acquired

A player gets an item.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `item_id` | text | Yes | Which item |
| `item_type` | text | No | Kind of item |
| `amount` | whole number | No | How many |
| `source` | text | No | Where it came from or where it was used |

```gdscript
blazium.item_acquired("iron_sword", "weapon", 1, "chest")
```

```js
await analytics("itemAcquired", { item_id: "iron_sword", item_type: "weapon", amount: 1, source: "chest" });
```

```json
{ "event": "item_acquired", "anonymous": true, "properties": {"item_id": "iron_sword", "item_type": "weapon", "amount": 1, "source": "chest"} }
```

### item_used

A player uses up or equips an item.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `item_id` | text | Yes | Which item |
| `item_type` | text | No | Kind of item |
| `amount` | whole number | No | How many |
| `source` | text | No | Where it came from or where it was used |

```gdscript
blazium.item_used("health_potion", "potion")
```

```js
await analytics("itemUsed", { item_id: "health_potion", item_type: "potion", amount: 1 });
```

```json
{ "event": "item_used", "anonymous": true, "properties": {"item_id": "health_potion", "item_type": "potion", "amount": 1} }
```

### currency_earned

A player gets currency of your game, such as gold. Not real money.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `currency` | text | Yes | Name of the currency in your game |
| `amount` | number | Yes | How much, above 0 |
| `item_type` | text | No | Kind of item |
| `item_id` | text | No | Which item |
| `balance` | number | No | What the player has left |

```gdscript
blazium.currency_earned("gold", 50, "level_reward")
```

```js
await analytics("currencyEarned", { currency: "gold", amount: 50, item_type: "level_reward" });
```

```json
{ "event": "currency_earned", "anonymous": true, "properties": {"currency": "gold", "amount": 50, "item_type": "level_reward"} }
```

### currency_spent

A player spends currency of your game.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `currency` | text | Yes | Name of the currency in your game |
| `amount` | number | Yes | How much, above 0 |
| `item_type` | text | No | Kind of item |
| `item_id` | text | No | Which item |
| `balance` | number | No | What the player has left |

```gdscript
blazium.currency_spent("gold", 250, "weapon", "iron_sword")
```

```js
await analytics("currencySpent", { currency: "gold", amount: 250, item_type: "weapon", item_id: "iron_sword" });
```

```json
{ "event": "currency_spent", "anonymous": true, "properties": {"currency": "gold", "amount": 250, "item_type": "weapon", "item_id": "iron_sword"} }
```

### purchase

A player pays real money inside your game. This is a note for your reports. It does not charge anyone, and it is not checked against a payment.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `currency` | text | Yes | Three capital letters, such as `USD` |
| `amount` | whole number | Yes | Price in cents, as a whole number above 0. 4.99 is `499` |
| `item_id` | text | Yes | Which product |
| `item_type` | text | No | Kind of item |
| `place` | text | No | Where in the game it was bought |
| `store` | text | No | Which store took the payment |
| `transaction_id` | text | No | ID of the payment |

```gdscript
blazium.purchase("USD", 499, "starter_pack")
```

```js
await analytics("purchase", { currency: "USD", amount: 499, item_id: "starter_pack" });
```

```json
{ "event": "purchase", "anonymous": true, "properties": {"currency": "USD", "amount": 499, "item_id": "starter_pack"} }
```

### ad_event

Something happens with an ad. The [ad report](./ads.md) counts these events.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `action` | one of | Yes | `request`, `loaded`, `shown`, `clicked`, `reward` or `failed` |
| `ad_type` | one of | Yes | `banner`, `interstitial`, `rewarded_video`, `playable`, `offerwall`, `app_open` or `native` |
| `network` | text | No | Ad network |
| `placement` | text | No | Where in the game the ad is |
| `revenue` | number | No | What the ad earned |
| `currency` | text | No | Currency of `revenue`, such as `USD` |
| `reason` | text | No | Why it failed |
| `seconds` | whole number | No | How long the ad played |

```gdscript
blazium.ad_event("shown", "rewarded_video", "", "end_of_level")
```

```js
await analytics("adEvent", { action: "shown", ad_type: "rewarded_video", placement: "end_of_level" });
```

```json
{ "event": "ad_event", "anonymous": true, "properties": {"action": "shown", "ad_type": "rewarded_video", "placement": "end_of_level"} }
```

Our native SDK names three values differently: `reward_received`, `failed_show` and `offer_wall`. They count as `reward`, `failed` and `offerwall`.

### ui_action

A player uses a button or opens a screen.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `name` | text | Yes | Which button or action |
| `screen` | text | No | Which screen the player is on |

```gdscript
blazium.ui_action("open_shop", "main_menu")
```

```js
await analytics("uiAction", { name: "open_shop", screen: "main_menu" });
```

```json
{ "event": "ui_action", "anonymous": true, "properties": {"name": "open_shop", "screen": "main_menu"} }
```

### error_event

Your game caught an error and kept running.

| Field | Type | Needed | Meaning |
|---|---|---|---|
| `severity` | one of | Yes | `debug`, `info`, `warning`, `error` or `critical` |
| `message` | text | Yes | What went wrong, up to 1,024 characters |
| `where` | text | No | Scene, file or part of the game |

```gdscript
blazium.error_event("error", "Save file could not be read", "save_game")
```

```js
await analytics("errorEvent", { severity: "error", message: "Save file could not be read", where: "save_game" });
```

```json
{ "event": "error_event", "anonymous": true, "properties": {"severity": "error", "message": "Save file could not be read", "where": "save_game"} }
```

## Launch events

Six more names describe how the game starts and stops: `session_start`, `boot_ok`, `first_input`, `session_end`, `quit` and `crash`. They have fixed meanings and give each build its launch health. See [Launch events](./launch-events.md).
