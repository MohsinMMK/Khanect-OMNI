# Architecture

**Analysis Date:** 2026-03-11
**Scope:** Current local workspace snapshot (`D:\Khanect OMNI`) after phases 1-7, the March 9-10 dashboard/theme cleanup, the March 11 supported-latest dependency refresh (PR #2), and the repo gitignore cleanup

## System Overview

Khanect Omni Health is a multi-tenant hospital management platform for hospitals in Hyderabad, India. The runtime is now split across two language stacks:

- **TypeScript**: web dashboard and mobile apps
- **Go**: Encore modular monolith, including domain services and the AI agent service

## Runtime Topology

```text
Clients (web + mobile)
  -> /api/trpc on apps/web
  -> service modules in apps/web/src/lib/*
  -> Supabase + Go backend services

AI compatibility clients / voice integrations
  -> /api/ai/* on services/backend/agent
  -> backend domain adapters (appointments, patients, billing, jobs)
  -> Supabase / service-owned Encore databases
```

## Major Components

### Web and Mobile

- `apps/web/` is the Next.js BFF and the only public web/mobile API entrypoint through `/api/trpc`
- `apps/web/src/features/` holds feature modules: auth, billing, dashboard, documents, facilities, fulfillment, patients, provider, schedule, settings, statistics
- `apps/web/src/lib/` holds service modules: abdm, auth, compliance, config, errors, jobs, mobile, notifications, observability, redis, schedule, supabase, trpc
- `apps/web/src/app/globals.css` is part of the live architecture: it defines semantic design tokens, runtime palette overrides (`emerald`, `sky`, `teal`), and shared utility shadows used across the primary web surfaces
- `apps/mobile-patient/` and `apps/mobile-staff/` use shared tRPC contracts from `packages/api-client/`

The web runtime path was also standardized during the March cleanup:

- `apps/web/package.json` routes `dev`, `build`, and `start` through `scripts/run-web-command.mjs`
- `scripts/run-web-command.mjs` now prefers direct execution of the local Next CLI and falls back to package-manager resolution only when needed
- this script is now the canonical command bridge for local shells and GitHub Actions
- **React Compiler** is enabled for automatic memoization (30-50% performance improvement)
- **tRPC React Query** provides type-safe hooks: `useQuery`, `useMutation`, `useSuspenseQuery`
- **AI Assistant** at `/ai-assistant` with streaming chat via Vercel AI SDK
- **API Docs** at `/api-docs` with OpenAPI specification via Scalar

### Go Backend

`services/backend/` is the system of record for business operations:

- `patients/`
- `appointments/`
- `billing/`
- `inventory/`
- `reports/`
- `abdm/`
- `jobs/`
- `security/`
- `observability/`

Every domain service has its own Encore-managed `migrations/` directory.

Cross-cutting request middleware still flows through:

1. `auth`
2. `tenant`
3. `rbac`

### Agent Service

`services/backend/agent/` owns the AI compatibility and deep-work surface:

- `/api/ai/query`
- `/api/ai/query/stream`
- triage and safety endpoints
- booking parity endpoints
- Retell webhook intake
- deep-work job creation and replay endpoints

The agent service uses:

- Genkit-backed model routing with deterministic fallback
- adapter calls into backend domains via `agent_adapter.go` files in `appointments/`, `patients/`, and `jobs/`
- `services/backend/jobs/` for asynchronous notification delivery
- its own `agent` database for job and confirmation state

## Data Model and Isolation

- Supabase / PostgreSQL remains the primary data platform
- tenant isolation is enforced with RLS and tenant context propagation
- Encore service databases are used where service-owned state is appropriate, including the `agent` database
- job execution is durable through PostgreSQL-backed queue semantics in `services/backend/jobs/`

## AI and Notification Flow

### Query and Tooling

1. client calls `/api/ai/*`
2. `agent/api.go` resolves identity and tenant context
3. runtime selection happens in `agent/genkit.go`
4. domain work happens through adapters into backend services
5. results are returned on the compatibility contract

### Retell Booking Flow

1. Retell hits `POST /api/ai/booking/retell-webhook`
2. `agent/retell.go` verifies and maps the event
3. booking actions execute through the agent booking layer
4. notification requests are queued through `services/backend/jobs/`
5. async handlers enrich recipient data from backend patient and appointment services before dispatch

## Authorization

- **OpenFGA:** Repo-owned model at `config/openfga/authorization-model.fga` with lifecycle metadata at `config/openfga/lifecycle.json`
- **Enforcement modes:** `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce`
- **Web integration:** `apps/web/src/lib/auth/openfga.ts` (`authorizeAccess()`), `role-capabilities.ts` (role sets + guards)
- **Status:** All parity gaps closed (phases 2, 5, 7); staging enforce rehearsal pending external operator steps

## Infrastructure

### Containers

- `infra/docker/backend.Dockerfile` builds the backend image
- `infra/docker/docker-compose.local.yaml` runs backend plus Redis for local parity

### Kubernetes

- `infra/k8s/base/` contains deployment, service, namespace, network-policy, quota, and RBAC manifests
- `infra/k8s/overlays/staging/` and `production/` set environment-specific image tags and replica counts

### CI/CD

- `.github/workflows/ci.yaml` runs TypeScript and Go verification
- `.github/workflows/deploy-staging.yaml` builds and deploys the backend image
- `.github/workflows/deploy-production.yaml` verifies, tags, and rolls out the backend image

Operationally, `deploy-staging.yaml` now acts as the most reliable gate signal for `master` pushes because it reuses `ci.yaml` as `ci-gate`. On 2026-03-10 those gate jobs passed while actual deploy steps were skipped because deploy secrets were not configured.

## Testing Architecture

- TypeScript: Vitest in `apps/*` and `packages/*`
- Go: stdlib tests in `services/backend/**/*_test.go`
- integration: `services/backend/test/integration/`

Agent-specific coverage now lives in 14 test files covering API, booking, confirmations, genkit, notifications, query, retell, safety, tools, triage, and types.
