# Architecture

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start)

## Pattern Overview

**Overall:** Multi-tenant modular monolith with domain-driven service boundaries

**Key Characteristics:**
- **Multi-tenancy:** Hospital-level isolation with PostgreSQL RLS policies
- **Full-stack type safety:** Valibot contracts in `@khanect/data-layer`, TanStack Query hooks, DataLayerRuntime interface
- **Role-based access:** Persona-driven UI shells (admin, provider, facilities, fulfillment, platform)
- **AI-first:** Genkit-powered agents with LiveKit voice gateway (Go `agent` service)
- **Compliance-focused:** DPDP Act 2023 compliant, audit logging throughout, ABDM health data exchange
- **Build-optimized:** Vendor chunk splitting, intent-based preloading, lazy-loaded routes and devtools

## Layers

**Frontend (Web):**
- Purpose: Hospital management dashboard with persona-based navigation
- Location: `apps/web-vite/`
- Contains: TanStack Router routes, React 19 components, server functions, runtime config
- Depends on: `@khanect/data-layer` (contracts + hooks), `@khanect/ui` (shadcn components), Supabase Auth
- Used by: Hospital staff (admins, providers, nurses, facilities managers, fulfillment staff, super admins)
- Build: Vite+ (`vp`) with TanStack Start plugin, auto code-splitting, vendor chunk isolation

**Frontend (Mobile):**
- Purpose: Patient and staff mobile experiences
- Location: `apps/mobile-patient/`, `apps/mobile-staff/`
- Contains: Expo Router screens, React Native components
- Depends on: `@khanect/data-layer` (via `createMobileRuntime()`), `@khanect/shared`
- Used by: Patients, mobile nursing staff

**Server Functions (BFF):**
- Purpose: Type-safe backend-for-frontend API layer bridging client to Supabase
- Location: `apps/web-vite/app/lib/server-fns/`
- Contains: 15 domain server function files using `createServerFn` with middleware
- Depends on: `tenantFunctionMiddleware`, Supabase service client, `@khanect/data-layer` contracts
- Used by: Web runtime adapter (`apps/web-vite/app/lib/data-layer/runtime.ts`)

**Data Layer (Shared):**
- Purpose: Surface-agnostic data fetching with Valibot contracts
- Location: `packages/data-layer/`
- Contains: Contracts (Valibot schemas), TanStack Query hooks, query keys, `DataLayerRuntime` interface
- Depends on: TanStack Query, Valibot
- Used by: Web (via `createWebRuntime()`), Mobile (via `createMobileRuntime()`)

**UI Components (Shared):**
- Purpose: Design system with shadcn/ui + Base UI primitives
- Location: `packages/ui/`
- Contains: 25 shadcn components, utility hooks, Recharts wrapper
- Depends on: Base UI, Phosphor Icons, class-variance-authority
- Used by: Web app; granular sub-path exports for tree-shaking (`@khanect/ui/components/*`, `@khanect/ui/hooks/*`)

**Backend Services (Go/Encore):**
- Purpose: Domain-driven microservices with type-safe APIs
- Location: `services/backend/`
- Contains: 14 Encore services (agent, appointments, auth, billing, patients, etc.)
- Depends on: PostgreSQL (CloudNativePG), Redis, external APIs (LiveKit, Sarvam AI)
- Used by: Frontend apps (via server functions), AI agents (inter-service calls)

**Infrastructure:**
- Purpose: Kubernetes deployment, networking, observability
- Location: `infra/`, `config/`, `supabase/`, `scripts/`
- Contains: K8s manifests, Terraform configs, Docker configs, OpenFGA authorization model, DB migrations
- Depends on: DigitalOcean DOKS, CloudNativePG, GitHub Actions
- Used by: CI/CD pipelines, production and staging deployments

## Data Flow

**Authenticated Web Request Flow:**

1. **User Action:** Browser event triggers TanStack Query mutation/query via data-layer hook
2. **Runtime Adapter:** `createWebRuntime()` maps hook call to server function (`apps/web-vite/app/lib/data-layer/runtime.ts`)
3. **Server Function:** TanStack Start `createServerFn` receives request server-side
4. **Auth Middleware:** `tenantFunctionMiddleware` (`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`) resolves auth:
   - Try 1: TanStack Start session (cookie)
   - Try 2: JWT from Authorization header (Supabase client-side auth)
5. **Tenant Context:** Middleware returns `{ userId, tenantId, role, isSuperAdmin }`
6. **Authorization:** OpenFGA checks permissions (currently disabled - allow-all fallback)
7. **Data Access:** Server function queries Supabase via service client with RLS
8. **Response:** Typed response flows back through runtime adapter to TanStack Query cache

**Route Navigation Flow:**

1. **Router Init:** `getRouter()` in `apps/web-vite/src/router.tsx` creates TanStack Router with route tree
2. **Root Load:** `__root.tsx` `beforeLoad` fetches runtime config (Supabase URL, anon key)
3. **Auth Gate:** `_authenticated.tsx` `beforeLoad` calls `getBrowserTenantSession()`
4. **Persona Gate:** Role layout (e.g., `_authenticated._admin.tsx`) checks `ROLE_ALLOWED` map
5. **Shell Render:** Persona layout renders `AppShell` with appropriate sidebar
6. **Route Content:** `.lazy.tsx` component loads via auto code-splitting
7. **Preloading:** Intent-based preloading (`defaultPreload: "intent"`) prefetches on hover/focus
8. **Pending UI:** `ContentSkeleton` shows after 400ms pending delay

**Voice/AI Flow:**

1. **Initiation:** User starts voice session via LiveKit client
2. **STT:** Sarvam AI converts speech to text (Indian languages)
3. **Agent Routing:** Genkit orchestrates to appropriate agent (triage, booking, clinical, billing, compliance)
4. **LLM:** Claude/Gemini generates response with tool access
5. **TTS:** Sarvam converts response to speech
6. **Escalation:** Safety screening triggers human handoff if needed

**State Management:**

- **Server State:** TanStack Query with `createDataLayerQueryClient()` (standardized staleTime and gcTime)
- **Query Keys:** Centralized in `packages/data-layer/src/query/keys.ts`
- **Client State:** React context (web), Zustand (mobile)
- **Local DB:** WatermelonDB for offline-first mobile

## Key Abstractions

**DataLayerRuntime Interface:**
- Purpose: Surface-agnostic data access contract
- Definition: `packages/data-layer/src/runtime/types.ts`
- Web impl: `apps/web-vite/app/lib/data-layer/runtime.ts` (`createWebRuntime()`)
- Mobile impl: `packages/data-layer/src/runtime/create-mobile-runtime.ts`
- Pattern: Each surface implements `DataLayerRuntime` to bridge shared hooks to platform-specific transport
- Domains: tenant, ai, schedule, patients, staff, billing, compliance, documents, statistics, fulfillment, facilities, tasks, wards, alerts

**Persona-Based Shell:**
- Purpose: Role-appropriate navigation and permissions
- Shell: `apps/web-vite/app/components/shell/AppShell.tsx` selects sidebar by persona
- Sidebars: `AdminSidebar.tsx`, `ProviderSidebar.tsx`, `FacilitiesSidebar.tsx`, `FulfillmentSidebar.tsx`
- Platform: `PlatformShell.tsx` + `PlatformSidebar.tsx` for cross-tenant super admin
- Config: Each sidebar has a `*-sidebar-config.ts` file defining navigation items
- Route guards: `apps/web-vite/app/components/shell/route-labels.ts` (`ROLE_ALLOWED` map)

**Server Functions with Middleware:**
- Purpose: Type-safe BFF API layer with auth
- Files: `apps/web-vite/app/lib/server-fns/*.ts` (15 domain files)
- Middleware: `tenantFunctionMiddleware` in `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`
- Pattern: `createServerFn().middleware([tenantFunctionMiddleware]).handler(async ({ context, data }) => ...)`

**Valibot Contracts:**
- Purpose: Shared type definitions and runtime validation
- Files: `packages/data-layer/src/contracts/*.ts`
- Domains: ai, schedule, tenant, patients, staff, billing, compliance, facilities, fulfillment, table, tasks, wards, alerts
- Pattern: Valibot schemas exported as both types and validators

**Agent System:**
- Purpose: AI agents for patient interaction
- Files: `services/backend/agent/` (66 Go files)
- Pattern: Genkit flows with tool definitions
- Components: Triage, Booking, Query, Safety screening, Compliance alerts, Pricing
- Voice: STT/TTS via Sarvam AI, voice gateway via LiveKit, audio publish with CGO fallback

## Entry Points

**Web Application:**
- Bootstrap: `apps/web-vite/src/client.tsx` - Hydrates `document` with `StartClient` and `StrictMode`
- Start config: `apps/web-vite/src/start.ts` - TanStack Start instance
- Router: `apps/web-vite/src/router.tsx` - Router factory with intent preloading and `ContentSkeleton`
- Root route: `apps/web-vite/app/routes/__root.tsx` - HTML document shell, `QueryClientProvider`, runtime config, devtools
- Styles: `apps/web-vite/src/globals.css` - Tailwind + OKLCH semantic tokens
- Vite config: `apps/web-vite/vite.config.mjs` - Vite+ with TanStack Start plugin, vendor chunks, compression

**Mobile Apps:**
- Patient: `apps/mobile-patient/src/app/_layout.tsx` - Expo Router root layout
- Staff: `apps/mobile-staff/src/app/_layout.tsx` - Expo Router root layout

**Backend Services:**
- App definition: `services/backend/encore.app` (app ID: `khanect-backend-66p2`)
- Each service: `services/backend/[service]/service.go` with Encore API definitions
- Agent API: `services/backend/agent/api.go` - AI/voice HTTP endpoints under `/api/ai/*`

**API Config Endpoint:**
- Location: `apps/web-vite/app/routes/api.config.ts`
- Purpose: Serves runtime config (Supabase URL, anon key) to the client

## Error Handling

**Strategy:** Layered error handling with safe messages and error boundaries

**Patterns:**
- **Route-level:** Error boundaries at route level via `errorComponent` prop (`RootErrorComponent`, `AuthErrorComponent`)
- **Global:** `ErrorBoundary` component from `apps/web-vite/app/lib/observability/error-boundary.tsx`
- **Server Functions:** Try/catch with `SafeMessage` pattern - never expose internal errors
- **Error Classification:** `apps/web-vite/app/lib/auth/error-classification.ts` categorizes auth errors
- **Backend:** Structured errors with Encore's error types
- **External APIs:** Circuit breakers in agent service (`services/backend/agent/circuit_breaker.go`)

## Build Optimization

**Vendor Chunk Splitting:**
Configured in `apps/web-vite/vite.config.mjs` via `manualChunks()`:
- `vendor-react` - React + ReactDOM
- `vendor-tanstack` - All `@tanstack/*` packages
- `vendor-base-ui` - `@base-ui/react` primitives
- `vendor-recharts` - Recharts + D3 dependencies
- `vendor-phosphor` - `@phosphor-icons/react`
- `vendor-livekit` - LiveKit client + packages
- `vendor-supabase` - `@supabase/*` packages

**Route Code Splitting:**
- TanStack Router `autoCodeSplitting: true` in Vite config
- `.lazy.tsx` files for component code, `.tsx` for route config (loaders, beforeLoad)

**Production Optimizations:**
- Gzip + Brotli compression via `vite-plugin-compression2`
- Bundle analysis via `rollup-plugin-visualizer` (mode: `analyze`)
- Hidden sourcemaps (`sourcemap: "hidden"`)
- CSS code splitting enabled
- Assets inline threshold: 4096 bytes

**Devtools:**
- TanStack Router devtools lazy-loaded in dev, tree-shaken in production (`__root.tsx`)

## Cross-Cutting Concerns

**Logging:**
- Web: `apps/web-vite/app/lib/observability/` (error boundary, performance/Web Vitals, structured logging)
- Backend: Sentry for error tracking (`services/backend/agent/sentry.go`), structured logging in Go services

**Validation:**
- Valibot schemas in `packages/data-layer/src/contracts/` (primary validation layer)
- Database constraints for data integrity
- Anti-regression guardrail: `scripts/check-migrated-stack-validators.mjs` (no-Zod enforcement)

**Authentication:**
- Supabase Auth (GoTrue) with JWT
- Hybrid session resolution: TanStack Start session (cookie) + JWT fallback (Authorization header)
- Profile-based tenant resolution via `profiles` table
- Auth utilities: `apps/web-vite/app/lib/auth/` (browser-session, login-flow, role-capabilities, route-guards, OpenFGA client)

**Authorization:**
- OpenFGA model: `config/openfga/authorization-model.fga`
- Client: `apps/web-vite/app/lib/auth/openfga-client.ts` (`checkAuthorization()`)
- Mode: `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce` (currently disabled)
- Role capabilities: `apps/web-vite/app/lib/auth/role-capabilities.ts`

**Icons:**
- Single library: Phosphor Icons (`@phosphor-icons/react`)
- Centralized re-exports: `apps/web-vite/app/components/icons/phosphor.tsx`
- No Lucide or Radix icons

**Multi-tenancy:**
- RLS policies in PostgreSQL
- `tenantId` in all server function contexts
- Hospital-level data isolation
- Super admin bypasses tenant scoping for platform management

---

*Architecture analysis: 2026-04-08*
