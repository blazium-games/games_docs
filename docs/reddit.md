---
title: Publish a game on Reddit
sidebar_position: 4.4
description: Put a Web export from the Blazium Engine into a Reddit post with Reddit's Devvit template and the Reddit export preset.
---

# Publish a game on Reddit

A game on Reddit runs inside a post. Reddit hosts it for free through its developer platform, Devvit. The post first shows a small launch screen, and a button opens your game in a large window.

The Blazium Engine has a **Reddit** export preset. The launch screen and the code that creates the post come from Reddit's own template.

We tested these steps with Blazium 0.9.142 and Reddit's template in a normal browser. We have not published a game on Reddit yet.

## What you need

- A Reddit account
- Node.js 24 or newer
- A subreddit for the finished game. Reddit asks for one that is not a test subreddit.

## 1. Create the app

Open [developers.reddit.com/new](https://developers.reddit.com/new), choose the **Unity** template and follow the steps. It fits because it already has a launch screen and a separate page for the game.

## 2. Export the game

1. In the editor, open **Project > Export** and add the **Reddit** preset.
2. Export into an empty folder, not into the folder of the app.

You get a `devvit.json` and a folder named `public`. Use only the `public` folder. The template has its own `devvit.json`, and Reddit needs that one.

In the game, `OS.has_feature("reddit")` is `true`, and a setting such as `analytics/enabled.reddit=false` counts only on Reddit. Up to engine 0.9.155, write `reddit` into **Custom Features** of the preset for this. See [Settings and code for one platform](web-portals.md#6-settings-and-code-for-one-platform).

## 3. Put the game into the template

In the folder of the app:

1. Delete `public/Build` and `src/client/script.ts`. They belong to the sample game.
2. Move `index.html` from your export to `src/client/index.html` and replace the file there.
3. Copy all other files from the exported `public` folder into the `public` folder of the app.
4. Change the text and the picture in `src/client/splash.html`. This is your launch screen.

When you build, Vite says that some scripts `can't be bundled without type="module"`. That is expected.

## 4. Keep Reddit's limits in mind

- The launch screen has to show something within one second, and it must not scroll.
- No file may be larger than 100 MB. The engine file `index.wasm` of 0.9.142 has 67.5 MB.
- The game cannot call other servers. It can only call the server part of your app, under `/api/`.
- A game saves its files in the browser, and an update of the app deletes them. Keep progress that matters on the server part of your app.

## 5. Read the player's name

```gdscript
func player_name() -> String:
	if not OS.has_feature("web"):
		return ""
	var devvit := JavaScriptBridge.get_interface("devvit")
	if devvit == null or devvit.context == null or devvit.context.username == null:
		return "" # Not on Reddit, or not signed in.
	return devvit.context.username
```

Up to engine 0.9.142, `Reddit.get_username()` returns an empty text in new Devvit apps, so use this function with these versions. From 0.9.149 on, `Reddit.get_username()` returns the name too.

## 6. Test and publish

```bash
npm run dev
```

This opens the game in a test subreddit. When it works:

1. Write a `README.md` that says what the game does and who it is for. Reddit rejects apps without one.
2. Run `npx devvit publish`.
3. Follow the review in the **Review Status** tab on [developers.reddit.com](https://developers.reddit.com). Reddit names 1 to 2 business days, and longer for new apps.

Read the [Devvit rules](https://developers.reddit.com/docs/devvit_rules) before you publish. They forbid gambling, and apps for people under 13.
