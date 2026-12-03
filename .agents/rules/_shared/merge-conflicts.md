# Merge conflicts

A conflict is not resolved when the markers are gone and the typecheck is green. Three failure modes:

| Failure mode | Caught by |
|---|---|
| Syntactic — markers left, broken types | typecheck / lint |
| **Logic drift** — one side's behaviour silently dropped | nothing automatic — a parity audit |
| **Build integrity** — an import of a file the other side deleted or moved | a full build, not typecheck |

## Who resolves
- `pr-manager`: only trivial conflicts — non-overlapping hunks, pure formatting.
- `pnpm-lock.yaml`: never hand-merged; the engineer regenerates it with `pnpm install`.
- Generated harness files (`.claude/agents/`, `.codex/agents/`): never hand-merged; resolve the source in `.agents/agents/` and regenerate.
- Anything touching logic → an implementer; the engineer decides ambiguity.

## Rules
- Merge intent, not a winner: different concerns → keep both; same concern changed differently → ask the engineer.
- When a side deleted or replaced code the other side still changed, the incoming behaviour must survive or be consciously rejected by the engineer.
- Migrations: never merge two migrations by editing an applied one; ask.
- Done only after lint, typecheck, unit tests and a full build pass.
