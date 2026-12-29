---
title: Remote config
sidebar_position: 7
description: Change settings of a game that is already out, without a new build, in Godot, Unity and Unreal.
---

# Remote config

Remote config changes a setting for players who already have your game, such as the gold at the start or the date of an event. You need no new build.

Every read in your code has a fallback. The game never waits for the network, and it also runs without it.

## Publish a value

Open the **Remote config** tab of your game. Choose **Add setting**, for example `start_gold` with the number `100`, and publish it. You can also do it [from the command line](../cli/reference/config.md).

## Read it in the game

In Godot, with the `BlaziumGames` node in the scene. It asks for the values by itself:

```gdscript
func _ready() -> void:
	$BlaziumGames.config_updated.connect(_on_config_updated)

func _on_config_updated(_values: Dictionary, _version: String) -> void:
	var gold: float = $BlaziumGames.get_config_number("start_gold", 100)
	print(gold)
```

In Unity, from package version 2.9.0:

```csharp
using Blazium.Games;
using UnityEngine;

public class GameSettings : MonoBehaviour
{
    void OnEnable() { BlaziumRemoteConfig.Updated += Apply; }    // the values changed
    void OnDisable() { BlaziumRemoteConfig.Updated -= Apply; }

    void Start()
    {
        Apply();
        BlaziumRemoteConfig.Fetch();   // once, after Init or BlaziumAnalytics.Configure
    }

    void Apply()
    {
        double gold = BlaziumRemoteConfig.GetNumber("start_gold", 100);
        Debug.Log(gold);
    }
}
```

In Unreal, from plugin version 2.7.0. In Blueprints, use the nodes under **Blazium > Remote Config**:

```cpp
FBlaziumRemoteConfig::Updated.AddLambda([]()
{
	const double Gold = FBlaziumRemoteConfig::GetNumber(TEXT("start_gold"), 100);
});
FBlaziumRemoteConfig::Fetch();   // once, after InitClient or ConfigureAnalytics
```

There are calls for text, numbers, true or false, and JSON. You get your fallback until there is an answer, or when the value has another type.

## Good to know

- **How often:** the game asks again every five minutes. The last answer is kept on the device for a start without network.
- **Groups of players:** a rule can be for a saved [group of players](./player-groups.md#give-a-group-other-settings). It reaches only players who are signed in, agreed to usage events and confirmed that they are 18 or older.
- **Consent:** it works for every player, also after a no to analytics. Only players who agreed to usage events can be in an [A/B test](./ab-tests.md). See [consent and children](./consent.md).
- **Build ID in Unity and Unreal on Windows and Linux:** the launcher tells the game which build runs. If your game also starts without the launcher, put `"build_id"` into `game.blaze`. Without a build ID, `Fetch` answers `missing_build` and you get your fallbacks.
- **No secrets:** every player can read the values. Do not put keys or passwords there.
