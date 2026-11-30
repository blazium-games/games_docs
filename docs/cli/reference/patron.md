---
title: Patrons
sidebar_position: 17
description: "Reference for chauffeur patron: patron status, tiers and posts for the signed-in developer account."
---


# Patrons

`patron` manages patron tiers and posts and reads memberships. It uses the signed-in account's token, not a deploy key: set `BLAZIUM_USER_TOKEN` or pass `--user-token`.

## `chauffeur patron`

Patron tiers, posts, and memberships for the signed-in account.

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--user-token` | text |  | Account access token (overrides BLAZIUM_USER_TOKEN). This is not a deploy key. |

Patron commands use the signed-in account's token, not a deploy key: set `BLAZIUM_USER_TOKEN` or pass `--user-token`. They manage the tiers and posts of the developer account that owns the token.

### `chauffeur patron status`

Show the signed-in account's patron memberships.

```bash
chauffeur patron status [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--developer` | text |  | Developer username. Empty lists every membership |

```bash
chauffeur patron status
chauffeur patron status --developer alice
```

**Output.** Prints the signed-in account's memberships, or only the memberships with `--developer`.

### `chauffeur patron list`

List patrons of the signed-in developer.

```bash
chauffeur patron list [flags]
```

```bash
chauffeur patron list
chauffeur patron list --json
```

**Output.** Prints the patrons of the signed-in developer.

### `chauffeur patron get`

Show one patron of the signed-in developer.

```bash
chauffeur patron get <username> [flags]
```

```bash
chauffeur patron get alice
```

**Output.** Prints one patron of the signed-in developer, by username.

### `chauffeur patron tiers`

List tiers and proposed game links.

```bash
chauffeur patron tiers [flags]
```

```bash
chauffeur patron tiers
chauffeur patron tiers --json
```

**Output.** Prints the tiers and the games proposed to link to them.

## `chauffeur patron tier`

Create, update, or delete a tier.

Rank, billing and unlock stay fixed after a tier is created.

### `chauffeur patron tier create`

Create a tier. Rank, billing, and unlock stay fixed after this.

```bash
chauffeur patron tier create [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--billing` | text | `monthly` | monthly or once |
| `--name` | text |  | Tier name |
| `--price-cents` | number |  | Price in cents, at least 50 |
| `--rank` | number | `1` | Rank. A higher rank includes every lower rank |
| `--unlock` | text |  | For a one-time tier: lifetime or until |
| `--until` | text |  | RFC3339 cutoff when unlock is until |

```bash
chauffeur patron tier create --name Supporter --rank 1 --price-cents 500 --billing monthly
chauffeur patron tier create --name Founder --rank 3 --price-cents 5000 --billing once --unlock lifetime
```

A higher rank includes every lower rank. A one-time tier (`--billing once`) needs `--unlock lifetime` or `--unlock until` with `--until` set to an RFC 3339 cutoff. The price is at least 50 cents.

### `chauffeur patron tier update`

Change a tier's name, price, or whether it is shown.

```bash
chauffeur patron tier update <uid> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--active` | text |  | true or false. Empty leaves the current value |
| `--name` | text |  | New name |
| `--price-cents` | number |  | New price in cents for future pledges |

```bash
chauffeur patron tier update <uid> --name Supporter --price-cents 700 --active true
```

**Fails when.** No flag is passed, `--name` is empty, `--price-cents` is below 50, or `--active` is not `true` or `false` (exit 1).

Only the flags you pass are changed. The new price applies to future pledges. Rank, billing and unlock cannot be changed after the tier is created.

### `chauffeur patron tier delete`

Delete a tier that has no pending or active membership.

```bash
chauffeur patron tier delete <uid> [flags]
```

```bash
chauffeur patron tier delete <uid>
```

**Fails when.** The tier has a pending or active membership.

### `chauffeur patron posts`

List draft and published posts.

```bash
chauffeur patron posts [flags]
```

```bash
chauffeur patron posts
chauffeur patron posts --json
```

**Output.** Prints draft and published posts.

## `chauffeur patron post`

Create, update, or delete a post.

A `tiers` post is readable by members of the tiers passed with `--tier`; repeat the flag for more than one.

### `chauffeur patron post create`

Create a public or tier-locked post.

```bash
chauffeur patron post create [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--body` | text |  | Post body |
| `--status` | text | `draft` | draft or published |
| `--tier` | text, repeatable |  | Tier uid that can read a tiers post. Repeat for more than one |
| `--title` | text |  | Post title |
| `--visibility` | text | `public` | public or tiers |

```bash
chauffeur patron post create --title Hello --body "A note" --status published --visibility public
chauffeur patron post create --title "Early build" --body "Notes" --visibility tiers --tier <tier-uid>
```

### `chauffeur patron post update`

Edit a post.

```bash
chauffeur patron post update <uid> [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--body` | text |  | Post body |
| `--status` | text |  | draft or published |
| `--tier` | text, repeatable |  | Tier uid that can read a tiers post. Repeat for more than one |
| `--title` | text |  | Post title |
| `--visibility` | text |  | public or tiers |

```bash
chauffeur patron post update <uid> --title Hello --visibility tiers --tier <tier-uid>
```

**Fails when.** No flag is passed, or `--status` is not `draft` or `published`, or `--visibility` is not `public` or `tiers` (exit 1).

Only the flags you pass are changed.

### `chauffeur patron post delete`

Remove a post.

```bash
chauffeur patron post delete <uid> [flags]
```

```bash
chauffeur patron post delete <uid>
```
