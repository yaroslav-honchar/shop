---
paths:
  - "**/package.json"
  - "pnpm-workspace.yaml"
  - "pnpm-lock.yaml"
---

# Dependencies — only the engineer installs packages

- Agents never run `pnpm add / install <pkg> / update / remove / dlx`, `npx`, `pnpx`, `npm install`, `npm exec`, `yarn`, `bun`, `corepack`. The tools' permissions deny or ask for these.
- The only install an agent may run: `pnpm install --frozen-lockfile`.
- Checks run through `package.json` scripts with pnpm (`pnpm --filter <package> <script>`, root `pnpm <script>`) — never through `npx`.
- Never edit `pnpm-lock.yaml`, `pnpm-workspace.yaml`, or dependency sections of a `package.json` (`dependencies`, `devDependencies`, `peerDependencies`, `optionalDependencies`, `overrides`, `pnpm`, `packageManager`, `engines`).

## Need a package?
1. Check whether Node built-ins, an existing dependency or a few lines of code solve it.
2. Subagent: return `Status: BLOCKED` with `Needed: dependency <name>` and why.
3. Main session: run the `dependency-vetting` skill, show the card, let the engineer install it, then run `pnpm audit` and report any advisory.

## Versions are exact
Every dependency is pinned to an exact version — no `^` / `~`. A bump is vetted first and applied in every package that declares the dependency, in one change.

## Supply-chain policy (pnpm-workspace.yaml, set up with the first package)
`minimumReleaseAge` 14 days · `strictDepBuilds` + explicit `allowBuilds` · `blockExoticSubdeps` · `trustPolicy: no-downgrade`. Do not work around a policy failure — report it.
