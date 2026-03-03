# External Integrations

**Analysis Date:** 2026-03-03
**Post:** Priorities 1-7 completed (OpenFGA auth integration added in web BFF)

## Core Platforms

### Supabase / PostgreSQL
- **Auth:** Supabase Auth issues JWTs with custom claims (`x-tenant-id`, `x-role`, `x-user-id`)
- **Data:** PostgreSQL with RLS for tenant isolation
- **Clients:** `@supabase/supabase-js` (all apps), `@supabase/ssr` (web SSR)
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Migrations:** Legacy in `supabase/migrations/` (29 files), Encore per-service in `services/backend/{service}/migrations/`

### ABDM (Ayushman Bharat Digital Mission)
- **Web:** `src/lib/abdm/adapter.ts` (API adapter), `src/lib/abdm/fhir-mapper.ts` (FHIR R4 mapping)
- **Backend:** `services/backend/abdm/` (client, service, repository, security)
- **tRPC procedures:** `abdm.audit.list`, `abdm.consent.*`, `abdm.healthRecords.*`
- **Capabilities:** ABHA ID registration, consent management, health records discovery/fetch

### Redis
- **Web:** `apps/web/src/lib/redis/client.ts` — ioredis singleton, `REDIS_URL` env var
- **Backend:** `services/backend/security/redis_client.go` — go-redis/v9 `TCPRedisClient`
- **Usage:** Distributed rate limiting (web), JWT replay protection (backend)
- **Fallback:** In-memory when `REDIS_URL` absent

### OpenFGA (Fine-Grained Authorization)
- **Adapter:** `apps/web/src/lib/auth/openfga.ts` (`authorizeAccess`)
- **Mode env var:** `OPENFGA_ENFORCEMENT_MODE` (`disabled` | `shadow` | `enforce`)
- **Config env vars:** `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`, `OPENFGA_API_TOKEN`
- **Current usage:** Patient, schedule, scan, and upload mobile/admin legacy handlers
- **Behavior:** `enforce` mode denies when OpenFGA denies/errors or is not configured

### Notification and Messaging
- **Push:** `apps/web/src/lib/notifications/push.ts`, mobile via `expo-notifications`
- **tRPC procedures:** `mobile.push.register`, `mobile.push.unregister`
- **Jobs:** `src/jobs/appointment-reminders.ts`, `src/jobs/pdf-generator.ts`
- **Job queue:** `services/backend/jobs/` — PostgreSQL SKIP LOCKED pattern

## API and Client Integration Model

```text
External clients (web, mobile)
  └── /api/trpc (single public endpoint)
       └── tRPC routers (schedule, mobile, abdm)
            └── forwardToLegacyApi() bridge
                 └── Internalized legacy handlers (server/legacy-api/v1/*)
                      └── HTTP to Go backend (services/backend/)
```

- All external traffic enters through `/api/trpc`
- Legacy server route handlers are internalized under `src/server/legacy-api/*` (not public)
- `packages/api-client` provides `createApiTrpcProxyClient()` factory and all 27 Zod input schemas
- Handler-level OpenFGA checks are executed in web legacy handlers after role gates and before domain side effects

## AI Integration

- **Service:** `services/ai/` (FastAPI, 5 agents, Agno framework)
- **LLM clients:** OpenAI (`openai` 2.24.0) + Anthropic (`anthropic` 0.84.0)
- **Runtime:** `services/ai/runtime/` — provider/model routing, feature flags
- **MCP servers:** `services/ai/mcp_servers/` — FHIR + billing (tenant-aware)
- **Domain tools:** `services/ai/tools/` — icd11, drug_interactions, slot_checker, gst_calculator
- **Knowledge:** `services/ai/knowledge/` — hybrid local/DB with seeded datasets
- **Voice:** Retell AI integration (`POST /api/ai/booking/retell-webhook`)
- **Backend integration:** `services/ai/clients/appointments.py` (HTTP client to Go backend)
- **Auth:** Same Supabase JWT verification (`app/auth.py`)
- **Cross-service:** `WEB_INTERNAL_SHARED_SECRET` shared between web and AI for internal calls

## Infrastructure Integrations

### DigitalOcean
- **Kubernetes:** DOKS cluster (`infra/terraform/doks.tf`)
- **Redis:** Managed Redis v7 (`infra/terraform/redis.tf`)
- **Object storage:** Spaces S3-compatible (`infra/terraform/spaces.tf`)
- **Container registry:** DOCR (`registry.digitalocean.com/omni/`)
- **Region:** BLR1 (Bangalore) — DPDP Act data residency

### Monitoring
- **Metrics:** Prometheus via `github.com/prometheus/client_golang` (Go backend)
- **Logging:** structlog (Python AI), custom logging (Go `observability/auth/logging.go`)
- **Error tracking:** Sentry (`@sentry/nextjs` in web app)
- **Alerts:** Go-side alert definitions (`observability/auth/alerts.go`)

## CI/CD Pipeline

- **CI:** `.github/workflows/ci.yaml` — TS + Go + Python gates on PRs
- **Staging:** `.github/workflows/deploy-staging.yaml` — auto-deploy on merge to main
- **Production:** `.github/workflows/deploy-production.yaml` — manual workflow_dispatch
- **Docker:** `infra/docker/` — multi-stage builds for backend + AI
- **K8s:** Kustomize overlays (`infra/k8s/overlays/staging/`, `production/`)

## Mobile Release

- **EAS:** `apps/mobile-patient/eas.json`, `apps/mobile-staff/eas.json`
- **Profiles:** development (internal APK/simulator), preview (internal), production (store)
- **Submit:** Scaffolded, Apple/Google credentials pending

## Ops and Release Integration

- **Nx:** Workspace orchestration for lint/typecheck/test/build across all 7 projects
- **Docker:** Multi-stage builds for AI (`infra/docker/ai.Dockerfile`) and backend (`infra/docker/backend.Dockerfile`)
- **Local dev:** `infra/docker/docker-compose.local.yaml`
- **Kubernetes:** Kustomize overlays for staging and production (`infra/k8s/overlays/`)
