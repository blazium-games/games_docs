---
slug: /godot-round-trip
title: Open a Godot project in Blazium and go back
sidebar_label: Moving between Godot and Blazium
description: Compare six Linux demo exports in Godot 4.8 and Blazium 0.9.182, check your project files, and return to Godot.
---

# Open a Godot project in Blazium and go back

Blazium is built on Godot. Start with a copy of your project so you can try both editors without changing the original.

In a follow-up with Blazium Engine 0.9.198, Control Gallery opened in the editor and ran as an exported Linux game. The original six-demo comparison below used 0.9.182.

**Five of six Linux demos launched in both engines.** Control Gallery crashed in Blazium 0.9.182 even though the export succeeded. All six launched again in Godot 4.8.

## Try your own project

1. In Godot, run the main scene and launch an export. Save a screenshot and the export log. Close the editor and commit or back up the project, including addon files, import settings and C# project files.
2. Open the copy's `project.godot` in Blazium. Let the import finish. Check the main scene, input actions and enabled plugins against the original. If you use C#, see [the C# comparison](#csharp) first.
3. Select export templates that match your Blazium editor, including the .NET variant for C#. Check any custom template paths in the export preset. Export to a new folder, launch the game there and compare it with your Godot build.
4. Review the changed files before keeping any edits. In particular, compare `project.godot`, scene and resource files, `.uid` and `.import` files, and `export_presets.cfg`. Keep generated editor caches out of version control.

## Return to Godot

Close Blazium. To return without keeping edits, reopen the untouched original. If you want to keep your work, start with a fresh copy of the original and bring over the changes you reviewed. Keep the original Godot export templates and project SDK. Replace any calls that rely on [Blazium's built-in integration](./engines.md#blazium-engine) before running in Godot. Let Godot finish importing, run the first scene, then export to another empty folder and test the new game.

## Linux comparison

We used [Godot 4.8 stable](https://github.com/godotengine/godot/releases/tag/4.8-stable), then [Blazium 0.9.182](https://github.com/blazium-games/blazium/releases/tag/v0.9.182), then Godot 4.8 again. Each of the [six official demos](https://github.com/godotengine/godot-demo-projects/tree/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e) kept the same working folder through all three passes. The test added a Linux debug export preset and pointed it at the matching x86-64 template each time.

| Demo | Godot 4.8 | Blazium 0.9.182 | Back in Godot |
| --- | --- | --- | --- |
| 2D Pong | Launched | Launched | Launched |
| 3D Constructive Solid Geometry | Launched | Launched | Launched |
| Control Gallery | Launched | Crashed | Launched |
| Multiplayer Pong | Lobby opened | Lobby opened | Lobby opened |
| Plugin Demos | Launched with editor warnings | Launched with editor warnings | Launched with editor warnings |
| C# Pong | Launched | Launched | Launched |

Control Gallery crashed during the Blazium editor import, in the preview and when starting the exported game. The exported game never produced a picture. The two Godot screenshots matched. If your project relies on similar controls, test the exported game before switching editors.

The Multiplayer Pong lobby title looked different in Blazium. The comparison stopped at the lobby, before connecting any players.

The plugin project enabled four editor plugins. Both editors reported leaked resources on shutdown. The first Godot import also logged errors when the material plugin removed its loader and saver. All three exported scenes looked the same.

### File changes

All six `project.godot` files stayed unchanged, including the input actions and enabled plugin settings. Godot refreshed texture `.import` files on the first pass. Blazium added `.gitignore` in the two single-player Pong projects and updated it in Plugin Demos.

### C# project files {/* #csharp */}

The original Pong sample targeted `net8.0` and used `Godot.NET.Sdk/4.7.0`. Godot 4.8 updated the target to `net10.0` and the SDK to `Godot.NET.Sdk/4.8.0`. Blazium switched the SDK to `Blazium.NET.Sdk/4.8.0-dev`. Godot switched it back to `Godot.NET.Sdk/4.8.0`. The target stayed at `net10.0`.

Check the `.csproj` diff each time you switch editors. This run left three backups ending in `.old`, `.old.1` and `.old.2`. Returning to Godot did not restore the original .NET 8 target. Use your original backup if you need that exact setup.

### Scope

The [public test run](https://github.com/blazium-games/blazium-cli/actions/runs/52253469823) used headless editor imports, software OpenGL rendering and the .NET 10.0.300 SDK. The final automated check failed on Control Gallery. Its color threshold also excludes valid four-color Pong images from a separate C# control run, so we inspected those frames by eye. The comparison checked startup and the first scene. It did not test multiplayer connections, interactive editing, gameplay, native extensions or other platforms. [Read the test script](https://github.com/blazium-games/blazium-cli/blob/f6f4221889e326b6560b9d09983d085a4d19aae4/compare.py) to repeat the comparison.
