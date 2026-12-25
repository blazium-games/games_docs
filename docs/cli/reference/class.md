---
title: Classes
sidebar_position: 42
description: "Reference for chauffeur class: list the classes you teach and count submitted, late and missing projects for each milestone, and download the build of every team."
---

# Classes

`class` shows a teacher which classes they teach and how many projects were handed in, and downloads the builds of a class. It changes nothing in the class and never prints the names of students.

**Needs.** The session of a verified teacher account in `BLAZIUM_USER_TOKEN`. Keep the token out of your command line. Run it in a shell without a deploy key, a game or another service address: the commands refuse to run with those.

## `chauffeur class`

All commands take `--json`, which prints one JSON object instead of a table.

### `chauffeur class list`

Lists the active classes that you lead or teach, with their ID, name and your role.

```bash
chauffeur class list
```

### `chauffeur class status`

Counts the submitted, late and missing projects of a class for each milestone. Take the ID from `chauffeur class list`.

```bash
chauffeur class status class_blue
chauffeur class status class_blue --json
```

Only projects that are linked to the class count. A late hand-in is also in the submitted number. An upload without a hand-in still counts as missing. The date is the deadline of the class.

### `chauffeur class pull`

:::note[Not turned on yet]
Downloads for classes are not turned on yet. Until then the command says that the class is unavailable and saves nothing.
:::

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
