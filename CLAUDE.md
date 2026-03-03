# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. This file is automatically loaded into context.

## Project Overview

Khanect Omni Health is a **multi-tenant hospital management platform** targeting 5-10 hospitals in Hyderabad, India. Polyglot monorepo: TypeScript (frontend + mobile), Go (backend), Python (AI).

**Detailed docs:** `.planning/codebase/` — ARCHITECTURE.md, STACK.md, STRUCTURE.md, CONVENTIONS.md, TESTING.md, INTEGRATIONS.md, CONCERNS.md

## Current Status (2026-03-03)

### Completed
- **P1:** Baseline tests fixed (349 tests green)
- **P2:** pnpm + Nx workspace, tRPC at `/api/trpc`, `packages/api-client`, Go stabilization
- **P3:** AI runtime (Agno + MCP + tools + knowledge + Retell voice)
- **P4:** Mobile offline-first (WatermelonDB + sync workers + conflict resolution)
- **P5 local:** Encore per-service migrations, Redis refactor (ioredis/go-redis), job queue (SKIP LOCKED)
- **P6:** GitHub Actions CI/CD (ci + staging + production), Mobile EAS build profiles
- **P7:** Web authorization hardening with centralized role capabilities and OpenFGA RBAC + ABAC checks (patient/upload/schedule)

### Remaining Work

#### 5.1 — Self-hosted Supabase on DOKS BLR1 (requires DigitalOcean credentials)
- Helm chart / K8s manifests in `infra/k8s/base/supabase/`
- BLR1 region for DPDP Act compliance
- PostgreSQL 16, GoTrue Auth, Storage, Realtime
- Data migration from Supabase Cloud -> self-hosted
- Backup pipeline to DO Spaces BLR1

#### 6.3 — Mobile EAS submit credentials (scaffolded, needs accounts)
- Apple: `appleId`, `ascAppId`, `appleTeamId` in `eas.json`
- Android: `serviceAccountKeyPath` (Google Play service account)

#### 7.1 - OpenFGA rollout completion
- OpenFGA adapter and auth wiring are in place in web handlers
- `OPENFGA_ENFORCEMENT_MODE` supports `disabled`, `shadow`, `enforce`
- Production rollout still requires store/model tuple strategy validation before full `enforce`

#### Known tech debt
- `services/backend/jobs/` — no test files
- Mobile tRPC clients — `createTRPCProxyClient<any>` (untyped)
- Root `package.json` — some scripts still reference `bun run --filter`
- Non-blocking lint/build warnings across targets
- Legacy bridge: 27 route keys in `forwardToLegacyApi()` to collapse eventually
- OpenFGA model and tuple lifecycle are not yet automated in infra/deploy pipelines

## Commands

```bash
# Development
pnpm nx run web:dev                              # Web app
pnpm nx run mobile-patient:dev                   # Patient mobile
pnpm nx run mobile-staff:dev                     # Staff mobile
cd services/backend && encore run                # Go backend
cd services/ai && uvicorn app.main:app --reload  # AI service

# Strict gate (full verification)
pnpm nx run-many -t lint,typecheck,test,build --all

# Go
cd services/backend && go test ./...

# Python
cd services/ai && pytest
```

## Hard Rules

### Compliance
- **DPDP Act 2023:** All patient data must stay in India (DigitalOcean BLR1)
- **ABDM:** Health data exchange via ABHA IDs, consent management, FHIR R4
- **Multi-tenant:** Hospital-level RLS isolation, never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs

### What NOT to Do
- Never bypass tenant isolation — all queries MUST go through RLS
- Never expose internal error details to clients — use SafeMessage pattern
- Never store secrets in code — use environment variables
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
- Never introduce new public `/api/v1/*` routes — all traffic goes through `/api/trpc`
- pnpm + Nx are the active toolchain — do not use Bun
