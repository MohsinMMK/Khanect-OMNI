# Architecture

**Analysis Date:** 2026-04-16

## Pattern Overview

**Overall:** Multi-tenant SaaS with domain-driven microservices backend, file-based routing frontend surfaces, and a shared data-layer abstraction with runtime adapters.

**Key Characteristics:**
- **Tenant isolation at hospital level** — every data operation is scoped to a tenant_id
- **Backend services built with Encore.go** — each domain is an Encore service with its own database and migrations
- **Shared data-layer with runtime adapters** — `@khanect/data-layer` exposes unified hooks; web and mobile inject surface-specific runtime adapters
- **Server functions for web** — TanStack Start `createServerFn` with middleware chains handle auth, tenant resolution, authorization, and audit
- **tRPC for mobile** — Mobile apps call backend via tRPC over HTTP
- **File-based routing everywhere** — TanStack Router for web, Expo Router for mobile

## Layers

**Presentation Layer (Web):**
- Purpose: React 19 UI rendered via TanStack Start on Vite+
- Location: `apps/web-vite/src/routes/`, `apps/web-vite/src/components/`
- Contains: Route files, page components, shell components, forms, tables
- Depends on: `@khanect/ui`, `@khanect/data-layer`, TanStack Router/Query
- Used by: End users in browser

**Presentation Layer (Mobile):**
- Purpose: React Native UI via Expo 55
- Location: `apps/mobile-patient/src/app/`, `apps/mobile-staff/src/app/`
- Contains: Screen components, tab layouts, navigation hooks
- Depends on: `@khanect/shared`, `@khanect/data-layer`, NativeWind, Expo Router
- Used by: Patients and staff on iOS/Android

**Shared Data Layer:**
- Purpose: Surface-agnostic contracts, query options, and TanStack Query hooks
- Location: `packages/data-layer/src/`
- Contains: Valibot contracts, query option factories, React Query hooks, runtime type interface
- Depends on: `@tanstack/react-query`, `valibot`
- Used by: Web and mobile apps

**Runtime Adapters:**
- Purpose: Bridge shared data-layer hooks to surface-specific transport
- Location: `apps/web-vite/src/lib/data-layer/runtime.ts`, `packages/data-layer/src/runtime/create-mobile-runtime.ts`
- Contains: `DataLayerRuntime` implementations
- Depends on: `createServerFn` (web), tRPC clients (mobile)
- Used by: Data-layer hooks in each surface

**Server Functions (Web-only):**
- Purpose: Type-safe server-side handlers with auth/tenant/authorization/audit middleware
- Location: `apps/web-vite/src/lib/server-fns/`
- Contains: One file per domain (`patients.ts`, `billing.ts`, etc.), `middleware/` subdirectory
- Depends on: `@tanstack/react-start`, `@khanect/data-layer`, Supabase service client
- Used by: Web runtime adapter and some route components

**Server Data Access:**
- Purpose: Raw Supabase queries and RPC calls for server functions
- Location: `apps/web-vite/src/lib/server/`
- Contains: `patients-data.ts`, `billing-data.ts`, `dashboard-data.ts`, etc.
- Depends on: `@supabase/supabase-js` service client
- Used by: Server functions

**Backend API Layer (Go/Encore):**
- Purpose: Domain services exposing REST APIs with Encore annotations
- Location: `services/backend/`
- Contains: ~20 domain packages (`patients/`, `appointments/`, `billing/`, `agent/`, etc.)
- Depends on: `encore.dev`, PostgreSQL via `sqldb`, internal packages (`tenant/`, `auditlog/`, `rbac/`)
- Used by: Mobile apps (tRPC proxies to Encore), some web server functions, AI agent

**Authorization Layer:**
- Purpose: Fine-grained access control
- Location: `services/backend/rbac/`, `apps/web-vite/src/lib/auth/`, `config/openfga/`
- Contains: OpenFGA model, middleware, `checkAuthorization()` helper
- Depends on: `@openfga/sdk` (web), internal checker (backend)
- Used by: Server functions and backend services

**Database Layer:**
- Purpose: Persistent storage with multi-tenant RLS
- Location: `supabase/migrations/`, `services/backend/*/migrations/`
- Contains: PostgreSQL migrations for Supabase and Encore service databases
- Depends on: PostgreSQL 16
- Used by: Backend services and web server data access

## Data Flow

**Web Data Flow (Read):**
1. Route component calls `usePatientsListQuery(runtime)` from `@khanect/data-layer`
2. Hook uses `patientsListQueryOptions(runtime, input)` to build the query key and fetcher
3. Fetcher delegates to `runtime.patients.list(input)` in `apps/web-vite/src/lib/data-layer/runtime.ts`
4. Runtime calls `listPatientsServerFn({ data: input })` (TanStack Start server function)
5. Server function middleware chain runs: `jwtInterceptorMiddleware` → `tenantFunctionMiddleware` → `createAuthorizationMiddleware`
6. Handler calls `fetchTenantPatients({ tenantId: ctx.tenantId, input })` in `apps/web-vite/src/lib/server/patients-data.ts`
7. Data function executes Supabase query with `tenant_id` filter

**Web Data Flow (Write):**
1. UI calls mutation hook (e.g., `useRecordVitalMutation(runtime, patientId)`)
2. Mutation invokes `runtime.patients.recordVital(input)`
3. Runtime delegates to `recordPatientVitalServerFn`
4. Middleware validates JWT, resolves tenant, checks `patient.edit_clinical` authorization
5. Handler inserts data via `insertTenantPatientVital()` and calls `logAuditEvent()`
6. On success, `queryClient.invalidateQueries()` refreshes affected queries

**Mobile Data Flow:**
1. Screen component uses `@khanect/data-layer` hook with mobile runtime
2. Mobile runtime (from `createMobileRuntime()`) calls injected tRPC client methods
3. tRPC router in backend (or API proxy) forwards to Encore service APIs
4. Encore service validates tenant context via `tenant.GetTenantID(ctx)` and executes SQL
5. Staff mobile uses WatermelonDB for offline clinical data sync (`apps/mobile-staff/src/db/`)

**Backend Service Flow:**
1. Encore request enters via `//encore:api` annotated method (e.g., `CreatePatient`)
2. `TenantMiddleware` extracts tenant from auth context and injects it into `context.Context`
3. Service handler calls `requireTenant(ctx)` to get `tenantID`
4. Business logic executes, with idempotency checks and validation
5. Audit logger records the operation via `auditlog.Logger`
6. Response returns domain model (e.g., `*Patient`)

## Key Abstractions

**DataLayerRuntime:**
- Purpose: Surface-agnostic contract for all data operations
- Location: `packages/data-layer/src/runtime/types.ts`
- Pattern: Interface with domain namespaces (`patients`, `schedule`, `billing`, etc.)

**Server Function Middleware Chain:**
- Purpose: Reusable cross-cutting concerns for TanStack Start server functions
- Location: `apps/web-vite/src/lib/server-fns/middleware/`
- Pattern: `createMiddleware({ type: "function" })` composed in arrays
- Examples: `jwt-interceptor.ts`, `tenant-context.ts`, `authorization.ts`, `audit.ts`

**Encore Service:**
- Purpose: Self-contained domain service with API, database, and migrations
- Location: `services/backend/*/`
- Pattern: `//encore:service` struct + `//encore:api` methods + `sqldb.NewDatabase`
- Examples: `services/backend/patients/`, `services/backend/billing/`

**Audit Logger:**
- Purpose: DPDP-compliant audit logging across all write operations
- Location: `services/backend/auditlog/auditlog.go`, `apps/web-vite/src/lib/server-fns/middleware/audit.ts`
- Pattern: `logger.LogCreate(ctx, action, resourceType, entityID, newVal)`

**Tenant Context:**
- Purpose: Thread-safe propagation of tenant scope
- Location: `services/backend/tenant/context.go`, `apps/web-vite/src/lib/server-fns/middleware/tenant-context.ts`
- Pattern: `context.Context` values (Go) and middleware context (TS)

## Entry Points

**Web Application:**
- Location: `apps/web-vite/src/routes/__root.tsx`
- Triggers: Browser request to any route
- Responsibilities: Loads runtime config, initializes QueryClient, renders ThemeProvider and Outlet

**Web Build/Dev:**
- Location: `apps/web-vite/vite.config.mjs`
- Triggers: `vp dev` or `vp build`
- Responsibilities: TanStack Start plugin, React plugin, compression, manual chunk splitting

**Patient Mobile:**
- Location: `apps/mobile-patient/src/app/_layout.tsx`
- Triggers: Expo app launch
- Responsibilities: Sets up navigation, providers, theme

**Staff Mobile:**
- Location: `apps/mobile-staff/src/app/_layout.tsx`
- Triggers: Expo app launch
- Responsibilities: Sets up navigation, WatermelonDB sync, providers

**Backend API:**
- Location: `services/backend/`
- Triggers: `encore run` or Encore deployment
- Responsibilities: Auto-discovers services, sets up databases, exposes APIs

**tRPC Backend Router:**
- Location: Not fully mapped; mobile apps consume tRPC from backend
- Triggers: Mobile app requests
- Responsibilities: Proxies tRPC procedures to Encore service calls

## Error Handling

**Strategy:** Defense-in-depth with explicit error classification and SafeMessage pattern

**Patterns:**
- **Web server functions:** Throw structured errors with `statusCode` (401/403). Never expose internal errors. Use `JSON.stringify({ type: "authorization_denied" })` for auth failures.
- **Backend Encore:** Return `*errs.Error` with `errs.InvalidArgument`, `errs.NotFound`, `errs.PermissionDenied` codes.
- **Client-side:** Error boundaries in `apps/web-vite/src/components/shell/error-components.tsx` catch route and root errors.
- **Mobile:** Surface-agnostic runtime throws when mobile endpoints are not wired; tRPC client handles transport errors.

## Cross-Cutting Concerns

**Logging:** Structured logging via Encore; web observability via `apps/web-vite/src/lib/observability/`

**Validation:** Valibot on client and server function input validators; Go struct methods (e.g., `Patient.Validate()`) on backend

**Authentication:** Supabase Auth with JWT tokens. Web uses `jwtInterceptorMiddleware` to pass tokens cross-origin. Backend validates via `auth.UserID()`.

**Authorization:** OpenFGA model published but runtime env vars not set in all surfaces (shadow mode in backend, direct checks in web). `checkAuthorization()` helper used in server functions.

**Rate Limiting:** tRPC rate limiting with Redis + in-memory fallback on backend routes.

**Security Headers:** CSP, HSTS, X-Frame-Options configured on web surface.

---

*Architecture analysis: 2026-04-16*
