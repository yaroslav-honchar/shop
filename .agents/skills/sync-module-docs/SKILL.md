---
name: sync-module-docs
description: Create or update the short module-level AGENTS.md files (purpose, public API, dependencies, invariants — no file inventories) plus the one-line CLAUDE.md that imports them, so Claude Code and Codex get accurate context for apps, packages and modules. Use when a module is created, when its purpose, public API or invariants change, or when the engineer asks to refresh module docs.
---

# sync-module-docs

Both tools load a directory's instructions when they work in it: Codex reads `AGENTS.md` (root first, deeper files after), Claude Code reads `CLAUDE.md`. Every module therefore has `AGENTS.md` with the content and a `CLAUDE.md` containing exactly `@AGENTS.md`. Stale docs are worse than none.

## Where a module doc belongs
Required: every app (`apps/api`, `apps/web-{brand}`, `apps/admin`) and package (`packages/contracts`, `packages/ui`, `packages/shared`).
Only for modules with non-obvious invariants: e.g. the MCP module, checkout/cart handoff, tenancy/brand context, outbox, search indexing.
Never in test folders or generated code. Codex stops loading at 32 KiB of combined instructions — keep each file short.

## Template (≤ ~60 lines)
```md
# <module>
> Update policy: if you change this module's purpose, public API, contract or
> invariants, update this file in the same change.

## Purpose        — 1–3 sentences
## Public API     — what other modules may import / call (entry exports, routes, MCP tools)
## Data class     — global | brand-linked | brand-scoped (see .agents/rules/_shared/multitenancy.md)
## Dependencies   — what it depends on; who depends on it
## Invariants & gotchas — rules that fail silently if broken
```

## Steps
1. Read the module's files (not just names) and the relevant `.agents/rules/`.
2. Write only what is true now and not obvious from the code. No file trees or function lists; name a file only when an invariant depends on it.
3. Do not restate rules — link to them. No links to `.work/` (the repo is public).
4. Create `CLAUDE.md` next to it containing exactly `@AGENTS.md` if missing.
5. Add or update the module's row in the "Module docs" table of the root `AGENTS.md` (main session only — subagents report the row instead).
6. Report which docs were created / changed and what changed.

## Done when
Every item under Public API exists right now (check with grep). Planned items are omitted.
