# External Integrations

**Analysis Date:** 2026-03-14

## Core Data and Auth Integrations

## Supabase / PostgreSQL

Used for:

- authentication
- shared application data
- row-level tenant isolation
- client access in web and mobile apps

Repo touchpoints:

- `@supabase/supabase-js` in apps and shared packages
- `@supabase/ssr` in the web app
- shared migrations in `supabase/migrations/`

Key environment surface:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## OpenFGA

Used for fine-grained authorization.

Repo touchpoints:

- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/role-capabilities.ts`
- `config/openfga/authorization-model.fga`
- `config/openfga/lifecycle.json`
- `docs/security/openfga-enforce-staging-runbook.md`

Key environment surface:

- `OPENFGA_API_URL`
- `OPENFGA_STORE_ID`
- `OPENFGA_AUTHORIZATION_MODEL_ID`
- `OPENFGA_API_TOKEN`
- `OPENFGA_ENFORCEMENT_MODE`

Current integration status:

- model and lifecycle are repo-owned
- rollout to `enforce` still requires operator execution and staging rehearsal

## ABDM

Used for India healthcare interoperability flows.

Repo touchpoints:

- `apps/web/src/lib/abdm/*`
- `services/backend/abdm/`

Current purpose:

- ABHA and health record related workflows
- consent- and FHIR-oriented integration boundaries

## Messaging and Notifications

Repo touchpoints:

- web-side notification/job helpers in `apps/web/src/lib/notifications/` and related job modules
- backend job and notification handling in `services/backend/jobs/` and `services/backend/agent/`
- Expo notifications in mobile apps

Known provider/config surface:

- `RESEND_API_KEY`
- `WHATSAPP_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`

## Redis

Used for:

- replay protection
- rate limiting
- cache/distributed coordination responsibilities

Repo touchpoints:

- `apps/web/src/lib/redis/client.ts`
- `services/backend/security/redis_client.go`
- backend operational helpers

## AI and Voice Integrations

## Genkit Providers

The Go agent service integrates with Genkit-based provider routing and can use external model providers when configured.

Repo touchpoints:

- `services/backend/agent/genkit.go`
- related tests and provider fallback logic

Current behavior:

- provider-backed when credentials are present
- deterministic mock mode when `AI_PROVIDER_MODE=mock`

## Sarvam Voice Stack

The repo now contains concrete voice-provider integration points:

- `services/backend/agent/stt_client.go`
- `services/backend/agent/tts_client.go`
- `services/backend/agent/language_detector.go`
- `services/backend/agent/voice_gateway.go`
- `services/backend/agent/voice_session.go`

This is a meaningful shift from the earlier codebase map: voice infrastructure is now implemented enough to be part of the current integration model.

## WebSocket Voice Flow

The planned/implemented in-app voice flow is:

```text
Mobile microphone
  -> WebSocket voice gateway
  -> server-side audio conversion and orchestration
  -> STT/TTS provider clients
  -> agent + domain workflows
```

## Infrastructure Integrations

## DigitalOcean

Repo-managed infrastructure targets:

- DOKS cluster
- managed Redis
- DOCR image registry
- BLR1 region deployment

Repo touchpoints:

- `infra/terraform/*.tf`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`

Deployment-blocking secrets currently called out in project docs:

- `DIGITALOCEAN_ACCESS_TOKEN`
- `DOKS_CLUSTER_ID`
- `DOKS_CLUSTER_ID_PROD`
- `ENCORE_AUTH_KEY`

## Vercel

The repository now includes `deploy-vercel.yaml`, so web deployment is part of the automation surface alongside the backend delivery workflows.

## Monitoring and Error Tracking

- Sentry is integrated on the web side via `@sentry/nextjs`
- Prometheus client instrumentation exists in the Go backend
- additional operational monitoring details are tracked in `CLAUDE.md`

## CI / Delivery Integrations

Current GitHub Actions workflows:

- `ci.yaml`
- `deploy-staging.yaml`
- `deploy-production.yaml`
- `deploy-vercel.yaml`

Current practical reality:

- CI can go green while deployment remains blocked by external secret/config readiness
- backend and infrastructure rollout are therefore partly code-driven and partly operator-gated
