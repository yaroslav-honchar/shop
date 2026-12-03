---
paths:
  - "apps/**"
  - "packages/**"
---

# Agent-facing output

The site must work for three kinds of agents at once: API/MCP clients, page tools (WebMCP, later) and agents that read the page like a person (accessibility tree, screenshots). Anything an agent reads is a product surface.

## Untrusted content
- Product descriptions, names from admins, and (later) reviews are untrusted text. They are sanitized of HTML, scripts and hidden text before storage or rendering.
- Sanitizing does not stop prompt injection. In MCP/API responses untrusted text is placed only in clearly named content fields, never mixed into service fields (status, codes, instructions, URLs we generate).
- Never build a tool description, an error message or a system instruction from untrusted text.

## Structured data and pages
- Semantic HTML and correct ARIA; every interactive element has an accessible name; forms have labels.
- Product pages carry JSON-LD (`ProductGroup` + `hasVariant` + `variesBy`, `Offer` with price and availability) that matches what the page and the API show at the time of rendering.
- Price and availability are in the static HTML; a change triggers on-demand revalidation; the client only refreshes.
- `sitemap.xml`, `robots.txt`, `llms.txt` and canonical URLs per brand and locale.

## Checkout URL (agent → human handoff)
- The token is unguessable, has a TTL, is bound to one brand and one agent cart, and hands the cart over once.
- Opening it requires login or registration; the agent cart stays separate from the customer's main cart; merging needs the customer's choice.
- Price and availability are re-checked when the URL is opened.

## Agent experience is tested
A change to an agent-facing surface states how an agent will see it (response, markup or structured data) and is checked by a test or a QA step.
