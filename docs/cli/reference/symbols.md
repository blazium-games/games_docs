---
title: Symbols
sidebar_position: 3
description: "Reference for chauffeur symbols: upload debug symbols for a build, with formats, limits and failure cases."
---


# Symbols

`symbols` uploads debug symbols for a build so its crash reports show function names and lines. Uploading is possible only here, with the game's deploy key. Symbols are private: only the game's developers can list or delete them, on the website or through MCP. The guide is [Symbols](../symbols.md); [Crash reporting](../../crash-reporting.md) explains how reports use them. `build` and `addfiles` can also upload symbols with `--symbols`.

## `chauffeur symbols`

Upload debug symbols for a build.

The path can be:

- a Breakpad `.sym` file
- a Windows `.pdb`, a macOS or iOS `.dSYM`, or an unstripped Linux or Android binary, also its separate debug file
- a `.zip` of these, such as Android's `native-debug-symbols.zip`
- a directory, which is searched for all of them

Everything except `.sym` is converted on this computer with Mozilla's `dump_syms`; only the finished `.sym` files are uploaded. Install it once with `cargo install dump_syms`, or from its [releases](https://github.com/mozilla/dump_syms/releases).

Limits: 512 MB per `.sym` file, 200 files and 2 GB uncompressed per upload, 1 GB upload size.

Symbols are private: only the game's developers can list or delete them, on the web or through MCP. Uploading is only possible here, with the game's deploy key (BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY).

```bash
chauffeur symbols --build-id <build-id> <file|directory> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Required. Build uid the symbols belong to |
| `--dump-syms` | text |  | Path of `dump_syms`, when it is not on `PATH` |

```bash
chauffeur symbols --build-id 5f1c2d3e-0000-4000-8000-000000000000 build/game.sym
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" build/symbols/
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" "build/My Game.pdb"
```

**Output.** Prints how many symbol files were stored. With `--json`: `{"ok": true, "build_id", "count", "symbols": [...]}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** A file has no debug information, `dump_syms` is needed and missing, a `.sym` file does not start with a Breakpad `MODULE` line, a limit is passed (512 MB per `.sym` file, 200 files and 2 GB uncompressed per upload, 1 GB upload size), or the build is not this game's (exit 2). See [Symbols](../symbols.md).
