# Security Documentation

Security controls, compliance patterns, and operational guidance for Khanect OMNI.

## Overview

This folder contains security-focused documentation covering:

- **OpenFGA** authorization model and deployment
- **Tenant isolation** across web, backend, and database layers
- **Secret management** for all environments
- **Replay protection** for JWT tokens
- **Auth configuration** hardening

---

## Use This When

| Situation | Start Here |
|-----------|------------|
| Configuring auth security settings | [`auth-configuration.md`](./auth-configuration.md) |
| Understanding tenant isolation | [`tenant-isolation.md`](./tenant-isolation.md) |
| Managing secrets and env vars | [`SECRET-MANAGEMENT.md`](./SECRET-MANAGEMENT.md) |
| Implementing replay protection | [`replay-protection.md`](./replay-protection.md) |
| Preparing OpenFGA for deployment | [`openfga-coverage-preflight.md`](./openfga-coverage-preflight.md) |
| Running OpenFGA shadow smoke tests | [`openfga-shadow-smoke-checklist.md`](./openfga-shadow-smoke-checklist.md) |

---

## Document Map

| File | Purpose |
|------|---------|
| `auth-configuration.md` | Auth configuration hardening for web, mobile, and backend |
| `tenant-isolation.md` | Multi-tenant isolation at app, backend, and RLS layers |
| `SECRET-MANAGEMENT.md` | Secret management across local dev, CI/CD, and production |
| `replay-protection.md` | JWT replay protection strategy and implementation |
| `openfga-coverage-preflight.md` | OpenFGA deployment prerequisites and coverage checks |
| `openfga-shadow-smoke-checklist.md` | 24-hour shadow window operational checklist |

---

## Security Best Practices

### Tenant Isolation
- Always enforce tenant scoping at the application layer
- RLS is the final barrier, not the primary defense
- Never trust client-supplied tenant headers

### Secrets Management
- Use `.env.local` for local development (gitignored)
- GitHub Secrets for CI/CD workflows
- Kubernetes Secrets for DOKS runtime
- Never commit secrets to the repository

### JWT Security
- Short token lifetimes (first line of defense)
- `jti` claim tracking for replay detection
- Validate signatures and claims server-side only

### OpenFGA Status 🔄

> **DEPLOYED in `shadow` mode** (as of 2026-04-23)
> 
> OpenFGA server is running in `auth` namespace (2 replicas). Production store (`01KMAFXRDVDKGQAP3VQT11STQD`) has model v1.1 published (24 types). Runtime env vars are rolled out in `apps-production`. Enforcement mode is `shadow` — all decisions logged but not enforced. Blocked on operator review of shadow logs before flipping to `enforce`. See [`openfga-coverage-preflight.md`](./openfga-coverage-preflight.md) for rollout prerequisites.

---

## Quick Links

### Related Documentation

- [`docs/auth/`](../auth/) — Authentication flows and troubleshooting
- [`config/openfga/`](../../config/openfga/) — Authorization model and tuple definitions
- [`docs/architecture/agents/`](../architecture/agents/) — Agent security and compliance

### Code Anchors

| Component | Location |
|-----------|----------|
| Web tenant middleware | `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` |
| Backend auth verifier | `services/backend/auth/verifier.go` |
| Replay cache | `services/backend/security/jwt/replay.go` |
| OpenFGA model | `config/openfga/authorization-model.fga` |

---

## Status

**Last Updated**: 2026-04-23

- ✅ Tenant isolation: Implemented across all layers
- ✅ Replay protection: Active in backend verifier
- ✅ Secret management: Documented and enforced
- 🔄 OpenFGA: Deployed in `shadow` mode (blocked on operator review before `enforce`)
