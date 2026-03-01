# External Integrations

**Analysis Date:** 2026-03-02

## Core Platforms

### Supabase / PostgreSQL
- **Auth:** Supabase Auth issues JWTs with custom claims (`x-tenant-id`, `x-role`, `x-user-id`)
- **Data:** PostgreSQL with RLS for tenant isolation
- **Clients:** `@supabase/supabase-js` (all apps), `@supabase/ssr` (web SSR)
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Migrations:** 29 files in `supabase/migrations/`

### ABDM (Ayushman Bharat Digital Mission)
- **Web:** `src/lib/abdm/adapter.ts` (API adapter), `src/lib/abdm/fhir-mapper.ts` (FHIR R4 mapping)
- **Backend:** `services/backend/abdm/` (client, service, repository, security)
- **tRPC procedures:** `abdm.audit.list`, `abdm.consent.*`, `abdm.healthRecords.*`
- **Capabilities:** ABHA ID registration, consent management, health records discovery/fetch

### Notification and Messaging
- **Push:** `apps/web/src/lib/notifications/push.ts`, mobile via `expo-notifications`
- **tRPC procedures:** `mobile.push.register`, `mobile.push.unregister`
- **Jobs:** `src/jobs/appointment-reminders.ts`, `src/jobs/pdf-generator.ts`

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

## AI Integration State

- **Service:** `services/ai/` (FastAPI, 5 agents)
- **LLM clients:** OpenAI (`openai` 2.24.0) + Anthropic (`anthropic` 0.84.0)
- **Backend integration:** `services/ai/clients/appointments.py` (HTTP client to Go backend)
- **Auth:** Same Supabase JWT verification (`app/auth.py`)
- **Pending:** Agno framework integration (Priority 3.1), MCP servers (3.2), AI tools (3.3), knowledge bases (3.4)

## Infrastructure Integrations

### DigitalOcean
- **Kubernetes:** DOKS cluster (`infra/terraform/doks.tf`)
- **Redis:** Managed Redis v7 (`infra/terraform/redis.tf`)
- **Object storage:** Spaces S3-compatible (`infra/terraform/spaces.tf`)
- **Region:** BLR1 (Bangalore) — DPDP Act data residency

### Monitoring
- **Metrics:** Prometheus via `github.com/prometheus/client_golang` (Go backend)
- **Logging:** structlog (Python AI), custom logging (Go `observability/auth/logging.go`)
- **Error tracking:** Sentry (`@sentry/nextjs` in web app)
- **Alerts:** Go-side alert definitions (`observability/auth/alerts.go`)

## Ops and Release Integration

- **Nx:** Workspace orchestration for lint/typecheck/test/build across all 7 projects
- **Docker:** Multi-stage builds for AI (`infra/docker/ai.Dockerfile`) and backend (`infra/docker/backend.Dockerfile`)
- **Local dev:** `infra/docker/docker-compose.local.yaml`
- **Kubernetes:** Kustomize overlays for staging and production (`infra/k8s/overlays/`)
