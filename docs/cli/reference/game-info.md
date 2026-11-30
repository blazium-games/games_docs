---
title: Game info
sidebar_position: 5
description: "Reference for chauffeur info and chauffeur builds: check a deploy key, see what blocks a public listing, list builds, and list and download a build's symbol files and build files."
---


# Game info

`info` shows the game a deploy key belongs to and what still blocks a public listing, so it is the first command to run in a new CI job. `builds list` lists the game's builds with their files and symbol counts. `builds symbols` and `builds files` list a build's Breakpad symbol files and build files, and their `pull` subcommands save them. Pulls stream to disk, resume after a dropped connection, and check each file's sha256 before it replaces anything; `--max-size` (default `2GiB`) caps one file.

## `chauffeur info`

Show the game that owns the deploy key.

Show the game the deploy key belongs to: name, store URL, visibility, listing readiness (what still blocks a public listing), images, build count, channels, and the upload limits the service enforces.

Use it to check a key works before a CI run.

```bash
chauffeur info [flags]
```

```bash
chauffeur info
chauffeur info --json
```

**Output.** Prints the game, store URL, visibility, builds, channels, what still blocks a public listing, images and the upload limits. With `--json`: `{"ok": true, "info": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The deploy key is rejected (exit 2, code 4025).

## `chauffeur builds`

Inspect uploaded builds.

`builds` lists builds (`builds list`) and reads what is stored for one build: its symbol files (`builds symbols`) and its build files (`builds files`).

### `chauffeur builds list`

List builds with their files and symbol counts.

List the game's builds, newest first, with their files and how many symbol files each has. Filters are optional and combine.

```text
  --os       windows, macos, linux, android, ios, web, any
  --arch     x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm
  --channel  1-32 lowercase letters, digits, - or _ (stable, beta, ...)
```

```bash
chauffeur builds list [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--arch` | text |  | Only this arch: x86_64, x86, arm64, arm32, arm, universal, wasm32, wasm |
| `--channel` | text |  | Only this channel: 1-32 lowercase letters, digits, - or _ (stable, beta, ...) |
| `--os` | text |  | Only this OS: windows, macos, linux, android, ios, web, any |
| `--page` | number | `1` | Page number (1-10000) |
| `--page-size` | number | `20` | Builds per page (1-100) |
| `--version` | text |  | Only this version (exact match) |

```bash
chauffeur builds list
chauffeur builds list --os windows --channel beta
chauffeur builds list --version 1.2.0 --json
```

**Output.** Prints each build with its files and symbol count. With `--json`: `{"ok": true, "builds": [...], "page": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur builds symbols`

List the symbol files uploaded for a build.

List the Breakpad symbol files uploaded for a build: module, debug id, size and checksum. Save them with chauffeur builds symbols pull.

```bash
chauffeur builds symbols <build-id> [flags]
```

```bash
chauffeur builds symbols 8d1f2c3e-0000-4000-8000-000000000000
chauffeur builds symbols 8d1f2c3e-0000-4000-8000-000000000000 --json
```

**Output.** Prints each symbol file: uid, module, debug id, platform and size. With `--json`: `{"ok": true, "build_id": "...", "symbols": [...], "count": 12, "total_bytes": 1048576, "truncated": false}`. The service lists at most its page limit; `truncated` is `true` when there are more.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The build id is not 1-64 letters, digits, `-` or `_` (exit 1), or the build is not this game's (exit 2, code `4006`).

#### `chauffeur builds symbols pull`

Save a build's symbol files in the layout minidump_stackwalk reads.

Save a build's Breakpad symbol files into `--dir` as `<module>/<DEBUG_ID>/<module>.sym`, the layout minidump_stackwalk and other Breakpad tools expect. Each file is checked against its sha256 before it replaces anything. A file already there with the right size is kept (--force fetches it again). One failed file does not stop the others; the command exits 2 when any failed.

```bash
chauffeur builds symbols pull <build-id> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory to save into |
| `--force` | yes/no |  | Fetch files again even when they are already in --dir |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--quiet` | yes/no |  | No progress lines on stderr |

```bash
chauffeur builds symbols pull 8d1f2c3e-0000-4000-8000-000000000000 --dir ./symbols
```

**Output.** Prints one line per module (`saved`, `kept` or `failed`) and a summary. With `--json`: `{"ok": true, "dir": "...", "symbols": [{"id", "name", "status", "bytes", "error"}], "count": 12, "failed": 0, "truncated": false}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** At least one file failed (exit 2): its checksum did not match, or its module name or debug id is not one chauffeur will write to disk. A hostile name never leaves `--dir`.

### `chauffeur builds files`

List a build's files with their checksums.

List the files of a build: uid, name, platform, sha256 checksum, and whether the service can serve it. Web builds are hosted by Blazium and cannot be downloaded. Save files with chauffeur builds files pull.

```bash
chauffeur builds files <build-id> [flags]
```

```bash
chauffeur builds files 8d1f2c3e-0000-4000-8000-000000000000
chauffeur builds files 8d1f2c3e-0000-4000-8000-000000000000 --json
```

**Output.** Prints each file: uid, name, platform, whether it is downloadable, and its checksum. With `--json`: `{"ok": true, "build_id": "...", "files": [{"uid", "filename", "os", "arch", "channel", "checksum", "downloadable"}]}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The build is not this game's (exit 2, code `4039`).

#### `chauffeur builds files pull`

Save a build's files, checked against their sha256.

Save the files of a build into --dir under their own names. Each file is streamed to disk, resumed after a dropped connection, and checked against its sha256 before it replaces anything. A file already there with the right checksum is kept. --file picks one file by uid.

The service refuses files that are still being virus scanned or failed the scan, and web builds, which Blazium hosts. One failed file does not stop the others; the command exits 2 when any failed. Files can be several gigabytes: --max-size sets the largest one it will write.

```bash
chauffeur builds files pull <build-id> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory to save into |
| `--file` | text |  | Only this file uid (see chauffeur builds files) |
| `--force` | yes/no |  | Fetch files again even when they are already in --dir |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as 500MiB or 4GiB |
| `--quiet` | yes/no |  | No progress lines on stderr |

```bash
chauffeur builds files pull 8d1f2c3e-0000-4000-8000-000000000000 --dir ./builds
chauffeur builds files pull 8d1f2c3e-0000-4000-8000-000000000000 --file 5f1c2d3e-0000-4000-8000-000000000000 --dir ./builds --max-size 4GiB
```

**Output.** Prints one line per file (`saved`, `kept` or `failed`) and a summary. With `--json`: `{"ok": true, "dir": "...", "files": [{"id", "name", "status", "bytes", "error"}], "count": 2, "failed": 0}`. The link the service hands out lasts 5 minutes; chauffeur asks for a new one once if it is refused.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** A file is still being scanned (code `4099`, try again in a minute), was rejected by the scan (code `4220`), is a web build (code `4035`), does not match its checksum, or is larger than `--max-size`. `--file` names a file the build does not have (exit 1).