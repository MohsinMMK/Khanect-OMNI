# External Integrations

> Last updated: 2026-04-30

## Overview

Khanect OMNI integrates with 15+ external services and APIs across authentication, AI/ML, voice, government health infrastructure, cloud hosting, and communication channels. All production infrastructure is hosted in DigitalOcean's BLR1 (Bangalore) region to comply with India's DPDP Act 2023. Patient data never leaves India.

## API Integrations

| Service | Purpose | Auth Method | Environment Variables | Status |
|---------|---------|-------------|----------------------|--------|
| **Supabase Auth (GoTrue)** | JWT authentication, user management | HMAC-SHA256 JWT | `SUPABASE_JWT_SECRET`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Active — self-hosted on DOKS |
| **Supabase PostgREST** | REST API over PostgreSQL | JWT (via `Authorization` header) | `PGRST_JWT_SECRET` (K8s secret) | Active — self-hosted on DOKS |
| **Supabase Realtime** | Real-time subscriptions | JWT | `VITE_SUPABASE_URL` | Active — self-hosted on DOKS |
| **ABDM (Ayushman Bharat Digital Mission)** | Indian health record exchange, ABHA, consent | OAuth 2.0 + HMAC callback verification | `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY` | Blocked — pending sandbox credentials |
| **Anthropic Claude** | AI chat via Genkit | API key | `ANTHROPIC_API_KEY`, `ANTHROPIC_BASE_URL` | Active — used by `agent` service |
| **Google Gemini** | AI chat via Genkit (fallback) | API key | `GOOGLE_AI_API_KEY` | Active — fallback provider |
| **LiveKit Server** | Voice/video calls, WebRTC | API key + secret | `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_URL` | Active — self-hosted on DOKS BLR1 |
| **Resend** | Transactional email | API key | `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Configured — usage level [UNVERIFIED] |
| **WhatsApp Business API** | Patient notifications | OAuth token | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Configured — usage level [UNVERIFIED] |
| **Retell AI** | Voice AI gateway (legacy/webhook) | Webhook secret | `RETELL_WEBHOOK_SECRET` | Configured — `services/backend/agent/` |
| **Sentry** | Error tracking and performance monitoring | DSN | `SENTRY_DSN` | Active — Go backend + web |

## Database Integrations

| Service | Purpose | Connection Method | Environment Variables |
|---------|---------|-------------------|----------------------|
| **PostgreSQL (CloudNativePG)** | Primary database — 10 databases (9 Encore + 1 Supabase web) | Direct TCP + pgx/v5 | `DATABASE_URL` (K8s secret `supabase-db`) | `infra/k8s/supabase/cloudnative-pg.yaml` |
| **Redis** | Session cache, JWT blacklist, rate limiting, LiveKit state | Direct TCP + go-redis/v9 | `REDIS_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | `infra/k8s/base/redis.yaml` |
| **OpenFGA PostgreSQL** | Authorization tuple storage | Direct TCP | `OPENFGA_DB` (K8s secret `openfga-db`) | `infra/k8s/auth/openfga.yaml` |

## Authentication & Authorization

| Service | Purpose | Integration Type | Key Files |
|---------|---------|-----------------|-----------|
| **Supabase Auth (GoTrue)** | Identity provider, JWT issuance | Self-hosted K8s deployment | `infra/k8s/supabase/gotrue.yaml`, `services/backend/security/jwt/` |
| **OpenFGA** | Fine-grained authorization (24 types, shadow mode, canary enforcement) | Self-hosted K8s deployment + SDK | `config/openfga/authorization-model.fga`, `apps/web-vite/app/lib/auth/openfga-client.ts`, `infra/k8s/auth/openfga.yaml` |
| **JWT (golang-jwt/jwt/v5)** | Token validation, ECDSA signatures | Library + middleware | `services/backend/security/jwt/validator.go`, `services/backend/auth/middleware.go` |
| **Expo Local Authentication** | Biometric auth on mobile | Expo module | `apps/mobile-patient/` |

### OpenFGA Details

| Attribute | Value |
|-----------|-------|
| Server | 2 replicas in `auth` namespace on DOKS BLR1 |
| Production Store ID | `01KMAFXRDVDKGQAP3VQT11STQD` (name: `khanect-omni`) |
| Production Model ID | `01KMAFYH20WW80C93MFG644649` |
| Model version | v1.1 (24 types) |
| Enforcement mode | `shadow` (all decisions logged, not enforced) |
| Canary enforcement | `OPENFGA_ENFORCE_CANARY_TENANTS` env var forces enforce mode per tenant |
| Model transformer | `scripts/openfga/transform-model.mjs` using `@openfga/syntax-transformer` |
| Tuple sync | `scripts/openfga/sync-tuples.mjs` covers all 24 types; CronJob manifest ready |
| Transition script | `scripts/openfga/transition-mode.mjs` for shadow -> enforce rollout |

## Cloud & Infrastructure

| Service | Purpose | Region/Location | Key Files |
|---------|---------|-----------------|-----------|
| **DigitalOcean Kubernetes (DOKS)** | Production cluster | BLR1 | `infra/terraform/doks.tf` |
| **DigitalOcean Container Registry (DOCR)** | Docker image storage | BLR1 | `infra/terraform/main.tf`, `.github/workflows/deploy-production.yaml` |
| **DigitalOcean VPC** | Private networking | BLR1 | `infra/terraform/main.tf` |
| **DigitalOcean Block Storage** | Persistent volumes (PG, Redis) | BLR1 | `infra/k8s/base/redis.yaml`, `infra/k8s/supabase/cloudnative-pg.yaml` |
| **DigitalOcean LoadBalancer** | TURN LB for LiveKit | BLR1 (`209.38.127.32`) | `infra/livekit/service.turn.yaml` |
| **DigitalOcean Spaces** | Object storage (disabled) | [UNVERIFIED] | `infra/terraform/spaces.tf` |
| **Hostinger** | DNS + VPS for CI runners | VPS: `194.164.149.3` | `AGENTS.md`, `.github/workflows/ci.yaml` |
| **Let's Encrypt** | TLS certificates (via cert-manager) | Global | `infra/k8s/base/ingress.yaml` |

## LiveKit Infrastructure

| Component | Detail |
|-----------|--------|
| Server | Self-hosted on DOKS BLR1 (`voice` namespace) |
| TURN LoadBalancer | `livekit-turn-blr1` at `209.38.127.32` |
| TURN DNS | `turn.voice.khanect.com` |
| Backend service URL | Internal K8s service: `livekit-livekit-server.voice.svc.cluster.local:80` |
| Media ports | UDP 50000-60000 |
| Web client | `@livekit/components-react` + `livekit-client` |
| Mobile client | `@livekit/react-native` + `@livekit/react-native-webrtc` (patient app only) |

## Third-Party Libraries & SDKs

| Library | Purpose | Version | License | Key Files |
|---------|---------|---------|---------|-----------|
| **Firebase Genkit (Go)** | AI agent framework, model routing | v1.6.1 | Apache-2.0 | `services/backend/agent/genkit.go` |
| **Genkit Anthropic Plugin** | Claude model integration | [via Genkit] | Apache-2.0 | `services/backend/agent/genkit.go` |
| **Genkit Google AI Plugin** | Gemini model integration | [via Genkit] | Apache-2.0 | `services/backend/agent/genkit.go` |
| **LiveKit Server SDK (Go)** | Room management, token generation | v2.16.2 | Apache-2.0 | `services/backend/agent/livekit_agent.go` |
| **LiveKit Components React** | Video call UI | 2.9.20 | Apache-2.0 | `apps/web-vite/` |
| **LiveKit Client JS** | Browser WebRTC client | 2.18.4 | Apache-2.0 | `apps/web-vite/` |
| **LiveKit React Native** | Mobile WebRTC | 2.10.0 | Apache-2.0 | `apps/mobile-patient/` |
| **OpenFGA SDK (JS)** | Authorization checks (web) | 0.9.5 | Apache-2.0 | `apps/web-vite/app/lib/auth/openfga-client.ts` |
| **OpenFGA Syntax Transformer** | Model DSL -> JSON | 0.2.1 | Apache-2.0 | `scripts/openfga/transform-model.mjs` |
| **OpenFGA Server** | Authorization engine | v1.14.2 | Apache-2.0 | `infra/k8s/auth/openfga.yaml` |
| **Supabase JS Client** | Database + auth client | 2.104.0 | MIT | `packages/shared/`, `apps/web-vite/`, `apps/mobile-*` |
| **Sentry Go** | Backend error tracking | v0.45.1 | MIT | `services/backend/` |
| **Excelize** | `.xlsx` export | v2.10.1 | BSD-3 | `services/backend/billing/` |
| **WatermelonDB** | Mobile offline-first sync | 0.28.0 | MIT | `apps/mobile-patient/`, `apps/mobile-staff/` |
| **Gotenberg** | HTML-to-PDF (billing documents) | 8 [UNVERIFIED] | MIT | `.env.example` |
| **Pion WebRTC** | WebRTC stack (Go) | v4.2.11 | MIT | `services/backend/agent/` |
| **Prometheus Go Client** | Metrics exposition | v1.23.2 | Apache-2.0 | `services/backend/` |

## Webhooks & Callbacks

| Endpoint | Purpose | Source | Handler Location |
|----------|---------|--------|-----------------|
| `/api/ai/voice/webhook` | LiveKit room events, recording status | LiveKit Server | `services/backend/agent/livekit_agent.go` |
| `/api/abdm/callback/*` | ABDM gateway callbacks (health records, consent) | ABDM Sandbox/Production | `services/backend/abdm/callbacks.go` |
| Retell webhook | Voice AI session events | Retell AI | `services/backend/agent/` [UNVERIFIED exact path] |
| Slack webhook | Job failure notifications | GitHub Actions / internal jobs | `apps/web-vite/app/jobs/` [UNVERIFIED exact path] |

## Integration Risks & Notes

| Integration | Risk Level | Notes |
|-------------|-----------|-------|
| **ABDM** | High | Blocked — sandbox credentials needed. Callback verification requires `ABDM_CALLBACK_KEY`. Integration is critical for Indian health compliance. |
| **OpenFGA** | Medium | Production store active, 24-type model published. Currently in `shadow` mode. Blocked on operator review before `enforce`. Canary tenant enforcement implemented via `OPENFGA_ENFORCE_CANARY_TENANTS`. |
| **LiveKit** | Medium | Self-hosted on DOKS BLR1. TURN LB at `209.38.127.32` (`turn.voice.khanect.com`). Backend uses internal K8s service URL. Requires UDP ports 50000-60000 open. |
| **AI Providers (Anthropic/Google)** | Low | Genkit abstracts provider switching. `AI_PROVIDER_MODE` env var toggles. Circuit breakers protect against provider outages. |
| **Supabase Stack (self-hosted)** | Medium | GoTrue, PostgREST, Realtime, Kong all self-managed. 44+ migrations in `supabase/migrations/`. JWT secret rotation requires coordination across all services. |
| **WhatsApp Business API** | Low | Configured but usage level unverified. Dependent on Meta approval for business account. |
| **Resend** | Low | Email delivery configured. Domain `khanect.health`. |
| **Mobile Store Submission** | Medium | EAS build workflow ready. Apple Developer Account and Google Play Console setup pending. |
| **CloudNativePG** | Low | Single instance in dev manifest (set to 3 for production HA). Automated backups and PITR available. 10Gi storage + 2Gi WAL. |
| **Redis** | Low | Single StatefulSet replica. Password-protected, AOF enabled. Used for JWT blacklist, sessions, rate limiting, LiveKit state. |
| **DigitalOcean Infrastructure** | Low | DOKS auto-upgrade enabled. Terraform manages VPC, registry, firewall. Node pools: `system` + `app` with autoscaling. |
| **Sentry** | Low | Active on Go backend. Web Sentry DSN configured. |
| **Encore Cloud** | Low | Auto-deploy disabled (manual only). Local Encore CLI required for development. Docker required for tests. |

## Data Residency & Compliance

All production data and infrastructure are confined to **DigitalOcean BLR1 (Bangalore)**:

- **DOKS cluster:** BLR1
- **PostgreSQL:** CloudNativePG in-cluster, BLR1
- **Redis:** In-cluster StatefulSet, BLR1
- **LiveKit media plane:** BLR1 (no audio leaves region)
- **DOCR:** BLR1 region
- **DNS:** `omni.khanect.com`, `db.khanect.com`, `voice.khanect.com`, `turn.voice.khanect.com`

This satisfies the **DPDP Act 2023** requirement that all patient data remains within India.

## Secret Management Summary

| Layer | Mechanism | Key References |
|-------|-----------|---------------|
| Local dev | `.env.local` (gitignored) | `.env.example` |
| CI/CD | GitHub Secrets | `.github/workflows/` |
| DOKS runtime | K8s Secrets | `infra/k8s/*/secrets.yaml` |
| Supabase JWT | `scripts/generate-supabase-jwt.sh` | Source of truth for JWT keys |
| Hostinger VPS | `/opt/khanect/.env.production` | Runner-local only |

---

> **Note:** Items marked `[UNVERIFIED]` could not be precisely confirmed from the codebase at scan time. Verify against running infrastructure, package lockfiles, or documentation before making architectural decisions.
