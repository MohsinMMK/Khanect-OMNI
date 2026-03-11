# Repository Structure

**Analysis Date:** 2026-03-11
**Post:** All phases 1-7 completed, phase 6 blocked on DigitalOcean access, March 9-10 web cleanup batches merged, March 11 dependency refresh and repo gitignore cleanup merged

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
|-- apps/                           # Next.js web + Expo mobile apps
|-- packages/                       # Shared TypeScript packages
|-- services/
|   `-- backend/                    # Encore monolith and agent service
|-- config/
|   `-- openfga/                    # Repo-owned OpenFGA model and lifecycle
|-- infra/                          # Docker, Kubernetes, Terraform
|-- scripts/                        # Build, preflight, and sync helpers
|-- supabase/                       # Shared PostgreSQL migrations
|-- .github/workflows/              # CI/CD
|-- .planning/codebase/             # Current architecture notes
`-- docs/                           # Plans, auth, security, and UI reference docs
```

## Web App (`apps/web/`)

```text
src/app/
|-- (auth)/
|-- (dashboard)/
|   |-- ai-assistant/          # AI chat interface
|   |-- api-docs/              # API documentation (Scalar)
|   |-- analytics/
|   |-- billing/
|   |-- dashboard/
|   |-- documents/
|   |-- facilities/
|   |-- patients/
|   |-- schedule/
|   |-- settings/
|   |-- staff/
|   `-- statistics/
|-- (provider)/
|-- (facilities)/
|-- (fulfillment)/
|-- auth/
|   `-- callback/
|-- internal/
`-- api/
    |-- ai/chat/route.ts       # AI streaming chat endpoint
    |-- health/route.ts
    |-- live/route.ts
    |-- ready/route.ts
    `-- trpc/[trpc]/route.ts

src/features/
|-- auth/                           # context, hooks, lib, services, types
|-- billing/components/
|-- dashboard/components/           # analytics, bento, StatsCards
|-- documents/components/
|-- facilities/components/
|-- fulfillment/                    # components, lib (board-adapter, board-domain)
|-- patients/                       # components (clinical, sidebar, visit), lib, pages
|-- provider/components/
|-- schedule/                       # components, lib, pages
|-- settings/                       # components (appearance, notifications, profile, security, system), hooks, pages
`-- statistics/                     # components (clinical, financial, operations, overview)

src/components/
|-- icons/
|   `-- phosphor.tsx                # Lucide-compatible wrapper around Phosphor exports
|-- shared/
|   `-- layout/
`-- ui/                             # Base UI/shadcn-backed local primitives, token-aligned wrappers, and migration guard surfaces

src/server/trpc/
|-- context.ts
|-- trpc.ts
|-- router.ts
`-- routers/
    |-- abdm.ts
    |-- mobile.ts
    `-- schedule.ts

src/lib/
|-- abdm/
|-- auth/
|-- compliance/
|-- config/                         # env.ts
|-- errors/                         # boundary, correlation, messages, retry, types
|-- jobs/
|-- mobile/
|-- notifications/
|-- observability/                  # api-telemetry.ts
|-- redis/                          # client.ts
|-- schedule/
|-- supabase/
|-- trpc/
|   |-- client.ts                  # Legacy proxy client
|   |-- react.tsx                  # tRPC + React Query provider
|   `-- query-client.ts            # SSR-safe QueryClient factory
```

Additional web structure notes:

- `src/app/globals.css` is now a central structural artifact, not just styling glue. It contains semantic token definitions, palette overrides, and shared utilities (`shadow-soft`, `shadow-elevated`, layout gap helpers) consumed across dashboard, patients, provider, schedule, settings, and statistics flows.
- `src/features/settings/hooks/useColorTheme.ts` is the runtime bridge for supported accent variants (`emerald`, `sky`, `teal`).

## Mobile Apps

`apps/mobile-patient/` and `apps/mobile-staff/` both keep:

- Expo app routes
- auth/token storage
- tRPC client wiring
- sync and offline helpers with reconciliation telemetry

## Backend (`services/backend/`)

```text
services/backend/
|-- encore.app
|-- go.mod
|-- project.json
|-- auth/                           # + migrations/
|-- tenant/                         # + migrations/
|-- rbac/                           # + migrations/
|-- patients/                       # + migrations/
|-- appointments/                   # + migrations/
|-- billing/                        # + migrations/
|-- inventory/                      # + migrations/
|-- reports/                        # + migrations/
|-- abdm/                           # + migrations/
|-- jobs/                           # + migrations/
|-- security/                       # + migrations/
|-- observability/                  # + migrations/
|-- agent/                          # + migrations/
`-- test/integration/
```

Every domain service has its own `migrations/` directory for Encore-managed schema.

Agent adapter files exist in domain services for cross-service integration:

- `appointments/agent_adapter.go`
- `patients/agent_adapter.go`
- `jobs/agent_adapter.go`

## Agent Service (`services/backend/agent/`)

```text
services/backend/agent/
|-- api.go
|-- service.go
|-- types.go
|-- repository.go
|-- query.go
|-- genkit.go
|-- booking.go
|-- notifications.go
|-- notification_queue.go
|-- retell.go
|-- safety.go
|-- tools.go
|-- triage.go
|-- context.go
|-- migrations/
`-- *_test.go                       # 14 test files
```

Key responsibilities:

- `/api/ai/*` compatibility surface
- booking confirmation persistence
- Retell webhook mapping and dispatch
- queued notification processing
- deep-work job state and replay

## Shared Packages

- `packages/api-client/`: tRPC client factory, Zod schemas, typed mobile contract (`mobile-contract.ts`, `mobile-contract.typecheck.ts`)
- `packages/shared/`: common types, validators, constants, env loaders, Supabase helpers, release-readiness checks

## Config (`config/`)

```text
config/
`-- openfga/
    |-- authorization-model.fga     # Repo-owned OpenFGA model
    `-- lifecycle.json              # Publish/sync lifecycle metadata
```

## Scripts (`scripts/`)

| Script | Purpose |
| --- | --- |
| `run-web-command.mjs` | Runs web `dev` / `build` / `start` through the local Next CLI when possible, with package-manager fallback |
| `run-go-command.mjs` | Resolves Go command for backend targets |
| `preflight-release-readiness.mjs` | Validates repo-owned OpenFGA and mobile release prerequisites |
| `preflight-web-runtime.mjs` | Web runtime verification |
| `lib/load-web-env.mjs` | Env resolution helper |
| `lib/release-readiness.mjs` | Release readiness logic |
| `sync-agent-configs.sh` / `.ps1` | Agent config sync (cross-platform) |
| `sync-agents.js` | Agent sync orchestrator |
| `test-auth.sh` | Auth integration test runner |

## CI/CD (`.github/workflows/`)

```text
.github/workflows/
|-- ci.yaml                 # TypeScript + Go verification
|-- deploy-staging.yaml     # Backend image build and staging rollout
`-- deploy-production.yaml  # Backend image promotion and production rollout
```

## Infrastructure (`infra/`)

```text
infra/
|-- docker/
|   |-- backend.Dockerfile
|   `-- docker-compose.local.yaml
|-- k8s/
|   |-- base/
|   |   |-- deployments.yaml
|   |   |-- kustomization.yaml
|   |   |-- namespaces.yaml
|   |   |-- network-policies.yaml
|   |   |-- quotas.yaml
|   |   `-- rbac.yaml
|   `-- overlays/
|       |-- staging/kustomization.yaml
|       `-- production/kustomization.yaml
`-- terraform/
    |-- main.tf
    |-- variables.tf
    |-- doks.tf
    |-- redis.tf
    `-- spaces.tf
```

## Docs (`docs/`)

```text
docs/
|-- auth/                           # Auth documentation
|-- plans/                          # Dated planning and release-cleanup documents
|-- security/                       # Security docs and runbooks
`-- reference/                      # UI reference docs
    |-- 01-color-and-theme/
    |-- 02-spacing-and-layout/
    |-- 03-typography-and-data-display/
    |-- 04-components-and-patterns/
    |-- 05-motion-and-interaction/
    |-- 06-implementation-and-audit/
    `-- 07-screen-specifications/
```

Recent docs additions under `docs/plans/` capture the March 9-10 dashboard release cleanup, shared dashboard waves, mock API/adapters, preset merge, and palette cleanup work.

## Verification-Relevant Paths

- backend tests: `services/backend/**/*_test.go`
- web tests: `apps/web/src/**/*.test.ts*`
- e2e tests: `apps/web/e2e/*.spec.ts` (Playwright)
- icon regression test: `apps/web/src/test/icon-migration.test.ts`
- integration tests: `services/backend/test/integration/`
- shared tests: `packages/shared/src/**/*.test.ts`
- mobile tests: `apps/mobile-*/src/**/*.test.ts`
