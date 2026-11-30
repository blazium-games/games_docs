---
title: Bug reports
sidebar_position: 8
description: List a game's bug reports with chauffeur and save the screenshot and the log.
---

# Bug reports

`chauffeur bugs` uses the game's deploy key. It lists that game's tickets and can save the screenshot and the full log. It cannot change a ticket's status. For a ticket that has a linked crash, `--with-crash` also saves the crash's dump, log and stack trace.

```bash
chauffeur bugs
chauffeur bugs --status open
chauffeur bugs --page 2
chauffeur bugs screenshot bug_123 --out shot.png
chauffeur bugs log bug_123 --out game.log
chauffeur bugs pull bug_123 --dir ./bugs
chauffeur bugs pull bug_123 --dir ./bugs --with-crash
```

`--json` prints the list. With no `--page`, chauffeur follows `next_page` until the list ends. The log command walks every page and writes one file. The screenshot command downloads the image bytes. `pull` writes both when they exist. With `--with-crash`, a report that has a `crash_id` (shown in the list) also gets the files `chauffeur crashes pull` writes. Without a linked crash it prints a note. To work on crashes directly, see [Pulling crashes with chauffeur](../crash-reporting.md#pulling-crashes-with-chauffeur).

To wait for new reports instead of listing again, run `chauffeur events tail` (it prints each `bug.created` with its `bug_uid`; `--event crash.created` does the same for crashes), then `chauffeur bugs pull <bug_uid>`. `chauffeur events list --since 24h` prints the last day's. See [`chauffeur events`](./reference/bugs-and-events.md#chauffeur-events).

MCP does not download these files. `request_bug_screenshot` returns a one-hour link, and `get_bug_log` returns one page of at most 16 KiB. See [In-game bug reporter](../bug-reporter.md).

Every `bugs` and `events` flag is in the [command reference](./reference/bugs-and-events.md).
