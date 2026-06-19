# Documentation

One table. Every doc. Graphify for live code navigation.

| Need | Open | For |
|------|------|-----|
| **Live code map** | [`graphify-navigation.md`](./graphify-navigation.md) | Both |
| New developer setup | [`00-start/onboarding.md`](./00-start/onboarding.md) | Human |
| System architecture | [`10-system/architecture.md`](./10-system/architecture.md) | Both |
| Auth / OpenFGA / security | [`10-system/auth-and-security.md`](./10-system/auth-and-security.md) | Both |
| API endpoints | [`10-system/api.md`](./10-system/api.md) | Both |
| Database / RLS | [`10-system/database.md`](./10-system/database.md) | Both |
| Design tokens / shell | [`20-design/index.md`](./20-design/index.md) | Both |
| Data fetching | [`20-design/data-fetching.md`](./20-design/data-fetching.md) | Both |
| Screen UX contracts | [`20-design/screen-*.md`](./20-design/) | Both |
| Mobile | [`20-design/mobile.md`](./20-design/mobile.md) | Both |
| Ops runbooks | [`30-runbooks/`](./30-runbooks/) | Human |
| Active plans | [`40-plans/README.md`](./40-plans/README.md) | Both |
| Historical | [`_archive/README.md`](./_archive/README.md) | Human |

## Graphify First

For route inventories, file relationships, and architecture questions:

```bash
graphify query "how does authentication work"
graphify explain "DataLayerRuntime"
```

See [`graphify-navigation.md`](./graphify-navigation.md) for query recipes. Human docs hold **normative rules**, **UX intent**, and **ops procedures** — not duplicate file trees.

## Folder Guide

| Folder | Purpose |
|--------|---------|
| `00-start/` | Onboarding |
| `10-system/` | Architecture, auth, API, database |
| `security/` | Security audit notes |
| `20-design/` | Design system, UX contracts, patterns |
| `30-runbooks/` | Deployment, voice, troubleshooting |
| `40-plans/` | Active implementation plans |
| `_archive/` | Completed plans, audits, historical docs |

*Reorganized 2026-06 — graphify replaces `docs/reference/` inventories; ~23k → ~8k lines target.*