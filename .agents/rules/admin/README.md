---
paths:
  - "apps/admin/**"
---

# Admin rules — stub

Filled by the system design task. Until then, only these constraints are fixed:

- Separate Vite app `apps/admin`: Ant Design 6 (light and dark themes only, no custom design), TanStack Query, own thin CRUD and RBAC layer.
- Roles are editable sets of permissions; 2FA for admins; audit log of admin actions; separate subdomain; `noindex`.
- Admins see all brands (separate DB role); lists of brand data show the brand and filter by it.
- Same five locales as storefronts; RTL via antd `ConfigProvider` direction.

Planned files: `architecture.md`, `rbac.md`, `ui.md`, `testing.md`.
Any decision these files would hold → stop and ask (`../_shared/escalation.md`).
