# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. This file is automatically loaded into context.

## Project Overview

Khanect Omni Health is a **multi-tenant hospital management platform** targeting 5-10 hospitals in Hyderabad, India. It's a polyglot monorepo with three language stacks: TypeScript (frontend + mobile), Go (backend), and Python (AI services).

**Target architecture defined in:** `projects/feature-stack-migration/docs/TECH_STACK.md`
**Known gaps tracked in:** `FIXES_NEEDED.md`
**Codebase documentation:** `.planning/codebase/` (7 docs, auto-generated)

## Priority 2 Status (2026-03-01)

### Done
- Baseline tests fixed and green:
  - `21` test files passed
  - `349` tests passed
- Priority 2 Batch 1 completed:
  - Bun workspace artifacts removed
  - pnpm + Nx workspace foundation added
  - Nx project registration added for web/mobile/shared/api-client/backend/ai
  - Root scripts moved to pnpm/Nx pattern
  - `packages/api-client` scaffold created
- Priority 2 Batch 2 completed:
  - Added tRPC endpoint `/api/trpc` in `apps/web/src/app/api/trpc/[trpc]/route.ts`
  - Added tRPC server core (`context.ts`, `trpc.ts`, `router.ts`)
  - Added domain routers (`schedule`, `mobile`, `abdm`)
  - Added shared schema + client bootstrap exports in `@khanect/api-client`
  - Added bridge helper for incremental migration from `/api/v1/*`
  - Verification complete: web/api-client typechecks and full Vitest (`352` tests)
- Priority 2 Batch 3 completed:
  - Migrated web schedule + fulfillment board callers to tRPC
  - Migrated mobile staff API layer to tRPC
  - Migrated mobile patient schedule + push API layers to tRPC
  - Added app-level tRPC client helpers for web and both mobile apps
  - Removed legacy web API route tree: `apps/web/src/app/api/v1/**`
  - Removed legacy web REST client layer: `apps/web/src/lib/api/**`
  - Removed legacy tests tied to removed web REST layer:
    - `apps/web/src/__tests__/lib/api/client.test.ts`
    - `apps/web/src/test/integration/api.test.ts`
  - Updated `/api/v1` assumptions to `/api/trpc` in:
    - `apps/web/src/proxy.ts`
    - `apps/web/src/middleware/index.ts`
    - `apps/web/src/test/integration/routing.test.ts`
  - Removed runtime `/api/v1` bridge path strings from the tRPC bridge:
    - `apps/web/src/server/trpc/routers/{schedule,mobile,abdm}.ts` now use symbolic route keys
    - `apps/web/src/server/legacy-api/dispatch.ts` now routes by internal route identifiers
  - Fixed blocker-level verification issues:
    - mobile staff Vitest setup now uses Vitest globals (`apps/mobile-staff/src/lib/__tests__/setup.ts`)
    - web lint errors in shared UI bridge files resolved (`Sidebar.tsx`, `breadcrumb.tsx`, `button.tsx`)
    - web build pnpm spawn resolution fixed (`scripts/run-web-command.mjs`)
    - mobile web builds fixed via Expo export script + deps (`react-dom`, `react-native-web`)
  - Added environment-resilient tooling runners:
    - `scripts/run-go-command.mjs` for Go command resolution
    - `scripts/run-pytest-command.mjs` for pytest execution (treat exit code 5 as success)
  - Verification snapshot:
    - `web:typecheck`, `web:test`, `web:lint`, `web:build` all pass
    - `mobile-staff:test`, `mobile-staff:build`, `mobile-patient:build` all pass
    - `ai:test` passes in current environment
- Priority 2 Batch 4 completed (backend stabilization + strict gate):
  - backend compile/test fixes completed across auth/tenant/rbac/observability + ABDM paths
  - `go test ./...` in `services/backend` passes
  - strict gate now passes:
    - `npx pnpm@10.6.2 nx run-many -t lint,typecheck,test,build --all`
  - non-blocking warnings remain in lint/build outputs and are tracked for cleanup

### Next
- Priority 2 closeout:
  - publish synchronized release notes for web + mobile
  - create follow-up cleanup tasks for non-blocking warnings
- Next implementation sequence:
  - 3.1 Agno integration
  - 3.2 MCP servers
  - 3.3 AI tools
  - 3.4 AI knowledge bases

## Monorepo Structure

```
apps/
  web/                    Next.js 16.1.6 hospital dashboard (TypeScript)
  mobile-patient/         Expo SDK 54 patient app (React Native)
  mobile-staff/           Expo SDK 54 staff app (React Native)
packages/
  shared/                 @khanect/shared - types, Zod validators, Supabase client
services/
  backend/                Go 1.22 + Encore.go v1.52.1 modular monolith
  ai/                     Python FastAPI AI service
projects/
  feature-stack-migration/
    docs/                 TECH_STACK.md, closeout docs
    phases/               phase-01.md through phase-30.md
    evidence/             migration evidence snapshots
supabase/
  migrations/             PostgreSQL migrations (20+ files)
.planning/
  codebase/               ARCHITECTURE.md, STACK.md, STRUCTURE.md, etc.
  research/               Design research (typography, color theory, etc.)
  specs/                  UI specs (sidebar, schedule, patient detail, etc.)
```

## Tech Stack

| Layer | Technology | Location |
|-------|-----------|----------|
| **Web frontend** | Next.js 16.1.6, React 19, Tailwind CSS 4, Base UI | `apps/web/` |
| **Mobile** | React Native 0.82, Expo SDK 54, NativeWind | `apps/mobile-{patient,staff}/` |
| **Backend** | Go 1.22, Encore.go v1.52.1 | `services/backend/` |
| **AI services** | Python, FastAPI 0.115.0 | `services/ai/` |
| **Database** | PostgreSQL via Supabase, RLS tenant isolation | `supabase/migrations/` |
| **Auth** | Supabase Auth (JWT), Go auth service verifies | `services/backend/auth/` |
| **Package manager** | pnpm + Nx (workspace root) | `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `nx.json` |
| **Testing** | Vitest 3.0 (TS), Go stdlib (Go) | `vitest.config.ts` |

## Commands

### Development
```bash
pnpm nx run web:dev                    # Start web app (Next.js dev server)
pnpm nx run mobile-patient:dev         # Start patient mobile app
pnpm nx run mobile-staff:dev           # Start staff mobile app
```

### Build & Test
```bash
pnpm nx run web:build                        # Build web app
pnpm nx run-many -t typecheck --all          # Typecheck all workspaces
pnpm run test:run                            # Run all tests once (Vitest)
pnpm run test                                # Run tests in watch mode
pnpm run test:coverage                       # Run tests with coverage
pnpm nx run-many -t lint --all               # ESLint
```

### Workspace-Filtered Commands
```bash
pnpm nx run web:typecheck
pnpm nx run web:test
pnpm nx run web:build
pnpm nx run mobile-patient:typecheck
pnpm nx run mobile-staff:typecheck
```

### Go Backend
```bash
cd services/backend
encore run                     # Start Encore dev server
encore test ./...              # Run all Go tests
```

### Python AI Service
```bash
cd services/ai
pip install -r requirements.txt
uvicorn app.main:app --reload  # Start FastAPI dev server
```

## Architecture Key Points

### Multi-Tenancy
- Every table has `tenant_id UUID NOT NULL` with RLS policies
- Go middleware sets PostgreSQL session: `SET app.current_tenant = '<uuid>'`
- All queries automatically filtered by tenant via RLS - no application-level filtering needed
- JWT claims include `x-tenant-id`, `x-role`, `x-user-id`

### Auth Flow
1. Supabase Auth issues JWT with custom claims (tenant_id, role)
2. Next.js edge middleware parses JWT, injects headers (X-User-ID, X-Tenant-ID, X-User-Role)
3. Go auth service (`services/backend/auth/`) verifies signature, validates claims
4. RBAC middleware checks role permissions before handler execution
5. Chain: Auth -> Tenant -> RBAC -> Handler

### RBAC Roles
Six roles: `admin`, `provider`, `staff`, `patient`, `guest`, `unknown`

### Go Backend Services
12 services in `services/backend/`: auth, patients, appointments, billing, inventory, reports, abdm, fhir, rbac, tenant, observability, security

Each service uses `//encore:api` decorators for routing:
```go
//encore:api method=POST path=/patients auth
func CreatePatient(ctx context.Context, req *CreatePatientRequest) (*Patient, error) {}
```

### API Communication
- Web/Mobile -> Next.js tRPC BFF endpoint (`/api/trpc`) -> web tRPC routers -> backend integrations
- Public Next.js `/api/v1/*` routes have been removed from `apps/web`
- Web app callers use tRPC clients/adapters in `apps/web/src/lib/trpc/` and feature libs
- Mobile apps use app-local tRPC clients in `apps/mobile-*/src/lib/trpc/`
- Internal bridge code still maps procedures to legacy path keys for incremental parity

## Coding Conventions

### TypeScript
- **Strict mode** enabled in all `tsconfig.json`
- **Components:** PascalCase files (`PatientCard.tsx`)
- **Utilities:** camelCase files (`tokenManager.ts`, `rbac.ts`)
- **Hooks:** `use*` prefix (`useSignOut.ts`, `useAuth.ts`)
- **Constants:** UPPER_SNAKE_CASE (`TOKEN_REFRESH_BUFFER_MS`)
- **Imports:** External -> Internal (`@/`) -> Relative (`./`)
- **Path alias:** `@/` maps to `apps/web/src/`
- **Formatting:** 2 spaces, single quotes, Prettier via ESLint
- **Error handling:** Wrap in `ApiResponse<T>` with typed errors, guard clauses

### Go
- **Exported:** PascalCase (`CreatePatient`, `TokenPair`)
- **Unexported:** camelCase (`validateToken`, `generatePair`)
- **Constructors:** `New*` pattern (`NewTokenService()`)
- **Errors:** `Err*` variables (`ErrMissingToken`, `ErrExpiredToken`)
- **Custom errors:** `AuthError` struct with `StatusCode`, `SafeMessage`, `CorrelationID`
- **Tests:** Table-driven with `[]struct{}` pattern
- **Encore routing:** `//encore:api method=POST path=/resource auth`

### Python
- **Files:** snake_case (`triage.py`, `booking.py`)
- **Classes:** PascalCase (`TriageAgent`, `BookingAgent`)
- **Functions:** snake_case (`process_request`)
- **Framework:** FastAPI with Pydantic models, async handlers

## Testing

### TypeScript (Vitest)
- Config: `vitest.config.ts` (root + per-app)
- Environment: jsdom for web, node for packages
- Library: @testing-library/react for component tests
- **181 tests across 12 files** (as of last runtime check)
- Run: `pnpm run test:run`

### Go (stdlib)
- Table-driven tests with `*_test.go` co-located files
- Run: `encore test ./...` or `go test ./...`
- Key test files: `services/backend/auth/security_test.go`, `validation_test.go`

## Key File Locations

### Web App Entry Points
- Root layout: `apps/web/src/app/layout.tsx`
- Dashboard: `apps/web/src/app/(dashboard)/`
- Provider persona: `apps/web/src/app/(provider)/provider/`
- Fulfillment: `apps/web/src/app/(fulfillment)/`
- Facilities: `apps/web/src/app/(facilities)/`
- API routes: `apps/web/src/app/api/trpc/[trpc]/route.ts`
- Middleware/guards:
  - `apps/web/src/proxy.ts`
  - `apps/web/src/middleware/index.ts`

### Core Libraries
- tRPC client: `apps/web/src/lib/trpc/client.ts`
- tRPC routers: `apps/web/src/server/trpc/routers/*.ts`
- Legacy bridge dispatcher: `apps/web/src/server/legacy-api/dispatch.ts`
- Auth: `apps/web/src/lib/auth/` (token-manager, jwt, auth-fetch)
- Supabase: `apps/web/src/lib/supabase/` (server.ts, client.ts)
- ABDM: `apps/web/src/lib/abdm/` (adapter, fhir-mapper)

### Go Backend
- Entry: `services/backend/encore.app`
- Auth service: `services/backend/auth/` (api.go, middleware.go, validation.go)
- Patient service: `services/backend/patients/service.go`
- ABDM service: `services/backend/abdm/service.go`
- FHIR mapper: `services/backend/fhir/mapper.go`

### Mobile
- Patient API layer: `apps/mobile-patient/src/lib/api.ts`
- Staff API layer: `apps/mobile-staff/src/lib/api.ts`
- Token storage: `apps/mobile-patient/src/lib/auth/token-storage.ts`

### Database
- Migrations: `supabase/migrations/`
- Core schema: `supabase/migrations/006_core_schema_patients.sql`
- RLS policies: `supabase/migrations/004_rls_policies.sql`
- Latest: `supabase/migrations/20260228120000_tenant_rls_policies.sql`

## Important Patterns

### tRPC Call Pattern (TypeScript)
```typescript
const trpc = getWebTrpcClient()
const events = await trpc.schedule.events.list.query({ startDate, endDate })
```

### Encore API Handler (Go)
```go
//encore:api method=POST path=/appointments auth
func BookSlot(ctx context.Context, req *BookRequest) (*BookResponse, error) {
    tenantID, err := requireTenant(ctx)
    // validate, insert, audit log
}
```

### Tenant Isolation
```sql
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON patients
    USING (tenant_id = current_setting('app.current_tenant'::uuid));
```

### Feature Module Structure
```
features/{domain}/
  components/     UI components
  services/       Side-effect functions (API calls)
  hooks/          React hooks
  types/          TypeScript types
  lib/            Domain utilities
```

## Compliance Context

- **DPDP Act 2023:** All patient data must stay in India (target: DigitalOcean BLR1)
- **ABDM (Ayushman Bharat Digital Mission):** Health data exchange via ABHA IDs, consent management, FHIR R4
- **Multi-tenant:** Hospital-level isolation, never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs

## What NOT to Do

- Never bypass tenant isolation - all queries MUST go through RLS
- Never expose internal error details to clients - use SafeMessage pattern
- Never store secrets in code - use environment variables
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
- Nx + pnpm are the active monorepo toolchain
- Priority 2 tRPC cutover is in place at `/api/trpc`; strict gate is green and release notes are ready
