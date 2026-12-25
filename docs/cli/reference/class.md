---
title: Classes
sidebar_position: 42
description: "Reference for chauffeur class: list the classes you teach and count submitted, late and missing projects for each milestone."
---

# Classes

`class` shows a teacher which classes they teach and how many projects were handed in. It only reads. It never prints the names of students or a single hand-in.

**Needs.** The session of a verified teacher account in `BLAZIUM_USER_TOKEN`. Keep the token out of your command line. Run it in a shell without a deploy key, a game or another service address: the commands refuse to run with those.

## `chauffeur class`

Both commands take `--json`, which prints one JSON object instead of a table.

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
