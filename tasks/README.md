# Tasks

Each development task has a committed folder here: what is needed, why, how to check the result, and the decisions taken. The repository is public — write for an outside reader and never quote private material from `.work/`.

## Folder

`tasks/NNNN-short-slug/` — `NNNN` is the next free four-digit number (`0000` is the harness). `NNNN-short-slug` is the task id (`<task>`), used in branch names and in `.work/<task>/`. Numbers are never reused.

| File | Written by | Holds |
|---|---|---|
| `task.<status>.md` | main session | goal, why, scope, flow, phases, decisions, result |
| `acceptance-criteria.md` | `task-analyst` | acceptance criteria (Given / When / Then) |
| `research.md` | main session / any role asked | findings that shaped decisions (optional) |
| other `*.md` | as the task needs | e.g. `design.md` for a design task |

### Status in the file name

`task.planned.md` → `task.progress.md` → `task.done.md`; `task.blocked.md` while waiting on something outside the task. Change the status with `git mv` so history is kept. Exactly one `task.*.md` per folder.

## `task.<status>.md` sections

```
# <NNNN> <title>
Flow: Lite | Full            — chosen by the engineer
## Goal                      — the user problem and the outcome, 1–3 sentences
## Why
## Scope / Out of scope
## Phases                    — Full flow only: behaviour per phase and the AC IDs it delivers, not files
## Decisions                 — dated, one line each: what the engineer decided and why
## Open questions
## Result                    — filled at the end: delivered AC, QA verdict, known limitations
```

## `acceptance-criteria.md`

IDs by area: `AC-BE-NN` (API, data), `AC-SF-NN` (storefront), `AC-ADM-NN` (admin), `AC-AG-NN` (agent-facing: MCP, structured data, checkout URL), `AC-HN-NN` (harness / tooling). One observable behaviour per AC, Given / When / Then. No file names, functions or libraries.

## Private working material — `.work/<task>/` (gitignored)

Same task id, temporary data only — never copies of committed files:

```
.work/<task>/
  gate.md | phase-N/gate.md     each check, exit code, failing lines
  review/<phase-N|final>/       review reports, verify-<id>.md, triage.md
  qa/run-N/                     QA checklist, results, evidence, screenshots
  reports/<role>-<n>.md         full subagent reports
  commit-msg.txt, pr-body.md    texts approved by the engineer
  notes.md                      scratch notes
```

Outside tasks: `.work/business/` (ideas, plans, feature decomposition — the source of future tasks), `.work/adr/` (architecture decisions with reasons).

## Close a task

Before the task's last commit: fill Result and `git mv task.progress.md task.done.md`, so the closing goes into that commit together with the last changes — never a separate closing commit. Do not delete completed tasks.
