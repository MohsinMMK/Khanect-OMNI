# Architecture

**Analysis Date:** 2026-04-22

## Pattern Overview

**Overall:** Multi-tenant monorepo with layered architecture and runtime-agnostic data layer

**Key Characteristics:**
- **Monorepo:** PNPM workspaces with Nx task orchestration (`apps/*`, `packages/*`)
- **Multi-tenant:** Hospital-level isolation via PostgreSQL RLS policies and tenant-scoped queries
- **Full-stack type safety:** Valibot contracts shared across web, mobile, and backend surfaces
- **Runtime abstraction:** `DataLayerRuntime` interface lets the same hooks and query builders run on web (server functions) and mobile (tRPC/Expo)
- **Persona-based routing:** TanStack Router file-based routes grouped by role (`_admin`, `_provider`, `_facilities`, `_fulfillment`, `_platform`)
- **Backend-as-modules:** Go Encore.go modular monolith with per-service databases, migrations, and generated API clients

## Layers

**Presentation Layer (Web):**
- Purpose: React 19 UI rendered via TanStack Start + Vite+
- Location: `apps/web-vite/app/`
- Contains: Route files, React components, shell layouts, forms, dashboards
- Depends on: `@khanect/ui`, `@khanect/data-layer`, `@tanstack/react-router`, `@tanstack/react-query`
- Used by: End users in browser

**Presentation Layer (Mobile):**
- Purpose: Expo 55 / React Native apps for patients and staff
- Location: `apps/mobile-patient/src/app/`, `apps/mobile-staff/src/app/`
- Contains: Expo Router layouts, tab screens, clinical workflows, auth flows
- Depends on: `@khanect/data-layer`, `@khanect/shared`, `@trpc/client`, `nativewind`
- Used by: Patients and hospital staff on iOS/Android

**Application / Server Function Layer:**
- Purpose: TanStack Start server functions that bridge frontend to backend/data
- Location: `apps/web-vite/app/lib/server-fns/`
- Contains: `createServerFn` handlers per domain, middleware for auth/tenant/audit
- Depends on: `@supabase/supabase-js`, `@tanstack/react-start`, `@khanect/data-layer`
- Used by: Web route loaders and mutations

**Data Layer:**
- Purpose: Surface-agnostic query logic, contracts, and hooks
- Location: `packages/data-layer/src/`
- Contains: Valibot contracts, TanStack Query `queryOptions`, `useMutation`/`useSuspenseQuery` hooks, query keys
- Depends on: `@tanstack/react-query`, `valibot`
- Used by: Web, mobile, and any future surfaces

**API Client Layer:**
- Purpose: Shared tRPC types and Zod schemas for mobile-to-backend communication
- Location: `packages/api-client/src/`
- Contains: tRPC router types, mobile contract types, Zod schemas
- Depends on: `@trpc/server`, `zod`
- Used by: Mobile apps and backend type checking

**Shared Utilities:**
- Purpose: Cross-cutting helpers used by all TypeScript surfaces
- Location: `packages/shared/src/`
- Contains: Validators, env loaders, constants, navigation helpers, mobile UI primitives, Supabase client factory
- Depends on: `valibot`, `zod`, `@supabase/supabase-js`
- Used by: Web, mobile, data-layer, and UI package

**UI Primitives:**
- Purpose: shadcn/ui component library exported from a single package
- Location: `packages/ui/src/`
- Contains: 50+ Base UI / shadcn components, `cn` utility, theme globals
- Depends on: `@base-ui/react`, `tailwind-merge`, `class-variance-authority`
- Used by: Web dashboard and any surface needing React UI primitives

**Backend Services:**
- Purpose: Domain-driven Go services exposing typed APIs via Encore.go
- Location: `services/backend/`
- Contains: 20+ service packages (auth, patients, billing, agent, inpatient, etc.), each with API handlers, service logic, repository patterns, migrations
- Depends on: `encore.dev`, PostgreSQL via `sqldb`, Redis, LiveKit, Genkit
- Used by: Web server functions, mobile tRPC, AI agents, external integrations (ABDM)

**Database & Storage:**
- Purpose: Persistent data with tenant isolation
- Location: `supabase/migrations/`, `services/backend/*/migrations/`
- Contains: PostgreSQL 16 schemas, RLS policies, functions, indexes; Supabase Storage buckets
- Depends on: CloudNativePG (in-cluster), Supabase stack (GoTrue, PostgREST, Realtime, Kong)
- Used by: All backend services and web server functions

## Data Flow

**Web Dashboard Request Flow:**

1. Browser navigates to a TanStack Router route (e.g., `_authenticated._admin.patients.tsx`)
2. Route loader invokes a server function (`apps/web-vite/app/lib/server-fns/patients.ts`)
3. `jwtInterceptorMiddleware` injects the Supabase JWT into the request via custom fetch
4. `tenantFunctionMiddleware` validates the JWT and resolves `tenantId` + `role` on the server
5. Server function queries Supabase (RLS-scoped) or calls the Go backend via Encore-generated clients
6. Response flows back through TanStack Query cache to React components
7. UI renders with `@khanect/ui` primitives and Phosphor icons

**Mobile Request Flow:**

1. Expo Router screen mounts and calls a `@khanect/data-layer` hook (e.g., `usePatientsListQuery`)
2. Hook uses `queryOptions` that delegate to the injected `DataLayerRuntime`
3. Mobile runtime adapter (`createMobileRuntime`) maps calls to tRPC client methods
4. tRPC request hits the Go backend (`services/backend/mobile/api.go`) over HTTP
5. Backend middleware enforces tenant isolation and audit logging
6. Response maps back through the runtime into the contract shape consumed by the UI

**AI / Voice Flow:**

1. User initiates voice call via `apps/web-vite/app/components/voice/ActiveCall.tsx`
2. LiveKit client connects to the LiveKit Cloud/agent service
3. Go `agent` service (`services/backend/agent/`) handles the session via `livekit-agent.go`
4. Genkit pipeline (`genkit.go`, `genkit_voice_pipeline.go`) processes speech-to-text, LLM inference, and text-to-speech
5. Safety layer (`safety.go`, `escalation.go`) monitors for clinical risk and triggers handoffs
6. Audit logs and LLM usage tracking persist to the agent database

**State Management:**
- **Server state:** TanStack Query (React Query) with standardized `staleTime` (30s) and `gcTime`
- **Client state:** React hooks and local component state; no global client-state library
- **URL state:** TanStack Router search params for filters, tabs, and modals
- **Mobile offline:** WatermelonDB for staff app clinical data sync

## Key Abstractions

**DataLayerRuntime:**
- Purpose: Surface-agnostic interface defining every domain operation (patients, billing, schedule, etc.)
- Examples: `packages/data-layer/src/runtime/types.ts`, `packages/data-layer/src/runtime/create-mobile-runtime.ts`
- Pattern: Adapter pattern — web runtime wires server functions, mobile runtime wires tRPC

**Server Function with Middleware:**
- Purpose: Type-safe server-side handlers with cross-cutting concerns composed via middleware
- Examples: `apps/web-vite/app/lib/server-fns/patients.ts`, `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`
- Pattern: `createServerFn({ method: 'GET' }).middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware]).handler(...)`

**Encore Service:**
- Purpose: Self-contained Go package exposing typed APIs with its own database and migrations
- Examples: `services/backend/patients/service.go`, `services/backend/billing/service.go`
- Pattern: `//encore:service` struct + `//encore:api` methods + `sqldb.NewDatabase`

**Valibot Contracts:**
- Purpose: Runtime-validated, type-inferred schemas shared across all TypeScript surfaces
- Examples: `packages/data-layer/src/contracts/patients.ts`, `packages/data-layer/src/contracts/billing.ts`
- Pattern: `v.object({ ... })` exported as both schema and inferred TypeScript type

**Persona Shell:**
- Purpose: Role-based navigation and layout wrapper for all dashboard pages
- Examples: `apps/web-vite/app/components/shell/AdminSidebar.tsx`, `apps/web-vite/app/components/shell/AppShell.tsx`
- Pattern: Layout route (`_authenticated._admin.tsx`) renders the persona shell; child routes render content

## Entry Points

**Web Application:**
- Location: `apps/web-vite/app/client.tsx`
- Triggers: Browser request to the SSR/CSR TanStack Start app
- Responsibilities: Hydrates the router, mounts React root

**Web Router:**
- Location: `apps/web-vite/app/router.tsx`
- Triggers: Imported by `client.tsx` and SSR entry
- Responsibilities: Creates TanStack Router instance with `routeTree`, query client context, scroll restoration, and preload settings

**Web Root Route:**
- Location: `apps/web-vite/app/routes/__root.tsx`
- Triggers: Every route render
- Responsibilities: HTML shell (`<HeadContent />`, `<Scripts />`), runtime config load, theme provider, error boundary, query client provider

**Mobile Patient App:**
- Location: `apps/mobile-patient/src/app/_layout.tsx`
- Triggers: Expo boot
- Responsibilities: Theme, auth provider, navigation container, tab layout

**Mobile Staff App:**
- Location: `apps/mobile-staff/src/app/_layout.tsx`
- Triggers: Expo boot
- Responsibilities: Theme, auth provider, navigation container, tab layout, WatermelonDB sync

**Backend Encore App:**
- Location: `services/backend/encore.app`
- Triggers: `encore run` or Encore deployment
- Responsibilities: Defines the Encore application ID and language; all services auto-discovered

**Backend API Entry:**
- Location: `services/backend/*/api.go` (e.g., `services/backend/patients/patient.go`, `services/backend/auth/api.go`)
- Triggers: HTTP requests routed by Encore
- Responsibilities: Request/response types, API method annotations, routing paths

**AI Agent Entry:**
- Location: `services/backend/agent/livekit_agent.go`
- Triggers: LiveKit room join event
- Responsibilities: Agent session lifecycle, audio pipeline, Genkit inference, escalation handling

## Error Handling

**Strategy:** Defense in depth with safe messages on the surface and detailed logging internally

**Patterns:**
- **Frontend:** Error boundaries (`apps/web-vite/app/lib/observability/error-boundary.tsx`) catch React render errors; route-level `errorComponent` handles loader/action errors
- **Server functions:** Serialized errors with `statusCode`; never expose internal stack traces to the client
- **Backend:** `encore.dev/beta/errs` typed errors (`InvalidArgument`, `NotFound`, `PermissionDenied`) with structured logging via `rlog`
- **Auth failures:** `tenantFunctionMiddleware` returns 401/403 with safe messages; revoked users blocked at both client (`jwtInterceptorMiddleware`) and server

## Cross-Cutting Concerns

**Logging:**
- Backend: Structured logging via `encore.dev/rlog` + `auditlog` package for PHI-aware audit trails
- Web: Observability wrapper (`apps/web-vite/app/lib/observability/logging.ts`) + performance monitoring (`observeWebVitals`)
- Agent: LLM usage tracking, voice escalation metrics, compliance alerts

**Validation:**
- TypeScript surfaces: Valibot contracts (`packages/data-layer/src/contracts/*`)
- Backend: Per-request `Validate()` methods on domain structs + `encore.dev/beta/errs`
- Mobile tRPC: Zod schemas in `packages/api-client/src/schemas.ts`

**Authentication:**
- Primary: Supabase Auth (GoTrue) with JWT tokens passed via `Authorization: Bearer` header
- Secondary: TanStack Start session cookie for SSR routes
- Fine-grained authorization: OpenFGA model (`config/openfga/authorization-model.fga`) with shadow-mode enforcement and canary tenant rollout
- Role resolution: `resolveEffectiveRole` maps roles to capabilities (`apps/web-vite/app/lib/auth/role-capabilities.ts`)

**Tenant Isolation:**
- Database: PostgreSQL RLS policies on all tenant-scoped tables
- Backend: `requireTenant(ctx)` helper + tenant-scoped SQL queries
- Web: `tenantFunctionMiddleware` injects `tenantId` into server function context
- Mobile: tRPC context resolves tenant from auth metadata

**Audit:**
- Backend: `auditlog` package with `LogCreate`, `LogUpdate`, `LogDelete`, `LogRead` for every sensitive operation
- Web: `auditMutationMiddleware` logs server function mutations
- Storage: Dedicated audit tables per service (`services/backend/*/migrations/00*_audit_logs.*.sql`)

---

*Architecture analysis: 2026-04-22*
