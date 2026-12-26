---
title: Mods for your game
sidebar_label: Mods for your game
description: Let a Godot or Blazium Engine game load mods, pack a mod, publish it as a listing of the game, and know the risks.
---

# Mods for your game

Players can make mods for your game and publish them on Blazium Games. The Blazium launcher puts the files of a mod into the folder of the installed game. Your game has to load them. This page shows how for games made with Blazium Engine or Godot 4.

:::warning A mod can run code
A mod can contain scripts, and the engine has no sandbox for them. A mod can do everything that your game can do on the computer of the player, such as reading and deleting files. Tell your players this before they use mods. Do not load mods in ranked play or in a game with anticheat.
:::

## Load the mods

1. Save this script in your game as `mods.gd`.
2. Open **Project -> Project Settings -> Globals -> Autoload**, choose the file, name it `Mods` and add it.

```gdscript title="mods.gd"
extends Node
## Loads the mods of the player. Add this script as an autoload.

var loaded: PackedStringArray = []


func _ready() -> void:
	for folder in mod_folders():
		load_folder(folder)


## The folders that can hold mods: next to the game, and where the Blazium
## launcher puts them for a game that it unpacked from a ZIP.
func mod_folders() -> PackedStringArray:
	var folder := OS.get_executable_path().get_base_dir()
	var found: PackedStringArray = [folder.path_join("mods")]
	for level in 4:
		var above := folder.get_base_dir()
		if folder.get_file() == "game" and FileAccess.file_exists(above.path_join("installed.path")):
			found.append(above.path_join("mods"))
			break
		folder = above
	return found


func load_folder(folder: String) -> void:
	if not DirAccess.dir_exists_absolute(folder):
		return
	for file in DirAccess.get_files_at(folder):
		load_mod(folder.path_join(file))
	for name in DirAccess.get_directories_at(folder):
		for file in DirAccess.get_files_at(folder.path_join(name)):
			load_mod(folder.path_join(name).path_join(file))


func load_mod(path: String) -> void:
	if path.get_extension().to_lower() != "pck":
		return
	var id := path.get_file().get_basename()
	# "false" keeps the files of the game when a mod has files with the same name.
	if id in loaded or not ProjectSettings.load_resource_pack(path, false):
		push_warning("The mod %s was not loaded." % path)
		return
	loaded.append(id)
	var start := "res://mods/%s/main.tscn" % id
	if ResourceLoader.exists(start):
		add_child.call_deferred(load(start).instantiate())
```

The game then loads each `.pck` file from these folders:

| Folder | When |
|---|---|
| `mods` next to the program of the game | The player copied the mod there |
| `mods` in the folder of the listing, one level above `game` | The Blazium launcher installed the game from a ZIP file and the mod |

The mod cannot replace a file of your game, because `load_resource_pack` gets `false`. If you want mods that replace pictures or levels, pass `true`. Then a mod can replace your scripts as well.

The script finds folders next to the program, so it works in an exported game on Windows and Linux. It does not load mods in a web build or on a phone.

## Make a mod

A mod is a small project of its own.

1. Create a project with the same engine version as the game.
2. Put all files into `res://mods/<name>/`. Use a name that no other mod has, such as `ana_blue_hat`.
3. Save the scene that starts the mod as `res://mods/<name>/main.tscn`.
4. Open **Project -> Export**, add the preset for the system of the game, and click **Export PCK/ZIP**. Save the file as `<name>.pck`. The name of the file and of the folder have to be the same.

Export the mod again when the game moves to a newer engine version.

## Publish a mod

1. [Create a project](./storefront/create-a-project.md) with the type **Mod**. Then choose the game as its parent on the **Settings** tab. The mod then appears on the page of the game.
2. Open the **Mod settings** tab. Set the install folder to `mods/<name>` and the loader to `blazium-pck`. The launcher installs a mod only when both are filled in and the folder starts with `mods`.
3. Pack the `.pck` file into a ZIP file, and [upload it](./deploy.md) as a build for the system of the game. The ZIP and its content can have 512 MiB in total.
4. Name the engine version in the [compatibility](./listings.md#dependencies-compatibility-and-license) of the mod. The page then shows whether it fits the current build of the game.
5. If the mod needs certain versions of the game, enter them under **Made for game version** on the **Mod settings** tab. The page then also compares them with the [version](./deploy.md) of the game's current build.

A player installs the game first and then the mod. The game has to be closed. Removing the mod in the launcher deletes only the files of the mod.

## Related

- [Parent games, tools, mods and plugins](./listings.md#parent-games-tools-mods-and-plugins)
- [Mod settings](./listings.md#mod-settings)
