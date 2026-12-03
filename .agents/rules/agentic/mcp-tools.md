---
paths:
  - "apps/api/**/mcp/**"
  - "packages/contracts/**"
---

# MCP tools

The public MCP server is a module of `apps/api`: tools call the same services as REST endpoints, never a second implementation. The admin MCP server, if built, is separate (own auth, human confirmation of dangerous actions) and never mounted on the public endpoint.

## Design
- Names in `snake_case`, verb first: `search_products`, `get_product`, `create_cart`, `add_to_cart`, `update_cart_item`, `checkout`, `get_order_status`.
- Input and output schemas come from `packages/contracts` (`contracts.md`). Inputs are strict: unknown fields are rejected, every string and list has a limit.
- Tool descriptions are static text written for an agent: what the tool does, when to use it, what it returns, its limits. They never include catalog data or anything a user can change.
- One tool = one intent. Prefer structured filters (category, attributes, price range, availability, locale) over free-text parsing on our side.
- Results are compact and paginated with a cursor; never an unbounded list.
- Prices and availability in results are computed on the server at call time; they are informational — the server re-checks them at checkout URL issue and when the human opens it.

## Access and limits
- Brand from the endpoint host (`multitenancy.md`). Anonymous access to search, cart and `checkout`, rate-limited per IP, per session and per cart; cart size is capped.
- Agent keys / OAuth are optional and only raise limits or act for a customer account.
- `checkout` returns a checkout URL for a human; it never creates an order or takes payment. It honours `Idempotency-Key`.

## Errors
Structured, stable codes the agent can act on: `{ code, message, ...details }`, e.g. `OUT_OF_STOCK { sku, available }`, `VARIANT_REQUIRED { options }`, `RATE_LIMITED { retry_after }`. The message says what the agent should do next. No internals.

## Testing
Every tool has contract tests (schema in/out, limits, errors) and an isolation test (brand A's endpoint never returns brand B data).
