# Repository Structure

**Analysis Date:** 2026-03-05
**Post:** Priorities 1-7 completed + legacy bridge removed

## How Files Connect Across Directories

**Web page request:**

1. `apps/web/src/features/{domain}/` — UI components + hooks
2. calls `apps/web/src/lib/trpc/client.ts` — tRPC proxy client (`getWebTrpcClient()`)
3. sends typed procedure call to `/api/trpc` — handled by `src/app/api/trpc/[trpc]/route.ts`
4. tRPC router (`src/server/trpc/routers/*`) calls service modules directly with context (supabase, tenantId, userId, role, patientId)
5. service module (`src/lib/mobile/*`, `src/lib/schedule/*`, etc.) runs business logic + Supabase queries
6. some flows call `services/backend/` over HTTP — Go auth -> tenant -> rbac -> domain handler
7. queries PostgreSQL — schema defined in `supabase/migrations/`

**Mobile app request:**

1. `apps/mobile-*/src/app/(tabs)/*.tsx` — screens
2. calls `apps/mobile-*/src/lib/trpc/client.ts` — tRPC proxy client
3. sends procedure call to `/api/trpc` — same Next.js handler
4. same as web steps 4-7 above

**AI service request (independent):**

1. `services/ai/agents/*.py` — agent logic
2. calls `services/ai/clients/appointments.py` — HTTP client
3. calls `services/backend/` over HTTP — same auth chain

**Shared code flows:**
- `packages/shared/` — imported by all TypeScript apps (types, validators, Supabase client)
- `packages/api-client/` — imported by apps for tRPC client factory + Zod input schemas
- `apps/web/src/middleware/index.ts` — sits in front of ALL `/api/*` routes, injects auth headers

## Top-Level Layout

```text
Khanect OMNI/
├── package.json                    # pnpm workspace root
├── pnpm-workspace.yaml             # Workspace definition (apps/*, packages/*)
├── pnpm-lock.yaml                  # Lockfile
├── nx.json                         # Nx task runner configuration
├── tsconfig.base.json              # Shared path aliases (@khanect/shared, @khanect/api-client)
├── vitest.config.ts                # Root Vitest config
├── apps/
├── packages/
├── services/
├── infra/
├── supabase/
├── .github/
│   └── workflows/                  # CI/CD (ci.yaml, deploy-staging.yaml, deploy-production.yaml)
├── scripts/                        # Build/run helpers (run-web-command.mjs, run-go-command.mjs, etc.)
├── projects/
├── .planning/
└── docs/
```

## Web App (`apps/web/`)

### App Router Pages

```text
src/app/
├── layout.tsx                      # Root layout
├── page.tsx                        # Landing page
├── error.tsx                       # Error boundary
├── global-error.tsx                # Global error handler
│
├── (auth)/
│   ├── login/page.tsx
│   └── signup/page.tsx
├── auth/callback/route.ts          # OAuth callback
│
├── (dashboard)/
│   ├── layout.tsx
│   ├── dashboard/page.tsx          # Main dashboard
│   ├── patients/page.tsx           # Patient list
│   ├── patients/[id]/page.tsx      # Patient detail
│   ├── schedule/page.tsx           # Schedule view
│   ├── billing/page.tsx
│   ├── analytics/page.tsx
│   ├── documents/page.tsx
│   ├── settings/page.tsx
│   ├── statistics/page.tsx
│   └── error.tsx
│
├── (provider)/
│   ├── layout.tsx
│   └── provider/
│       ├── page.tsx
│       ├── patients/page.tsx
│       ├── patients/[id]/page.tsx
│       ├── schedule/page.tsx
│       └── settings/page.tsx
│
├── (facilities)/
│   ├── layout.tsx
│   └── facilities/
│       ├── page.tsx
│       ├── alerts/page.tsx
│       ├── history/page.tsx
│       ├── map/page.tsx
│       ├── schedule/page.tsx
│       └── settings/page.tsx
│
└── (fulfillment)/
    ├── layout.tsx
    ├── fulfillment/
    │   ├── page.tsx
    │   ├── schedule/page.tsx
    │   └── settings/page.tsx
    ├── alerts/page.tsx
    ├── inventory/page.tsx
    └── queue/page.tsx
```

### API Routes

```text
src/app/api/
├── health/route.ts                 # Health check
├── live/route.ts                   # Liveness probe
├── ready/route.ts                  # Readiness probe
└── trpc/[trpc]/route.ts            # tRPC handler (single public API endpoint)
```

### Server Layer (BFF)

```text
src/server/trpc/
├── context.ts                      # TrpcContext: supabase, userId, tenantId, role, patientId
├── trpc.ts                         # Procedure hierarchy (public -> authed -> tenant -> role)
├── router.ts                       # appRouter { schedule, mobile, abdm }
└── routers/
    ├── schedule.ts                 # events.list / .create / .update (calls lib/schedule/service.ts)
    ├── mobile.ts                   # 18 routes: tasks, patients, wards, alerts, scan, schedule, sync, upload, push
    └── abdm.ts                     # 7 routes: audit, consent, healthRecords
```

### Components

```text
src/components/
├── error-fallback.tsx
├── shared/
│   ├── layout/
│   │   ├── AppShell.tsx            # Dashboard shell
│   │   ├── Sidebar.tsx             # Main sidebar nav
│   │   ├── TopNavBar.tsx           # Top navigation
│   │   ├── ProviderAppShell.tsx
│   │   ├── ProviderSidebar.tsx
│   │   ├── FacilitiesAppShell.tsx
│   │   ├── FacilitiesSidebar.tsx
│   │   ├── FulfillmentAppShell.tsx
│   │   ├── FulfillmentSidebar.tsx
│   │   ├── AnalyticsLayout.tsx
│   │   ├── PageTransition.tsx
│   │   └── index.ts
│   └── providers/
│       └── ThemeProvider.tsx
└── ui/                             # 22 shared UI primitives
    ├── autocomplete.tsx, avatar.tsx, badge.tsx, bento-grid.tsx,
    │   breadcrumb.tsx, button.tsx, calendar.tsx, card.tsx,
    │   command.tsx, dialog.tsx, input.tsx, label.tsx,
    │   menu.tsx, scroll-area.tsx, select.tsx, separator.tsx,
    │   skeleton.tsx, sonner.tsx, table.tsx, tabs.tsx,
    │   tooltip.tsx, simple-tabs-with-underline-and-bold-font.tsx
```

### Feature Modules

```text
src/features/
├── auth/                           # Login/signup flows, RBAC, tenant context
├── billing/                        # Invoice management
├── dashboard/                      # Dashboard widgets (analytics, bento, stats)
├── documents/                      # Document management
├── facilities/                     # Facility views
├── fulfillment/                    # Order fulfillment board
├── patients/                       # Patient CRUD + detail views
├── provider/                       # Provider persona views
├── schedule/                       # Calendar + event management
├── settings/                       # App settings + theme
└── statistics/                     # Analytics charts (clinical, financial, operations)
```

### Libraries

```text
src/lib/
├── trpc/
│   └── client.ts                   # getWebTrpcClient() — typed against AppRouter
├── abdm/
│   ├── adapter.ts                  # ABDM API adapter
│   ├── fhir-mapper.ts              # FHIR R4 resource mapping
│   └── fhir-mapper.test.ts
├── auth/
│   ├── auth-fetch.ts               # Authenticated fetch wrapper
│   ├── client.ts                   # Auth client
│   ├── jwt.ts                      # JWT utilities
│   ├── require-tenant-access.ts    # Tenant guard
│   ├── session-provider.tsx        # React session context
│   ├── store.ts                    # Auth state store
│   ├── token-manager.ts            # Token refresh/storage
│   ├── token.ts                    # Token types
│   └── useAuth.ts                  # Auth hook
├── compliance/
│   ├── audit/audit-logger.ts       # Audit trail
│   └── consent/
│       ├── consent-manager.ts      # DPDP consent management
│       └── types.ts
├── config/
│   └── env.ts                      # Environment config
├── errors/
│   ├── boundary.tsx, correlation.ts, index.ts
│   ├── messages.ts, retry.ts, types.ts
├── jobs/
│   └── trigger.ts                  # Background job trigger
├── mobile/
│   ├── rate-limit.ts               # Mobile API rate limiting
│   ├── tasks/service.ts            # Task CRUD (list, get, update)
│   ├── wards/service.ts            # Ward/bed occupancy aggregation
│   ├── alerts/service.ts           # Composite alerts (urgent tasks + allergies)
│   ├── scan/service.ts             # Barcode lookup + OpenFGA scan.lookup
│   ├── patients/service.ts         # Patient CRUD + OpenFGA (read/register/edit)
│   ├── schedule/service.ts         # Mobile schedule with patient/provider scoping
│   ├── sync/delta-sync.ts          # Delta sync for offline
│   └── upload/chunked-upload.ts    # Chunked file upload
├── notifications/
│   └── push.ts                     # Push notification service
├── observability/
│   └── api-telemetry.ts            # API request telemetry
├── schedule/
│   ├── service.ts                  # Core schedule CRUD + conflict detection
│   ├── mapper.ts                   # DB row -> API contract mapping
│   ├── handlers.ts                 # NextRequest wrappers (web schedule routes)
│   ├── mobile-handlers.ts          # NextRequest wrappers (mobile schedule routes)
│   ├── index.ts, types.ts
└── supabase/
    ├── client.ts                   # Browser Supabase client
    ├── server.ts                   # Server Supabase client
    └── service-role.ts             # Service-role client

src/middleware/
└── index.ts                        # Next.js edge middleware

src/proxy.ts                        # Proxy configuration

src/jobs/
├── appointment-reminders.ts        # Reminder job
└── pdf-generator.ts                # PDF generation job
```

### Tests

Auth-specific files added for centralized and fine-grained authorization:
- `src/lib/auth/role-capabilities.ts` - effective-role resolution and role capability constants
- `src/lib/auth/openfga.ts` - OpenFGA adapter (`authorizeAccess`) with `disabled|shadow|enforce`
- `src/lib/auth/require-tenant-access.ts` - coarse tenant role gate using resolved effective role

```text
src/__tests__/
└── lib/auth/token-manager.test.ts

src/test/
├── setup.ts                        # Vitest test setup
├── integration/
│   ├── auth.test.ts
│   └── routing.test.ts
└── security/
    └── phase22-security.test.ts

# Feature-level tests (co-located):
src/features/fulfillment/lib/board-adapter.test.ts
src/features/fulfillment/lib/board-domain.test.ts
src/lib/abdm/fhir-mapper.test.ts
src/lib/mobile/rate-limit.test.ts
src/lib/schedule/mapper.test.ts
src/lib/utils.test.ts
src/lib/auth/openfga.test.ts
```

## Mobile Patient App (`apps/mobile-patient/`)

```text
├── eas.json                        # EAS build profiles (dev/preview/production)
├── .env.example                    # Environment variable template
src/
├── global.css
├── app/
│   ├── _layout.tsx                 # Root layout
│   ├── login.tsx
│   ├── signup.tsx
│   ├── booking.tsx                 # Appointment booking
│   └── (tabs)/
│       ├── _layout.tsx             # Tab navigator
│       ├── index.tsx               # Home
│       ├── appointments.tsx
│       ├── messages.tsx
│       ├── profile.tsx
│       └── records.tsx             # Health records
├── components/
│   └── providers/QueryProvider.tsx  # React Query provider
├── lib/
│   ├── api.ts                      # Legacy API wrapper (kept for compat)
│   ├── api/client.ts               # API client module
│   ├── trpc/client.ts              # mobilePatientTrpcClient
│   ├── auth/
│   │   ├── auth-client.ts
│   │   ├── token-storage.ts        # Secure token storage (expo-secure-store)
│   │   ├── token.ts
│   │   └── useAuth.ts
│   ├── push.ts
│   └── supabase.ts
├── db/                             # WatermelonDB offline-first layer
│   ├── schema.ts, database.ts
│   ├── appointmentRepository.ts
│   └── syncQueue.ts
└── stores/
    └── authStore.ts                # Zustand auth store
```

## Mobile Staff App (`apps/mobile-staff/`)

```text
├── eas.json                        # EAS build profiles (dev/preview/production)
├── .env.example                    # Environment variable template
src/
├── global.css
├── app/
│   ├── _layout.tsx                 # Root layout
│   ├── login.tsx
│   ├── patient/[id].tsx            # Patient detail
│   └── (tabs)/
│       ├── _layout.tsx             # Tab navigator
│       ├── index.tsx               # Home
│       ├── alerts.tsx
│       ├── scan.tsx                # Barcode scanner
│       ├── schedule.tsx
│       └── tasks.tsx
├── lib/
│   ├── api.ts                      # Legacy API wrapper (kept for compat)
│   ├── api/client.ts               # API client module
│   ├── trpc/client.ts              # mobileStaffTrpcClient
│   ├── auth/
│   │   ├── auth-client.ts
│   │   ├── token-storage.ts
│   │   ├── token.ts
│   │   └── useAuth.ts
│   ├── supabase.ts
│   ├── sync/
│   │   ├── worker.ts               # Queue-drain reconciliation
│   │   ├── conflictPolicy.ts       # Deterministic conflict resolution
│   │   └── reconciliationTelemetry.ts
│   └── __tests__/
│       ├── api-client.test.ts
│       ├── setup.ts
│       └── token-storage.test.ts
├── db/                             # WatermelonDB offline-first layer
│   ├── schema.ts, models.ts, database.ts
│   └── repositories (tasks, alerts, schedule_events, sync_queue)
└── stores/
    └── authStore.ts                # Zustand auth store
```

## Shared Packages

### `packages/api-client/` (`@khanect/api-client`)

```text
src/
├── index.ts                        # Re-exports schemas + trpc
├── schemas.ts                      # All 27 Zod input schemas (schedule, mobile, abdm)
└── trpc.ts                         # createApiTrpcProxyClient() factory, TRPC_ENDPOINT_PATH
```

### `packages/shared/` (`@khanect/shared`)

```text
src/
├── index.ts                        # Package entry (types, validators, supabase, constants)
├── constants/index.ts
├── types/index.ts                  # Domain interfaces (Tenant, User, Patient, Appointment, etc.)
├── validators/index.ts             # Zod schemas (tenant, patient, appointment, schedule, task, auth)
├── supabase/client.ts              # Shared Supabase client factory
├── load-web-env.test.ts
├── run-web-command-env.test.ts
└── validators/example.test.ts
```

## Backend Services (`services/backend/`)

```text
├── encore.app                      # Encore application config
├── go.mod                          # Go 1.24.0, encore.dev v1.52.1
├── go.sum
├── project.json                    # Nx targets
│
├── auth/
│   ├── api.go                      # Encore API handlers
│   ├── compat.go                   # Compatibility layer
│   ├── context.go                  # Auth context helpers
│   ├── errors.go                   # AuthError types
│   ├── middleware.go               # Auth middleware
│   ├── service.go                  # Token service
│   ├── validation.go               # JWT validation
│   ├── verifier.go                 # Token verifier
│   ├── middleware_test.go
│   ├── security_test.go
│   └── validation_test.go
│
├── tenant/
│   ├── context.go                  # Tenant context injection
│   ├── middleware.go               # SET app.current_tenant
│   ├── repository.go               # Tenant data access
│   ├── security_test.go
│   └── tenant_test.go
│
├── rbac/
│   ├── checker.go                  # Permission checker
│   ├── middleware.go               # RBAC middleware
│   ├── permissions.go              # Permission definitions
│   ├── roles.go                    # Role definitions
│   └── rbac_test.go
│
├── patients/
│   ├── patient.go                  # Patient types
│   ├── service.go                  # Patient CRUD handlers
│   └── patient_test.go
│
├── appointments/
│   ├── appointment.go              # Appointment types
│   ├── service.go                  # Booking handlers
│   └── appointment_test.go
│
├── billing/
│   ├── billing.go
│   ├── service.go
│   └── billing_test.go
│
├── inventory/
│   ├── inventory.go
│   ├── service.go
│   └── inventory_test.go
│
├── reports/
│   ├── reports.go
│   ├── service.go
│   └── reports_test.go
│
├── abdm/
│   ├── client.go                   # ABDM HTTP client
│   ├── repository.go               # ABDM data access
│   ├── security.go                 # ABDM security helpers
│   ├── service.go                  # ABDM service handlers
│   ├── types.go
│   └── service_test.go
│
├── observability/
│   └── auth/
│       ├── alerts.go               # Alert definitions
│       ├── logging.go              # Structured logging
│       └── metrics.go              # Prometheus metrics
│
├── security/
│   ├── jwt/
│   │   ├── config.go               # JWT config
│   │   ├── replay.go               # Replay attack protection
│   │   └── validator.go            # JWT validation
│   ├── redis_client.go             # TCPRedisClient (go-redis/v9)
│   └── redis_client_test.go
│
├── jobs/                           # PostgreSQL SKIP LOCKED job queue
│   ├── service.go                  # //encore:service, initService(), background worker
│   ├── api.go                      # POST /jobs/enqueue, GET /jobs/:id, POST /jobs/:id/cancel
│   ├── repository.go               # Enqueue, dequeue (SKIP LOCKED), complete, fail
│   ├── worker.go                   # Background dispatcher (2s poll, handler registry)
│   ├── types.go                    # Job struct, status constants
│   └── migrations/
│       ├── 001_jobs_tables.up.sql
│       └── 001_jobs_tables.down.sql
│
└── test/
    └── integration/
        ├── auth/auth_flow_test.go  # Auth integration tests
        └── fixtures/tokens.go      # Test token fixtures
```

## AI Service (`services/ai/`)

```text
├── .env.example
├── requirements.txt
├── pytest.ini
├── README.md
├── project.json                    # Nx targets
│
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application entry
│   ├── config.py                   # Settings (pydantic-settings)
│   ├── auth.py                     # JWT auth for AI endpoints
│   ├── middleware.py               # Request middleware
│   └── dependencies.py             # FastAPI dependency injection
│
├── agents/
│   ├── __init__.py
│   ├── base.py                     # Base agent class
│   ├── triage.py                   # Symptom triage agent
│   ├── booking.py                  # Appointment booking agent
│   ├── billing.py                  # Billing inquiry agent
│   ├── clinical.py                 # Clinical decision support
│   └── compliance.py               # Regulatory compliance agent
│
├── runtime/                        # Agno-backed provider/model routing + feature flags
│   └── agent_runtime.py
│
├── tools/
│   ├── __init__.py
│   ├── registry.py                 # Tool registration
│   ├── safety.py                   # Safety guardrails
│   ├── bootstrap.py                # Domain tool bootstrap
│   ├── icd11.py                    # ICD-11 lookup
│   ├── drug_interactions.py        # Drug interaction checker
│   ├── slot_checker.py             # Appointment slot availability
│   └── gst_calculator.py           # GST calculation
│
├── mcp_servers/                    # Model Context Protocol adapters
│   ├── fhir_server.py              # FHIR R4 MCP server
│   └── billing_server.py           # Billing MCP server
│
├── knowledge/                      # Hybrid knowledge base
│   ├── contracts.py
│   ├── store.py
│   └── seeds/                      # Seeded local datasets
│
├── integrations/
│   └── retell.py                   # Retell AI voice webhook
│
├── clients/
│   ├── __init__.py
│   └── appointments.py             # Backend appointment client
│
├── models/
│   ├── __init__.py
│   └── schemas.py                  # Pydantic request/response models
│
└── tests/
    ├── __init__.py
    ├── conftest.py                 # Pytest fixtures
    ├── test_auth.py
    ├── test_booking.py
    ├── test_safety.py
    └── test_triage.py
```

## CI/CD (`.github/workflows/`)

```text
├── ci.yaml                         # PR + push gate: TS (lint/typecheck/test/build), Go (build/vet/test), Python (pytest)
├── deploy-staging.yaml             # Auto on merge: Docker build + DOCR push + K8s staging apply
└── deploy-production.yaml          # Manual: verify images + re-tag + K8s production apply
```

## Infrastructure (`infra/`)

```text
├── docker/
│   ├── ai.Dockerfile               # AI service image
│   ├── backend.Dockerfile           # Go backend image
│   └── docker-compose.local.yaml    # Local dev stack
│
├── k8s/
│   ├── base/
│   │   ├── deployments.yaml         # Pod specs
│   │   ├── kustomization.yaml       # Kustomize base
│   │   ├── namespaces.yaml          # Namespace definitions
│   │   ├── network-policies.yaml    # Network isolation
│   │   ├── quotas.yaml              # Resource quotas
│   │   └── rbac.yaml                # K8s RBAC
│   └── overlays/
│       ├── staging/kustomization.yaml
│       └── production/kustomization.yaml
│
└── terraform/
    ├── main.tf                      # Provider, VPC, registry, firewall
    ├── doks.tf                      # DigitalOcean Kubernetes cluster
    ├── redis.tf                     # Managed Redis
    ├── spaces.tf                    # S3-compatible object storage
    └── variables.tf                 # All configuration variables
```

## Database Migrations

### Encore Per-Service Migrations (active)

Each Go service has its own `migrations/` directory with `.up.sql`/`.down.sql` files, wired via `sqldb.NewDatabase()`:

| Service | Files | Source |
|---|---|---|
| `tenant`, `auth`, `rbac`, `observability`, `security` | 1-2 migration pairs each | Sourced from `supabase/migrations/` |
| `patients`, `appointments`, `billing`, `inventory`, `reports` | 1-3 migration pairs each | Sourced from `supabase/migrations/` |
| `jobs` | 1 migration pair | New (SKIP LOCKED job queue) |

### Legacy Supabase Migrations (historical record)

`supabase/migrations/` — 29 migration files, ordered chronologically:

| File | Purpose |
|---|---|
| `004_rls_policies.sql` | Row-Level Security policies |
| `005_rbac_system.sql` | RBAC tables and roles |
| `006_audit_logs.sql` | Audit log table |
| `006_core_schema_patients.sql` | Patient schema |
| `007_mobile_sync.sql` | Mobile offline sync support |
| `008_push_notifications.sql` | Push notification tokens |
| `009_consent_management.sql` | DPDP consent tracking |
| `010_audit_logging.sql` | Extended audit logging |
| `011_abha_support.sql` | ABHA ID integration |
| `20260118*` (6 files) | Booking system (tables, functions, indexes, double-booking prevention) |
| `20260121*` (4 files) | Booking refinements (intent creation, confirmation, cleanup) |
| `20260131*` | KV table |
| `20260201*` (4 files) | Tenants, profiles, RLS helpers, auto-creation trigger |
| `20260224*` | Hardened service-role policies |
| `20260228*` (2 files) | Tenant RLS policies, inventory + reports tables |

## Project Files

```text
├── projects/
│   └── feature-stack-migration/
│       ├── docs/                    # TECH_STACK.md, closeout docs
│       ├── phases/                  # phase-01.md through phase-30.md
│       └── evidence/               # Migration evidence snapshots
│
├── .planning/
│   ├── codebase/                   # Architecture, stack, structure docs (this file)
│   ├── research/                   # Design research (typography, color)
│   └── specs/                      # UI specs (sidebar, schedule, etc.)
│
└── docs/
    └── plans/                      # Implementation plans
```
