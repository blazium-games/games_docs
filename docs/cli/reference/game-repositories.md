---
title: Game repositories
sidebar_position: 5.6
description: "Use private Git and Git LFS with an HTTPS token or an approved device. Connect an external CI service to one game."
---

# Game repositories

As the game owner, open **Source code** on the game’s edit page to create a private repository. Install Git and Git LFS. Each game has its own HTTPS URL and supports LFS from the first push. Run `git lfs track "*.glb"` for large 3D assets and commit the resulting `.gitattributes` file.

The owner manages the repository, Git access tokens and any push webhooks. For an external integration, the owner can create an [HTTPS token](#external-git-workflows) for ordinary Git or Chauffeur. For interactive work, use [Chauffeur auth](#chauffeur-auth). Use the game UID shown on the Source page in place of `GAME_UID`. For test build permissions, see [Upload login](./login.md).

## Developer device access

If you accepted a [Developer invitation](../../storefront/team-and-keys.md#developer-access) and the owner enabled Git, open **Shared projects**, choose the game and select **Source code**. Admin status alone gives no Git access.

1. Run `chauffeur auth login --game GAME_UID` on your own computer. Enter the eight characters from that terminal under **Connect Chauffeur** and choose **Review access**. Compare the fingerprint before choosing **Approve this device**. Never approve a code someone sent you.
2. Run `chauffeur repo clone --game GAME_UID my-game`. This sets up Git LFS and commit signing. The clone includes the full repository history.
3. Pull the current branch with `git -C my-game pull --ff-only`. Review your signed commits before pushing with `git -C my-game push blazium HEAD`.

You can push signed commits to any branch, including `main`. Use fast-forward updates. Force pushes and deleting `main` are blocked. A push can trigger a matching webhook. The Developer role gives no permission to publish a build.

When you approve a device, choose [how long it can connect](#device-access-time). Access also ends when your Developer access ends. To disconnect a computer, choose **Revoke access** under **Approved devices**. Removing access cannot take back existing clones.

## Device access time

You choose the time on the Source page when you approve a device.

- **24 hours** is for your own computer and is already selected. Access also ends when you sign out of the browser session that approved it.
- **90 days** is for a build computer that you trust. Access stays when you sign out of the browser. You can have 20 of these devices for each game.

Both end sooner when you revoke the device, change your password or email address, sign out everywhere, or the game gets a new owner. A device stops at once if your account is blocked or if the game or your account is deleted. If the Terms of Service or the Privacy Policy change, devices pause until you accept the new version on the website.

The time cannot be extended. Run `chauffeur auth login --game GAME_UID` again before it runs out, and approve the device again. `chauffeur auth status --game GAME_UID --json` shows the end as `expires_at`. A device that you connected before this choice existed keeps its 24 hours.

If your build computer only reads the code, prefer a read-only [Git access token](#external-git-workflows). A connected device can also push.

## External Git workflows

### Move a game from GitHub

As the owner, use **Edit game → Source → Create private repository**. Start with an empty destination. These steps use Git and Git LFS on Windows or Linux. They copy branches and large files. Blazium accepts branch pushes only, so keep a separate private Git bundle for tags. Issues, pull requests, release attachments and GitHub Actions stay on GitHub. Pushing does not publish a build. You can [connect an external build](#signed-push-webhooks) later.

Pause pushes while you copy. Get permission to transfer the history, including commit names and email addresses. Review it for secrets first. Keep the original and a separate backup until you have checked the new copy. Submodules have their own repositories.

**Check the size.** Open **Storage** on the Source page. Git and LFS together have limits of 10 GiB per repository and 25 GiB per owner. One Git push can be up to 1 GiB and one LFS file up to 5 GiB. Use this example for a repository with a `main` branch and up to 1,000 new commits per branch. For a larger history, stop and plan smaller fast-forward pushes first.

**Sign in.** Use [Create and store a token](#create-and-store-a-token) below. Choose **Read and push** for existing history signed by different authors or containing unsigned commits. Use a short expiry. When Git asks for the Blazium username, enter `chauffeur` and provide the token at the password prompt. Use your usual GitHub sign-in for the source. Never put either credential in a command or URL.

**Copy the history.** Start in a new private folder. Replace `GITHUB_URL` with the source clone URL and `BLAZIUM_URL` with the HTTPS URL from Source. Run one command at a time. Stop on any error.

```sh
git clone --bare -c credential.useHttpPath=true GITHUB_URL transfer.git
cd transfer.git
git lfs install --local
git lfs fetch --all origin
git show-ref --tags
```

If you have tags, run these two commands. With no tags, `git show-ref --tags` prints nothing and exits with status 1. In that case skip the bundle commands, tag fetch and second tag listing. The bundle contains history, which may include commits reachable only from tags. Protect it like your source. LFS file contents are separate, so keep the transfer folder too.

```sh
git bundle create ../release-tags.bundle --tags
git bundle verify ../release-tags.bundle
```

**Send the files and branches.** Send `main` first. The second push includes all the other branches. Compare both lists of branch names and commit IDs.

```sh
git remote add blazium BLAZIUM_URL
git lfs push --all blazium
git -c push.followTags=false push blazium refs/heads/main:refs/heads/main
git -c push.followTags=false push blazium --all
git ls-remote --heads origin
git ls-remote --heads blazium
```

**Check a fresh copy.** Restore tags locally from the bundle in each clone that needs them. Compare the tag names and IDs with the first list. Fetch all large files and open a few assets from different branches. In Git's graphical history viewer, check the branch labels and tags against GitHub.

```sh
cd ..
git clone -c credential.useHttpPath=true BLAZIUM_URL check
cd check
git fetch ../release-tags.bundle "refs/tags/*:refs/tags/*"
git show-ref --tags
git lfs fetch --all origin
git fsck --full
gitk --all
```

**End the transfer.** In **Source → Git access tokens**, choose **Revoke token** for the transfer token. A device approval lasts [24 hours or 90 days](#device-access-time). A token lasts up to 90 days unless revoked earlier. Signing out of one browser does not revoke a token.

**Invite a teammate.** If **Developer** is available, choose **invite a project member** in the game settings. Enter their username, select **Developer**, review the access and choose **Send invitation email**. They need developer mode and the current developer terms before accepting. They can clone the full history, pull and push to all branches. Each person connects their own device. To end access, select **Remove → Remove access** on the members page. Removing access cannot recall copies. If the role is unavailable, keep the repository owner-only and never share your token.

**Delete only if you intend to remove the repository.** Finish transfers, back up the history and fetch all LFS files first. Under **Source → Delete repository → Review deletion**, type the game name and choose **Permanently delete repository**. This removes live Git and LFS data, webhooks and Git access for the game. Published builds remain. Deleting a game alone can leave its repository in storage. Encrypted backups normally expire in about seven days, or later if a backup fails. A deletion record stays for 90 days to prevent restoration. See [retention](https://blazium.games/privacy-policy#5-retention).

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

### Signed push webhooks

For **GitHub Actions** or **GitLab CI**, use the [working receiver and build examples](../ci.md#deploy-a-private-game-on-push). They fetch a private commit with Git LFS and deploy a Linux build to the dev channel.

Start your external workflow as soon as a branch changes. You need a public HTTPS receiver on port 443 that supports [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md). If your CI provider expects a different format, use a small receiver under your control to verify the request and call the provider’s workflow API. Blazium does not run your build.

1. As the owner, open your game’s **Source** page and choose **Push webhooks → Add a webhook**. Enter the final URL without sign-in details or a fragment. Redirects are blocked.
2. Choose **main only**, a specific branch such as `release/windows`, or all branches. Branch names are sent to the receiver. Keep personal details out of them.
3. Choose **Create webhook**. Save the signing key in the receiver’s secret store. You see it once. Choose **I saved the key**. The webhook stays paused until tested.
4. Install signature verification, then choose **Test and enable**. A signed `git.ping` contains only the type, delivery ID, game ID and time. Verify it, return a 2xx response and skip the build. Check the result on **Source**.
5. Push a change. Check **Refresh delivery results** and match the delivery ID to the job in your CI system. Use a separate read-only Git token for checkout.

Each accepted change to a matching branch sends one `git.push` per subscription. A new branch has an all-zero `before`. A deletion has an all-zero `after`. Tags, standalone LFS uploads and rejected changes do not start jobs. Here is an example payload.

```json
{
  "type": "git.push",
  "id": "5c6f2113f95c4418bdb16ce8a186ce50",
  "game_id": "b6c744dc-79da-4534-a727-56272eef66c1",
  "time": "2027-01-03T12:00:00Z",
  "ref": "refs/heads/main",
  "before": "0000000000000000000000000000000000000000",
  "after": "1234567890abcdef1234567890abcdef12345678"
}
```

#### Verify the request

Use a Standard Webhooks library or the following Python 3.9+ function for `main`. Limit incoming bodies to 16 KiB at your HTTP handler. Pass the expected game ID from your own configuration. Verify the timestamp and HMAC before parsing the body. The signature covers `Webhook-Id`, a period, `Webhook-Timestamp` in Unix seconds, a period and the exact bytes received. Reformatting JSON changes the signature.

```python
import base64, hashlib, hmac, json, re, time

def receive(headers, raw, key, game_id, enqueue_once):
    # Use a case-insensitive header mapping and the original body bytes.
    ident = headers.get("Webhook-Id", "")
    stamp = headers.get("Webhook-Timestamp", "")
    signature = headers.get("Webhook-Signature", "")
    if not re.fullmatch(r"[a-f0-9]{32}", ident):
        return 400
    if not re.fullmatch(r"[0-9]{1,12}", stamp) or abs(time.time() - int(stamp)) > 300:
        return 401
    secret = base64.b64decode(key.removeprefix("whsec_"), validate=True)
    signed = f"{ident}.{stamp}.".encode() + raw
    digest = hmac.new(secret, signed, hashlib.sha256).digest()
    expected = b"v1," + base64.b64encode(digest)
    if not any(hmac.compare_digest(s.encode(), expected) for s in signature.split()):
        return 401

    event = json.loads(raw)
    if event.get("id") != ident or event.get("game_id") != game_id:
        return 403
    if event.get("type") == "git.ping":
        return 204
    if event.get("type") != "git.push" or event.get("ref") != "refs/heads/main":
        return 204
    commit = event.get("after", "")
    if not re.fullmatch("[a-f0-9]{40}", commit):
        return 400
    if commit != "0" * 40:
        enqueue_once(ident, commit)
    return 204
```

Supply an `enqueue_once` function that saves the delivery ID and job together, ignores duplicate IDs for at least 24 hours and raises on storage failure. Return 503 if queuing fails. Acknowledge promptly and run the build separately. Delivery can be repeated or out of order. Each retry uses the same ID and body with a fresh signature timestamp. After a failure the delays are 30 seconds, one minute, five minutes, 15 minutes, one hour, four hours and 12 hours. Delivery ends after eight attempts or 24 hours. Reconcile with Git if a notice is lost.

In a clean workspace fetch the trusted branch, verify the requested commit belongs to it, check out the exact `after` commit and fetch its LFS files. If the commit is no longer available, stop and reconcile. Treat branch names and code as untrusted. Keep tokens and deployment secrets out of build scripts. Avoid push loops by using a separate output branch outside the subscription.

Each game supports three webhooks. **Pause**, **Replace key** and **Remove** cancel pending deliveries. An in-flight request may finish. After replacing the key, update the receiver and choose **Test and enable** again. To change a branch or URL, remove the webhook and create a new one.

### Check for changes in your CI service

Install the current Chauffeur CLI on the worker and put `chauffeur` on its PATH. Inject a read token as the masked secret `BLAZIUM_GIT_TOKEN` and set `GAME_UID` to the game UID. Skip browser login. Leave the token variable unset for interactive device login.

You can also schedule a check in your provider if you cannot expose a receiver or need to reconcile missed deliveries. Polling sees the latest commit and can skip intermediate pushes. This shell example uses `jq` and a clean workspace. Set `LAST_BUILT_COMMIT` from your provider’s last successful build for this game and branch.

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

Request browser approval and prepare a local SSH signing key. Use `--name` to label the device. The default is `Chauffeur`. Use `--device` to show the code without opening a browser. Compare fingerprints before approval. On the Source page, choose [how long the device can connect](#device-access-time).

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
