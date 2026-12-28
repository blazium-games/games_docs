---
title: Game repositories
sidebar_position: 5.6
description: "Use private Git and Git LFS with an HTTPS token or an approved device. Connect an external CI service to one game."
---

# Game repositories

Open **Edit game → Source** as the game owner to create a private repository. Install Git and Git LFS. Each game has its own HTTPS URL and supports LFS from the first push. Run `git lfs track "*.glb"` for large 3D assets and commit the resulting `.gitattributes` file.

You can use an [HTTPS token](#external-git-workflows) with ordinary Git or Chauffeur without creating an SSH key. For interactive device login with signed commits, use [Chauffeur auth](#chauffeur-auth). Use the exact game UID shown on the Source page in place of `GAME_UID`. For test build permissions, see [Upload login](./login.md).

## External Git workflows

### Create and store a token

1. In **Edit game → Source → Git access tokens**, select **Create an access token**. Give each integration a separate name.
2. Leave **Read only** selected for cloning, fetching, pulling and downloading LFS files. Select **Read and push** to allow Git and LFS writes without SSH. For **Read and push signed commits only**, supply the public Ed25519 key, then set up commit signing with its matching private key on your own machine.
3. Choose an expiry of up to 90 days. The default is 30 days. Generate the token, copy all 128 characters to a credential manager or CI secret store and select **Done**. You can see the token only once.

Each token works for one game. It stays valid when you sign out of one browser. Revoking it, signing out everywhere, changing your password, an account block, transferring the game or deleting its repository ends access. To rotate, test a replacement and revoke the old token on the Source page. Revoke a leaked token immediately.

### Use native Git

Copy the HTTPS URL from Source. For example, replace `GAME_UID` below. Use the username `chauffeur` and enter the token at the password prompt. Configure your credential manager to distinguish games by path. Keep the token out of URLs, command arguments, shell history, logs and project files.

```sh
git lfs install
git clone -c credential.useHttpPath=true https://git.blazium.games/games/GAME_UID.git project
cd project
git pull --ff-only
```

A new repository has no commits. Push `main` first with `git push origin HEAD:main` after making your first commit in the clone. Use branch pushes and fast-forward updates. Force pushes and deleting `main` are blocked.

### Check for changes in your CI service

Install the current Chauffeur CLI on the worker and put `chauffeur` on its PATH. Inject a read token as the masked secret `BLAZIUM_GIT_TOKEN` and set `GAME_UID` to the game UID. Skip browser login. Leave the token variable unset for interactive device login.

Schedule this check in your provider. Blazium does not run jobs or send push webhooks. Polling sees the latest commit and can skip intermediate pushes. This shell example uses `jq` and a clean workspace. Set `LAST_BUILT_COMMIT` from your provider’s last successful build for this game and branch.

```sh
set -eu
: "${BLAZIUM_GIT_TOKEN:?Set the Git token in CI secrets}"
: "${GAME_UID:?Set the game UID}"
result=$(chauffeur repo head --game "$GAME_UID" --branch main --json)
commit=$(printf '%s' "$result" | jq -er '.commit')
[ -n "$commit" ] || exit 0
[ "$commit" != "${LAST_BUILT_COMMIT:-}" ] || exit 0
chauffeur repo clone --game "$GAME_UID" project
cd project
git lfs pull
unset BLAZIUM_GIT_TOKEN
test "$(git rev-parse HEAD)" = "$commit"
```

Run project code in a separate step without credentials. If the checkout moved, retry the check. Save the commit only after a successful build. Use the provider’s own tools to choose targets, test and deploy. Git access cannot publish a game or upload builds.

For a trusted job that writes changes, supply a separate write token only to that job. In a Chauffeur checkout, commit the reviewed changes and run `chauffeur repo push --game "$GAME_UID" --branch generated`. Keep write and release secrets away from untrusted branches and game code.

**Migrating from an older CLI** — Stop any running `repo watch` processes and remove their schedules before granting write access. Old processes can execute code pushed to main, including unsigned changes made with a write token. Upgrading Chauffeur cannot stop an existing process. Review any previously supplied upload keys and retire unused ones.

## `chauffeur auth`

Manage this computer’s access to a game’s source. Use the same `--game` value for approval, status and logout.

### `chauffeur auth login`

Request browser approval and prepare a local SSH signing key. Use `--name` to label the device. The default is `Chauffeur`. Use `--device` to show the code without opening a browser. Compare fingerprints before approval. Access lasts up to 24 hours and depends on the approving browser session.

### `chauffeur auth status`

Check device login and repository availability. In token mode this checks read access to the remote.

### `chauffeur auth logout`

Revoke this computer’s Git access for the selected game and remove its local login. Revoke individual tokens on the Source page.

## `chauffeur repo`

Chauffeur uses the `blazium` remote. Keep it on your PATH so Git and LFS can call its credential helper.

### `chauffeur repo status`

Show the repository address and availability. Token mode checks remote access.

### `chauffeur repo request`

Request an empty private repository for a game you own using an approved device. You can also create one on the Source page.

### `chauffeur repo head`

Read the latest commit on `main` or choose another branch with `--branch`. No checkout is required. With `--json`, read `ref` and `commit`. A missing branch returns an empty commit. An authorization or connection failure exits with an error.

### `chauffeur repo clone`

Clone the repository with Git LFS. An optional directory argument selects the destination. Device mode sets up SSH commit signing. Token mode leaves existing signing settings alone.

### `chauffeur repo connect`

Run in an existing local Git repository to add the `blazium` remote and enable Git LFS. This preserves `origin` and uses the same signing settings as clone.

### `chauffeur repo fetch`

Fetch changes from `blazium` for review before updating the working copy.

### `chauffeur repo pull`

Fast-forward from `blazium/main` or use `--branch` to choose a different source branch. Review any diverged history before continuing.

### `chauffeur repo push`

Push to `main` or set the destination with `--branch`. Device and signed-only access require all incoming new commits to use the approved signing key. The command never forces an update.
