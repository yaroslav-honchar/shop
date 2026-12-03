---
paths:
  - "apps/api/**"
---

# Backend rules — stub

Filled by the system design task. Until then, only these constraints are fixed (from accepted decisions):

- NestJS in `apps/api` only; server business logic never moves to `packages`.
- TypeORM 1.x; PostgreSQL with row-level security for brand isolation (`../_shared/multitenancy.md`).
- Interfaces from Zod schemas in `packages/contracts`; OpenAPI generated from them (`../_shared/contracts.md`).
- MCP is a module of `apps/api` (`../agentic/mcp-tools.md`).
- Side effects (search reindex, page revalidation, emails, audit log) go through one outbox in Postgres; no Redis at the start.
- Money, ids, time conventions: `../_shared/code-style.md`.
- Stripe webhooks are the source of truth for payment status; events are deduplicated.

Planned files: `architecture.md`, `db.md` (migrations, RLS roles, policies), `errors-logging.md`, `security.md`, `testing.md`.
Any decision these files would hold → stop and ask (`../_shared/escalation.md`).
