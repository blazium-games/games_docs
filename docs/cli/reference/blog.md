---
title: Blog
sidebar_position: 16
description: "Reference for chauffeur blog: list the published Blazium Games blog posts and print one."
---


# Blog

`blog` reads the public Blazium Games blog. It does not need a deploy key or any sign-in.

## `chauffeur blog`

List published blog posts, newest first.

List published posts from the Blazium Games blog, newest first.

This command calls the public articles API. It does not need a deploy key.

```bash
chauffeur blog [flags]
```

```bash
chauffeur blog
chauffeur blog --json
```

**Output.** Prints the 20 newest posts, each with its title, date, description and URL. With `--json`: `{"ok": true, "articles": [...]}`.

**Needs.** Nothing. It calls the public articles API.

### `chauffeur blog show`

Print one blog post.

Print the title and markdown of one published blog post.

This command calls the public articles API. It does not need a deploy key.

```bash
chauffeur blog show <slug> [flags]
```

```bash
chauffeur blog show what-is-blazium-games
```

**Output.** Prints the title and the markdown. With `--json`: `{"ok": true, "article": {...}}`.

**Needs.** Nothing. It calls the public articles API.

**Fails when.** The slug is not the post's kebab-case name (up to 80 characters), or no post has it (exit 1 or 2).
