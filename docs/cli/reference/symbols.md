---
title: Symbols
sidebar_position: 3
description: "Reference for chauffeur symbols: upload Breakpad symbol files for a build, with limits and failure cases."
---


# Symbols

`symbols` uploads Breakpad `.sym` files for a build so its crash reports show function names and lines. Uploading is possible only here, with the game's deploy key. Symbols are private: only the game's developers can list or delete them, on the website or through MCP. The guide is [Symbols](../symbols.md); [Crash reporting](../../crash-reporting.md) explains how reports use them. `build` and `addfiles` can also upload symbols with `--symbols`.

## `chauffeur symbols`

Upload Breakpad symbols for a build.

Upload Breakpad .sym files so crash reports for a build are symbolicated.

The path can be one .sym file, a directory (searched recursively for .sym files, which are zipped for you), or a .zip of .sym files. Limits: 512 MB per .sym file, 200 files and 2 GB uncompressed per upload, 1 GB upload size. Every .sym file must start with a Breakpad MODULE line.

Symbols are private: only the game's developers can list or delete them, on the web or through MCP. Uploading is only possible here, with the game's deploy key (BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY).

```bash
chauffeur symbols --build-id <build-id> <file.sym|symbols-dir|symbols.zip> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--build-id` | text |  | Required. Build uid the symbols belong to |

```bash
chauffeur symbols --build-id 5f1c2d3e-0000-4000-8000-000000000000 build/game.sym
chauffeur symbols --build-id "$BLAZIUM_GAMES_BUILD_ID" build/symbols/
```

**Output.** Prints how many symbol files were stored. With `--json`: `{"ok": true, "build_id", "count", "symbols": [...]}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** A file does not start with a Breakpad `MODULE` line, a limit is passed (512 MB per `.sym` file, 200 files and 2 GB uncompressed per upload, 1 GB upload size), or the build is not this game's (exit 2). See [Symbols](../symbols.md).
