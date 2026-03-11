# External Integrations

**Analysis Date:** 2026-03-11

## Core Platforms

### Supabase / PostgreSQL
- **Auth:** Supabase Auth issues JWTs with custom claims (`x-tenant-id`, `x-role`, `x-user-id`)
- **Data:** PostgreSQL with RLS for tenant isolation
- **Clients:** `@supabase/supabase-js` (all apps), `@supabase/ssr` (web SSR)
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Migrations:** Legacy root migrations in `supabase/migrations/`, Encore per-service migrations in `services/backend/{service}/migrations/`

### ABDM
- **Web:** `apps/web/src/lib/abdm/adapter.ts`, `apps/web/src/lib/abdm/fhir-mapper.ts`
- **Backend:** `services/backend/abdm/`
- **Capabilities:** ABHA ID registration, consent management, health records discovery/fetch

### Redis
- **Web:** `apps/web/src/lib/redis/client.ts`
- **Backend:** `services/backend/security/redis_client.go`
- **Usage:** Distributed rate limiting, replay protection, queue support

### OpenFGA
- **Adapter:** `apps/web/src/lib/auth/openfga.ts`
- **Repo-owned model:** `config/openfga/authorization-model.fga`
- **Lifecycle metadata:** `config/openfga/lifecycle.json`
- **Mode env var:** `OPENFGA_ENFORCEMENT_MODE`
- **Config env vars:** `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`, `OPENFGA_API_TOKEN`

### Notification and Messaging
- **Push:** `apps/web/src/lib/notifications/push.ts`, mobile via `expo-notifications`
- **Jobs:** `apps/web/src/jobs/appointment-reminders.ts`, `apps/web/src/jobs/pdf-generator.ts`
- **Backend queue:** `services/backend/jobs/`
- **Delivery providers:** Resend (`RESEND_API_KEY`), WhatsApp (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`)

## API and Client Integration Model

```text
External clients (web, mobile)
  -> /api/trpc
       -> tRPC routers
            -> service modules
                 -> Supabase queries + HTTP to Go backend

Integrations (voice / compat clients)
  -> /api/ai/*
       -> services/backend/agent
            -> Go domain adapters + jobs + notifications
```

- App traffic enters through `/api/trpc`.
- AI compatibility and Retell traffic enters through `/api/ai/*`.
- `packages/api-client` provides the shared tRPC client factory, Zod schemas, and typed mobile contract.

## AI Integration

- **Service:** `services/backend/agent/`
- **Runtime:** Genkit with Anthropic + Google GenAI providers, deterministic fallback when no provider credentials are configured
- **Endpoints:** `/api/ai/query`, `/api/ai/query/stream`, booking endpoints, triage endpoints, tools/safety/admin, deep-work job APIs
- **Voice:** Retell webhook intake at `POST /api/ai/booking/retell-webhook`
- **Notifications:** direct Go delivery and queued reminder dispatch
- **Auth:** tenant and user context resolved inside the Encore backend

## Infrastructure Integrations

### DigitalOcean
- **Kubernetes:** DOKS cluster (`infra/terraform/doks.tf`)
- **Redis:** Managed Redis v7 (`infra/terraform/redis.tf`)
- **Container registry:** DOCR (`registry.digitalocean.com/omni/`)
- **Region:** BLR1 (Bangalore)

### Monitoring
- **Metrics:** Prometheus via `github.com/prometheus/client_golang`
- **Logging:** Go-side logging in backend services
- **Error tracking:** Sentry in the web app

## CI/CD Pipeline

- **CI:** `.github/workflows/ci.yaml` - TypeScript + Go gates
- **Staging:** `.github/workflows/deploy-staging.yaml` - backend image build/push + staging apply
- **Production:** `.github/workflows/deploy-production.yaml` - backend image verification/re-tag + production apply
- **Docker:** `infra/docker/` - backend image + local compose
- **K8s:** Kustomize overlays in `infra/k8s/overlays/`

## Current Operational Notes

- The current `master` workflow behavior uses GitHub Actions concurrency on the `ci-refs/heads/master` key, so standalone `CI` runs may be canceled in favor of the newer `Deploy Staging` workflow for the same ref.
- As of 2026-03-10, the `Deploy Staging` workflow successfully exercised the CI gate jobs for backend, web build, lint, typecheck, and tests, but the actual deploy steps were skipped because `DIGITALOCEAN_ACCESS_TOKEN`, `DOKS_CLUSTER_ID`, and `ENCORE_AUTH_KEY` are not configured.
