# Maintaining the connector directory

The documentation maintainers own `connectors.json`. Ask the respective client and service owners to review profile, permission and installation changes.

1. Recheck the linked vendor references every quarter, before the 90-day deadline. Verify transports, client paths, sign-in, subscription limits and plugin support. Update the review date only after checking that row.
2. Run new commands in a disposable profile with no personal configuration. Record the tested version only after checking the resulting file. The documented status covers setup. Reserve tested for a real authorized read with the stated role. Keep tokens and private screenshots out of test evidence.
3. Compare checked-out sources with `python scripts/check_connectors.py ../blazium-cli ../blazium-hub ../blazium-dev ../blazium_4.8 ../games_skill`. The two engine paths are separate checkouts of the named branches. Append `--refresh-packs` to import the current skill lists from the literal PACKS dictionary.
4. Run `npm run connectors`, review the guide, README and discovery changes, and run `npm run check:connectors` plus the docs build. Keep the reviewed JSON synchronized with the two site directories. Run browser checks at phone and desktop widths and confirm keyboard navigation.
5. Open the product PRs together. Publish changes only after any required client releases are available. Directory listings and changes to legal terms require separate owner review.

The weekly check rejects expired profiles, missing client entries, stale generated output and mismatches with the released projects. An unavailable vendor or unverified product stays visibly qualified until a maintainer can confirm the flow.

## Release checks

The discovery refresh PR for games_nginx includes the public connector profiles.
Review `server/connectors.json` alongside `docs-ref`, even when the public files
are unchanged. Run `node scripts/connectors.mjs --site-profiles` in the pinned
docs checkout to reproduce the website copy on standard output.

When a server release changes its public tools, run `npm run refresh:counts`.
This reads both public server cards and updates the documented version and tool counts.
Review the Markdown diff before publishing. The normal plugin check compares the same
values without writing files. A partial rollout or an empty card stops the update.

After editing the catalog, run `node scripts/connector-readmes.mjs games_mcp ../games_mcp`
from this repository. Use the matching repository name and local checkout path for
`games_skill`, `games_cli`, `blazium-cli`, `blazium-hub`, `blazium-skills` and
`blazium-subagents`. Append `--check` to verify an existing table without writing.
Only the marked table and accompanying connection guidance are replaced on subsequent runs.
