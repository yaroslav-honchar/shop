---
name: dependency-vetting
description: Prepare a vetting card for a proposed npm package so the engineer can decide whether to install it — need, alternatives, version age, maintainers, license, install scripts, size, health; pnpm audit after install. Use whenever a task needs a new dependency or a subagent returns BLOCKED with "Needed: dependency". The engineer installs; agents never do.
---

# dependency-vetting

Only the engineer installs packages. This skill prepares the data for that decision — it never installs anything.

## Steps
1. **Need.** What problem, which AC. Can Node built-ins, an existing dependency or ~30 lines of our code solve it? If yes, recommend that instead.
2. **Candidates.** At most 2–3 alternatives.
3. **Registry facts** (read-only, no install):
   ```bash
   pnpm view <pkg>@<version> version license maintainers repository.url dist.unpackedSize scripts dependencies peerDependencies --json
   pnpm view <pkg> time --json        # release date of each version: read time["<version>"]
   ```
   - Version age from `time["<version>"]`. Younger than 14 days (`minimumReleaseAge`) → pick the newest older version.
   - `preinstall` / `install` / `postinstall` scripts → needs an `allowBuilds` entry: call it out.
   - Peer dependencies: compatible with what we run (e.g. a UI kit's peer on `antd`, `react`, `next`)?
   - Direct dependencies count; unpacked size.
4. **Health.** Repository activity, last release, maintainers, weekly downloads (`https://api.npmjs.org/downloads/point/last-week/<pkg>`), provenance if shown.

## Card (show to the engineer)
```
Package: <name>@<version>  (workspace: <package name | root>, dep | devDep)
Why: <problem + AC>          Alternatives considered: <…>
Version age: <days>          License: <…>
Install scripts: <none | list> · allowBuilds line: <none | '<name>': true>
Peers: <ok | conflict: …>
Direct deps: <n>             Unpacked size: <…>
Maintainers / activity / downloads: <…>
Recommendation: install | install <older version> | do not install — <reason>
Command for the engineer: pnpm --filter <package> add [-D] <name>@<version>   (root: pnpm -w add …)
```

## After the engineer installs it
Run `pnpm audit`. Any advisory for the new package or its dependencies → show ids and severity with options (another version, another package, accept). Do not fix it yourself.
