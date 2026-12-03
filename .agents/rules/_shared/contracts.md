---
paths:
  - "packages/contracts/**"
  - "apps/api/**"
---

# Contracts — contract first

`packages/contracts` (Zod) is the single source of truth for every external interface: the REST API (OpenAPI is generated from it), MCP tool inputs and outputs, webhook payloads we accept. No hand-written duplicate DTOs on either side.

- **Order of any interface change:** contract → backend → clients (storefront packages, admin, MCP). A cross-side task starts with a contract phase that both code reviewers approve.
- Types come from `z.infer` — never hand-written duplicates. Names follow "entity first" (`code-style.md`).
- Inputs are validated by the contract at the boundary; output validation stays on.
- **Errors** have one stable, machine-readable shape: a `code` string plus typed details (e.g. `{ code: "OUT_OF_STOCK", sku, available }`). No stack traces, SQL or paths in responses.
- Dates are ISO strings; money is `{ amount: <integer minor units>, currency: <ISO 4217> }`; ids are prefixed strings.
- Entities reference each other by id, never by a copy of the other entity's fields. Snapshots (order lines) are the documented exception.
- Every brand-scoped resource is resolved within the request brand (`multitenancy.md`); the contract never accepts a `brand_id` from a client body.
- A breaking change (removed field, narrowed type, renamed route or tool) needs the engineer's approval and all consumers updated in the same task.
- Update `packages/contracts/AGENTS.md` when routes, tools or schemas change.

Detailed layout of the package is defined by the system design task.
