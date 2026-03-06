# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. Automatically loaded into context.

## Project Overview

Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface.

**Codebase docs:** `.planning/codebase/` - `ARCHITECTURE.md`, `STACK.md`, `STRUCTURE.md`, `CONVENTIONS.md`, `TESTING.md`, `INTEGRATIONS.md`, `CONCERNS.md`

**UI reference docs:** `docs/reference/README.md`
- `01-color-and-theme/`
- `02-spacing-and-layout/`
- `03-typography-and-data-display/`
- `04-components-and-patterns/`
- `05-motion-and-interaction/`
- `06-implementation-and-audit/`
- `07-screen-specifications/`

**Operational docs:** `docs/auth/`, `docs/security/`

## Architecture

```text
Client (web/mobile) -> /api/trpc -> tRPC routers -> service modules (lib/) -> Supabase + Go backend
                                      \
                                       -> /api/ai/* compatibility endpoints on the Go agent service
```

- **Web:** Next.js 16 dashboard (`apps/web/`)
- **Mobile:** Expo/React Native - patient (`apps/mobile-patient/`) + staff (`apps/mobile-staff/`)
- **Backend:** Go modular monolith with Encore.go (`services/backend/`)
- **AI:** Go `agent` service inside the Encore backend (`services/backend/agent/`)
- **Database:** PostgreSQL via Supabase Cloud (not yet self-hosted)

### Key file locations

| What | Where |
|---|---|
| tRPC routers | `apps/web/src/server/trpc/routers/{schedule,mobile,abdm}.ts` |
| tRPC context | `apps/web/src/server/trpc/context.ts` - provides `supabase`, `userId`, `tenantId`, `role`, `patientId` |
| Service modules | `apps/web/src/lib/{mobile/*,schedule/*,abdm/*,compliance/*}` |
| OpenFGA auth | `apps/web/src/lib/auth/openfga.ts` - `authorizeAccess()` |
| Role capabilities | `apps/web/src/lib/auth/role-capabilities.ts` - role sets + guards |
| Input schemas | `packages/api-client/src/schemas.ts` - Zod schemas for all tRPC procedures |
| Shared package | `packages/shared/` - validators, env loaders |
| Agent service | `services/backend/agent/` |
| DB migrations | `supabase/migrations/` |
| UI reference docs | `docs/reference/` |

## Current State (2026-03-06)

Priorities 1-7 complete. The Go `agent` service now serves Retell-compatible `/api/ai/*` endpoints from the Encore backend.

### Remaining work
- **5.1:** Self-hosted Supabase on DOKS BLR1 (blocked on DigitalOcean credentials)
- **6.3:** Mobile EAS submit credentials (needs Apple/Google accounts)
- **7.1:** OpenFGA staging `enforce` rehearsal and production cutover decision

### Known tech debt
- Non-blocking lint/build warnings across targets
- OpenFGA publish and tuple sync are still manual even though the repo now owns `config/openfga/` artifacts and a release preflight
- Some live routes remain intentionally outside the OpenFGA surface (`mobile.upload.status`, schedule list endpoints), while patient self-read/edit is intentionally out of the active route surface, so docs and rollout checks must stay precise
- The first staging `enforce` attempt should follow `docs/security/openfga-enforce-staging-runbook.md`, not ad hoc interpretation of older parity notes
- `packages/api-client` currently validates the shared mobile contract through typecheck/build and downstream app tests, but it still lacks dedicated runtime unit coverage

## Commands

```bash
# Development
pnpm nx run web:dev                              # Web app
pnpm nx run mobile-patient:dev                   # Patient mobile
pnpm nx run mobile-staff:dev                     # Staff mobile
cd services/backend && encore run                # Go backend + AI agent APIs

# Strict gate (full verification)
pnpm nx run-many -t lint,typecheck,test,build --all

# Release readiness (report or fail on blocked prereqs)
pnpm run preflight:release
pnpm run preflight:release:strict

# Go
cd services/backend && go test ./...
```

### Test expectations
- **web, mobile-patient, mobile-staff:** Should pass clean
- **shared script tests:** Should pass clean, including the env-loader and release-readiness suites

## Conventions

- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx - do not use Bun
- **API:** App traffic goes through `/api/trpc`; AI compatibility and Retell endpoints are exposed from Go under `/api/ai/*`
- **Auth flow:** Edge middleware parses JWT -> tRPC context resolves user -> `roleProcedure` gates -> service module runs `authorizeAccess()` for fine-grained checks
- **OpenFGA modes:** `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce`
- **Release preflight:** `pnpm run preflight:release` reports repo-owned OpenFGA/mobile release blockers without requiring secrets in git
- **Docs usage:** Use `docs/reference/` for UI and design-system work, `.planning/codebase/` for architecture, `docs/auth/` and `docs/security/` for operational concerns

## Hard Rules

### Compliance
- **DPDP Act 2023:** All patient data must stay in India (DigitalOcean BLR1)
- **ABDM:** Health data exchange via ABHA IDs, consent management, FHIR R4
- **Multi-tenant:** Hospital-level RLS isolation, never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs

### What NOT to Do
- Never bypass tenant isolation - all queries MUST go through RLS
- Never expose internal error details to clients - use SafeMessage pattern
- Never store secrets in code - use environment variables
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
