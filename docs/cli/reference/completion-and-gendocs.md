---
title: Completion and gendocs
sidebar_position: 18
description: Reference for chauffeur completion, which prints shell completion scripts, and the hidden chauffeur gendocs, which writes the command reference as Markdown.
---

# Completion and gendocs

Two commands help you work with chauffeur itself. Neither needs a deploy key or a network connection.

## `chauffeur completion`

Print a shell completion script, so pressing Tab completes commands, subcommands and flags.

```bash
chauffeur completion bash|zsh|fish|powershell [--no-descriptions]
```

| Subcommand | Shell |
|------------|-------|
| `chauffeur completion bash` | Bash (needs the `bash-completion` package) |
| `chauffeur completion zsh` | Zsh |
| `chauffeur completion fish` | Fish |
| `chauffeur completion powershell` | PowerShell |

Each subcommand has one flag:

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--no-descriptions` | yes/no | off | Print the script without the description shown next to each suggestion |

Run `chauffeur completion <shell> --help` for the shell's own setup lines.

```bash
# Bash, for the current session
source <(chauffeur completion bash)

# Zsh, for the current session
source <(chauffeur completion zsh)

# Fish
chauffeur completion fish | source
```

```powershell
chauffeur completion powershell | Out-String | Invoke-Expression
```

**Output.** The completion script on stdout. It prints text, not JSON, and `--json` has no effect on it.

**Needs.** Nothing.

**Fails when.** It does not fail on an unknown shell name; `chauffeur completion` with anything other than the four names above prints the group's help and exits 0.

## `chauffeur gendocs`

Write a Markdown page for every command, from the binary you are running. It is hidden from `chauffeur --help` because it is meant for documentation tooling, but it is supported.

```bash
chauffeur gendocs [--dir <folder>]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `docs/commands` | Folder to write the pages into. It is created when it does not exist |

```bash
chauffeur gendocs --dir ./chauffeur-docs
```

**Output.** One file per command, named from the command path with underscores, such as `chauffeur_sapi_data_get.md`. Each file holds the command's usage, its description, its examples, its own options and the global options it inherits. It prints `Wrote command reference to <folder>` to stderr.

**Needs.** Nothing.

**Fails when.** The folder cannot be created (exit 1).

The command pages in this section are written from that output and checked against it. [`scripts/check-cli-docs.mjs`](https://github.com/blazium-games/games_docs/blob/master/scripts/check-cli-docs.mjs) in the docs repository walks `chauffeur --help` and fails when a command or a flag is missing from this section, so a new command cannot ship without a page.
