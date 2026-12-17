---
title: Connect hosts
sidebar_position: 18
description: "Reference for chauffeur hosts and chauffeur saas: list, add, verify, and remove outbound connect hosts, and turn on a staff service."
---

# Connect hosts

`hosts` adds a hostname the browser player may call. `saas` turns on a service staff published. Those services do not use the game's slots. Free allows 1 host, Grow 5, and Scale 10. Web and Phaser packs use the same verified hosts.

## `chauffeur hosts`

List, add, check, and remove outbound connect hosts.

### `chauffeur hosts list`

Prints the game's hosts, the cap, the catalog, and which services are on.

### `chauffeur hosts add`

```bash
chauffeur hosts add --host api.example.com
chauffeur hosts add --host studio.example --subdomains
```

`--host` is the hostname. `--subdomains` includes one extra label under that name.

Prints a TXT name, `_blazium.` plus the hostname, and a value. Put that value on the name. It is a stable hash of the account and the domain. `hosts list` prints it again, and verify can wait for DNS.

### `chauffeur hosts verify`

```bash
chauffeur hosts verify --id 1
```

`--id` is the host id from `hosts list`.

Looks up the TXT record. It does not accept the value from the command. A missing or wrong record leaves the host in place.

### `chauffeur hosts remove`

```bash
chauffeur hosts remove --id 1
```

`--id` is the host id from `hosts list`.

### `chauffeur saas`

```bash
chauffeur saas --services notes
chauffeur saas --services ""
```

`--services` is a comma-separated list of catalog slugs. An empty list turns every staff service off for this game.

**Needs.** The game's deploy key.

**Fails when.** The host is an IP, a Blazium hostname, a public suffix, or a shared tenant suffix such as `github.io` when subdomains are included. Over the plan cap the command exits with the plan error.
