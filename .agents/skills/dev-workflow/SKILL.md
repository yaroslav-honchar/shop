---
name: dev-workflow
description: Entry point for any development task — validate the task, classify it, propose the Lite or Full flow to the engineer, then orchestrate analyst → implementers → gate → reviews → triage → engineer review → commit → QA → PR → close. Use whenever the engineer asks to build, change or fix something in apps/ or packages/, or to run a design task. Not for questions about the code, harness edits, or git-only chores.
---

# dev-workflow — orchestration

The main session (Claude Code or Codex) runs this skill. It orchestrates and never writes code. Every subagent gets a 5-block brief (role · input files · prohibitions · output format · size limit) and starts with a clean context, so all state lives in files: the committed task folder `tasks/<task>/` and private working material in `.work/<task>/`. How to spawn a role in each tool: root `AGENTS.md` → Delegation.

## Cost rules (every flow)
- **One session per phase.** After a phase is committed the engineer starts a new session ("task <id>, phase <N>; state in `tasks/<task>/` and `.work/<task>/`"). A long main-session context is the largest cost.
- **Briefs name AC ids and files**, not "read the whole task"; replies ≤ 30 lines unless the brief says otherwise; the full report goes to `.work/<task>/reports/`.
- **Read the report file, not only the reply** — replies sometimes arrive empty or truncated.
- **One implementer brief per phase** when the phase is small (≤ ~3 steps, one side); otherwise one brief per step.
- **Risk-based review**: the side's code reviewer always; `security-reviewer` when the diff touches inputs, routes, MCP tools, queries, auth, brand resolution, config or rendering of untrusted content; the other side's reviewer only when the contract changes; `finding-verifier` only for `critical` findings.
- **Small review triage** (≤ ~8 findings, no critical) is done by the main session from the reports; the engineer still decides every invalid / needs-decision item.
- **Gate once per phase**, not after every step.
- **QA once per task**; a retest covers only the changed AC plus a smoke set.
- **Proof by risk**: a purely visual change is proven by the gate and the engineer's look; browser runs are for logic, flows and agent-visible output.
- **Batch UI feedback** into one implementer round.

## 0. Intake
1. Take the next free number; create `tasks/<task>/task.planned.md` (`<task>` = `NNNN-short-slug`) in the format of `tasks/README.md`: Goal, Why, Scope / Out of scope. Private context (plans, ADRs in `.work/business/`, `.work/adr/`) may inform it but is never quoted.
2. Validate: is the goal clear, consistent with earlier decisions and the rules, feasible? Missing context or a contradiction → ask the engineer. Record answers in Decisions.
3. Classify and **propose** a flow; the engineer decides. Write it into `Flow:`.

| Signal | Lite | Full |
|---|---|---|
| Sides touched | one | several, or the contract changes |
| DB migration or RLS policy | no | yes |
| New dependency | no | yes |
| Risky surface (brand isolation, auth, payments, MCP, untrusted content) | no | yes |
| Size | ≤ ~5 files, one phase | more than one phase |
| Requirements | AC obvious | need clarification |

Any Full signal → propose Full.

## Full flow
1. **AC** — brief `task-analyst` → `tasks/<task>/acceptance-criteria.md` and Phases.
2. **Validate AC** — against goal and decisions; contradictions, gaps, gold-plating → engineer. The engineer approves AC and phases before implementation.
   **Dependencies** — list packages the task needs that are not installed; `dependency-vetting` for each; wait until the engineer installed them (then `pnpm audit`).
   **Branch** — brief `pr-manager` to create `<type>/<task>` from `main`. `git mv` the task file to `task.progress.md`. Never implement on `main`.
3. **Phase 0 — contract** (only if an interface changes): `backend-implementer` changes `packages/contracts` → both code reviewers review it for their side → engineer approves. Then BE and client phases.
4. **Phase N — implement step by step**: one step at a time (each with its AC ids); after each step show the engineer what changed and the checks run; wait for the go.
5. **Gate** (deterministic): run **each check separately** for every affected package — `typecheck`, `lint`, `test`, `build` as listed in the root `AGENTS.md` — plus `pnpm harness:check`. Never one combined command. A missing script → "not available"; never invent one. Record command, exit code and failing lines in `.work/<task>/phase-N/gate.md` (Lite: `.work/<task>/gate.md`). Red → back to the implementer; never review a red phase.
6. **Review after every phase** → `.work/<task>/review/phase-<N>/`: the side's code reviewer; + `security-reviewer` on a risky surface; + `finding-verifier`, one per `critical` finding (a `high` one when the engineer asks).
7. **Triage** — the implementer triages with `review-triage`. `valid` → fixed; `invalid` / `needs-decision` → the engineer, one line each. After each fix round **ask the engineer** whether to review again — no automatic loops.
8. **Engineer review** of the phase: `git diff --stat`, AC ids delivered, gate result, open triage items. Update the "Module docs" table in the root `AGENTS.md` if an implementer reported a new module doc. Draft the commit message, get approval, save to `.work/<task>/commit-msg.txt` → `pr-manager` (ignore check, then commit).
9. Next phase → step 4.
10. **Final review** of the whole task → `.work/<task>/review/final/` → same triage. Fixes go into a separate commit — never amend.
11. **QA** — unit tests are part of every phase. Then: `qa-backend-tester` when the API/MCP changed, `qa-client-tester` when a client app changed. Checklist and results in `.work/<task>/qa/run-<n>/`. Report to the engineer; the engineer validates bugs and directs fixes.
12. **Fix → retest** the affected AC + smoke set.
13. **Close in the last commit** — before the task's final commit, fill Result and `git mv task.progress.md task.done.md`; both go into that commit together with the last changes (never a separate closing commit).
14. **Engineer's manual test** → draft the PR body, approval, save to `.work/<task>/pr-body.md` → `pr-manager` opens/updates the PR → the engineer merges.

## Lite flow
Intake → `task-analyst` (short AC, no phases) → engineer approves AC → branch + `task.progress.md` → implementer (step by step when the engineer asks) → gate → one code reviewer (+ `security-reviewer` on a risky surface) → triage → engineer review → `pr-manager` → QA when behaviour changed → fixes and retest → close (Result + `task.done.md` in the last commit).

## Design tasks
A design task (system design, a module design) produces documents in `tasks/<task>/` (e.g. `design.md`) and, after approval, the rules and module docs it defines. The main session drafts with the engineer; `security-reviewer` and the relevant code reviewer review the design for gaps; the engineer approves before rules are written.

## Stop conditions (any step)
A subagent returns `BLOCKED` → relay to the engineer with options; do not redo its work yourself. `Needed: dependency` → `dependency-vetting`, wait for the install, brief again. A claim that drives a decision → verify it first. Proposed extra complexity for an unlikely case → explain failure, probability and cost to the engineer and wait.
