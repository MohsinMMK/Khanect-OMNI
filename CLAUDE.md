# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. This file is automatically loaded into context.

## Project Overview

Khanect Omni Health is a **multi-tenant hospital management platform** targeting 5-10 hospitals in Hyderabad, India. It's a polyglot monorepo with three language stacks: TypeScript (frontend + mobile), Go (backend), and Python (AI services).

**Target architecture defined in:** `projects/feature-stack-migration/docs/TECH_STACK.md`
**Known gaps tracked in:** `FIXES_NEEDED.md`
**Codebase documentation:** `.planning/codebase/` (7 docs, auto-generated)

## Current Status (2026-03-02)

### Completed
- **Priority 1:** Baseline tests fixed and green (21 test files, 349 tests)
- **Priority 2:** Full stack migration completed and merged to `main`:
  - pnpm + Nx workspace (replaced Bun)
  - tRPC at `/api/trpc` (replaced `/api/v1/*` public routes)
  - `packages/api-client` with Zod schemas + tRPC client factory
  - Legacy route handlers internalized under `src/server/legacy-api/v1/*`
  - Mobile tRPC clients in both apps
  - Backend Go stabilization (auth/tenant/rbac/observability/ABDM)
  - Strict gate green: `pnpm nx run-many -t lint,typecheck,test,build --all`
- **Priority 2 closeout:** completed
  - published release notes with strict gate evidence
  - warning cleanup follow-up tracker opened
- **Priority 3:** AI runtime + MCP + tools + knowledge + Retell integration completed (3.1-3.5)
- **Priority 4:** started (offline-first kickoff in progress for both mobile apps)
  - WatermelonDB dependencies and `src/db/` scaffolding added to patient + staff apps
  - local-first API behavior added for patient schedule and staff tasks/alerts/schedule

### Next
- Priority 4 completion:
  - background sync worker + retry policies
  - remaining surface migration and conflict resolution
- Priority 5: Database and infrastructure migration
- Priority 6: CI/CD and release engineering

## Monorepo Structure

```
apps/
  web/                    Next.js 16.1.6 hospital dashboard (TypeScript)
  mobile-patient/         Expo SDK 55 patient app (React Native)
  mobile-staff/           Expo SDK 55 staff app (React Native)
packages/
  api-client/             @khanect/api-client - tRPC client factory, Zod input schemas
  shared/                 @khanect/shared - types, Zod validators, Supabase client
services/
  backend/                Go 1.24 + Encore.go v1.52.1 modular monolith
  ai/                     Python FastAPI AI service
infra/
  docker/                 Dockerfiles + docker-compose.local.yaml
  k8s/                    Kubernetes manifests (base + staging/production overlays)
  terraform/              DigitalOcean IaC (DOKS, Redis, Spaces)
supabase/
  migrations/             PostgreSQL migrations (29 files)
.planning/
  codebase/               ARCHITECTURE.md, STACK.md, STRUCTURE.md, etc.
  research/               Design research (typography, color theory, etc.)
  specs/                  UI specs (sidebar, schedule, patient detail, etc.)
```

## Tech Stack

| Layer | Technology | Location |
|-------|-----------|----------|
| **Web frontend** | Next.js 16.1.6, React 19, Tailwind CSS 4, Base UI | `apps/web/` |
| **Mobile** | React Native 0.83, Expo SDK 55, NativeWind | `apps/mobile-{patient,staff}/` |
| **Backend** | Go 1.24, Encore.go v1.52.1 | `services/backend/` |
| **AI services** | Python, FastAPI 0.135.0 | `services/ai/` |
| **Database** | PostgreSQL via Supabase, RLS tenant isolation | `supabase/migrations/` |
| **Auth** | Supabase Auth (JWT), Go auth service verifies | `services/backend/auth/` |
| **Package manager** | pnpm + Nx (workspace root) | `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `nx.json` |
| **Testing** | Vitest 4.x (TS), Go stdlib (Go), pytest (Python) | `vitest.config.ts` |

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

### Strict Gate (full verification)
```bash
pnpm nx run-many -t lint,typecheck,test,build --all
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
go test ./...                  # Run all Go tests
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
3. tRPC context resolves user from Supabase, builds typed context
4. tRPC procedure middleware enforces auth + tenant + role requirements
5. Legacy handler dispatches to Go backend over HTTP
6. Go auth service verifies signature, tenant middleware sets RLS context, RBAC checks permissions
7. Chain: Edge MW -> tRPC Context -> Procedure Auth -> Legacy Handler -> Go Auth -> Tenant -> RBAC -> Handler

### RBAC Roles
Six roles: `admin`, `provider`, `staff`, `patient`, `guest`, `unknown`

### Go Backend Services
11 service packages in `services/backend/`: auth, patients, appointments, billing, inventory, reports, abdm, rbac, tenant, observability, security

Each service uses `//encore:api` decorators for routing:
```go
//encore:api method=POST path=/patients auth
func CreatePatient(ctx context.Context, req *CreatePatientRequest) (*Patient, error) {}
```

### API Communication
- All clients (web + mobile) -> `/api/trpc` (single public endpoint)
- tRPC routers (`src/server/trpc/routers/*`) dispatch to internalized legacy handlers
- Legacy handlers (`src/server/legacy-api/v1/*`) call Go backend over HTTP
- No public `/api/v1/*` routes exist — they are internal-only
- `packages/api-client` provides shared Zod schemas and tRPC client factory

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
- **Framework:** FastAPI with Pydantic v2 models, async handlers

## Testing

### TypeScript (Vitest)
- Config: `vitest.config.ts` (root + per-app)
- Environment: jsdom for web, node for packages
- Library: @testing-library/react for component tests
- Run: `pnpm run test:run`

### Go (stdlib)
- Table-driven tests with `*_test.go` co-located files
- Run: `go test ./...` from `services/backend/`
- Key test files: `auth/security_test.go`, `auth/middleware_test.go`, `auth/validation_test.go`

### Python (pytest)
- Config: `services/ai/pytest.ini`, `asyncio_mode = auto`
- Markers: `unit`, `integration`, `slow`, `auth`, `safety`
- Run: `cd services/ai && pytest`

## Key File Locations

### Web App Entry Points
- Root layout: `apps/web/src/app/layout.tsx`
- Dashboard: `apps/web/src/app/(dashboard)/`
- Provider persona: `apps/web/src/app/(provider)/provider/`
- Fulfillment: `apps/web/src/app/(fulfillment)/`
- Facilities: `apps/web/src/app/(facilities)/`
- API endpoint: `apps/web/src/app/api/trpc/[trpc]/route.ts`
- Edge middleware: `apps/web/src/middleware/index.ts`

### Core Libraries
- tRPC client: `apps/web/src/lib/trpc/client.ts`
- tRPC routers: `apps/web/src/server/trpc/routers/*.ts`
- tRPC context: `apps/web/src/server/trpc/context.ts`
- tRPC procedures: `apps/web/src/server/trpc/trpc.ts`
- Legacy bridge: `apps/web/src/server/legacy-api/dispatch.ts`
- Auth: `apps/web/src/lib/auth/` (token-manager, jwt, auth-fetch)
- Supabase: `apps/web/src/lib/supabase/` (server.ts, client.ts)
- ABDM: `apps/web/src/lib/abdm/` (adapter, fhir-mapper)

### Shared Packages
- API client: `packages/api-client/src/` (schemas.ts, trpc.ts)
- Shared types: `packages/shared/src/` (types, validators, supabase, constants)

### Go Backend
- Entry: `services/backend/encore.app`
- Auth service: `services/backend/auth/` (api.go, middleware.go, validation.go, verifier.go)
- Patient service: `services/backend/patients/service.go`
- ABDM service: `services/backend/abdm/service.go`

### Mobile
- Patient tRPC client: `apps/mobile-patient/src/lib/trpc/client.ts`
- Staff tRPC client: `apps/mobile-staff/src/lib/trpc/client.ts`
- Token storage: `apps/mobile-patient/src/lib/auth/token-storage.ts`

### Database
- Migrations: `supabase/migrations/`
- Core schema: `supabase/migrations/006_core_schema_patients.sql`
- RLS policies: `supabase/migrations/004_rls_policies.sql`
- Latest: `supabase/migrations/20260228160000_inventory_and_reports_tables.sql`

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
    USING (tenant_id = current_setting('app.current_tenant')::uuid);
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
- Never introduce new public `/api/v1/*` routes - all API traffic goes through `/api/trpc`
- pnpm + Nx are the active monorepo toolchain - do not use Bun
