# Roles — source of truth

One file per role. `pnpm harness:sync` generates `.claude/agents/<role>.md` and `.codex/agents/<role>.toml`; never edit those.

## Frontmatter
| Field | Values | Claude Code | Codex |
|---|---|---|---|
| `name` | kebab-case, = file name | `name` | `name` |
| `description` | one paragraph: what, when, limits | `description` | `description` |
| `tier` | `deep` \| `standard` | `model`: opus \| sonnet | `model_reasoning_effort`: high \| medium (model from session) |
| `access` | `read-only` \| `write` \| `git` \| `tasks` \| `browser` | `tools` list (`browser`: all tools, incl. Playwright MCP) | instruction only (Codex roles inherit the session sandbox) |
| `skills` | list of skill names (optional) | `skills` | named in the instructions |
| `color` | optional UI color | `color` | — |

`access`: `read-only` — reads, runs read-only commands, writes only its report under `.work/`; `write` — edits code; `git` — git/gh plus its report; `tasks` — edits only `tasks/<task>/`; `browser` — read-only plus the browser (Playwright MCP).

The body is the role's instructions, tool-neutral. Paths always point to `.agents/...`.
