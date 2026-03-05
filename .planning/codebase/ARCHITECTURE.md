# Architecture

**Analysis Date:** 2026-03-06
**Scope:** Current local workspace snapshot (`D:\Khanect OMNI`) after the Go agent cutover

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
- `apps/mobile-patient/` and `apps/mobile-staff/` use shared tRPC contracts from `packages/api-client/`
- service modules under `apps/web/src/lib/` hold application logic, authorization checks, and Supabase access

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
- adapter calls into backend domains directly
- `services/backend/jobs/` for asynchronous notification delivery
- its own `agent` database for job and confirmation state

## Data Model and Isolation

- Supabase / PostgreSQL remains the primary data platform
- tenant isolation is enforced with RLS and tenant context propagation
- Encore service databases are used where service-owned state is appropriate, including the new `agent` database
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

## Infrastructure

### Containers

- `infra/docker/backend.Dockerfile` builds the backend image
- `infra/docker/docker-compose.local.yaml` runs backend plus Redis for local parity

### Kubernetes

- `infra/k8s/base/` contains backend deployment/service manifests
- `infra/k8s/overlays/staging/` and `production/` set environment-specific image tags and replica counts

### CI/CD

- `.github/workflows/ci.yaml` runs TypeScript and Go verification
- `.github/workflows/deploy-staging.yaml` builds and deploys the backend image
- `.github/workflows/deploy-production.yaml` verifies, tags, and rolls out the backend image

## Testing Architecture

- TypeScript: Vitest in `apps/*` and `packages/*`
- Go: stdlib tests in `services/backend/**/*_test.go`
- integration: `services/backend/test/integration/`

Agent-specific coverage now lives in:

- `services/backend/agent/query_api_test.go`
- `services/backend/agent/booking_confirmation_service_test.go`
- `services/backend/agent/notification_queue_test.go`
- `services/backend/agent/retell_test.go`
