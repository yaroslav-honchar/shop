# 0000 Acceptance criteria

- **AC-HN-01** Given a fresh clone, when a Claude Code session starts in the repo root, then it loads the root instructions, lists the project roles and the project skills.
- **AC-HN-02** Given a fresh clone of a trusted project, when a Codex session starts in the repo root, then it loads the root instructions, the project skills and the project roles.
- **AC-HN-03** Given a role definition is edited in the shared source, when the generator runs, then the role files for both tools are updated; when the check runs without regenerating, then it fails and names the stale files.
- **AC-HN-04** Given the shared rules and skills, when either tool reads them, then they are the same files (no second copy exists).
- **AC-HN-05** Given any session, when it tries to read a secrets file, edit the lockfile, force-push or merge a PR, then the tool refuses; when it installs a package or deletes recursively, then the engineer is asked.
- **AC-HN-06** Given a commit is prepared, when untracked or staged files include secrets, logs, build output, screenshots, OS files or large binaries, then `pr-manager` stops and proposes `.gitignore` entries before committing.
- **AC-HN-07** Given the repository is public, when the harness is committed, then no private plan, ADR or task working material is part of the commit.
- **AC-HN-08** Given a Claude Code session in this repo, when it starts, then oh-my-claudecode hooks and agents are not active.
