---
title: Game repositories
sidebar_position: 5.6
description: "Check game repository availability and manage Git access for a device with chauffeur auth and chauffeur repo."
---

# Game repositories

These commands are available in Chauffeur 0.1.80. Repository access also depends on availability for your game. Check with `chauffeur repo status --game starfall`, replacing `starfall` with your game UID. For permission to upload test builds, see [Upload login](./login.md).

## `chauffeur auth`

Manage this computer’s access to a game’s source. Use the same `--game` value for approval, status and logout.

### `chauffeur auth login`

Request browser approval for Git access and prepare a local SSH signing key. Use `--name` to give the device a recognizable label on the approval screen. The default label is `Chauffeur`. Use `--device` to display the approval code without opening a browser.

### `chauffeur auth status`

Check whether this computer is signed in for Git and whether the game repository is available.

### `chauffeur auth logout`

Revoke this computer’s Git access for the selected game and remove its local login.

## `chauffeur repo`

Manage a game’s private Git repository and large files. For a new working copy, use `clone`. For an existing local Git repository, use `connect`.

### `chauffeur repo status`

Show the game’s repository address and whether the repository is available.

### `chauffeur repo request`

Request an empty private Git repository for a game you own. Check availability before requesting one.

### `chauffeur repo clone`

Clone the repository and configure commit signing and Git LFS. An optional directory argument selects the local destination.

### `chauffeur repo connect`

Run this in an existing local Git repository to add the `blazium` remote and enable Git LFS and SSH commit signing for that working copy.

### `chauffeur repo fetch`

Fetch the latest changes from `blazium` so you can review them before updating your working copy.

### `chauffeur repo pull`

Update the working copy by fast-forwarding from `blazium/main`. If the branches have diverged, review the differences before continuing.

### `chauffeur repo push`

Push signed commits to the destination branch. The default is `main`. Use `--branch` to select another destination. This command does not force a push.
