# AGENTS.md

Agent-ready multi-brand e-commerce: one platform (shared backend and database) serves several storefronts, each usable by people and by AI agents (search → cart → checkout URL; a human pays). Pet project, Stripe test mode.

This file holds only what every session needs: commands, invariants, repo map, roles, how work flows. It is the canonical root instruction file for **Claude Code and Codex alike** (`CLAUDE.md` imports it). Details live in `.agents/rules/`, `.agents/skills/` and module-level `AGENTS.md` files.

## Status

Harness only. System design has not started; apps and packages do not exist yet. Rules under `.agents/rules/{backend,storefront,admin}/` are stubs until the system design task fills them. Do not invent structure that no task or rule defines — ask.

## Commands

```bash
pnpm harness:sync    # regenerate .claude/agents and .codex/agents from .agents/agents
pnpm harness:check   # fail if generated agents drift from the source or a harness link is broken (part of every gate)
```

Runtime: Node `>=24` (development on 26.13.1, `.nvmrc`), pnpm 11 (`packageManager`). Infrastructure (PostgreSQL, Meilisearch, Mailpit) runs in Docker; apps run on the host. App commands (`dev`, `typecheck`, `lint`, `test`, `build`) are added here by the task that creates them — never invent a command that is not listed.

## Repository map

```
AGENTS.md / CLAUDE.md   root instructions (CLAUDE.md = @AGENTS.md + Claude specifics)
.agents/                harness source of truth — edited by the main session only
  rules/                rules by area: _shared, agentic, backend, storefront, admin
  skills/               processes (Codex reads them here; Claude via .claude/skills symlink)
  agents/               role definitions in a tool-neutral format
  scripts/              sync-harness.mjs (generator + check)
.claude/                Claude Code: settings.json, generated agents/, symlinks rules/ skills/
.codex/                 Codex: config.toml, generated agents/
.mcp.json               Playwright MCP (pinned) for browser QA
tasks/NNNN-slug/        committed task records (see tasks/README.md)
.work/                  private, gitignored: task working material, business notes, ADRs (may be absent)
apps/, packages/        created by the system design task
```

Planned layout (from the system design input, not yet built): `apps/api` (NestJS + TypeORM + Postgres RLS + MCP module), `apps/web-{brand}` (thin Next.js app per brand), `apps/admin` (Vite + Ant Design 6), `packages/ui`, `packages/shared`, `packages/contracts` (Zod — single schema source).

## Invariants — never break these

1. **Stop and ask when unsure.** Ambiguity, contradiction, a missing decision, a new dependency, a destructive action or an unexplained failure → stop, explain, ask the engineer. Protocol: `.agents/rules/_shared/escalation.md`.
2. **Only implementers write code.** The main session orchestrates; reviewers, QA, the analyst and the PR manager write only their reports under `.work/`.
3. **Only the engineer installs packages.** Propose a dependency with the `dependency-vetting` skill. Never edit `pnpm-lock.yaml` or dependency sections by hand.
4. **Only `pr-manager` commits and pushes — only after the engineer approved the change.** Only the engineer merges. No force pushes, no `--no-verify`.
5. **Secrets are never read.** `.env*` (except `.env.example`) are off limits for everyone.
6. **Brand isolation is absolute.** Data of one brand is never visible to another — through the API, MCP, search, caches or logs. Rules: `.agents/rules/_shared/multitenancy.md`.
7. **Contract first.** Any API or MCP change goes contract (Zod) → backend → clients. Rules: `.agents/rules/_shared/contracts.md`.
8. **The public repo holds no private material.** `.work/` stays gitignored; committed files never quote it and never require it (read it only if present).
9. **Module docs stay true.** Changing a module's purpose, public API, contract or invariants → update its `AGENTS.md` in the same change.
10. **Complexity needs a reason.** Before adding complexity for an unlikely case, explain the failure, its probability and its cost, and wait for approval.
11. **Report honestly.** Report changes, the checks you ran with their results, and failures. Never claim a check you did not run.
12. **Clean up after yourself.** Temp files go to the system temp dir or `.work/<task>/`; stop only processes you started.

## How work flows

Entry point for any task: the `dev-workflow` skill. The main session validates the task, proposes **Lite** or **Full**; the engineer decides.

- State lives in files, because subagents start with a clean context: `tasks/NNNN-slug/` (committed: task, acceptance criteria, research) and `.work/NNNN-slug/` (private: gate, reviews, triage, QA runs, reports).
- Every brief to a subagent has five blocks: **role · input (exact files) · prohibitions · output format · size limit**.
- Every subagent answers with `Status: DONE | PARTIAL | BLOCKED` first and **also writes its full report to `.work/<task>/reports/<role>-<n>.md`** — subagent replies sometimes do not reach the main session; the main session reads the file.
- Results are checked, not trusted: a claim that drives a decision is verified against a file, a command or a test.
- Language: harness, AC and code in English; conversation with the engineer and private notes in Ukrainian.

## Delegation

Roles are defined once in `.agents/agents/<role>.md` and generated per tool:

- **Claude Code:** spawn with the Agent tool, `subagent_type: <role>` (`.claude/agents/<role>.md`, model from the role tier: deep → opus, standard → sonnet).
- **Codex:** spawn the custom agent `<role>` (`.codex/agents/<role>.toml`; model inherited from the session, `model_reasoning_effort` from the tier: deep → high, standard → medium). Codex subagents inherit the parent sandbox, so read-only roles are read-only by instruction: they must not edit anything outside their report path.

Never edit generated files; edit `.agents/agents/` and run the generator.

| Role | Tier | Writes | Does |
|---|---|---|---|
| `task-analyst` | deep | `tasks/<task>/` | acceptance criteria and phases — what and why, never where or how |
| `backend-implementer` | standard | code | `apps/api`, `packages/contracts` + unit tests |
| `frontend-implementer` | standard | code | `apps/web-*`, `apps/admin`, `packages/ui`, `packages/shared` + unit tests |
| `backend-code-reviewer` | standard | `.work/` | backend + contract review |
| `frontend-code-reviewer` | standard | `.work/` | storefront and admin review |
| `security-reviewer` | deep | `.work/` | security with focus on brand isolation and agent/MCP surface |
| `finding-verifier` | deep | `.work/` | tries to disprove one critical/high finding |
| `qa-backend-tester` | standard | `.work/` | HTTP/MCP checks against the running API |
| `qa-client-tester` | standard | `.work/` | browser checks of storefront/admin (Playwright MCP) |
| `pr-manager` | standard | git only | ignore check, branches, commits, push, PRs; never merges |

Planned roles (not defined yet): `agent-readiness-tester` (real agents through scenarios, once MCP exists); `prompt-engineer` and `llm-security-reviewer` (once LLM features for admin/storefronts are designed).

## Rules by area

Claude Code loads `.agents/rules` (via `.claude/rules`) by path; Codex does not — every session and role reads the files for its area explicitly:

| Area | Rules |
|---|---|
| everything | `_shared/escalation.md`, `_shared/code-style.md`, `_shared/multitenancy.md` |
| API / schemas | `_shared/contracts.md`, `backend/*` |
| MCP, agent-facing output, structured data | `agentic/*` |
| storefront apps and their packages | `storefront/*` |
| admin app | `admin/*` |
| dependencies | `_shared/dependencies.md` |
| git, PRs, conflicts | `_shared/git-pr.md`, `_shared/merge-conflicts.md` |

## Safety net

Permissions apply to every session and subagent: `.claude/settings.json` (deny/ask) for Claude Code, sandbox and approval policy in `.codex/config.toml` for Codex. Denied: reading/editing `.env*`, editing `pnpm-lock.yaml`, `gh pr merge`, force push, `npx` / `pnpm dlx` / `pnpx` / `npm exec`. Ask: installs, recursive deletes, git commands that discard changes, edits of `package.json` / `pnpm-workspace.yaml`.

## Module docs

Each app, package and module with non-obvious invariants keeps a short `AGENTS.md` (purpose, public API, dependencies, invariants) plus a one-line `CLAUDE.md` containing `@AGENTS.md`. Create or refresh them with the `sync-module-docs` skill.

| Module | Doc |
|---|---|
| — | none yet |
