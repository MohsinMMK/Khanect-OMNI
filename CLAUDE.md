# CLAUDE.md — Khanect Omni Health

> Claude Code project instructions. This file is automatically loaded into context.

## Project Overview

Khanect Omni Health is a **multi-tenant hospital management platform** targeting 5-10 hospitals in Hyderabad, India. It's a polyglot monorepo with three language stacks: TypeScript (frontend + mobile), Go (backend), and Python (AI services).

**Target architecture defined in:** `projects/feature-stack-migration/docs/TECH_STACK.md`
**Known gaps tracked in:** `FIXES_NEEDED.md`
**Codebase documentation:** `.planning/codebase/` (7 docs, auto-generated)

## Monorepo Structure

```
apps/
  web/                    Next.js 16.1.6 hospital dashboard (TypeScript)
  mobile-patient/         Expo SDK 54 patient app (React Native)
  mobile-staff/           Expo SDK 54 staff app (React Native)
packages/
  shared/                 @khanect/shared — types, Zod validators, Supabase client
services/
  backend/                Go 1.22 + Encore.go v1.46.2 modular monolith
projects/
  feature-stack-migration/
    services/ai/          Python FastAPI AI service (⚠ should be at services/ai/)
    docs/                 TECH_STACK.md, closeout docs
    phases/               phase-01.md through phase-30.md
    evidence/             294 evidence files + infra code (⚠ should be at infra/)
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
| **Backend** | Go 1.22, Encore.go v1.46.2 | `services/backend/` |
| **AI services** | Python, FastAPI 0.115.0 | `projects/feature-stack-migration/services/ai/` |
| **Database** | PostgreSQL via Supabase, RLS tenant isolation | `supabase/migrations/` |
| **Auth** | Supabase Auth (JWT), Go auth service verifies | `services/backend/auth/` |
| **Package manager** | Bun (workspace root) | `bun.lock`, `bun-workspace.yaml` |
| **Testing** | Vitest 3.0 (TS), Go stdlib (Go) | `vitest.config.ts` |

## Commands

### Development
```bash
bun run dev                    # Start web app (Next.js dev server)
bun run dev:mobile-patient     # Start patient mobile app
bun run dev:mobile-staff       # Start staff mobile app
```

### Build & Test
```bash
bun run build:web              # Build web app
bun run typecheck              # Typecheck all workspaces
bun run test:run               # Run all tests once (Vitest)
bun run test                   # Run tests in watch mode
bun run test:coverage          # Run tests with coverage
bun run lint                   # ESLint
```

### Workspace-Filtered Commands
```bash
bun run --filter @khanect/web typecheck
bun run --filter @khanect/web test:run
bun run --filter @khanect/web build
bun run --filter @khanect/mobile-patient typecheck
bun run --filter @khanect/mobile-staff typecheck
```

### Go Backend
```bash
cd services/backend
encore run                     # Start Encore dev server
encore test ./...              # Run all Go tests
```

### Python AI Service
```bash
cd projects/feature-stack-migration/services/ai
pip install -r requirements.txt
uvicorn app.main:app --reload  # Start FastAPI dev server
```

## Architecture Key Points

### Multi-Tenancy
- Every table has `tenant_id UUID NOT NULL` with RLS policies
- Go middleware sets PostgreSQL session: `SET app.current_tenant = '<uuid>'`
- All queries automatically filtered by tenant via RLS — no application-level filtering needed
- JWT claims include `x-tenant-id`, `x-role`, `x-user-id`

### Auth Flow
1. Supabase Auth issues JWT with custom claims (tenant_id, role)
2. Next.js edge middleware parses JWT, injects headers (X-User-ID, X-Tenant-ID, X-User-Role)
3. Go auth service (`services/backend/auth/`) verifies signature, validates claims
4. RBAC middleware checks role permissions before handler execution
5. Chain: Auth → Tenant → RBAC → Handler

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
- Web/Mobile → Next.js API routes (`/api/v1/*`) → Go backend (Encore)
- Frontend uses typed REST clients from `apps/web/src/lib/api/clients/`
- Mobile apps have their own API clients in `src/lib/api/client.ts`

## Coding Conventions

### TypeScript
- **Strict mode** enabled in all `tsconfig.json`
- **Components:** PascalCase files (`PatientCard.tsx`)
- **Utilities:** camelCase files (`tokenManager.ts`, `rbac.ts`)
- **Hooks:** `use*` prefix (`useSignOut.ts`, `useAuth.ts`)
- **Constants:** UPPER_SNAKE_CASE (`TOKEN_REFRESH_BUFFER_MS`)
- **Imports:** External → Internal (`@/`) → Relative (`./`)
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
- Run: `bun run test:run`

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
- API routes: `apps/web/src/app/api/v1/`
- Middleware: `apps/web/src/middleware/index.ts`

### Core Libraries
- API client: `apps/web/src/lib/api/client.ts`
- Domain clients: `apps/web/src/lib/api/clients/*.ts`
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
- Patient API client: `apps/mobile-patient/src/lib/api/client.ts`
- Staff API client: `apps/mobile-staff/src/lib/api/client.ts`
- Token storage: `apps/mobile-patient/src/lib/auth/token-storage.ts`

### Database
- Migrations: `supabase/migrations/`
- Core schema: `supabase/migrations/006_core_schema_patients.sql`
- RLS policies: `supabase/migrations/004_rls_policies.sql`
- Latest: `supabase/migrations/20260228120000_tenant_rls_policies.sql`

## Important Patterns

### API Client Factory (TypeScript)
```typescript
const api = createPatientsApi(apiClient);
const result = await api.get(patientId);
if (result.error) { /* handle */ } else { /* use result.data */ }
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

- Never bypass tenant isolation — all queries MUST go through RLS
- Never expose internal error details to clients — use SafeMessage pattern
- Never store secrets in code — use environment variables
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
- Do not add Nx or pnpm — currently using Bun workspaces (migration planned but not started)
- Do not use tRPC — currently using REST/OpenAPI clients (migration planned but not started)
