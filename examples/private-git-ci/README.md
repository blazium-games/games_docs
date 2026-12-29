# Deploy a private Blazium game on push

Pick **GitHub Actions** or **GitLab CI**. One accepted push to `main` starts a Linux x86-64 release export and a Chauffeur upload to the game's **dev** channel. Stable stays unchanged. The game stays in Blazium Git. Your provider temporarily receives source and LFS files on the build runner and keeps a build artifact. Use a private automation repository with restricted logs, artifacts and runner access.

```text
Blazium Source ──signed HTTPS──▶ your receiver ──dispatch──▶ private automation repo
                                                             │
Blazium Git + LFS ──read only──────────────────────────────▶ build
                                                             │ executable + pack
Blazium Games dev ◀──Chauffeur upload────────────────────── deploy
```

You need a trusted `main` branch, a Linux host with HTTPS for the receiver, and fresh Linux x86-64 CI runners. Provider and hosting charges may apply. Choose just one provider for a game to avoid duplicate deployments.

## 1. Prepare the game

1. Put `project.godot` and `export_presets.cfg` at the root of the private game repo. This example uses Blazium 0.6.927, built on Godot, with a non-.NET preset named **Linux**, x86-64, **Embed PCK** off. If you don't have presets, copy [the starter preset](export_presets.cfg). Keep existing presets if you have them. Include any raw data files your game needs in the preset's filters.
2. Commit the preset, `.gitattributes`, and any tracked assets. Push to `main` with LFS installed. Use the default LFS endpoint. The job refuses a custom `.lfsconfig`.
3. In **Edit game → Source**, copy the game UID. Create a **Read only** [Git access token](https://docs.blazium.games/docs/cli/reference/game-repositories#create-and-store-a-token). Save all 128 characters. Rotate it before expiry, at most 90 days.
4. Use this game's existing [deploy key](https://docs.blazium.games/docs/cli/authentication) or issue one on **Deploy keys** if needed. Issuing a new key replaces the old one and interrupts other uploaders using it.

Anyone who can push game code to `main` can influence the exported game and run editor code during import. Review changes and restrict writers. Use ephemeral runners without shared caches. Only the **development** job receives the deploy key. It never runs the game.

## 2. Set up one provider

In a new **private** automation repository, use `main` as the protected default branch. Copy [pipeline.py](pipeline.py) to the root. Keep the automation repository separate from the game. Restrict workflow edits, manual runs and secret administration to trusted maintainers.

| Setting | Value | Where it belongs |
| --- | --- | --- |
| `GAME_UID` | Game UID from Source | Repository or project variable |
| `BLAZIUM_GIT_TOKEN` | Read-only Git token | Both `source` and `development` environments |
| `BLAZIUM_ACCESS_TOKEN` | Deploy key access token | Only `development` |
| `BLAZIUM_SECRET_KEY` | Deploy key secret | Only `development` |

### GitHub Actions

1. Copy [github-actions.yml](github-actions.yml) to **`.github/workflows/blazium.yml`**. Commit both files on `main`.
2. Under **Settings → Environments**, create [two environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), `source` and `development`. Restrict both to `main`. Add the secrets from the table in each environment. Set `GAME_UID` under **Settings → Secrets and variables → Actions → Variables**. Use a plan that supports private repository environments.
3. For the receiver, create a fine-grained access token restricted to this automation repo with **Actions → Read and write** for [workflow dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event). Set an expiry and plan rotation. Set `CI_TARGET` to `github:OWNER/REPO`, using this repo's actual name.

### GitLab CI

1. On GitLab.com, copy [gitlab-ci.yml](gitlab-ci.yml) to **`.gitlab-ci.yml`** and commit both files to protected `main`. Use a Linux Docker runner. The example uses [pipeline inputs](https://docs.gitlab.com/ci/triggers/#pass-pipeline-inputs-in-the-api-call) and [Maintainer artifact access](https://docs.gitlab.com/ci/yaml/#artifactsaccess) from GitLab 18.4+. Disable pipeline variable overrides and use the declared inputs.
2. In **Settings → CI/CD → Variables**, mark secrets **masked**, **protected**, and disable expansion. Use [environment scope](https://docs.gitlab.com/ci/environments/#limit-the-environment-scope-of-a-cicd-variable) for the two deploy values. The read-only token and game UID can use `*` in this dedicated project with only two jobs. Never give the deploy key `*` scope. Turn off [Keep artifacts from most recent successful jobs](https://docs.gitlab.com/ci/jobs/job_artifacts/#keep-artifacts-from-most-recent-successful-jobs) if you want the one-day expiry to apply to the latest build too.
3. Create a [pipeline trigger token](https://docs.gitlab.com/api/pipeline_triggers/#trigger-a-pipeline-with-a-token) allowed to trigger protected `main`. Set `CI_TARGET` to `gitlab:123456`, substituting your numeric project ID.

## 3. Connect your receiver

On **Source → Push webhooks → Add a webhook**, enter your public HTTPS URL, for example `https://ci.example.org/push`, on port 443. Select only `main`. Create the webhook and save the signing key once. Leave it paused during setup.

Copy [receiver.py](receiver.py) to your HTTPS host. It uses only Python 3.11+ and SQLite. Use one process and one private, persistent queue directory per webhook. Give the service account exclusive access to that directory. Supply these values through the host's secret manager.

| Variable | Value |
| --- | --- |
| `GAME_UID` | Same game UID as the automation project |
| `WEBHOOK_SECRET` | Entire signing key starting with `whsec_` |
| `CI_TARGET` | `github:OWNER/REPO` or `gitlab:123456` |
| `CI_TRIGGER_TOKEN` | Provider token from step 2 |
| `QUEUE_DIR` | Absolute path to the existing private queue directory |

Start `python3 receiver.py` under a process manager with automatic restart. Forward only `POST /push` through your HTTPS proxy to `127.0.0.1:8787`. Preserve the raw body and `Webhook-*` headers. Set request and connection limits. This example goes inside an existing Nginx HTTPS server block.

```nginx
location = /push {
    limit_except POST { deny all; }
    client_max_body_size 16k;
    proxy_pass http://127.0.0.1:8787;
}
```

Keep the signing key and provider token on the receiver. It needs no checkout or upload credentials. Keep the clock synchronized. Never put tokens into URLs, logs or committed files.

## 4. Test and deploy

1. Choose **Test and enable**. A valid signed ping returns 204 and starts zero builds. A 401 usually means the key, raw request bytes or clock are wrong. See [signature verification](https://docs.blazium.games/docs/cli/reference/game-repositories#verify-the-request).
2. Push a reviewed change on `main`. Match the delivery ID from **Refresh delivery results** to your receiver log and the workflow or pipeline name. A 202 means the receiver saved the push. The provider must still accept the dispatch.
3. In the build log, confirm the full commit ID. The job fetches that exact head, pulls LFS, checks objects and pointers, verifies both engine archives by SHA-256, then exports the game. Only `Game.x86_64` and `Game.pck` cross into the deployment job.
4. Check the **dev** build and file IDs printed by Chauffeur. The deploy job checks `main` again and verifies the deploy key's game before upload. It uses `git-` plus the first 20 commit characters as the version and the full commit as the external ID. Check the resulting build on Blazium Games before promoting it.

**Troubleshooting**

- **No run** — Check the receiver's status log, the protected `main` branch, workflow filename, project ID, token permissions and expiry. After fixing a permanent dispatch failure, push a new commit. A signed ping tests the receiver only.
- **Superseded** — A newer commit reached `main`. Follow the newer run. An LFS failure requires a valid read token and all objects uploaded from the original checkout.
- **Export failed** — Repeat the headless import and Linux release export locally. The example suppresses game-controlled editor output in CI. Keep the preset name, non-embedded pack and engine version aligned.
- **Delivery retried** — The receiver deduplicates delivery IDs for 48 hours and retries transient provider failures up to seven times. A lost response after the provider accepts a request can still produce two runs. Deploy jobs serialize and reuse the same version for the same commit. Pausing a webhook won't cancel work already queued on your server or provider.
- **Rotation** — Update the read token in both jobs, test it, then revoke the previous token. After changing the signing key, restart the receiver with the new value and choose **Test and enable** again.

## Test the example itself

From this folder, run `python3 -B test_example.py -v` with Python 3.11+, Git and Git LFS. The tests use temporary repositories, signed loopback requests and simulated provider responses. On a clean Linux x86-64 runner with Chauffeur 0.1.88 on PATH, `TEST_LINUX_EXPORT=1 python3 -B test_example.py -v` also downloads the pinned editor and Linux template, checks the LFS asset inside the exported pack and inspects a real upload to a local fixture. No personal credentials are needed.
