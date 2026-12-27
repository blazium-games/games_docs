---
title: Classes
sidebar_position: 42
description: "Reference for chauffeur class: list the classes you teach and count submitted, late and missing projects for each milestone, download team builds and review a student hand-in."
---

# Classes

Teachers can list their classes, see how many projects were handed in and download class builds. Students can review and confirm a hand-in for a build-only milestone.

**Needs.** Your teacher account session for `list`, `status` and `pull`, or your student account session for `submit`, in `BLAZIUM_USER_TOKEN`. Keep the token out of your command line. Run it in a shell without a deploy key, a global game selector or another service address because the commands refuse to run with those.

## `chauffeur class`

All commands take `--json`, which prints one JSON object instead of a table.

### `chauffeur class list`

With `--json`, get the list as one JSON object. The command lists the active classes that you lead or teach, with their ID, name and your role.

```bash
chauffeur class list
```

### `chauffeur class status`

Counts submitted, late and missing projects for each milestone. Add `--json` for machine-readable counts. Take the ID from `chauffeur class list`.

```bash
chauffeur class status class_blue
chauffeur class status class_blue --json
```

Only projects that are linked to the class count. A late hand-in is also in the submitted number. An upload without a hand-in still counts as missing. The date is the deadline of the class.

### `chauffeur class pull`

Saves the newest build of every team. With `--milestone`, it saves the build that each team handed in for that milestone.

```bash
chauffeur class pull class_blue --dir ./class
chauffeur class pull class_blue --milestone 12 --dir ./first-build
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Folder to save into |
| `--force` | yes/no |  | Fetch files again even when they are already there |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as `500MiB` or `4GiB` |
| `--milestone` | text |  | Milestone ID from `chauffeur class status` |
| `--quiet` | yes/no |  | No progress lines on stderr |

**Output.** One folder per team, and in it one folder per version. Each file is checked against its sha256. With `--json`, one object with a `teams` list and the number of `failed` files.

**Skipped.** Web builds play in the browser and are not downloaded. Written hand-ins stay on the website.

**Fails when.** A file is still being scanned, failed its virus scan, is too large, or does not match its checksum. The other files are saved and the command exits 2.

We record which files you download.

### `chauffeur class submit`

Review a test build you already uploaded. Use the class ID, your assigned team project (`--project`), the milestone number (`--milestone`) and the exact build ID (`--build`). This first command only shows a review. Add `--json` to read the review as one object.

```bash
chauffeur class submit class_blue --project game_garden --milestone 6 --build build_first
```

Check the selection, deadline and retention notice with care. Confirming locks this build. Upload a new build for later changes. Continue using your school's submission system unless instructed otherwise.

To hand in the build, repeat the command with `--confirm` and the revision shown in the review. Add `--accept-late` only when the review says the hand-in is late and your course allows it. If you lose the response after confirming, check the submission status with course staff before trying again.
