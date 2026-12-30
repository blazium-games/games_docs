---
title: Edit a 2D scene together
description: Move two nodes with a teammate, review a conflicting edit and save a signed Git checkpoint in the private web editor trial.
---

# Edit a 2D scene together

In this example, two teammates move fruit in `Orchard.tscn` and save both changes in a single Git commit. Blazium is built on Godot.

The private trial starts with one test project. School projects cannot join. You can move nodes in one flat 2D scene. The root and its direct children must be `Node2D` nodes.

**Save before the room ends.** A room lasts up to one hour. Everyone in the room can see the selected scene and shared moves. They may keep copies. Unsaved work disappears when the room ends or the server restarts.

## Find the web editor

- **Owner or admin.** Open the [Dashboard](https://blazium.games/dashboard), choose **Edit** on the game’s card and select **Web editor**.
- **Developer.** Open [Project invitations](https://blazium.games/account/project-invites). Under **Projects you work on**, choose **Open project work** and then **Web editor**.

The owner must complete [Web editor setup](./team-and-keys.md#web-editor-setup) for the [private Git repository](../cli/reference/game-repositories.md). If **Open editor room** appears, choose it to reach **Shared 2D scene**.

## Start and join a room

1. **Owner.** Under **Start a room**, enter the current 40-character commit ID from `main` and the path to one scene. For this example, enter `Orchard.tscn` in **Scene path**. Choose **Open room**. You join automatically.
2. **Owner.** Enter the exact user ID of an existing admin or Developer. Choose **Invite teammate**. Send the **Room ID** and **Invitation ID** privately to that person only.
3. **Teammate.** Under **Join a room**, enter the **Room ID** and **Private invitation ID**. Choose **Accept invitation**, then **Join room**. Check the scene before editing.

Buying the game or accepting a playtest invitation gives no editor access. The owner can choose **Remove from room** to block reentry without changing the person’s project role.

A [Developer with Git access](./team-and-keys.md#developer-access) can still read the entire repository and its history and push signed commits to any branch. Admin status alone gives no Git access.

## Try two moves at once

Start at revision 0. Under **Move a node**, choose a node and enter whole numbers for **X** (0 to 640) and **Y** (0 to 360).

1. **Owner.** Select **Plum**. Enter **490** for X and **250** for Y. Leave the move unshared.
2. **Teammate.** Select **Pear**. Enter **230** for X and **160** for Y. Choose **Share move**. Both editors should show Pear in its new position at revision 1.
3. **Owner.** Review the new positions. Your Plum move is still private. Choose **Use my coordinates**, check the values and choose **Share move**. To drop your draft instead, choose **Discard move**.

If you shared both moves, check that both editors show revision 2. Pear and Plum should be in their new positions and Apple should still be at (140, 260). If you disconnect, rejoin while the room is active and check the latest revision before sharing another move.

## Save to Git

Only the owner can save the room’s changes. Wait for both editors to show the same revision. Have your approved signing device ready before you start the checkpoint.

1. Under **Save to Git**, enter the **Approved device number** and choose **Prepare checkpoint**. Check the revision, selected file and parent commit on `main`. Stop if the branch has changed.
2. On that device, sign and push one commit to `main` using the exact file and commit message shown. Keep the signing key on the device.
3. Return within five minutes. Enter the new 40-character **Signed commit ID** and choose **Confirm checkpoint**. For this example, look for “Saved revision 2 to Git.” Saving does not publish a build.

If confirmation fails, keep the room open and check the branch before trying again. Git may already have the commit.

## Optional scene access

Access through the Model Context Protocol (MCP) starts off each time you join. If **Scene access via MCP** appears, choose **Allow scene access** only if you want an AI tool to read the scene name, path and root type for this connection. The tool cannot edit or save. Choose **Revoke scene access** or **Disconnect** to stop future reads. The provider’s terms apply to information already sent. See the [Privacy Policy](../legal/privacy-policy.md#information-you-provide).

## Editor updates

After a stable Blazium 4.8 release is approved and all editor checks pass, new rooms automatically use the updated editor. An open room keeps the version it started with. If a check fails, the service may return to the last working version or temporarily stop opening rooms.
