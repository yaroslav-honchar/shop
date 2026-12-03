---
paths:
  - "apps/web-*/**"
  - "packages/ui/**"
  - "packages/shared/**"
---

# Storefront rules — stub

Filled by the system design task. Until then, only these constraints are fixed:

- One thin Next.js App Router app per brand (`apps/web-{brand}`): routing, layout, theme, component overrides. Business logic in a brand app is a defect; shared client code lives in `packages`.
- UI: Radix Primitives + Tailwind; design tokens as CSS variables; one own design system for all brands; no shadcn/ui.
- Catalog and product pages: SSG/ISR with price and availability in static HTML (`../agentic/agent-output.md`).
- Locales `en`, `uk`, `he` (RTL), `zh-Hans`, `zh-Hant`: logical Tailwind utilities only (`ms-`/`me-`/`start-`/`end-`), Radix `DirectionProvider`.
- Search goes through `apps/api`, never to the search engine directly.
- Brand identity: publishable key per brand; secret server key only in server-only modules.

Planned files: `architecture.md`, `server-client.md`, `ui.md`, `i18n.md`, `seo.md`, `testing.md`.
Any decision these files would hold → stop and ask (`../_shared/escalation.md`).
