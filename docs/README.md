# Documentation

One table. Every live doc. Graphify for live code navigation.

| Need | Open | For |
|------|------|-----|
| **Live code map** | [`graphify.md`](./graphify.md) | Both |
| New developer setup | [`00-start/onboarding.md`](./00-start/onboarding.md) | Human |
| System architecture | [`10-system/architecture.md`](./10-system/architecture.md) | Both |
| Auth / OpenFGA / security | [`10-system/auth-and-security.md`](./10-system/auth-and-security.md) | Both |
| API endpoints | [`10-system/api.md`](./10-system/api.md) | Both |
| Database / RLS | [`10-system/database.md`](./10-system/database.md) | Both |
| Design map | [`20-design/README.md`](./20-design/README.md) | Both |
| Data fetching | [`20-design/data-fetching.md`](./20-design/data-fetching.md) | Both |
| Screen UX contracts | [`20-design/screen-*.md`](./20-design/) | Both |
| Mobile | [`20-design/mobile.md`](./20-design/mobile.md) | Both |
| Ops runbooks | [`30-runbooks/`](./30-runbooks/) | Human |
| Active plans | [`40-plans/README.md`](./40-plans/README.md) | Both |
| Security findings | [`security/security-findings.md`](./security/security-findings.md) | Both |
| Historical | `git log` / `graphify query` | Human |

## Graphify First

For route inventories, file relationships, and architecture questions:

```bash
graphify query "how does authentication work"
graphify explain "DataLayerRuntime"
```

See [`graphify.md`](./graphify.md) for query recipes. Human docs hold **normative rules**, **UX intent**, and **ops procedures** — not duplicate file trees.

## Folder Guide

| Folder | Purpose |
|--------|---------|
| `00-start/` | Onboarding |
| `10-system/` | Architecture, auth, API, database |
| `security/` | Security audit notes (BYPASSRLS, PHI scrub) |
| `20-design/` | Design system map, UX contracts, data-fetching |
| `30-runbooks/` | Deployment, voice, ABDM, mobile e2e, troubleshooting |
| `40-plans/` | Active implementation plans |
| `openapi/` | Generated OpenAPI (mobile service; regenerate, do not hand-edit) |

Design tokens and shell rules: root **`AGENTS.md`** § Design System (source of truth).

*Docs map refreshed 2026-07-16 — dead index links and empty archive/mobile stubs removed.*
