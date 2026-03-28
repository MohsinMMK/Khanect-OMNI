# Phase 34: Production Deploy - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-29
**Phase:** 34-production-deploy
**Areas discussed:** Build Strategy, Environment Management, Domain Strategy

---

## Build Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Static Export (SSG) | Build to static files, CDN-served | |
| SSR on Kubernetes | Containerized Node.js on DOKS | ✓ |
| Hybrid (SSG+SSR) | Static auth pages, dynamic app | |

**User's choice:** SSR on Kubernetes
**Follow-up:** Node.js serving strategy → Vinxi (TanStack Start default)
**Notes:** Matches existing web deployment pattern, full SSR support for data-heavy dashboards

---

## Environment Management

| Option | Description | Selected |
|--------|-------------|----------|
| Build-time injection | NEXT_PUBLIC_* baked at build | |
| Runtime via ConfigMap | Env vars mounted at pod startup | |
| Hybrid | Public at build, secrets at runtime | |
| DPDP-strict (all runtime) | Everything runtime-injected | ✓ |

**User's choice:** DPDP-strict (all runtime)
**Notes:** Maximum compliance for healthcare data. All env vars via K8s ConfigMaps/Secrets at pod startup.

---

## Domain Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Subdomain during transition | vite.omni.khanect.com parallel | |
| Direct cutover | Replace at omni.khanect.com | ✓ |
| Path-based | omni.khanect.com/v2/ | |

**User's choice:** Direct cutover
**Follow-up:** Pre-cutover validation → Internal staging validation
**Notes:** Higher risk but simpler operational model. Staging gate provides safety.

---

## Claude's Discretion

The following areas were deferred to Claude's discretion during planning:
- Specific Docker base image (Node 20 LTS vs 22)
- Health check endpoint implementation
- Resource limits/requests tuning
- Liveness/readiness probe configuration

## Deferred Ideas

None captured during this discussion.

---

*Discussion completed: 2026-03-29*
*Next step: /gsd:plan-phase 34*
