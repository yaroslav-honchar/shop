# 0000 Base harness for Claude Code and Codex
Flow: Full

## Goal
Set up the development harness — rules, roles, skills, permissions — so that Claude Code and Codex can both run the project's task workflow from one source of truth.

## Why
Agents start with a clean context and follow written rules. One shared source avoids the drift seen when the same harness is copied per tool.

## Scope
- Root instructions (`AGENTS.md`, `CLAUDE.md`), task conventions.
- Shared and agent-facing rules; stubs for backend, storefront and admin rules.
- Roles in a tool-neutral format with a generator for Claude Code and Codex.
- Process skills: dev-workflow, review-triage, dependency-vetting, sync-module-docs, pr-workflow.
- Permissions for both tools, Playwright MCP, `.gitignore`.

## Out of scope
- System design, apps and packages (next task).
- Rules that depend on the architecture (filled after system design).
- QA run scripts and merge-conflict skill (after the first code).

## Decisions
- 2026-12-03 — Claude Code and Codex are equal; either can orchestrate.
- 2026-12-03 — `.agents/` is the single source: rules and skills linked, agents generated.
- 2026-12-03 — Codex roles inherit the session model; only reasoning effort follows the role tier.
- 2026-12-03 — Harness and AC in English; conversation and private notes in Ukrainian.
- 2026-12-03 — Plans, ADRs and business notes stay private in `.work/`; the repository will be public.
- 2026-12-03 — oh-my-claudecode is disabled for this repository in both Claude Code and Codex.
- 2026-12-03 — The empty pnpm lockfile is committed.
- 2026-12-03 — Before every commit `pr-manager` checks for files that should be ignored.

## Open questions
- none

## Result
- Delivered AC-HN-01 … AC-HN-08.
- Claude Code: a headless session sees the 10 project roles, the 5 project skills and the always-on rules; no oh-my-claudecode agents, skills or hook injections.
- Codex (trusted project): loads `AGENTS.md`, the 5 project skills and the 10 project roles; oh-my-claudecode disabled; exec policy decisions checked with `codex execpolicy check`.
- `pnpm harness:check` passes and detects drift of generated agents.
- Known limitations: Codex exec policy matches command prefixes only (a flag at the end of a command is not caught; role instructions cover it). Rules for backend, storefront and admin are stubs until the system design task.
