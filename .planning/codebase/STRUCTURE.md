# Project Structure

**Analysis Date:** 2026-03-23

## Monorepo Layout

```
khanect-omni/
├── apps/
│   ├── web/                    # Next.js 16.2 web application
│   ├── mobile-patient/         # Expo 55 patient mobile app
│   └── mobile-staff/           # Expo 55 staff mobile app
├── packages/
│   ├── api-client/             # Shared API contract, schemas, tRPC types
│   └── shared/                 # Shared validators, constants, types, Supabase helpers
├── services/
│   └── backend/                # Go Encore modular monolith (13 services)
├── infra/
│   ├── docker/                 # Docker configs for web deployment
│   ├── k8s/                    # Kubernetes manifests (base, overlays, supabase, auth, livekit)
│   ├── livekit/                # LiveKit Helm values (staging, production)
│   ├── observability/          # Grafana dashboards, Prometheus scrape configs
│   └── terraform/              # DigitalOcean DOKS, DB, Redis, Spaces
├── config/
│   └── openfga/                # OpenFGA authorization model + lifecycle
├── supabase/
│   └── migrations/             # 33 shared Supabase migration files
├── scripts/                    # Build, deploy, audit, and utility scripts
├── docs/                       # Reference docs (UI, auth, security)
├── tests/                      # Cross-app integration tests and shared test fixtures
├── .planning/                  # GSD planning docs (codebase analysis, phases, milestones)
├── .github/workflows/          # CI/CD (ci.yaml, deploy-staging.yaml, deploy-production.yaml)
├── package.json                # Root workspace package
├── pnpm-workspace.yaml         # Workspace definition: apps/*, packages/*
├── nx.json                     # Nx build orchestration config
├── tsconfig.base.json          # Shared TypeScript config
└── vitest.config.ts            # Root Vitest config
```

### Root Configuration Files

| File | Purpose |
|---|---|
| `package.json` | Root workspace scripts, devDependencies |
| `pnpm-workspace.yaml` | Workspace packages: `apps/*`, `packages/*` |
| `nx.json` | Nx caching, target defaults, named inputs |
| `tsconfig.base.json` | Shared TypeScript compiler options, path aliases |
| `vitest.config.ts` | Root Vitest configuration |
| `.nvmrc` | Node.js version pinning |
| `.dockerignore` | Docker build exclusions |
| `.gitignore` | Git exclusions (node_modules, .next, dist, .env.local, bun.lock, etc.) |

## apps/web/ — Next.js Web Application

### Route Structure (app/)

```
apps/web/src/app/
├── layout.tsx                  # Root layout: TRPCProvider → ThemeProvider → TooltipProvider
├── page.tsx                    # Landing page
├── globals.css                 # Global styles (Tailwind, OKLCH tokens)
├── error.tsx                   # Root error boundary
├── global-error.tsx            # Global error boundary
├── (auth)/                     # Auth route group (minimal layout)
│   ├── layout.tsx
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   └── consent/[id]/page.tsx
├── (dashboard)/                # Admin dashboard route group
│   ├── layout.tsx              # UniversalLayout persona="admin"
│   ├── dashboard/page.tsx
│   ├── patients/
│   │   ├── page.tsx
│   │   ├── new/page.tsx
│   │   └── [id]/page.tsx
│   ├── schedule/page.tsx
│   ├── billing/page.tsx
│   ├── compliance/page.tsx
│   ├── documents/page.tsx
│   ├── staff/page.tsx
│   ├── statistics/page.tsx
│   ├── settings/page.tsx
│   ├── analytics/page.tsx
│   ├── ai-assistant/page.tsx
│   └── api-docs/page.tsx
├── (platform)/                 # Super admin route group
│   ├── layout.tsx              # PlatformSidebar (dedicated)
│   └── platform/
│       ├── page.tsx            # Platform overview
│       ├── hospitals/
│       │   ├── page.tsx
│       │   └── [id]/page.tsx
│       ├── users/page.tsx
│       └── settings/page.tsx
├── (provider)/                 # Provider/doctor route group
│   ├── layout.tsx              # UniversalLayout persona="provider"
│   └── provider/
│       ├── page.tsx
│       ├── patients/
│       │   └── [id]/page.tsx
│       ├── schedule/page.tsx
│       └── settings/page.tsx
├── (facilities)/               # Facilities route group
│   ├── layout.tsx              # UniversalLayout persona="facilities"
│   └── facilities/
│       ├── page.tsx
│       ├── alerts/page.tsx
│       ├── history/page.tsx
│       ├── map/page.tsx
│       ├── schedule/page.tsx
│       └── settings/page.tsx
├── (fulfillment)/              # Fulfillment route group
│   ├── layout.tsx              # UniversalLayout persona="fulfillment"
│   ├── fulfillment/
│   │   ├── page.tsx
│   │   ├── schedule/page.tsx
│   │   └── settings/page.tsx
│   ├── alerts/page.tsx
│   ├── inventory/page.tsx
│   └── queue/page.tsx
├── api/
│   ├── trpc/[trpc]/route.ts   # tRPC fetch handler
│   ├── ai/chat/route.ts       # AI chat API route
│   ├── health/route.ts        # Health check
│   ├── live/route.ts          # Liveness probe
│   └── ready/route.ts         # Readiness probe
└── auth/
    └── callback/               # Supabase auth callback
```

Route files under `apps/web/src/app/` are mostly thin wrappers. Page-level UI composition typically lives in `apps/web/src/features/*/pages/`.

### Feature Modules (features/)

```
apps/web/src/features/
├── auth/                       # Authentication
│   ├── context/                # Auth context providers
│   ├── hooks/                  # Auth hooks
│   ├── lib/rbac.ts             # Path-based RBAC (canAccessPath, getDefaultRouteForRole)
│   ├── services/               # Auth service layer
│   └── types/                  # Auth type definitions
├── billing/
│   └── components/             # Billing UI components
├── compliance/
│   └── components/             # Compliance monitoring UI
├── dashboard/
│   ├── components/             # Dashboard widgets, charts
│   ├── hooks/                  # Dashboard data hooks
│   └── lib/                    # Dashboard business logic
├── documents/
│   └── components/             # Document management UI
├── facilities/
│   └── components/             # Facilities management UI
├── fulfillment/
│   ├── components/             # Fulfillment UI
│   └── lib/                    # Fulfillment logic
├── marketing/
│   └── components/             # Marketing/landing page components
├── patients/
│   ├── components/
│   │   ├── abdm/               # ABDM integration UI (AbdmIntakeStep, PatientAbdmCard, ConsentApproval)
│   │   ├── clinical/           # Clinical data (HealthBodySystems, HeartRateChart, WeightChart)
│   │   ├── sidebar/            # Patient detail sidebar cards
│   │   └── visit/              # Visit details (ExaminationCard, LabResults, VisitSummary)
│   ├── lib/patientApi.ts       # Patient API client
│   └── pages/                  # Page-level components (Index, Details, New)
├── platform-admin/
│   ├── components/             # PlatformSidebar, hospital/user management
│   ├── hooks/                  # Platform data hooks
│   └── pages/                  # Platform page content components
├── provider/
│   └── components/             # Provider-specific UI
├── schedule/
│   ├── components/             # Scheduling UI
│   ├── lib/                    # Schedule logic
│   └── pages/                  # Schedule page content
├── settings/
│   ├── components/             # Settings UI
│   ├── hooks/                  # Settings hooks
│   └── pages/                  # Settings page content
├── staff/
│   └── components/             # Staff management UI
└── statistics/
    ├── components/             # Statistics/analytics UI
    └── lib/                    # Statistics logic
```

### Server Layer (server/)

```
apps/web/src/server/trpc/
├── context.ts                  # TrpcContext creation (supabase, userId, tenantId, role, patientId, isSuperAdmin)
├── trpc.ts                     # Procedure definitions (public, authed, tenant, role, superAdmin)
├── router.ts                   # appRouter composition (6 sub-routers)
└── routers/
    ├── dashboard.ts            # Dashboard: stats, patients, appointments CRUD
    ├── schedule.ts             # Schedule operations
    ├── mobile.ts               # Mobile endpoints (sync, upload, scan, billing, compliance)
    ├── abdm.ts                 # ABDM health data exchange
    ├── compliance.ts           # Compliance monitoring and audits
    └── platform.ts             # Super admin: hospitals, users, platform settings
```

### Library Modules (lib/)

```
apps/web/src/lib/
├── abdm/                       # ABDM adapter, FHIR mapper
│   ├── adapter.ts
│   └── fhir-mapper.ts
├── auth/                       # Auth utilities
│   ├── openfga.ts              # authorizeAccess() — fine-grained authorization
│   ├── openfga-observability.ts
│   └── role-capabilities.ts    # Role sets, capability checks
├── compliance/                 # Compliance services
│   ├── admin-service.ts
│   ├── audit/
│   ├── consent/
│   └── service.ts
├── config/
│   └── env.ts                  # Environment variable loader
├── errors/                     # Error handling utilities
│   ├── boundary.tsx            # React error boundaries
│   ├── correlation.ts          # Correlation ID generation
│   ├── messages.ts             # SafeMessage user-facing errors
│   ├── retry.ts                # Retry with backoff
│   ├── types.ts                # Error type definitions
│   └── index.ts
├── features/
│   ├── component-registry.tsx  # Dynamic component registry
│   └── feature-flags.tsx       # Feature flag system
├── hooks/
│   ├── use-debounce.ts
│   ├── use-local-storage.ts
│   ├── use-media-query.ts
│   └── use-smart-query.ts
├── jobs/
│   └── trigger.ts              # Background job trigger
├── mobile/                     # Mobile-specific server modules
│   ├── alerts/
│   ├── billing/
│   ├── patients/
│   ├── scan/
│   ├── schedule/
│   ├── sync/
│   ├── tasks/
│   ├── upload/
│   ├── wards/
│   ├── rate-limit.ts           # Mobile API rate limiting
│   └── openfga-caller-context.test.ts
├── notifications/
│   └── push.ts                 # Push notification utility
├── observability/
│   └── api-telemetry.ts        # API call telemetry
├── redis/
│   └── client.ts               # Redis client (Upstash)
├── schedule/                   # Schedule business logic
│   ├── authorization.ts
│   ├── mapper.ts
│   ├── service.ts
│   └── types.ts
├── supabase/                   # Supabase client variants
│   ├── client.ts               # Browser client
│   ├── server.ts               # Server component client
│   ├── service-role.ts         # Service role client (admin ops)
│   └── browser-auth-recovery.ts
├── trpc/
│   ├── react.tsx               # tRPC React client + TRPCProvider
│   └── query-client.ts         # React Query client factory
├── utils.ts                    # General utilities
└── utils.test.ts
```

### Shared Components (components/)

```
apps/web/src/components/
├── config/                     # Component configuration
├── icons/                      # Icon components
├── shared/
│   ├── layout/                 # Layout system
│   │   ├── UniversalLayout.tsx # Single source of truth for persona layouts
│   │   ├── Sidebar.tsx         # Admin sidebar
│   │   ├── ProviderSidebar.tsx
│   │   ├── FacilitiesSidebar.tsx
│   │   ├── FulfillmentSidebar.tsx
│   │   ├── SharedSidebar.tsx   # Shared sidebar base
│   │   ├── TopNavBar.tsx
│   │   ├── PageTransition.tsx
│   │   ├── sidebar-config.ts   # Sidebar menu configuration
│   │   ├── AdminCalendarSidebar.tsx
│   │   ├── ProviderCalendarSidebar.tsx
│   │   ├── CalendarSidebar.tsx
│   │   ├── AnalyticsLayout.tsx
│   │   └── RightSidebarDrawer.tsx
│   └── providers/
│       └── ThemeProvider.tsx    # Theme context provider
├── ui/                         # shadcn/base-nova UI primitives (30+ components)
│   ├── alert.tsx, avatar.tsx, badge.tsx, button.tsx, card.tsx, ...
│   ├── sidebar.tsx             # Sidebar primitive
│   ├── sonner.tsx              # Toast notifications
│   └── tooltip.tsx
└── error-fallback.tsx          # Error fallback component
```

### Other Root Files

- `apps/web/src/proxy.ts` — Edge middleware (JWT validation, RBAC, rate limiting, tenant resolution)
- `apps/web/src/proxy.test.ts` — Middleware tests
- `apps/web/e2e/` — Playwright browser specs (`auth`, `navigation`, `critical-paths`, `abdm-intake`, `abdm-consent-approval`)
- `apps/web/playwright.config.ts` — Playwright config for desktop + mobile browser targets with a local `pnpm dev` web server

## apps/mobile-patient/ — Patient Mobile App

### Screen Structure

```
apps/mobile-patient/src/
├── app/
│   ├── _layout.tsx             # Root layout (Expo Router)
│   ├── (tabs)/
│   │   ├── _layout.tsx         # Tab navigator
│   │   ├── index.tsx           # Home tab
│   │   ├── appointments.tsx    # Appointments tab
│   │   ├── records.tsx         # Health records tab
│   │   ├── messages.tsx        # Messages tab
│   │   └── profile.tsx         # Profile tab
│   ├── login.tsx               # Login screen
│   ├── signup.tsx              # Signup screen
│   ├── booking.tsx             # Appointment booking
│   ├── billing.tsx             # Billing view
│   ├── compliance.tsx          # Compliance/consent view
│   ├── emergency.tsx           # Emergency screen
│   ├── voice-call.tsx          # Voice AI call
│   └── voice-history.tsx       # Voice call history
├── components/
│   ├── providers/              # Context providers
│   └── voice/                  # Voice call UI components
├── config/                     # App configuration
├── contexts/                   # React contexts
├── db/                         # SQLite offline database
├── hooks/                      # React hooks
├── lib/
│   ├── auth/                   # Auth utilities
│   ├── billing/                # Billing logic
│   ├── compliance/             # Compliance logic
│   ├── errors/                 # Error handling
│   ├── analytics/              # Analytics tracking
│   ├── sync/                   # Offline sync engine
│   └── trpc/                   # tRPC client for mobile
├── stores/                     # Zustand state stores
└── types/                      # TypeScript type definitions
```

## apps/mobile-staff/ — Staff Mobile App

### Screen Structure

```
apps/mobile-staff/src/
├── app/
│   ├── _layout.tsx             # Root layout (Expo Router)
│   ├── (tabs)/
│   │   ├── _layout.tsx         # Tab navigator
│   │   ├── index.tsx           # Home/dashboard tab
│   │   ├── schedule.tsx        # Schedule tab
│   │   ├── scan.tsx            # Patient QR scan tab
│   │   ├── tasks.tsx           # Task management tab
│   │   └── alerts.tsx          # Alerts tab
│   ├── login.tsx               # Login screen
│   └── patient/[id].tsx        # Patient detail screen
├── db/
│   └── repositories/           # SQLite data repositories
├── lib/
│   ├── auth/                   # Auth utilities
│   ├── sync/                   # Offline sync engine
│   └── trpc/                   # tRPC client for mobile
└── stores/                     # Zustand state stores
```

## services/backend/ — Go Encore Backend

### Service Directory Layout

```
services/backend/
├── encore.app                  # Encore app config (app ID: khanect-backend-66p2)
├── go.mod / go.sum             # Go module definition
├── infra-config.staging.json   # Encore infra config (staging)
├── infra-config.production.json # Encore infra config (production)
├── test/                       # Shared test utilities
├── agent/                      # AI agent service (largest: 40+ Go files)
├── auth/                       # Authentication service
├── tenant/                     # Tenant resolution service
├── rbac/                       # Role-based access control
├── patients/                   # Patient management
├── appointments/               # Appointment management
├── billing/                    # Billing service
├── inventory/                  # Inventory management
├── reports/                    # Report generation
├── abdm/                       # ABDM health exchange
├── jobs/                       # Background jobs
├── security/                   # JWT validation, replay protection
│   └── jwt/                    # JWT sub-package
└── observability/              # Metrics, logging, alerts
    ├── agent/                  # Agent-specific observability
    └── auth/                   # Auth-specific observability
```

### Per-Service Structure Pattern

Each service follows this pattern:

```
services/backend/{service}/
├── service.go                  # Service struct + initService() + //encore:service
├── {domain}.go                 # Domain logic (e.g., patient.go, appointment.go)
├── {domain}_test.go            # Domain tests
├── api.go                      # API endpoint definitions (//encore:api)
├── repository.go               # Database access layer (optional)
├── types.go                    # Type definitions (optional)
├── agent_adapter.go            # Agent bridge (patients, appointments, jobs only)
├── agent_adapter_test.go       # Agent adapter tests
├── encore.gen.go               # Encore-generated code (gitignored)
└── migrations/
    ├── 001_{name}.up.sql
    └── 001_{name}.down.sql
```

**Agent service** is the exception — much larger with specialized files for:
- Voice gateway: `voice_gateway.go`, `voice_session.go`, `livekit_*.go`, `stt_client.go`, `tts_client.go`, `audio_publish*.go`
- AI pipeline: `genkit.go`, `genkit_voice_pipeline.go`, `query.go`
- Agent types: `triage.go`, `booking.go`, `safety.go`, `escalation.go`
- Infrastructure: `circuit_breaker.go`, `feature_flags.go`, `notification_queue.go`, `compliance_alerts.go`, `compliance_scheduler.go`, `pricing.go`
- Audit/context: `audit.go`, `context.go`, `context_manager.go`, `sentry.go`
- Tools: `tools.go`, `language_detector.go`

### Migration Locations

13 service-specific migration directories:
- `services/backend/abdm/migrations/`
- `services/backend/agent/migrations/`
- `services/backend/appointments/migrations/`
- `services/backend/auth/migrations/`
- `services/backend/billing/migrations/`
- `services/backend/inventory/migrations/`
- `services/backend/jobs/migrations/`
- `services/backend/observability/migrations/`
- `services/backend/patients/migrations/`
- `services/backend/rbac/migrations/`
- `services/backend/reports/migrations/`
- `services/backend/security/migrations/`
- `services/backend/tenant/migrations/`

Plus shared Supabase migrations: `supabase/migrations/` (33 files)

## packages/ — Shared Packages

### api-client

```
packages/api-client/src/
├── index.ts                    # Package exports (TRPC_ENDPOINT_PATH, etc.)
├── schemas.ts                  # Zod input schemas for tRPC procedures
├── mobile-contract.ts          # Mobile API contract type definitions
├── mobile-contract.typecheck.ts # Contract type verification
└── trpc.ts                     # tRPC client utilities
```

### shared

```
packages/shared/src/
├── index.ts                    # Package barrel export
├── constants/index.ts          # Shared constants
├── supabase/client.ts          # Supabase client factory
├── types/index.ts              # Shared TypeScript types
├── validators/
│   ├── index.ts                # Shared Zod validators
│   └── example.test.ts
├── load-web-env.test.ts        # Env loader tests
├── release-readiness.test.ts   # Release readiness tests
└── run-web-command-env.test.ts  # CLI env tests
```

## infra/ — Infrastructure

### Docker Configs

```
infra/docker/
├── docker-compose.local.yaml   # Local development compose
├── docker-compose.web.yml      # Production web deployment on Hostinger VPS
└── web.Dockerfile              # Web app Docker image
```

### Kubernetes Manifests

```
infra/k8s/
├── base/                       # Base K8s resources
│   ├── kustomization.yaml
│   ├── deployments.yaml        # Backend deployment specs
│   ├── ingress.yaml            # Ingress rules
│   ├── namespaces.yaml         # Namespace definitions
│   ├── network-policies.yaml   # Network isolation
│   ├── quotas.yaml             # Resource quotas
│   ├── rbac.yaml               # K8s RBAC
│   ├── redis.yaml              # Redis StatefulSet
│   └── coredns-custom.yaml     # DNS customization
├── overlays/
│   ├── staging/kustomization.yaml
│   └── production/kustomization.yaml
├── supabase/                   # Self-hosted Supabase stack
│   ├── kustomization.yaml
│   ├── cloudnative-pg.yaml     # CloudNativePG cluster
│   ├── gotrue.yaml             # GoTrue auth
│   ├── postgrest.yaml          # PostgREST API
│   ├── realtime.yaml           # Realtime subscriptions
│   ├── kong.yaml               # Kong API gateway
│   └── secrets.yaml            # Secret references
├── auth/
│   ├── kustomization.yaml
│   └── openfga.yaml            # OpenFGA deployment manifest
├── livekit/                    # LiveKit K8s resources
├── observability/
│   └── openfga-shadow-dashboard.json
└── web-deployment.yaml         # Web app K8s deployment
```

### Terraform

```
infra/terraform/
├── main.tf                     # Provider config, state backend
├── doks.tf                     # DigitalOcean Kubernetes cluster
├── database.tf                 # Managed PostgreSQL (if used)
├── redis.tf                    # Redis resources
├── spaces.tf                   # DigitalOcean Spaces (object storage)
├── variables.tf                # Input variables
└── testing.tfvars              # Test environment values
```

### LiveKit and Observability

```
infra/livekit/
├── values.staging.yaml         # LiveKit Helm values (staging)
└── values.production.yaml      # LiveKit Helm values (production)

infra/observability/livekit/
├── alerts.yaml                 # LiveKit alert rules
├── livekit-dashboard.json      # Grafana dashboard
└── prometheus-scrape.yaml      # Prometheus scrape config
```

## config/ — Configuration

```
config/openfga/
├── authorization-model.fga     # OpenFGA authorization model (types, relations, conditions)
└── lifecycle.json              # Model lifecycle configuration
```

## scripts/ — Utility Scripts

| Script | Purpose |
|---|---|
| `scripts/check-ci.sh` | Check CI pipeline status |
| `scripts/build-hostinger.mjs` | Direct VPS web build (bypasses pnpm/nx) |
| `scripts/hostinger-entry.js` | VPS entry point |
| `scripts/run-web-command.mjs` | Next CLI / pnpm resolver |
| `scripts/run-go-command.mjs` | Go resolver for backend |
| `scripts/preflight-release-readiness.mjs` | Release blocker check |
| `scripts/preflight-web-runtime.mjs` | Web runtime verification |
| `scripts/apply-supabase-migrations.sh` | Apply Supabase migrations |
| `scripts/apply-encore-migrations.sh` | Apply Encore migrations |
| `scripts/audit-shadcn-compliance.mjs` | shadcn/ui audit |
| `scripts/audit-hardcoded-values.mjs` | Find hardcoded values |
| `scripts/check-layout-spacing.mjs` | 16px spacing compliance |
| `scripts/check-livekit-secrets.mjs` | LiveKit secret verification |
| `scripts/generate-supabase-jwt.sh` | JWT generation utility |
| `scripts/test-auth.sh` | Auth flow testing |
| `scripts/fix-postgrest-role-grant.sh` | PostgREST role fix |
| `scripts/abdm/verify-callback-reachability.mjs` | ABDM callback verification |
| `scripts/openfga/sync-tuples.mjs` | OpenFGA tuple sync |
| `scripts/lib/load-web-env.mjs` | Env loading utility |
| `scripts/lib/release-readiness.mjs` | Release readiness checks |

## Key Entry Points

### Web App Entry

- **Root layout**: `apps/web/src/app/layout.tsx`
- **Edge middleware**: `apps/web/src/proxy.ts` (exported as `proxy`)
- **tRPC handler**: `apps/web/src/app/api/trpc/[trpc]/route.ts`
- **tRPC router**: `apps/web/src/server/trpc/router.ts` → `appRouter`

### API Routes

- `/api/trpc/*` — tRPC endpoint (all web + mobile data operations)
- `/api/ai/chat` — AI chat route (`apps/web/src/app/api/ai/chat/route.ts`)
- `/api/ai/query` — Agent query (Go Encore: `services/backend/agent/api.go`)
- `/api/ai/voice/token` — Voice token (Go Encore: `services/backend/agent/voice_gateway.go`)
- `/api/health`, `/api/live`, `/api/ready` — Health probes

### Backend Service Entry

- Encore app: `services/backend/encore.app`
- Each service auto-initializes via `initService()` on first request
- Agent service singleton: `sync.OnceValues(initService)` in `services/backend/agent/api.go`

### Mobile App Entry

- Patient: `apps/mobile-patient/src/app/_layout.tsx` (Expo Router root)
- Staff: `apps/mobile-staff/src/app/_layout.tsx` (Expo Router root)

## Where to Add New Code

### New Web Feature

1. Create feature directory: `apps/web/src/features/{name}/`
2. Add components: `apps/web/src/features/{name}/components/`
3. Add pages: `apps/web/src/features/{name}/pages/`
4. Add route: `apps/web/src/app/({route-group})/{name}/page.tsx`
5. If needs server data: add tRPC procedures to existing router or create new sub-router in `apps/web/src/server/trpc/routers/`

### New tRPC Router

1. Create router file: `apps/web/src/server/trpc/routers/{name}.ts`
2. Register in `apps/web/src/server/trpc/router.ts`

### New Backend Service

1. Create directory: `services/backend/{name}/`
2. Add `service.go` with `//encore:service` annotation
3. Add `migrations/` directory with SQL files
4. Add domain logic in `{name}.go`
5. Add tests in `{name}_test.go`

### New UI Component

- **Shared primitive**: `apps/web/src/components/ui/{name}.tsx` (shadcn/base-nova)
- **Feature-specific**: `apps/web/src/features/{feature}/components/{Name}.tsx`
- **Layout component**: `apps/web/src/components/shared/layout/{Name}.tsx`

### New Shared Utility

- **Web-only**: `apps/web/src/lib/{module}/`
- **Cross-package**: `packages/shared/src/`
- **API contract**: `packages/api-client/src/`

### New Mobile Screen

- Patient: `apps/mobile-patient/src/app/{screen}.tsx` or `apps/mobile-patient/src/app/(tabs)/{tab}.tsx`
- Staff: `apps/mobile-staff/src/app/{screen}.tsx` or `apps/mobile-staff/src/app/(tabs)/{tab}.tsx`

## Special Directories

| Directory | Purpose | Generated | Committed |
|---|---|---|---|
| `.planning/` | GSD planning docs, phase plans, codebase analysis | No | Yes |
| `.planning/codebase/` | Auto-generated codebase analysis docs | Yes (by mapper) | Yes |
| `.github/workflows/` | CI/CD pipeline definitions | No | Yes |
| `apps/web/.next/` | Next.js build output | Yes | No |
| `packages/*/dist/` | Package build output | Yes | No |
| `services/backend/.encore/` | Encore generated code | Yes | No |
| `node_modules/` | Dependencies | Yes | No |
| `.nx/` | Nx cache | Yes | No |
| `supabase/migrations/` | Database migrations | No | Yes |
| `tests/` | Cross-app integration tests and shared test fixtures | No | Yes |
| `.worktrees/` | Git worktrees for parallel development | No | Partial |

---

*Structure analysis: 2026-03-23*
