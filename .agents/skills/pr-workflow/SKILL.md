---
name: pr-workflow
description: For pr-manager after the engineer approved a change — run the ignore check, create the task branch, commit the approved files with the approved message, push, create or update the GitHub pull request, report CI and conflicts. Never merges.
---

# pr-workflow

Rules: `.agents/rules/_shared/git-pr.md`. Preconditions: the engineer approved the change. The main session saved the approved commit message (and PR body) to `.work/<task>/commit-msg.txt` / `.work/<task>/pr-body.md`; the brief points to them. Missing or unapproved text → `Status: BLOCKED` — `pr-manager` cannot ask the engineer itself.

## Ignore check (before every commit, including the first)
1. `git status --short --untracked-files=all` and `git diff --stat`.
2. Flag every path that matches the list in `git-pr.md` (secrets, `.work/` or other private material, generated output, logs, dumps, screenshots, OS/editor files, binaries > 1 MB — `find <path> -size +1M`), plus files not in the brief.
3. Search staged text for obvious secrets: `git diff --cached -U0 | grep -nE '(sk_(live|test)_|-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|password[[:space:]]*=)'` (after staging, before committing).
4. Anything flagged → `Status: BLOCKED`, list each file with a proposed `.gitignore` entry (or "remove from brief"). The engineer decides; the main session updates `.gitignore`.

## Create the task branch (before implementation)
On `main`: `git switch -c <type>/<task>` — uncommitted files carry over. Do not pull, stash or reset. Branch exists, not on `main`, or `main` behind `origin/main` → report and stop. No remote yet → create the branch locally and say so.

## Commit
1. Ignore check clean.
2. On the task branch from the brief; on `main` → `BLOCKED` (exception: the harness bootstrap commit, when the brief says so explicitly).
3. `git add <exact files>` — never `-A` / `.`.
4. `git diff --staged --stat` once more, then `git commit -F .work/<task>/commit-msg.txt`.
5. Hooks fail → report the output. Never `--no-verify`.

## Push and PR
1. `git push -u origin <branch>` (never force). No remote → report "not pushed: no remote".
2. `gh pr create --title "<approved title>" --body-file .work/<task>/pr-body.md`, or `gh pr edit --body-file …`.

## CI — check once, do not wait
`gh pr checks <n>` once. Pending → report and stop. Failure → job, failing step, relevant log lines (`gh run view <id> --log-failed`). Do not fix code.

## Conflicts with the base branch
Update only with `git fetch origin && git merge origin/main` — never rebase. Trivial conflicts only (`merge-conflicts.md`); anything else → `BLOCKED` with the analysis. The merge commit is made only when a new brief says the engineer approved the resolution.

Merging the PR is the engineer's — `gh pr merge` is denied.
