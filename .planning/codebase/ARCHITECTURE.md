# System Architecture

**Analysis Date:** 2026-03-25

## High-Level Overview

### System Diagram

```
                          +-----------------+
                          |   Web Browser   |
                          +--------+--------+
                                   |
                          +--------v--------+
                          |  Next.js 16.2   |  (DOKS apps-staging/apps-production)
                          |  Edge Middleware |  proxy.ts — JWT, RBAC, rate-limit
                          |  App Router     |  Route groups: (dashboard), (platform), (provider), (facilities), (fulfillment), (auth)
                          |  tRPC Server    |  /api/trpc → appRouter
                          +---+------+------+
                              |      |
              +---------------+      +---------------+
              v                                      v
    +---------+---------+              +-------------+-------------+
    |  Supabase (DOKS)  |              |  Go Encore Backend (DOKS) |
    |  GoTrue (auth)    |              |  13 services              |
    |  PostgREST        |              |  agent, auth, tenant,     |
    |  Realtime         |              |  rbac, patients, appts,   |
    |  Kong gateway     |              |  billing, inventory,      |
    |  CloudNativePG    |              |  reports, abdm, jobs,     |
    +-------------------+              |  security, observability  |
              |                        +--+----------+----------+--+
              v                           |          |          |
    +---------+---------+      +----------v--+  +----v----+ +---v--------+
    | 1 Supabase PG DB  |      | 8 Encore DBs|  | LiveKit | | Sarvam AI  |
    | (profiles, RLS)   |      | (per-service)|  | (voice) | | (STT/TTS)  |
    +-------------------+      +-------------+  +---------+ +------------+

    +-------------------+      +-------------------+
    |  Expo Patient App |      |  Expo Staff App   |
    |  (mobile-patient) |      |  (mobile-staff)   |
    +--------+----------+      +--------+----------+
             |                          |
             +----------+  +-----------+
                        v  v
                   /api/trpc/mobile.*
```

### Request Flow (Client to DB)

1. **Browser/Mobile** sends request to Next.js on DOKS (`apps-staging` / `apps-production`) or `/api/trpc/mobile.*`
   - GitHub Actions runs on self-hosted runners on the Hostinger VPS, but the web workloads themselves are deployed as Kubernetes deployments via `infra/k8s/web/overlays/{staging,production}`
2. **Edge Middleware** (`apps/web/src/proxy.ts`) validates JWT via Supabase, resolves profile/role/tenant, enforces path-based RBAC, applies rate limiting for mobile
3. **tRPC Handler** (`apps/web/src/app/api/trpc/[trpc]/route.ts`) passes request to `appRouter`
4. **tRPC Context** (`apps/web/src/server/trpc/context.ts`) creates context with `supabase`, `db` (tenant-aware Supabase wrapper), `userId`, `tenantId`, `role`, `patientId`, `isSuperAdmin`. The `db` wrapper automatically sets tenant context for RLS policies.
5. **Procedure Guards** (`apps/web/src/server/trpc/trpc.ts`) enforce auth level: `publicProcedure` → `authedProcedure` → `tenantProcedure` → `roleProcedure(roles)` → `superAdminProcedure`
6. **Router Handler** executes business logic, calls Supabase (via service-role client) or Go backend
7. **OpenFGA** (`apps/web/src/lib/auth/openfga.ts`) provides fine-grained authorization checks (currently in shadow/disabled mode)
8. **Supabase RLS** enforces tenant isolation at the database layer

For AI/agent requests:
1. Client hits `/api/ai/*` endpoints directly on Go Encore backend
2. Agent service resolves identity, selects agent type, generates response via Genkit
3. Voice flow: client gets LiveKit token → connects to LiveKit room → agent processes audio via Sarvam STT → Genkit → Sarvam TTS

## Frontend Architecture

### Next.js App Router Structure

The web app uses Next.js 16.2 App Router with route groups for persona-based layouts.

**Root layout** (`apps/web/src/app/layout.tsx`): Wraps everything in `TRPCProvider` → `ThemeProvider` → `TooltipProvider`, mounts the global `Toaster`, and applies the Outfit font.

**Route groups** — each has its own layout with a persona-specific sidebar:

| Route Group | Layout File | Persona | Sidebar |
|---|---|---|---|
| `(dashboard)` | `apps/web/src/app/(dashboard)/layout.tsx` | `admin` | `UniversalLayout` with `Sidebar` |
| `(platform)` | `apps/web/src/app/(platform)/layout.tsx` | super admin | `PlatformSidebar` (dedicated) |
| `(provider)` | `apps/web/src/app/(provider)/layout.tsx` | provider/doctor | `UniversalLayout` with `ProviderSidebar` |
| `(facilities)` | `apps/web/src/app/(facilities)/layout.tsx` | facilities | `UniversalLayout` with `FacilitiesSidebar` |
| `(fulfillment)` | `apps/web/src/app/(fulfillment)/layout.tsx` | fulfillment | `UniversalLayout` with `FulfillmentSidebar` |
| `(auth)` | `apps/web/src/app/(auth)/layout.tsx` | unauthenticated | Minimal auth layout |

**Layout system**: `UniversalLayout` (`apps/web/src/components/shared/layout/UniversalLayout.tsx`) is the single source of truth for persona-based layouts. It wraps authenticated persona screens with `TenantProvider`, `CommandPaletteProvider`, `SidebarProvider`, and `RightSidebarDrawerProvider`. Sidebar configuration lives in `apps/web/src/components/shared/layout/sidebar-config.ts`.

**Route page pattern**: App Router `page.tsx` files are intentionally thin. Most route entries immediately delegate to feature-owned page content components under `apps/web/src/features/*/pages/`, which keeps routing concerns in `src/app/` and screen composition in feature modules.

### tRPC Client/Server Setup

**Server side:**
- Context creation: `apps/web/src/server/trpc/context.ts` — creates `TrpcContext` from request
- Procedure definitions: `apps/web/src/server/trpc/trpc.ts` — `publicProcedure`, `authedProcedure`, `tenantProcedure`, `roleProcedure()`, `superAdminProcedure`
- Router composition: `apps/web/src/server/trpc/router.ts` — merges 6 sub-routers
- Fetch handler: `apps/web/src/app/api/trpc/[trpc]/route.ts`

**Sub-routers:**

| Router | File | Purpose |
|---|---|---|
| `dashboard` | `apps/web/src/server/trpc/routers/dashboard.ts` | Dashboard stats, patient CRUD, appointments |
| `schedule` | `apps/web/src/server/trpc/routers/schedule.ts` | Scheduling operations |
| `mobile` | `apps/web/src/server/trpc/routers/mobile.ts` | Mobile app endpoints (sync, upload, scan, etc.) |
| `abdm` | `apps/web/src/server/trpc/routers/abdm.ts` | ABDM health data exchange |
| `compliance` | `apps/web/src/server/trpc/routers/compliance.ts` | Compliance monitoring |
| `platform` | `apps/web/src/server/trpc/routers/platform.ts` | Super admin cross-tenant ops |

**Client side:**
- `apps/web/src/lib/trpc/react.tsx` — `createTRPCReact<AppRouter>()` with `httpBatchLink`
- Uses `@tanstack/react-query` for caching

### Feature Module Pattern

Features follow a consistent structure under `apps/web/src/features/{name}/`:

```
features/{name}/
├── components/          # UI components (may have subdirectories)
├── hooks/               # React hooks (optional)
├── lib/                 # Business logic, API calls (optional)
├── pages/               # Page-level components (optional)
├── context/             # React context providers (optional)
├── services/            # Service layer (optional)
├── types/               # TypeScript types (optional)
└── index.ts             # Barrel exports
```

**Current feature modules:** `auth`, `billing`, `compliance`, `dashboard`, `documents`, `facilities`, `fulfillment`, `marketing`, `patients`, `platform-admin`, `provider`, `schedule`, `settings`, `staff`, `statistics`

Example — patients feature (`apps/web/src/features/patients/`):
- `components/` — `PatientHeader.tsx`, `abdm/`, `clinical/`, `sidebar/`, `visit/`
- `lib/patientApi.ts` — API client functions
- `pages/` — `PatientsIndexPageContent.tsx`, `PatientDetailsPageContent.tsx`, `NewPatientPageContent.tsx`

### State Management

- **Server state**: tRPC + React Query (primary data fetching pattern)
- **Client state**: React `useState`/`useReducer` for local UI state
- **Tenant/profile state**: `TenantProvider` (`apps/web/src/features/auth/context/TenantContext.tsx`) fetches tenant/profile context on the client via `fetchTenantContext()`, in parallel with the server-side auth context created by middleware and tRPC
- **Mobile state**: Zustand stores (`apps/mobile-patient/src/stores/`, `apps/mobile-staff/src/stores/`)
- **Mobile offline**: SQLite via `expo-sqlite` (`apps/mobile-patient/src/db/`, `apps/mobile-staff/src/db/`)

## Backend Architecture

### Encore Service Mesh

The Go backend (`services/backend/`) uses Encore.go v1.52.1 as the service framework. Each service is an `//encore:service` annotated struct with its own database and migrations.

**Service initialization pattern:**
```go
//encore:service
type Service struct {
    db   *sqldb.Database
    // ... service-specific fields
}

var dbServiceName = sqldb.NewDatabase("service_name", sqldb.DatabaseConfig{
    Migrations: "./migrations",
})

func initService() (*Service, error) { ... }
```

**API endpoint pattern:**
```go
//encore:api public raw method=POST path=/api/ai/query
func QueryAgent(w http.ResponseWriter, req *http.Request) { ... }

//encore:api public method=POST path=/api/ai/voice/token
func (s *Service) VoiceToken(ctx context.Context, req *VoiceTokenRequest) (*VoiceTokenResponse, error) { ... }
```

### Service Boundaries and Responsibilities

| Service | Directory | Database | Purpose |
|---|---|---|---|
| `agent` | `services/backend/agent/` | `agent` | AI compatibility, Genkit pipelines, voice gateway, triage, booking, compliance alerts, tool catalog |
| `auth` | `services/backend/auth/` | `auth` | JWT validation, Supabase compat, security middleware |
| `tenant` | `services/backend/tenant/` | (via shared) | Multi-tenant context, tenant resolution middleware |
| `rbac` | `services/backend/rbac/` | `rbac` | Role-based access control, permission checks |
| `patients` | `services/backend/patients/` | `patients` | Patient CRUD, agent adapter |
| `appointments` | `services/backend/appointments/` | `appointments` | Appointment CRUD, agent adapter |
| `billing` | `services/backend/billing/` | `billing` | Billing operations |
| `inventory` | `services/backend/inventory/` | `inventory` | Inventory management |
| `reports` | `services/backend/reports/` | `reports` | Report generation |
| `abdm` | `services/backend/abdm/` | `abdm` | ABDM integration, FHIR documents, consent, linking |
| `jobs` | `services/backend/jobs/` | `jobs` | Background job scheduling, worker, agent adapter |
| `security` | `services/backend/security/` | `security` | JWT config, replay protection, Redis client |
| `observability` | `services/backend/observability/` | `observability` | Agent metrics, logging, auth alerts |

### Inter-Service Communication

Services communicate via:
1. **Direct Go imports** — e.g., `import "backend/tenant"` in appointments service
2. **Agent adapters** — `services/backend/{appointments,patients,jobs}/agent_adapter.go` expose operations to the agent service
3. **Encore pub/sub** — for async events (notification queue in agent service)

### Database Per Service Pattern

Each Encore service owns its own PostgreSQL database with isolated migrations in `services/backend/{service}/migrations/`. The Supabase web database (shared across tRPC routers) is separate from the 8+ Encore databases.

## Auth & Security Architecture

### JWT Flow

```
Browser → Edge Middleware (proxy.ts) → Supabase getUser() → Profile lookup
    → Set x-tenant-id, x-user-id, x-user-role, x-super-admin headers
    → tRPC Context (context.ts) → Supabase getUser() + profiles query
    → Procedure guards (authed → tenant → role → superAdmin)
    → OpenFGA authorizeAccess() for fine-grained checks
```

**Middleware** (`apps/web/src/proxy.ts`):
- Validates JWT via `supabase.auth.getUser()`
- Loads profile from `profiles` table
- Enforces path-based RBAC via `canAccessPath()` from `apps/web/src/features/auth/lib/rbac.ts`
- Redirects super admins to `/platform`
- Rate limits mobile API routes (`/api/trpc/mobile.*`)

**tRPC procedure chain** (`apps/web/src/server/trpc/trpc.ts`):
- `publicProcedure` — no auth required
- `authedProcedure` — requires `userId` (authenticated)
- `tenantProcedure` — requires `tenantId` + `role`
- `roleProcedure(roles)` — requires specific role membership
- `superAdminProcedure` — requires `isSuperAdmin`

### Multi-Tenant Isolation (RLS)

- Supabase RLS policies enforce tenant isolation at the PostgreSQL level
- `tenant_id` is resolved from the `profiles` table and propagated via headers
- 33 migrations in `supabase/migrations/` define RLS policies
- Backend services use Encore's tenant middleware for Go-side isolation

### OpenFGA Authorization Model

- Model definition: `config/openfga/authorization-model.fga`
- Lifecycle config: `config/openfga/lifecycle.json`
- Client: `apps/web/src/lib/auth/openfga.ts` — `authorizeAccess(input)`
- Observability: `apps/web/src/lib/auth/openfga-observability.ts`
- **Enforcement modes**: `disabled` (allow all) | `shadow` (log denials, allow) | `enforce` (deny)
- **Current state**: Not deployed — falls back to allow-all

**Actions modeled**: `patient.read`, `patient.register`, `patient.edit_profile`, `patient.edit_clinical`, `appointment.book`, `appointment.update`, `report.upload`, `scan.lookup`

### Role Hierarchy and Capabilities

Defined in `apps/web/src/lib/auth/role-capabilities.ts`:

| Role Group | Roles | Capabilities |
|---|---|---|
| Admin | `admin`, `tenant_admin`, `super_admin`, `accounts`, `it`, `supervisor`, `manager` | All patient/appointment/report ops |
| Provider | `provider`, `doctor`, `medical`, `nursing`, `emergency`, `dietician`, `clinician` | Patient read/register/clinical, appointments |
| Receptionist | `receptionist`, `front_desk`, `frontdesk`, `registration` | Patient read/register, appointments |
| Fulfillment | `fulfillment`, `service`, `pharmacy`, `diagnostic`, `lab` | Patient read, reports |
| Facilities | `facilities`, `housekeeping`, `maintenance`, `security`, `ambulance` | Patient read |
| Patient | `patient` | Self-access only |

## AI Agent Architecture

### Agent Types and Routing

The agent service (`services/backend/agent/`) supports 5 agent types with role-based access:

| Agent | Purpose | Access |
|---|---|---|
| Triage | Symptom assessment, department routing | All roles |
| Booking | Appointment scheduling | Staff, providers, admins |
| Clinical | Clinical queries, patient data | Providers, admins |
| Billing | Billing queries, pricing | Staff, admins |
| Compliance | Regulatory compliance checks | Admins |

Agent selection happens in `services/backend/agent/query.go` via `selectQueryAgentName()` based on query context. Access control in `services/backend/agent/context.go` via `canQueryAgent()`.

### Genkit Pipeline Structure

- `services/backend/agent/genkit.go` — `GenkitQueryRuntime` wraps Firebase Genkit v1.4.0
- Supports dual providers: Anthropic (Claude 3.7 Sonnet) and Google (Gemini 2.5 Flash)
- `AI_PROVIDER_MODE=mock` enables `DeterministicQueryRuntime` for testing
- `services/backend/agent/genkit_voice_pipeline.go` — voice-specific pipeline

### Voice Gateway (LiveKit Integration)

- `services/backend/agent/livekit_config.go` — LiveKit configuration
- `services/backend/agent/livekit_token.go` — Token generation for room access
- `services/backend/agent/livekit_agent.go` — LiveKit agent participant
- `services/backend/agent/voice_gateway.go` — HTTP endpoint `POST /api/ai/voice/token`
- `services/backend/agent/voice_session.go` — Session state management
- `services/backend/agent/stt_client.go` / `tts_client.go` — Sarvam AI speech services
- `services/backend/agent/audio_publish.go` — Audio frame publishing (CGO/stub)

### Tool/Adapter Pattern

**Tool catalog** (`services/backend/agent/tools.go`):
- `ToolCatalog` manages available tools with role-based access
- Each `ToolDefinition` has `RequiredRole`, `AllowedRoles`, `AgentType`, `RiskLevel`, `SafetyTags`

**Agent adapters** (bridge between agent service and domain services):
- `services/backend/appointments/agent_adapter.go` — appointment operations for agents
- `services/backend/patients/agent_adapter.go` — patient operations for agents
- `services/backend/jobs/agent_adapter.go` — job operations for agents

**Safety layer** (`services/backend/agent/safety.go`):
- Input validation, content filtering
- Escalation handling (`services/backend/agent/escalation.go`)
- Circuit breaker (`services/backend/agent/circuit_breaker.go`)

## Data Architecture

### Database Topology

**Supabase Web Database (1):**
- Host: `db.khanect.com` (DOKS BLR1)
- Managed by: CloudNativePG (PG 16)
- Tables: `profiles`, `patients`, `appointments`, `documents`, and all web-facing tables
- Migrations: `supabase/migrations/` (33 files)
- Access: Supabase client (browser + server), PostgREST

**Encore Service Databases (13):**
- One per backend service (agent, auth, tenant, rbac, patients, appointments, billing, inventory, reports, abdm, jobs, security, observability)
- Migrations: `services/backend/{service}/migrations/`
- Access: Encore `sqldb.Database` in Go code

**Redis:**
- DOKS BLR1, `data` namespace, Redis 7.4 StatefulSet
- Used for: rate limiting, session caching, replay protection
- Client: `apps/web/src/lib/redis/client.ts`, `services/backend/security/redis_client.go`

### Migration Strategy

- **Supabase migrations**: Sequential SQL files in `supabase/migrations/` with timestamp prefixes
- **Supabase gateway reconciliation**: `kubectl apply -k infra/k8s/supabase` lays down placeholder Kong config, then `scripts/generate-supabase-jwt.sh` re-syncs live `supabase-jwt` keys into `kong-config` so `db.khanect.com` key-auth stays aligned with PostgREST and GoTrue
- **Encore migrations**: Per-service `up.sql`/`down.sql` pairs in `services/backend/{service}/migrations/`
- **Apply scripts**: `scripts/apply-supabase-migrations.sh`, `scripts/apply-encore-migrations.sh`

### Tenant Isolation at Data Layer

- Supabase RLS policies filter all queries by `tenant_id`
- `profiles.tenant_id` is the primary tenant discriminator
- Backend services receive `x-tenant-id` header and enforce via `backend/tenant` middleware
- Users without `tenant_id` (and not super admin) are redirected to `/settings`

## Platform Admin Architecture

### Super Admin Detection and Routing

- **Detection**: `profiles.is_super_admin` field, checked in middleware (`proxy.ts`) and tRPC context
- **Middleware redirect**: Super admins without explicit path are redirected to `/platform`
- **JWT metadata**: `app_metadata.is_super_admin` also used for detection

### Cross-Tenant Operations

- `superAdminProcedure` in `apps/web/src/server/trpc/trpc.ts` enforces `isSuperAdmin`
- `platform` tRPC router (`apps/web/src/server/trpc/routers/platform.ts`) provides cross-tenant CRUD
- Platform admin feature: `apps/web/src/features/platform-admin/` — components, hooks, pages

### Platform Route Group

- Routes: `apps/web/src/app/(platform)/platform/` — `page.tsx`, `hospitals/`, `hospitals/[id]/`, `users/`, `settings/`
- Layout: `apps/web/src/app/(platform)/layout.tsx` — uses `PlatformSidebar` (not `UniversalLayout`)
- Sidebar: `apps/web/src/features/platform-admin/components/PlatformSidebar.tsx`

## Cross-Cutting Concerns

### Error Handling

**SafeMessage pattern** (`apps/web/src/lib/errors/`):
- `messages.ts` — user-safe error messages
- `types.ts` — error type definitions
- `boundary.tsx` — React error boundaries
- `correlation.ts` — correlation ID generation for request tracing
- `retry.ts` — retry utilities with backoff

### Logging and Observability

- **Frontend**: `apps/web/src/lib/observability/api-telemetry.ts` — API call telemetry
- **Backend agent**: `services/backend/observability/agent/logging.go`, `metrics.go`, `alerts.go`
- **Backend auth**: `services/backend/observability/auth/logging.go`, `metrics.go`, `alerts.go`
- **OpenFGA shadow**: `infra/k8s/observability/openfga-shadow-dashboard.json` — Grafana dashboard for shadow mode decisions

### Compliance (ABDM / DPDP)

- **ABDM service**: `services/backend/abdm/` — ABHA ID linking, consent management, FHIR R4 documents
- **Frontend ABDM**: `apps/web/src/lib/abdm/` — adapter, FHIR mapper
- **tRPC ABDM router**: `apps/web/src/server/trpc/routers/abdm.ts`
- **Compliance module**: `apps/web/src/lib/compliance/` — admin service, audit, consent
- **Agent compliance**: `services/backend/agent/compliance_alerts.go`, `compliance_scheduler.go`
- **All patient data stays in India** (DOKS BLR1 region)

---

*Architecture analysis: 2026-03-25*
