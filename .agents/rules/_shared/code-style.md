---
paths:
  - "apps/**"
  - "packages/**"
---

# Code style (TypeScript)

- **Validate unknown input once, at the boundary that receives it** (HTTP request, MCP tool input, webhook, URL params, env, search engine response). Pass typed values inward; do not re-check what a schema or type already guarantees.
- **Types:** never `any`. Rely on inference; explicit types on exports and where inference is unclear. API and MCP data types come from `packages/contracts` (`z.infer`), never re-declared.
- **Functions:** the main function reads as the success path; validation and details in helpers below it. Extract a helper only when it is reused or names a real concept.
- **Control flow:** `const` by default; early return or a ternary instead of `else` and reassignment. `map` / `filter` / `flatMap` for transformations; `for…of` for sequential `await` or an early exit.
- **Errors:** catch only where you handle the error — retry, clean up, map to an API error, or contain an optional UI part. Everything else propagates to the central handler / error boundary. No empty `catch {}`.
- **Imports:** no renamed imports; no `import * as` for project modules; across modules import only the public entry point.
- **Naming:** names say what a thing is or does, no abbreviations; booleans read as questions (`is…`, `has…`, `can…`). Entity first in exported names: `PRODUCT_MAX_TITLE_LENGTH`, `productCreateInputSchema`, `ProductCreateInput`.
- **No library names in our names** — name a file or class by its role.
- **No duplicated literals or lists:** defaults and enum members are named constants; field lists are derived from the schema.
- **Money, ids, time:** money as integer minor units + currency code (never float); external ids prefixed (`prod_…`); time as UTC `timestamptz` / ISO strings.
- **Text for people is never hard-coded** in client apps: it goes through i18n (five locales, RTL included).
- **Comments:** only for constraints the code does not make clear. No commented-out code; remove code your change made unused.
- **Shared only when shared:** move code into `packages/*` only when at least two consumers use it now. Server business logic never moves to `packages`.
- **Size:** a file holds one concept; split when it does two unrelated jobs, not by line count.
