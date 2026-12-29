---
title: Troubleshooting
sidebar_position: 9
description: chauffeur error codes, exit codes, and fixes for common upload problems.
---

# Troubleshooting

chauffeur prints the API's error code with a hint, for example:

```text
API error [4041]: Invalid os
  hint: os, arch, channel, checksum or filename is invalid. os: windows, macos, linux, android, ios, web; ...
```

With `--json` the same information is in `code`, `error` and `hint`. For Git errors with HTTP status `429`, check `retry_after_seconds` before trying again.

## Exit codes

| Code | Meaning | What to do |
|------|---------|------------|
| `1` | Usage or validation error; nothing was sent | Fix the flag or YAML value named in the message |
| `2` | The API rejected the request, or a `pull` could not save every file (it saves the rest first) | Look up the code below; for a `pull`, read the per-file errors it printed |
| `3` | Network error after retries | Check connectivity and proxies, then run it again |

## Error codes

| Code | Cause | Fix |
|------|-------|-----|
| `4020` / `4021` | The access token or secret didn't reach the API | Set `BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY` in the step that runs chauffeur |
| `4022` / `4023` | The deploy key wasn't found, or was revoked by a newer key | Issue a new key and update your secrets |
| `4025` | The deploy key was rejected: wrong, or replaced by a newer key | Check `BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or issue a new key and update your secrets |
| `4026` | A build field is missing or too long | `version` up to 32 characters, `title` 255, `description` 10,000, `changelog` 100 items, `demo_url` an http(s) URL up to 255, `engine_version` like `4.3` |
| `4037` | The upload form couldn't be read | Update chauffeur; the file must come after the form fields |
| `4038` / `4039` | The build is missing or belongs to another game | Pass the `build_id` printed by `chauffeur build` for this game |
| `4041` | Invalid `os`, `arch`, `channel`, checksum or file name, an unpublished web engine, a host that is not allowed, or a page that reads the play session | See [platform values](./configuration.md#platform-values); build files must be `.zip`. A plain page is `web` / `"1"` / `custom` |
| `4043` | Too large | 5 GB per build file, 512 MB per symbol file, 1 GB per symbol upload |
| `4044` | A chunk doesn't continue the upload, or the server couldn't write it | chauffeur resumes from the server's position on its own; if it keeps failing, run the command again |
| `4045` | The upload session expired (6 hours) or wasn't found | chauffeur opens a new session and uploads the file again, up to 3 times; if it still fails, run the command again |
| `4046` | Checksum mismatch | Make sure nothing writes to the files during the upload, then retry |
| `4047` | Another chunk of the same upload is still in progress | Don't run the same upload twice at once; retry when the first finishes |
| `4049` | Not a Breakpad `.sym` file, or a `.zip` with other files | See [Symbols](./symbols.md) |
| `4096` | The game owner's email isn't verified | Verify it at [blazium.games/settings/verify](https://blazium.games/settings/verify) |
| `4035` | A web build's files are hosted by Blazium and cannot be downloaded | Pull a native build's files instead |
| `4090` | A crash's dump or log is not uploaded yet | Run `chauffeur crashes pull` again later; it keeps what it has |
| `4098` | The build was handed in to a class, so its files cannot change | Upload it with a new version |
| `4099` | A build file is still being virus scanned | Wait a minute and run `builds files pull` again |
| `4150` to `4154` | Store image problems | See [Store images](./media.md#errors) |
| `4166` | A `builds list` filter is invalid | Use the values in [platform values](./configuration.md#platform-values) |
| `4220` | The virus scan rejected a build file | It is not downloadable. Upload a clean build |
| `4290` | Too many requests | For Git, wait a minute and try again. For uploads, check the [upload limits](./uploads.md#limits) |
| `4291` | Too many open upload sessions (8) | Wait for one to finish or expire |
| `4292` | Too many of this account's files are already waiting for the virus scan | chauffeur waits up to 45 minutes for a place and carries on. Windows, macOS and Linux builds of one version can upload at the same time |
| `4295` | The repository is busy | Let active Git and Git LFS transfers finish, then wait a few seconds and try again |
| `5032` | The virus scan queue is full | chauffeur waits for a place and carries on |
| `5xx` | Server error | chauffeur retries chunks with backoff; if it still fails, try again later |

## Common problems

**`the deploy key secret is missing`.** `BLAZIUM_SECRET_KEY` isn't set in this shell or CI step. In GitHub Actions, secrets aren't available to workflows from forks.

**The release notes disappeared after `addfiles`.** Older versions of chauffeur registered the build again, which replaced its notes. Update chauffeur, and make sure `build.yml` and `addfiles.yml` use the same `version`, `type`, `os`, `arch` and `channel`.

**`os "darwin" is not supported`.** Update chauffeur; `darwin`, `amd64` and `aarch64` are accepted as `macos`, `x86_64` and `arm64`.

**Uploads through a proxy.** chauffeur honours `HTTPS_PROXY` and `NO_PROXY`. A proxy that buffers whole requests may time out on large chunks; exempt `uploader.blazium.online` if you can.

**An upload failed while the upload service was being updated.** Chunked upload sessions survive restarts of the service. chauffeur retries failed chunks with backoff and carries on from where the server stopped, so a large upload usually finishes on its own. If it gave up, run the same command again.

**A file stays `pending` or `scanning`.** Scans usually finish within minutes, longer for multi-GB files. Check the Builds tab or `chauffeur builds list`. An `infected` or `error` result removes the file and lists it under **Rejected uploads**.

**A crash has no `dump` or `stack` file.** The game uploads the dump after it reports the crash, and the stack trace needs a dump and symbols for that build. `crashes pull` skips what is not there yet and fetches it on the next run; upload symbols with [`chauffeur symbols`](./symbols.md) so stack traces exist. A crash older than the plan's retention window is gone.

**A download stopped part-way.** chauffeur keeps `<file>.part` and resumes it from the same byte with the next run, then checks the size or sha256 before renaming it into place. A link that expired mid-download is replaced by a new one automatically. `--max-size` (default 2GiB) refuses larger files; raise it for a big build.

**`sapi call` says the server key is missing.** Set `BLAZIUM_SAPI_KEY`, or pipe it with `--sapi-key-stdin`. It is a game server key from `request_server_key`, not the deploy key, and is never accepted as a flag.

**The Mac download was a set of loose folders instead of an app.** Older versions of chauffeur removed the folder every file shared, which for a Mac build is the `.app` itself. Update chauffeur; it keeps the whole `.app`. A `README.txt` next to the app, added as a workaround, does no harm.

**A Linux or Mac game downloads but will not start.** chauffeur marks Linux and macOS programs, and scripts that start with `#!`, as executable in the zip, also when you upload from Windows. Update chauffeur and upload the build again.

**macOS says the binary can't be opened.** Run `xattr -d com.apple.quarantine chauffeur`.

**Windows SmartScreen warns about the binary.** Choose **More info** and **Run anyway**, or download it with PowerShell as shown in [Install](./index.md#install).
