# Git and pull requests

## Who does what
| Action | Who |
|---|---|
| Code changes | implementers only |
| Ignore check, `git add / commit / push`, branches, PRs | `pr-manager` only, after the engineer approved the change |
| Merge a PR | the engineer only (`gh pr merge` is denied for everyone) |
| Resolve logic conflicts | an implementer, the engineer decides anything ambiguous |

Implementers leave changes in the working tree — they never commit.

## Ignore check before every commit
The repository is public. Before staging, `pr-manager` lists untracked and changed files (`git status --short --untracked-files=all`) and flags anything that should not be committed:
- secrets: `.env*` (except `.env.example`), keys, certificates, tokens in any file;
- private material: anything under `.work/`, plans, notes, ADR copies;
- generated output: builds, coverage, test reports, `.next/`, `.turbo/`, logs, DB dumps;
- screenshots and recordings, OS/editor files (`.DS_Store`, `.idea/`);
- binaries over 1 MB, or files outside the known structure.
Any flagged file → stop, report it with a proposed `.gitignore` entry; the engineer decides. Never commit a flagged file.

## Conventions
- Branch: `<type>/<task>` — `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `test/`. Created after the AC are approved and before implementation; nobody implements on `main`. Harness changes (`.agents/**`, `.claude/**`, `.codex/**`, root `AGENTS.md` / `CLAUDE.md`) are committed separately from task code.
- Commit: Conventional Commits — `<type>(<scope>): <imperative summary>`; scope = `api`, `web`, `admin`, `ui`, `shared`, `contracts`, `harness`, `infra`, `tasks`. Body only for a non-obvious reason.
- One phase → one commit after the engineer's review.
- Update a branch from its base only with `git merge`; never rebase.
- Never: `--no-verify`, force push (incl. `+refspec`), amending a pushed commit, rewriting shared history, `git add -A` / `git add .`.

## PR description
Summary · what changed and why · acceptance criteria covered (IDs from `tasks/<task>/acceptance-criteria.md`) · how to test · known limitations. No links to or quotes from `.work/`. The main session drafts it, the engineer approves it, then `pr-manager` uses the approved text — same for commit messages.
