# Multitenancy — brand isolation

A brand is a tenant: its own domain, theme, prices, customers, carts and orders. Data of one brand is never visible to, or changeable by, another brand. This rule applies to every layer and every role.

## Data classes
Every table, cache, index and queue message belongs to exactly one class — decided in the design, recorded in the module doc:

| Class | Examples | Isolation |
|---|---|---|
| global | catalog (products, variants, categories, attributes), stock, admins | no brand column; admin-only writes |
| brand-linked | product visibility per brand, prices (variant × brand × currency) | brand column; storefront reads only its brand's rows |
| brand-scoped | customers, carts, agent carts, orders, checkout tokens | brand column, never read across brands |

## How the brand is known
- The **server** resolves the brand from the request host. Nothing else decides it.
- A publishable brand key from a storefront client must match the host; a customer token's `brand_id` must match it — mismatch → 403. SSR/ISR calls use the brand's secret server key.
- MCP: the brand comes from the host of the MCP endpoint.
- Background jobs carry the brand explicitly in the job payload; a job without a brand for brand data is a bug.

## Guarantees
- Postgres row-level security is the primary guarantee; repository filters are a second layer, never the only one.
- The app connects with a role that cannot bypass RLS; the admin app uses its own role. Brand context is set per request inside a transaction (`SET LOCAL`), never per connection.
- Customer identity is unique per brand (`brand_id`, email). The same person in two brands is two accounts.
- Every cache key (ISR, CDN, search, rate limiter, idempotency) includes the brand.
- Logs and errors never print another brand's data; error messages do not reveal whether a resource exists in another brand (404, not 403, for brand-scoped lookups).

## Tests
Any change that adds or touches brand data adds an isolation test: acting as brand A never reads or changes brand B data. A change to DB roles or policies adds a test that the app role cannot bypass RLS.

## Stop and ask
New table without a data class, a cross-brand query outside the admin app, a cache or index without the brand in its key, or any need to bypass RLS.
