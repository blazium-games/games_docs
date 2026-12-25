---
title: Upload login
sidebar_position: 5.5
description: "Reference for chauffeur login and logout: approve one computer for test uploads to one project, without the project's deploy key."
---

# Upload login

`login` gives one computer a personal upload key for one project. Use it when you work on a project but do not have its [deploy key](../authentication.md), for example in a class. The key can upload to the `dev` and `beta` channels you approve. It cannot create a build, change the store page or release to `stable`. Project owners use their deploy key.

## `chauffeur login`

Shows an eight-character code and opens the approval page on Blazium Games. Sign in with your own account, enter the code, and check the project, owner and device before you approve. Never enter a code that someone else gave you.

```bash
chauffeur login --game my-game --name "Lab laptop"
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--name` | text | `chauffeur` | Name of this computer in **Manage upload devices**, up to 64 characters |
| `--no-browser` | yes/no |  | Print the approval page and the code without opening a browser |

**Needs.** `--game` with the project ID or its short name. It works only with the default Blazium service, so it refuses `--url` and `--upload`.

**Output.** The key is saved in your user config folder, not in the project folder, and is never printed. Use a separate operating system account on a shared computer.

**Fails when.** You do not approve the code before it expires, after 15 minutes at most.

To upload with the saved key, prepare a test build in **Manage upload devices**, or ask the project owner for one. Then run `addfiles` with the same `--game` value, and without a deploy key or `BLAZIUM_GAME_UID`:

```bash
chauffeur addfiles --existing-test-build --game my-game --channel dev --asset addfiles.yml
```

## `chauffeur logout`

Erases the saved key of one project from this computer.

```bash
chauffeur logout --game my-game
```

The key still works on the server. To end it there, open **Manage upload devices** for the project and confirm **Revoke access**.
