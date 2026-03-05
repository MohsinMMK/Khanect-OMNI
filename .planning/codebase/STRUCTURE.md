# Repository Structure

**Analysis Date:** 2026-03-06
**Post:** Go agent cutover completed

## Request Flows

**Web and mobile request:**

1. UI calls `apps/web/src/lib/trpc/client.ts` or mobile tRPC clients
2. request hits `/api/trpc`
3. `apps/web/src/server/trpc/routers/*` dispatches into service modules
4. service modules query Supabase and call Go backend domains as needed

**AI compatibility request (`/api/ai/*`):**

1. request hits `services/backend/agent/api.go`
2. agent service resolves auth, tenant, and safety context
3. agent modules call backend adapters in `appointments`, `patients`, `billing`, and `jobs`
4. state is stored in the `agent` Encore database when deep-work or confirmations are involved

## Top-Level Layout

```text
Khanect OMNI/
├── apps/                           # Next.js web + Expo mobile apps
├── packages/                       # Shared TypeScript packages
├── services/
│   └── backend/                    # Encore monolith and agent service
├── infra/                          # Docker, Kubernetes, Terraform
├── supabase/                       # Shared PostgreSQL migrations
├── .github/workflows/              # CI/CD
├── .planning/codebase/             # Current architecture notes
└── docs/                           # Plans and design docs
```

## Web App (`apps/web/`)

```text
src/app/
├── (auth)/
├── (dashboard)/
├── (provider)/
├── (facilities)/
├── (fulfillment)/
└── api/
    ├── health/route.ts
    ├── live/route.ts
    ├── ready/route.ts
    └── trpc/[trpc]/route.ts

src/server/trpc/
├── context.ts
├── trpc.ts
├── router.ts
└── routers/

src/lib/
├── auth/
├── abdm/
├── compliance/
├── jobs/
├── mobile/
├── notifications/
├── schedule/
├── supabase/
└── trpc/
```

The old internal AI booking confirmation route is no longer part of the live structure.

## Mobile Apps

`apps/mobile-patient/` and `apps/mobile-staff/` both keep:

- Expo app routes
- auth/token storage
- tRPC client wiring
- sync and offline helpers where applicable

## Backend (`services/backend/`)

```text
services/backend/
├── encore.app
├── go.mod
├── project.json
├── auth/
├── tenant/
├── rbac/
├── patients/
├── appointments/
├── billing/
├── inventory/
├── reports/
├── abdm/
├── jobs/
├── security/
├── observability/
├── agent/
└── test/integration/
```

## Agent Service (`services/backend/agent/`)

```text
services/backend/agent/
├── api.go
├── service.go
├── types.go
├── repository.go
├── query.go
├── genkit.go
├── booking.go
├── notifications.go
├── notification_queue.go
├── retell.go
├── safety.go
├── tools.go
├── triage.go
├── context.go
├── migrations/
└── *_test.go
```

Key responsibilities:

- `/api/ai/*` compatibility surface
- booking confirmation persistence
- Retell webhook mapping and dispatch
- queued notification processing
- deep-work job state and replay

## CI/CD (`.github/workflows/`)

```text
.github/workflows/
├── ci.yaml                 # TypeScript + Go verification
├── deploy-staging.yaml     # Backend image build and staging rollout
└── deploy-production.yaml  # Backend image promotion and production rollout
```

## Infrastructure (`infra/`)

```text
infra/
├── docker/
│   ├── backend.Dockerfile
│   └── docker-compose.local.yaml
├── k8s/
│   ├── base/
│   └── overlays/
│       ├── staging/
│       └── production/
└── terraform/
```

## Shared Packages

- `packages/api-client/`: tRPC client factory and schemas
- `packages/shared/`: common types, validators, and shared Supabase helpers

## Verification-Relevant Paths

- backend tests: `services/backend/**/*_test.go`
- web tests: `apps/web/src/**/*.test.ts*`
- integration tests: `services/backend/test/integration/`
