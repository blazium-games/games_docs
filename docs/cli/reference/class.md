---
title: Classes
sidebar_position: 6.8
description: "Reference for chauffeur class: list the classes you teach, count hand-ins, download every team's build, and hand in a build as a student."
---

# Classes

`class` works with your own account, not with a project. Put the token of your signed-in session in `BLAZIUM_USER_TOKEN`. Run it from a shell without a deploy key, a game selector or a custom service address. The command refuses to start if one of them is set.

A teacher sees the classes they lead or help with. A student cannot read class data with these commands.

## `chauffeur class list`

```bash
chauffeur class list
chauffeur class list --json
```

**Output.** The ID, name and role (`lead` or `teacher`) of each active class.

## `chauffeur class status`

Count on time, late and missing hand-ins for each milestone.

```bash
chauffeur class status class_blue
chauffeur class status class_blue --json
```

A late hand-in counts as submitted. An upload without a hand-in counts as missing. The reply has no names of students.

## `chauffeur class pull`

Download the newest build of every team, or the build each team handed in for one milestone.

```bash
chauffeur class pull class_blue --dir ./class
chauffeur class pull class_blue --milestone 12 --dir ./first-build
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory to save into |
| `--force` | yes/no |  | Fetch files again even when they are already there |
| `--max-size` | text | `2GiB` | Refuse a file larger than this, such as `500MiB` or `4GiB` |
| `--milestone` | text |  | Milestone ID from `chauffeur class status` |
| `--quiet` | yes/no |  | No progress lines on stderr |

**Output.** One folder per team, and in it one folder per version. Each file is checked against its sha256. With `--json`, one object with a `teams` list and the number of `failed` files.

**Skipped.** Web builds play in the browser and are not downloaded. Written hand-ins stay on the website.

**Fails when.** A file is still being scanned, failed its virus scan, or does not match its checksum. The other files are saved and the command exits 2.

We record which class files you download.

## `chauffeur class submit`

A student hands in one build for a milestone that asks for a build only.

```bash
chauffeur class submit class_blue --project game_garden --milestone 6 --build build_first
```

The first call shows the build, its files, the deadline and what happens to a hand-in. Nothing is handed in yet. To hand it in, repeat the command with `--confirm` and the revision from the review. Add `--accept-late` only if the review says that the hand-in is late.

If the result is unknown because the connection was lost, ask your teacher to check before you try again.
