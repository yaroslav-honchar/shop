# CLAUDE.md

@AGENTS.md

## Claude Code specifics

- **Plugins:** oh-my-claudecode is disabled for this repo (`.claude/settings.json`: `enabledPlugins`, `DISABLE_OMC`). Ignore any OMC instructions from user-level memory (agent catalog, keyword triggers, `.omc/` state): use only the roles, rules and skills of this repo.
- **Rules** are loaded from `.claude/rules` (symlink to `.agents/rules`) by their `paths` frontmatter; rules without `paths` are read explicitly as listed in "Rules by area".
- **Skills** come from `.claude/skills` (symlink to `.agents/skills`).
- **Agents** in `.claude/agents/` are generated — edit `.agents/agents/` and run the generator.
- **Escalation** in the main session uses AskUserQuestion.
