# Architecture

**Analysis Date:** 2026-03-03
**Scope:** Current local workspace snapshot (`D:\Khanect OMNI`), post-Priority 6 (all priorities completed except 5.1)

## System Overview

Khanect Omni Health is a multi-tenant hospital management platform targeting 5-10 hospitals in Hyderabad, India. The system is organized as a polyglot monorepo with three language stacks:

- **TypeScript** — Web dashboard (Next.js) and two mobile apps (Expo/React Native)
- **Go** — Backend modular monolith (Encore.go)
- **Python** — AI service with domain-specific agents (FastAPI)

## Monorepo Structure

```text
Khanect OMNI/
├── package.json                        # pnpm workspace root
├── pnpm-workspace.yaml                 # Workspace: apps/* + packages/*
├── pnpm-lock.yaml                      # Lockfile
├── nx.json                             # Nx task runner config
├── tsconfig.base.json                  # Shared path aliases
├── vitest.config.ts                    # Root Vitest config
│
├── apps/
│   ├── web/                            # Next.js hospital dashboard
│   │   ├── project.json                # Nx targets
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/             # Login, signup
│   │       │   ├── (dashboard)/        # Main dashboard pages
│   │       │   ├── (facilities)/       # Facility management
│   │       │   ├── (fulfillment)/      # Order fulfillment
│   │       │   ├── (provider)/         # Provider views
│   │       │   └── api/
│   │       │       ├── health/         # Health check
│   │       │       ├── live/           # Liveness probe
│   │       │       ├── ready/          # Readiness probe
│   │       │       └── trpc/[trpc]/    # tRPC handler (the ONLY public API endpoint)
│   │       ├── server/
│   │       │   ├── trpc/               # tRPC routers, context, procedures
│   │       │   │   ├── context.ts      # TrpcContext from request
│   │       │   │   ├── trpc.ts         # Procedure hierarchy
│   │       │   │   ├── router.ts       # appRouter { schedule, mobile, abdm }
│   │       │   │   └── routers/        # Domain routers
│   │       ├── lib/
│   │       │   ├── trpc/client.ts      # Web tRPC client
│   │       │   ├── auth/               # Token manager, JWT, auth-fetch, OpenFGA
│   │       │   ├── abdm/               # ABDM adapter + FHIR mapper
│   │       │   ├── compliance/         # Consent manager, audit logger
│   │       │   ├── mobile/             # Mobile service modules (tasks, wards, alerts, scan, patients, schedule)
│   │       │   ├── notifications/      # Push token management
│   │       │   ├── schedule/           # Schedule service, mapper, parsers
│   │       │   └── supabase/           # Supabase client (server, client, service-role)
│   │       ├── features/               # Domain feature modules
│   │       ├── components/             # Shared UI components
│   │       └── middleware/index.ts     # Edge middleware (JWT parse, header injection)
│   │
│   ├── mobile-patient/                 # Expo SDK 55 patient app
│   │   ├── project.json
│   │   └── src/lib/trpc/client.ts      # Patient tRPC client
│   │
│   └── mobile-staff/                   # Expo SDK 55 staff app
│       ├── project.json
│       └── src/lib/trpc/client.ts      # Staff tRPC client
│
├── packages/
│   ├── api-client/                     # @khanect/api-client — tRPC factory + Zod schemas
│   │   ├── project.json
│   │   └── src/
│   │       ├── schemas.ts              # All 27 procedure input schemas
│   │       └── trpc.ts                 # createApiTrpcProxyClient() factory
│   └── shared/                         # @khanect/shared — types, validators, Supabase client
│       └── project.json
│
├── services/
│   ├── backend/                        # Go 1.24 + Encore.go v1.52.1
│   │   ├── project.json                # Nx targets (go test, go build, go vet)
│   │   ├── auth/                       # JWT verification, token service
│   │   ├── tenant/                     # Tenant context + middleware
│   │   ├── rbac/                       # Role-based access control
│   │   ├── patients/                   # Patient CRUD
│   │   ├── appointments/               # Appointment scheduling
│   │   ├── billing/                    # Billing + invoicing
│   │   ├── inventory/                  # Medical inventory
│   │   ├── reports/                    # Report generation
│   │   ├── abdm/                       # ABDM health data exchange
│   │   ├── observability/              # Logging, alerts, metrics
│   │   ├── security/                   # JWT config, replay protection
│   │   └── test/integration/           # Integration test fixtures
│   └── ai/                             # Python FastAPI AI service
│       ├── project.json                # Nx targets (pytest, compileall)
│       ├── agents/                     # triage, booking, billing, clinical, compliance
│       ├── tools/                      # Tool registry + safety guardrails
│       ├── clients/                    # Backend HTTP clients
│       └── tests/
│
├── infra/
│   ├── terraform/                      # DigitalOcean IaC (DOKS, Redis, Spaces)
│   ├── k8s/                            # Kubernetes manifests (base + staging/production overlays)
│   └── docker/                         # Dockerfiles + docker-compose.local.yaml
│
└── supabase/
    └── migrations/                     # 29 PostgreSQL migration files
```

## How Everything Connects

End-to-end request flow showing which codebase calls which:

```mermaid
flowchart LR
    subgraph Clients
        WEB[Web Dashboard<br/>apps/web]
        MP[Mobile Patient<br/>apps/mobile-patient]
        MS[Mobile Staff<br/>apps/mobile-staff]
    end

    subgraph "Next.js BFF (apps/web)"
        MW[Edge Middleware<br/>src/middleware/index.ts]
        TRPC["/api/trpc handler<br/>src/app/api/trpc/[trpc]/route.ts"]
        ROUTERS[tRPC Routers<br/>src/server/trpc/routers/*]
        SERVICES[Service Modules<br/>src/lib/mobile/*, schedule/*, abdm/*, compliance/*]
    end

    subgraph "Go Backend (services/backend)"
        AUTH[auth/middleware.go]
        TENANT[tenant/middleware.go]
        RBAC[rbac/middleware.go]
        DOMAIN[Domain services<br/>patients, appointments,<br/>billing, inventory, etc.]
    end

    subgraph "AI Service (services/ai)"
        AGENTS[agents/*<br/>triage, booking, billing,<br/>clinical, compliance]
    end

    DB[(PostgreSQL<br/>Supabase + RLS)]

    WEB -->|"lib/trpc/client.ts"| TRPC
    MP -->|"lib/trpc/client.ts"| TRPC
    MS -->|"lib/trpc/client.ts"| TRPC

    MW -->|"parses JWT, injects<br/>X-User-ID, X-Tenant-ID,<br/>X-User-Role headers"| TRPC

    TRPC --> ROUTERS
    ROUTERS -->|"direct calls"| SERVICES
    SERVICES -->|"Supabase queries"| DB
    SERVICES -->|"HTTP to Go backend"| AUTH

    AUTH -->|"verifies JWT signature"| TENANT
    TENANT -->|"SET app.current_tenant"| RBAC
    RBAC -->|"checks role permissions"| DOMAIN
    DOMAIN --> DB

    AGENTS -->|"clients/appointments.py"| AUTH
    AGENTS --> DB
```

**Reading the diagram:**
- **All three clients** (web + both mobile apps) call the same `/api/trpc` endpoint via tRPC proxy clients
- **Edge middleware** runs first on every request — parses JWT, injects auth headers
- **tRPC routers** receive typed procedure calls, then call service modules directly with context (supabase, tenantId, userId, role, patientId)
- **Service modules** (`lib/mobile/*`, `lib/schedule/*`, `lib/abdm/*`, `lib/compliance/*`) contain business logic, OpenFGA authorization checks, and Supabase queries
- **Go backend** receives HTTP requests from services, passing through the 3-step middleware chain (auth -> tenant -> RBAC) before domain handlers
- **AI service** runs independently, calls Go backend through its own HTTP client

## Client Layer

### Web Dashboard (`apps/web/`)

- **Framework:** Next.js 16.1.6 + React 19, Tailwind CSS 4, Base UI
- **Route groups:** `(auth)`, `(dashboard)`, `(facilities)`, `(fulfillment)`, `(provider)`
- **How it connects:** Pages in `src/features/*/` call `lib/trpc/client.ts` (`getWebTrpcClient()`) which sends typed requests to `/api/trpc`. Auth tokens come from `lib/auth/token-manager.ts`.

### Mobile Patient (`apps/mobile-patient/`)

- **Framework:** Expo SDK 55, React Native 0.83, NativeWind
- **How it connects:** `src/lib/trpc/client.ts` (`mobilePatientTrpcClient`) sends requests to `/api/trpc`. Tokens stored in `expo-secure-store` via `src/lib/auth/token-storage.ts`. State via Zustand + React Query.

### Mobile Staff (`apps/mobile-staff/`)

- **Framework:** Expo SDK 55, React Native 0.83, NativeWind
- **How it connects:** Same tRPC pattern as mobile-patient. Has additional hardware integration: `expo-camera` and `expo-barcode-scanner` for inventory/patient scanning.

## API / BFF Layer

The Next.js app acts as a Backend-for-Frontend. **All three clients call a single endpoint: `/api/trpc`.**

### tRPC Architecture

```text
/api/trpc (public endpoint)
├── appRouter
│   ├── schedule
│   │   └── events.list / events.create / events.update
│   ├── mobile
│   │   ├── tasks.list / tasks.get / tasks.update
│   │   ├── patients.list / patients.get
│   │   ├── wards.list / alerts.list / scan.lookup
│   │   ├── schedule.events.list / .create / .update / .setStatus
│   │   ├── sync.delta / upload.init / upload.status
│   │   └── push.register / push.unregister
│   └── abdm
│       ├── audit.list
│       ├── consent.request / .get / .grant / .revoke
│       └── healthRecords.discover / .fetch
```

### Procedure Hierarchy

```text
publicProcedure
└── authedProcedure (requires userId)
    └── tenantProcedure (requires tenantId + role)
        └── roleProcedure(roles[]) (requires specific role)
```

Role resolution for this chain is centralized in
`src/lib/auth/role-capabilities.ts` with effective-role precedence:
`role_override -> role`.

### Service Architecture

tRPC routers call service modules directly with the context they already have (supabase client, tenantId, userId, role, patientId). Service modules under `src/lib/` contain the business logic:

| Module | Responsibility |
|---|---|
| `lib/mobile/tasks/service.ts` | Task CRUD scoped to assigned user |
| `lib/mobile/wards/service.ts` | Ward/bed occupancy aggregation |
| `lib/mobile/alerts/service.ts` | Composite alerts (urgent tasks + allergies) |
| `lib/mobile/scan/service.ts` | Barcode lookup with OpenFGA `scan.lookup` |
| `lib/mobile/patients/service.ts` | Patient CRUD with OpenFGA (read/register/edit_profile/edit_clinical) |
| `lib/mobile/schedule/service.ts` | Mobile schedule with patient/provider auto-scoping |
| `lib/schedule/service.ts` | Core schedule (list/create/update appointments, conflict detection) |
| `lib/abdm/adapter.ts` | ABDM health records discovery + FHIR R4 bundle generation |
| `lib/compliance/consent/consent-manager.ts` | Consent lifecycle (request/grant/revoke/verify) |
| `lib/compliance/audit/audit-logger.ts` | Audit trail queries |
| `lib/mobile/sync/delta-sync.ts` | Incremental entity sync for offline-first mobile |
| `lib/mobile/upload/chunked-upload.ts` | Chunked file upload sessions |
| `lib/notifications/push.ts` | Push token registration/management |

### Health Probes

| Endpoint | Purpose |
|---|---|
| `/api/health` | Health check |
| `/api/live` | Kubernetes liveness |
| `/api/ready` | Kubernetes readiness |

## Backend Services

The Go backend (`services/backend/`) is a modular monolith built with **Encore.go v1.52.1**. Each service uses `//encore:api` decorators for routing.

**Middleware services** (run on every request, in order):

| Service | What it does | Passes to |
|---|---|---|
| `auth` | Verifies JWT signature, validates claims, rejects expired tokens | `tenant` |
| `tenant` | Extracts `x-tenant-id` from context, runs `SET app.current_tenant` on the DB session | `rbac` |
| `rbac` | Checks caller's role against required permissions for the endpoint | Domain handler |

**Domain services:**

| Service | Purpose | Key connections |
|---|---|---|
| `patients` | Patient CRUD, search, records | Reads/writes `patients` table |
| `appointments` | Slot booking, scheduling, availability | Reads/writes `appointments` + booking tables |
| `billing` | Invoice generation, payment tracking | Reads/writes `billing` tables |
| `inventory` | Medical supply and equipment management | Reads/writes `inventory` tables |
| `reports` | Report generation and export | Reads from multiple domain tables |
| `abdm` | ABHA ID registration, consent management, health record exchange | Calls external ABDM gateway via `abdm/client.go` |
| `jobs` | Durable job queue (PostgreSQL SKIP LOCKED) | Background dispatcher, handler registry |

**Cross-cutting services:**

| Service | Purpose |
|---|---|
| `observability` | Structured logging, Prometheus metrics, alert definitions |
| `security` | JWT configuration, replay attack protection, validator utilities |

**Handler pattern:**

```go
//encore:api method=POST path=/appointments auth
func BookSlot(ctx context.Context, req *BookRequest) (*BookResponse, error) {
    tenantID, err := requireTenant(ctx)
    // validate, insert, audit log
}
```

## AI Services

The AI service (`services/ai/`) is a **Python FastAPI** application that runs as a separate process.

**How it connects:** Receives authenticated requests (same Supabase JWTs, verified by `app/auth.py`), calls Go backend via `clients/appointments.py`. Does NOT access PostgreSQL directly.

| Agent | Purpose | Backend services it uses |
|---|---|---|
| `triage` | Symptom assessment, urgency classification | `patients` (read history) |
| `booking` | Appointment scheduling assistance | `appointments` (check availability, create bookings) |
| `billing` | Billing inquiry handling | `billing` (read invoices) |
| `clinical` | Clinical decision support | `patients` (read records) |
| `compliance` | Regulatory compliance checks | `abdm` (consent status) |

Supporting modules: `tools/registry.py` (agent actions), `tools/safety.py` (guardrails), `models/schemas.py` (Pydantic models).

## Data Layer

- **Database:** PostgreSQL via Supabase
- **Migrations:** 29 files in `supabase/migrations/`
- **Tenant isolation:** Row-Level Security (RLS) on all tables via `tenant_id`

**How RLS connects to the middleware chain:** The Go `tenant/middleware.go` runs `SET app.current_tenant = '<uuid>'`, and every table's RLS policy checks `current_setting('app.current_tenant')`. All queries are automatically filtered — no `WHERE tenant_id = ?` in application code.

```sql
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON patients
    USING (tenant_id = current_setting('app.current_tenant')::uuid);
```

## Auth & Security Flow

A concrete example — a staff member on the mobile app books an appointment:

1. **Mobile staff app** sends `mobile.schedule.events.create` via tRPC client to `/api/trpc`
2. **Edge middleware** (`src/middleware/index.ts`) parses JWT, injects `X-User-ID`, `X-Tenant-ID`, `X-User-Role` headers
3. **tRPC context** (`server/trpc/context.ts`) resolves user from Supabase, builds `TrpcContext`
4. **`roleProcedure`** checks that `staff` role is allowed for this procedure
5. **tRPC router** calls `createScheduleEvent()` from `lib/mobile/schedule/service.ts` with context
6. **Service module** runs OpenFGA `authorizeAccess()` check, then calls `createScheduleAppointment()` from `lib/schedule/service.ts`
7. **Schedule service** validates input, checks conflicts, inserts appointment via Supabase (RLS scopes to correct hospital)

For schedule, patient, scan, and upload flows, service modules call
`authorizeAccess()` from `src/lib/auth/openfga.ts` before side-effecting operations.

```mermaid
flowchart TD
    A[Staff Mobile App] -->|"mobile.schedule.events.create<br/>via tRPC client"| B

    subgraph "Next.js BFF"
        B[Edge Middleware] -->|"inject X-User-ID,<br/>X-Tenant-ID, X-User-Role"| C[tRPC Router + Procedure]
        C -->|"direct call with context"| D[Service Module + OpenFGA check]
    end

    subgraph "Go Backend Middleware Chain"
        D --> E["auth/middleware.go<br/>verify JWT signature"]
        E --> F["tenant/middleware.go<br/>SET app.current_tenant"]
        F --> G["rbac/middleware.go<br/>check staff permissions"]
    end

    G --> H["appointments/service.go<br/>insert appointment"]
    H --> I["PostgreSQL + RLS<br/>(auto-filtered to hospital)"]
```

**JWT claims:** `x-tenant-id`, `x-role`, `x-user-id`

**Error handling:** `AuthError` struct with `StatusCode`, `SafeMessage`, `CorrelationID` — internal details never exposed to clients.

## Multi-Tenancy Model

Every data table includes `tenant_id UUID NOT NULL`. Isolation enforced at three levels:

1. **JWT claims** — Tenant ID embedded in token at auth time
2. **Go middleware** — Sets PostgreSQL session variable
3. **RLS policies** — All queries automatically filtered

Cross-tenant data access is architecturally impossible when the middleware chain is intact.

## RBAC Model

Authorization is now split into two layers:

| Layer | Responsibility | Implementation |
|---|---|---|
| Coarse route gate | Persona-level role access | `roleProcedure()` + `role-capabilities.ts` |
| Fine-grained action gate | Resource and context checks | `authorizeAccess()` in `lib/auth/openfga.ts` |

OpenFGA-backed actions currently integrated in service modules include:

- `patient.read`, `patient.register`, `patient.edit_profile`, `patient.edit_clinical`
- `appointment.book`, `appointment.update`
- `report.upload`, `scan.lookup`

OpenFGA enforcement modes:

- `disabled` - skip OpenFGA checks
- `shadow` - evaluate but do not block on deny/error
- `enforce` - block on deny/error (including missing OpenFGA configuration)

## Workspace Management

- **pnpm** manages `apps/*` and `packages/*` (TypeScript workspaces)
- **Nx** orchestrates all 7 projects including Go backend and Python AI via `project.json` files
- Go and Python services are outside pnpm but registered in Nx with shell-based targets
- Path aliases defined in `tsconfig.base.json`: `@khanect/shared`, `@khanect/api-client`

## Infrastructure

### Docker

- `infra/docker/ai.Dockerfile` — AI service container
- `infra/docker/backend.Dockerfile` — Go backend container
- `infra/docker/docker-compose.local.yaml` — Local development stack

### Kubernetes

- **Base manifests** (`infra/k8s/base/`): deployments, namespaces, network policies, resource quotas, RBAC
- **Overlays**: `staging/`, `production/` (Kustomize)

### Terraform (DigitalOcean)

- `main.tf` — Provider + core resources
- `doks.tf` — Managed Kubernetes cluster
- `redis.tf` — Managed Redis
- `spaces.tf` — Object storage (S3-compatible)
- `variables.tf` — Configuration variables

**Target region:** BLR1 (Bangalore) — required for DPDP Act 2023 data residency compliance.

## Deployment Flow

```mermaid
flowchart TD
    A[Source Repo] --> B[Build & Test]
    B --> C[Container Images]
    C --> D[Container Registry]
    D --> E[Kubernetes Cluster]

    E --> E1[Web Pod - Next.js]
    E --> E2[Backend Pod - Go/Encore]
    E --> E3[AI Pod - FastAPI]

    E1 --> F[PostgreSQL / Supabase]
    E2 --> F
    E3 --> E2

    G[Terraform] -->|Provisions| E
    G -->|Provisions| F
    G -->|Provisions| H[Redis]
    G -->|Provisions| I[Spaces Object Storage]
```

## Testing Architecture

| Stack | Framework | Location | Pattern |
|---|---|---|---|
| TypeScript | Vitest 4.x + @testing-library/react | `apps/*/`, `packages/*/` | Component + unit tests |
| Go | stdlib `testing` | `services/backend/**/*_test.go` | Table-driven tests, co-located |
| Python | pytest | `services/ai/tests/` | Agent + auth + safety tests |
| Integration | Go | `services/backend/test/integration/` | Auth flow, fixture-based |
