---
title: Send your first event
sidebar_position: 2
description: Send one analytics event from Godot, Unity, Unreal, a browser game or a terminal, and see it on Blazium Games.
---

# Send your first event

You send one event, `level_complete`, and then find it on your game's Analytics page. The sending takes about five minutes once you have the two IDs below.

## Before you start

You need a game on [blazium.games](https://blazium.games) with one registered build. See [Create a project](../storefront/create-a-project.md) and [Deploy builds](../deploy.md) if you have none. You do not have to upload files. Registering a build is enough:

```bash
npm install -g @blazium-games/cli
chauffeur genbuild --version 1.0.0
chauffeur addchangelog --title "First build" --description "For testing"
chauffeur build --asset build.yml --os windows --arch x86_64
```

The last command needs the game's [deploy key](../deploy.md#1-get-deploy-keys). It prints the build ID as `BLAZIUM_GAMES_BUILD_ID`.

Open your game on blazium.games and choose **Edit -> Builds**. Copy two values:

| Value | What it is |
|---|---|
| Game ID, also called game uid or app ID | Says which game sent the event |
| Build ID | Says which build sent the event. It must be a build of this game |

Neither value is a secret. Both can be inside your game.

## 1. Send the event

Choose your engine. Each sample marks the event as a test, so it does not change the numbers of your players.

### Terminal

This works without a game. It is the fastest way to check your two IDs.

```bash
curl -X POST https://api.blazium.online/api/v1/public/events \
  -H "Content-Type: application/json" \
  -H "X-App-Id: YOUR_GAME_ID" \
  -H "X-Build-Id: YOUR_BUILD_ID" \
  -d '{"editor_test": true, "events": [{"event": "level_complete", "anonymous": true, "properties": {"level": "1-1", "score": 120}}]}'
```

On Windows, run it in Git Bash. PowerShell and the command prompt read the quotes differently.

### Godot and Blazium Engine

1. Download `blazium_games-1.3.0.zip` or newer from [Releases](https://github.com/blazium-games/games_plugin/releases). Put `addons/blazium_games` in your project.
2. Turn the plugin on in **Project > Project Settings > Plugins**.
3. In **Project Settings**, set `blazium/game/game_uid` to your game ID and `blazium/game/build_id` to your build ID.
4. Add this script to a node in your first scene and run the scene.

```gdscript
extends Node

const Games := preload("res://addons/blazium_games/blazium_games.gd")

var blazium := Games.new()

func _ready() -> void:
	blazium.prefer_engine_analytics = false # Only needed in Blazium Engine.
	blazium.analytics_test_mode = true # Remove this line before you release.
	blazium.events_flushed.connect(func(count: int): print("Accepted: ", count))
	blazium.progress_failed.connect(func(reason: String): print("Not sent: ", reason))
	add_child(blazium)
	# Ask the player first. See "Consent and children".
	blazium.set_consent({"usage": true})
	blazium.level_complete("1-1", 120)
```

The Output panel shows `Accepted: 1`. If it shows nothing, the player has not agreed yet: Blazium Engine 0.9.125 and newer waits for `set_consent` by default. Addon 1.7.2 and newer prints a warning about it while you develop.

### Unity

1. Install the [Unity package](../unity.md) 2.6.0 or newer.
2. Add **Blazium > Analytics Session** to an object in your first scene. Enter your game ID and build ID.
3. Add this script to the same object and press Play.

```csharp
using Blazium.Games;
using UnityEngine;

public class FirstEvent : MonoBehaviour
{
    void Start()
    {
        // Ask the player first. See "Consent and children".
        BlaziumAnalytics.SetConsent("{\"usage\":true}");
        BlaziumAnalytics.LevelComplete("1-1", "{\"score\":120}");
    }
}
```

In the editor the event goes out at once as a test, and the Console shows `[Blazium test] level_complete: accepted.` In a build the package keeps events on the device and sends them every 30 seconds, when 50 wait, or when the player leaves the app. On Windows and Linux, call `BlaziumApi.Init` first.

**Without the package,** send an HTTP request:

```csharp
using System.Collections;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

public class FirstEvent : MonoBehaviour
{
    const string GameId = "YOUR_GAME_ID";
    const string BuildId = "YOUR_BUILD_ID";

    void Start()
    {
        StartCoroutine(Send("level_complete", "{\"level\":\"1-1\",\"score\":120}"));
    }

    IEnumerator Send(string name, string properties)
    {
        // Remove "editor_test" before you release.
        string body = "{\"editor_test\":true,\"events\":[{\"event\":\"" + name + "\",\"anonymous\":true,\"properties\":" + properties + "}]}";
        using (var request = new UnityWebRequest("https://api.blazium.online/api/v1/public/events", "POST"))
        {
            request.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(body));
            request.downloadHandler = new DownloadHandlerBuffer();
            request.SetRequestHeader("Content-Type", "application/json");
            request.SetRequestHeader("X-App-Id", GameId);
            request.SetRequestHeader("X-Build-Id", BuildId);
            yield return request.SendWebRequest();
            Debug.Log(request.responseCode + " " + request.downloadHandler.text);
        }
    }
}
```

The Console shows `202` and the answer.

### Unreal

Add `"HTTP"` to `PublicDependencyModuleNames` in your module's `Build.cs`. Then call `SendFirstEvent()`, for example from `BeginPlay` of your game mode.

```cpp
#include "HttpModule.h"
#include "Interfaces/IHttpRequest.h"
#include "Interfaces/IHttpResponse.h"

static void SendEvent(const FString& Name, const FString& Properties)
{
    TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Request = FHttpModule::Get().CreateRequest();
    Request->SetURL(TEXT("https://api.blazium.online/api/v1/public/events"));
    Request->SetVerb(TEXT("POST"));
    Request->SetHeader(TEXT("Content-Type"), TEXT("application/json"));
    Request->SetHeader(TEXT("X-App-Id"), TEXT("YOUR_GAME_ID"));
    Request->SetHeader(TEXT("X-Build-Id"), TEXT("YOUR_BUILD_ID"));
    // Remove "editor_test" before you release.
    Request->SetContentAsString(FString::Printf(
        TEXT("{\"editor_test\":true,\"events\":[{\"event\":\"%s\",\"anonymous\":true,\"properties\":%s}]}"), *Name, *Properties));
    Request->OnProcessRequestComplete().BindLambda([](FHttpRequestPtr, FHttpResponsePtr Response, bool)
    {
        UE_LOG(LogTemp, Display, TEXT("%d %s"), Response.IsValid() ? Response->GetResponseCode() : 0,
            Response.IsValid() ? *Response->GetContentAsString() : TEXT("no answer"));
    });
    Request->ProcessRequest();
}

static void SendFirstEvent()
{
    SendEvent(TEXT("level_complete"), TEXT("{\"level\":\"1-1\",\"score\":120}"));
}
```

The Output Log shows `202` and the answer.

### Browser game

A game on Blazium Games already has `window.Blazium` in its page. For a test on your own computer, load a copy of [blazium-sdk.js](https://github.com/blazium-games/games_sdk/blob/main/web/blazium-sdk.js) first. Leave that file out of the zip you upload.

```js
function analytics(action, params = {}) {
  return new Promise(resolve => {
    window.Blazium.godotCall("analytics." + action, params, answer => resolve(JSON.parse(answer)));
  });
}

await analytics("configure", {
  app_id: "YOUR_GAME_ID",
  build_id: "YOUR_BUILD_ID",
  editor_test: true, // Remove this line before you release.
});
await analytics("levelComplete", { level: "1-1", score: 120 });
await analytics("flush");
```

Use a module script (`<script type="module">`), because the sample uses `await`. The Network tab of the browser shows a request to `events` with the status `202`.

## 2. Check the answer

A stored event gets the status `202`:

```json
{ "ok": true, "count": 1, "build_id": "YOUR_BUILD_ID", "unregistered": false, "verified": false }
```

`count` is how many events were accepted. It must be 1. `verified` is about signed-in players and is `false` here.

The Godot addon and the browser SDK can get `202` with a `count` of 0. Then the answer has a list named `rejected` that says why, with the codes from the table below.

If you get something else:

| Status | Code | What to do |
|---|---|---|
| 400 | `4000` | Send both headers, `X-App-Id` and `X-Build-Id` |
| 400 | `4002` | The JSON is not valid. Check the quotes |
| 400 | `4158` | The message names the event and the problem, such as an unknown name |
| 403 | `4030` | The game ID is wrong, or the build does not belong to this game |
| 403 | `4033` | This project does not accept events. See [children and school projects](./consent.md#children-and-school-projects) |
| 429 | `4290` | Too many requests. Wait and send again |

## 3. See it on Blazium Games

1. Open your game's **Analytics** page.
2. Choose **Live events**.

`level_complete` appears a few seconds after you sent it. Open it to see its fields. If it is not there, look under **Refused** on the same page: it names the reason and the fix. See [Live events](../custom-events.md#live-events).

To see how often an event was sent, choose **Events** and set **Sent by** to **Everyone**. With **Players** the test event is hidden, so your tests never mix with real players.

## Before you release

- Remove the test setting: `analytics_test_mode` or `editor_test`.
- Decide [when to ask players](./consent.md), and send nothing for a player who said no.
- In your own code, send several events in one request. One request holds up to 100 events, and one network address can send 300 requests a minute.
- Use the build ID of the build you release. Each platform has its own.

Next: [choose what to track](./what-to-track.md).
