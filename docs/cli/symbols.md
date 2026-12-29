---
title: Symbols
sidebar_position: 7
description: Upload .pdb, .dSYM, ELF or Breakpad symbol files of a Blazium or Godot export with chauffeur, so crash reports show function names and lines.
---

# Symbols

A crash dump from a release build only has memory addresses. Symbols map those addresses back to function names, source files and line numbers. Upload them for a build, and its crashes are read with them.

Android sends no dump. The stack in its own crash record is read with the same symbols. Every processor type has its own library, so upload the symbols of all of them: `native-debug-symbols.zip` has them together. Until the symbols are there, different crashes in one library can share a group. They move to their own groups after the upload.

Symbols are private. Only the game's owner and admins can list or delete them: on the **Builds** tab (open **Symbols and bundle check** under a build) or with MCP `list_build_symbols` and `delete_build_symbols`. Uploading is only possible with chauffeur and the game's deploy key. The same key can download a build's symbols with `chauffeur builds symbols pull <build-id> --dir symbols`, which writes them as `<module>/<DEBUG_ID>/<module>.sym`, the layout `minidump_stackwalk` reads, and checks each file's sha256. Over MCP, `request_symbol_download` returns a one-hour link for one file.

## 1. Build with debug information

The binary you ship can be stripped, but you need the debug information from the same build to make symbols:

- **Windows**: the `.pdb` written next to the `.exe` by an export template built with debug symbols.
- **Linux and Android**: an unstripped binary, or the separate debug file (`.debug`) from `strip --only-keep-debug`.
- **macOS and iOS**: the `.dSYM` bundle.

For Blazium and Godot, use export templates built with debug symbols (for example `debug_symbols=yes`, and `separate_debug_symbols=yes` to keep them out of the shipped binary). Symbols must come from the exact binary you ship; a rebuild of the same source won't match.

### Unity on Windows

Keep the symbols from the exact Windows build you ship. A second build of the same project can have different debug IDs.

1. Select Windows in [Build Settings for Unity 2021.3](https://docs.unity3d.com/2021.3/Documentation/Manual/WindowsStandaloneBinaries.html) or [Build Profiles for Unity 6](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/windows/standalone-binaries). Turn on **Copy PDB files**, turn off **Development Build** and build the game.
2. Before packaging the game, move the `.pdb` files and any folder ending in `BackUpThisFolder_ButDontShipItWithYourGame` outside the player folder. Keep them private. Include only files you have permission to share in the next step.
3. Start with an empty `symbols` folder. Copy in one matching native PDB for each executable or DLL, including `UnityPlayer.dll`. For IL2CPP, include `GameAssembly.pdb` once, even if the backup has an identical copy. Leave out managed portable PDBs and old `.sym` files.

If Unity gives you both `name.pdb` and `name_s.pdb` for the same module and debug ID, use the full `name.pdb`. The smaller file can lack source lines. When converting a folder, chauffeur keeps the first match and gives existing `.sym` files priority.

Install `dump_syms` as shown in the next section. Upload the game and keep the build ID that chauffeur prints. In PowerShell, set `$env:BLAZIUM_GAMES_BUILD_ID` to that ID and run this from the folder containing `symbols`.

```powershell
chauffeur symbols --build-id "$env:BLAZIUM_GAMES_BUILD_ID" .\symbols
```

**Reading a native stack.** With IL2CPP, you may see generated names for your C# functions. With Mono, use a script error report to investigate C# code. A native function name can appear without a source line. Uploading symbols does not send a crash report.

### Unreal on Windows

For [native crash reports](../crash-reporting.md#unreal-on-windows), keep the PDB from the exact Windows x64 build you shipped. A voluntary Blueprint bug report has no native stack. Uploading symbols cannot add one.

1. Identify the program that ran the game. The program at the top of the package can start a second executable. For example, a Shipping build might run `MyGame/Binaries/Win64/MyGame-Win64-Shipping.exe`.
2. Match the executable and PDB by debug ID and age. In this example, check `MyGame-Win64-Shipping.pdb`. A Development PDB or a file from a later build can have the wrong ID even if the name matches. Keep the matching PDB private and out of the player download.
3. Install `dump_syms` as described below. In PowerShell, set `$env:BLAZIUM_GAMES_BUILD_ID` to the original build ID and run this from the folder containing the PDB.

```powershell
chauffeur symbols --build-id "$env:BLAZIUM_GAMES_BUILD_ID" .\MyGame-Win64-Shipping.pdb
```

After a patch or rollback, open the original report and check its build ID before choosing symbols. Two maps can share an executable and PDB but have different build IDs. A native function name can appear without a source line and may not identify the Blueprint node that ran.

## 2. Install dump_syms once

chauffeur turns your debug files into Breakpad `.sym` files with Mozilla's `dump_syms`. This happens on your computer; your debug files are not uploaded. Install the tool with Rust's `cargo`, or take a ready program from its [releases](https://github.com/mozilla/dump_syms/releases):

```bash
cargo install dump_syms
```

chauffeur looks for it on `PATH`. For another place, use `--dump-syms <path>`. You don't need it when you already have `.sym` files.

## 3. Upload

After `chauffeur build` or `chauffeur addfiles` prints the `build_id`:

```bash
# Windows
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" "build/My Game.pdb"

# Linux or Android: the unstripped binary or its separate debug file
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" build/game.x86_64.debug

# macOS or iOS
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" MyGame.dSYM

# Everything in a folder
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" symbols/
```

A folder is searched with all its subfolders. A `.zip` works too, for example Android's `native-debug-symbols.zip`.

- **"It has no debug information; was it stripped?"** The file is the one you ship. Use the unstripped file or the debug file of the same build.
- **A crash still has no names after the upload:** the symbols belong to another build. The debug ID must be the same, and a rebuild gets a new one.

You can also upload them in the same run as the build, with `--symbols symbols/` on `build` (single platform) or `addfiles`, or `symbols:` in the YAML file.

MCP `upload_symbols_info` returns the exact command for a build, and the Builds tab shows it too.

## Limits

| Limit | Value |
|-------|-------|
| One `.sym` file | 512 MB |
| Files per upload | 200 |
| Unzipped size per upload | 2 GB |
| Upload size | 1 GB |
| Uploads per game | 30 per hour |
| Symbol OS | `windows`, `linux`, `mac`, `ios`, `android` (from the `MODULE` line) |

Uploading a symbol file with the same module and debug id again replaces it.

## Errors

| Code | Meaning |
|------|---------|
| `4038` / `4039` | The `build_id` is missing, or isn't a build of this deploy key's game |
| `4043` | A file or the upload is over its size limit |
| `4049` | Not a Breakpad `.sym` file (no `MODULE` line), an unsupported OS, or a `.zip` with something else inside |
| `4290` | Too many symbol uploads this hour |

## Delete

On the Builds tab, open **Symbols and bundle check** under the build and use **Delete** or **Delete all symbols**. Over MCP, `delete_build_symbols` removes one file when you pass a `symbol_uid`, or all of the build's files without one.

Every flag of `chauffeur symbols` is in the [command reference](./reference/symbols.md).
