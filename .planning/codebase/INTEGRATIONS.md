# Integrations Overview

Khanect OMNI integrates with a range of external services, cloud providers, and third-party APIs. All patient data is kept within India (DPDP Act 2023 compliant), with primary infrastructure deployed in DigitalOcean's `blr1` region.

---

## External APIs & Services

### Supabase
- **Usage:** Authentication, PostgreSQL database, real-time subscriptions, storage buckets
- **Frontend URL:** `VITE_SUPABASE_URL` (e.g. `https://db.khanect.com`)
- **Anon Key:** `VITE_SUPABASE_ANON_KEY` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- **Service Role Key:** `SUPABASE_SERVICE_ROLE_KEY` (server-side only)
- **K8s Secret:** `supabase-jwt` (contains `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`) in `supabase` namespace
- **Integration Points:**
  - Web: `@supabase/ssr` with cookie-aware browser client (`apps/web-vite/app/lib/supabase/client.ts`)
  - Mobile Patient: `@supabase/supabase-js` with `expo-secure-store` persistence (`apps/mobile-patient/src/lib/supabase.ts`)
  - Mobile Staff: `@supabase/supabase-js` with `expo-secure-store` persistence (`apps/mobile-staff/src/lib/supabase.ts`)
  - Backend: Direct JWT validation against Supabase Auth JWKS
- **Files:**
  - `apps/web-vite/app/lib/supabase/client.ts`
  - `apps/mobile-patient/src/lib/supabase.ts`
  - `apps/mobile-staff/src/lib/supabase.ts`
  - `services/backend/auth/`

### Anthropic (Claude)
- **Usage:** Primary LLM for AI agent orchestration
- **Model:** `claude-3-7-sonnet-20250219`
- **API Key:** `ANTHROPIC_API_KEY`
- **Base URL:** `ANTHROPIC_BASE_URL=https://api.anthropic.com`
- **Integration Points:** Backend Genkit plugin (`services/backend/agent/genkit.go`)
- **Fallback:** Automatically falls back to Google if Anthropic is unavailable
- **Files:** `services/backend/agent/genkit.go`

### Google (Gemini)
- **Usage:** Secondary / fallback LLM provider
- **Model:** `gemini-2.5-flash`
- **API Key:** `GOOGLE_AI_API_KEY` (also checks `GEMINI_API_KEY`, `GOOGLE_API_KEY`)
- **Integration Points:** Backend Genkit plugin (`services/backend/agent/genkit.go`)
- **Per-agent overrides:** Env vars like `AI_MODEL_TRIAGE_ANTHROPIC`, `AI_MODEL_BOOKING_GOOGLE`
- **Files:** `services/backend/agent/genkit.go`

### Genkit
- **Version:** `github.com/firebase/genkit/go v1.4.0`
- **Usage:** AI orchestration framework for agent queries and voice pipeline
- **Configuration:** Mock mode via `AI_PROVIDER_MODE=mock`
- **Temperature:** `AI_TEMPERATURE` / `OPENAI_TEMPERATURE` (default 0.2)
- **Max Tokens:** `AI_MAX_TOKENS` / `OPENAI_MAX_TOKENS` (default 1024)
- **Files:** `services/backend/agent/genkit.go`

### LiveKit
- **Usage:** Real-time voice AI infrastructure (WebRTC)
- **Client URL (Web/Mobile):** `VITE_LIVEKIT_WS_URL=wss://voice-staging.khanect.com`
- **Production URL:** `wss://voice.khanect.com`
- **Backend API URL:** `LIVEKIT_API_URL=http://livekit-staging-livekit-server.voice-staging.svc.cluster.local:80`
- **Credentials:** `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
- **Staging LB IP:** `144.126.252.205`
- **Chart:** `livekit/livekit-server v1.9.0`
- **Integration Points:**
  - Web: `@livekit/components-react`, `livekit-client` (`apps/web-vite/app/lib/livekit/`)
  - Mobile Patient: `@livekit/react-native`, `@livekit/react-native-webrtc`
  - Backend: `livekit/server-sdk-go/v2` for token generation and room management (`services/backend/agent/livekit_token.go`)
- **Webhook:** `POST /api/ai/voice/webhook` → `backend.apps-staging.svc.cluster.local:8080`
- **Redis DB:** DB 1 (production), DB 2 (staging)
- **Files:**
  - `infra/livekit/values.staging.yaml`
  - `infra/livekit/values.production.yaml`
  - `infra/livekit/service.staging.yaml` / `service.production.yaml`
  - `infra/livekit/ingress.staging.yaml` / `ingress.production.yaml`
  - `services/backend/agent/livekit_token.go`
  - `services/backend/agent/livekit_config.go`
  - `apps/web-vite/app/lib/livekit/config.ts`

### Resend
- **Usage:** Transactional email (billing reports, appointment notifications)
- **API Key:** `RESEND_API_KEY`
- **From Address:** `RESEND_FROM_EMAIL=notifications@khanect.health` (fallback: `reports@khanect.health`)
- **Endpoint:** `https://api.resend.com/emails`
- **Integration Points:** Backend billing service cron jobs and agent notifications
- **Files:**
  - `services/backend/reports/email.go`
  - `services/backend/agent/notifications.go`
  - `services/backend/billing/service.go`

### WhatsApp Business API
- **Usage:** Patient notifications and reminders (default channel)
- **Token:** `WHATSAPP_TOKEN`
- **Phone Number ID:** `WHATSAPP_PHONE_NUMBER_ID`
- **Endpoint:** `https://graph.facebook.com/v22.0/{PHONE_NUMBER_ID}/messages`
- **Integration Points:** Backend agent notification dispatcher
- **Files:** `services/backend/agent/notifications.go`

### Retell AI
- **Usage:** Voice AI gateway (legacy / auxiliary)
- **Webhook Secret:** `RETELL_WEBHOOK_SECRET`
- **Default Languages:** `hi,te,en`
- **Integration Points:** `services/backend/agent/`

### Sentry
- **Usage:** Error tracking and crash reporting
- **DSN:** `SENTRY_DSN`
- **Backend Library:** `github.com/getsentry/sentry-go v0.43.0`
- **Features:** PII hashing for `session_id`, `tenant_id`, `user_id`; panic recovery; flush on shutdown
- **Integration Points:** Backend (`services/backend/agent/sentry.go`), frontend (web)
- **Files:** `services/backend/agent/sentry.go`

### ABDM (Ayushman Bharat Digital Mission)
- **Usage:** National digital health ecosystem integration
- **Capabilities:** HPR (M1), HFR (M2), Health Records Exchange HIP/HIU (M3)
- **Gateway URL:** `ABDM_GATEWAY_URL=https://dev.abdm.gov.in/api` (default)
- **Auth:** OAuth 2.0 with `ABDM_CLIENT_ID` and `ABDM_CLIENT_SECRET`
- **Callback Key:** `ABDM_CALLBACK_KEY` (public key for signature verification)
- **Request Signing:** HMAC-SHA256 using `ClientSecret`
- **HIP ID:** `ABDM_HIP_ID`
- **HIU ID:** `ABDM_HIU_ID`
- **CM Suffix:** `@sbx` (sandbox)
- **Callback Base URL:** `ABDM_CALLBACK_BASE_URL`
- **Standards:** SNOMED CT, LOINC, Fidelius, FHIR R4
- **Status:** Backend service implemented; staging verification blocked pending sandbox credentials
- **Endpoints:**
  - `POST /abdm/callback/hip/consent`
  - `POST /abdm/callback/hip/data`
  - `POST /abdm/callback/hiu/notify`
  - `POST /abdm/callback/gateway/error`
- **Files:**
  - `services/backend/abdm/service.go`
  - `services/backend/abdm/client.go`
  - `services/backend/abdm/callbacks.go`
  - `services/backend/abdm/security.go`
  - `docs/compliance/abdm-milestones.md`
  - `docs/operations/abdm/phase-21-callback-smoke.md`
  - `scripts/abdm/verify-callback-reachability.mjs`

---

## Database & Storage

### PostgreSQL 16 (CloudNativePG)
- **Deployment:** In-cluster on DOKS via CloudNativePG operator
- **Region:** BLR1 (DPDP compliant)
- **Operator Version:** `cnpg-1.25.1`
- **Image:** `ghcr.io/cloudnative-pg/postgresql:16.8`
- **Storage:** DigitalOcean Block Storage (`do-block-storage`)
- **Instances:** 1 (staging), 3 recommended for production HA
- **Storage Size:** 10Gi data, 2Gi WAL
- **Resources:** 512Mi-1Gi memory, 250m-1 CPU
- **Connection Limits:** max_connections=100
- **Databases:**
  - `agent` — AI service
  - `abdm` — ABDM integration
  - `appointments` — Scheduling
  - `auth` — Auth sessions
  - `billing` — Invoices & payments
  - `idempotency` — Idempotency keys
  - `inpatient` — Inpatient management
  - `inventory` — Inventory
  - `jobs` — Background jobs
  - `patients` — Patient records
  - `reports` — Reporting
  - `supabase_web` — Supabase web app data
  - `openfga` — Authorization tuples
- **Users:**
  - `postgres` (superuser)
  - `encore_backend` (backend service access, 11 databases)
  - `supabase_services` (Supabase stack access)
  - `openfga_user` (OpenFGA database)
- **RLS Roles:** `anon`, `authenticated`, `service_role`
- **Service:** `khanect-pg-rw.supabase.svc.cluster.local` (read-write)
- **Files:**
  - `infra/k8s/supabase/cloudnative-pg.yaml`
  - `supabase/migrations/` (43 migration files)
  - `supabase/complete_schema.sql`
  - `services/backend/infra-config.staging.json`
  - `services/backend/infra-config.production.json`

### Redis
- **Deployment:** In-cluster StatefulSet (`infra/k8s/base/redis.yaml`) in `data` namespace
- **Image:** `redis:7.4-alpine`
- **Local Dev:** `redis:7-alpine` via `infra/docker/docker-compose.local.yaml`
- **Cloud Alternative:** Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`)
- **Self-hosted URL:** `redis://redis.data.svc.cluster.local:6379`
- **Password:** K8s Secret `redis-credentials` (key `REDIS_PASSWORD`)
- **Storage:** 2Gi PVC on `do-block-storage`
- **Usage:**
  - tRPC rate limiting
  - JWT replay protection cache
  - LiveKit session state (Redis DB 1 prod, DB 2 staging)
- **Files:**
  - `infra/k8s/base/redis.yaml`
  - `services/backend/security/redis_client.go`
  - `services/backend/security/jwt/replay.go`

### Supabase Storage
- **Usage:** File uploads (claims, documents, billing PDFs)
- **Buckets:** Configured in backend for billing documents and claim attachments
- **Files:** `services/backend/billing/`, `infra/k8s/supabase/`

### Gotenberg (PDF Generation)
- **Usage:** HTML-to-PDF conversion for billing invoices and reports
- **Version:** `gotenberg/gotenberg:8`
- **Local URL:** `http://localhost:3001`
- **K8s URL:** `http://gotenberg.supabase.svc.cluster.local:3000`
- **Namespace:** `supabase`
- **Resource Limits:** 250m-1000m CPU, 512Mi-1Gi memory
- **Files:**
  - `infra/k8s/billing/gotenberg.yaml`
  - `docs/operations/billing-storage-and-pdf.md`

---

## Authentication & Authorization

### Supabase Auth
- **Provider:** Self-hosted GoTrue (Supabase stack)
- **Method:** Email/password with JWT access tokens
- **Session Storage:**
  - Web: Browser cookies (cross-origin solved via JWT interceptor)
  - Mobile: `expo-secure-store`
- **JWT Claims:** Contains `role`, `tenant_id`, `app_metadata`
- **JWT Interceptor:** `jwtInterceptorMiddleware` injects `Authorization: Bearer <token>` header into TanStack Start server function requests to fix cross-origin cookie issues (`localhost:3000 → db.khanect.com`)
- **Files:**
  - `apps/web-vite/app/lib/supabase/client.ts`
  - `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts`
  - `apps/mobile-patient/src/lib/supabase.ts`
  - `apps/mobile-staff/src/lib/supabase.ts`

### JWT Validation (Backend)
- **Library:** `github.com/golang-jwt/jwt/v5 v5.2.0`
- **Features:** Signature verification, issuer/audience checks, algorithm enforcement (RS256, ES256), replay protection, clock skew tolerance (5 min), max token age (1h)
- **Replay Cache:** Redis-backed with in-memory fallback (`services/backend/security/jwt/replay.go`)
- **Config:** `SecurityConfig` with `ExpectedIssuer`, `ExpectedAudiences`, `AllowedSigningAlgs`
- **Files:**
  - `services/backend/security/jwt/validator.go`
  - `services/backend/security/jwt/config.go`
  - `services/backend/security/jwt/replay.go`
  - `services/backend/security/redis_client.go`

### OpenFGA
- **Usage:** Fine-grained authorization (shadow mode in staging)
- **Version:** `openfga/openfga:v1.8.4`
- **Modes:** `disabled` | `shadow` | `enforce`
- **Default Mode:** `shadow`
- **Staging Store ID:** `01KP6EDQ2TFVPJ70K81EB0EH0M`
- **Staging Model ID:** `01KP6FG65C69GNAD8M4YW6KA58`
- **API URL:** `OPENFGA_API_URL` (local: `http://localhost:8080`, K8s: `http://openfga.auth.svc.cluster.local:8080`)
- **Auth:** API token via `OPENFGA_API_TOKEN` (preshared key)
- **Timeout:** 2500ms (configurable via `OPENFGA_REQUEST_TIMEOUT_MS`)
- **Retry:** max 3 retries, min 250ms wait
- **Cache:** 60s TTL for allowed, 30s TTL for denied
- **Circuit Breaker:** Failure threshold tracking with fallback behavior
- **Model Relations:** `user`, `tenant`, `patient`, `appointment` with role-based and contextual tuples
- **Files:**
  - `config/openfga/authorization-model.fga`
  - `config/openfga/lifecycle.json`
  - `infra/k8s/auth/openfga.yaml`
  - `apps/web-vite/app/lib/auth/check.ts`
  - `apps/web-vite/app/lib/auth/openfga-client.ts`
  - `apps/web-vite/app/lib/auth/tuples.ts`

---

## Webhooks & Callbacks

### LiveKit Webhooks
- **Endpoint:** `POST /api/ai/voice/webhook`
- **Backend Target:** `backend.apps-staging.svc.cluster.local:8080` (staging), `backend.apps-production.svc.cluster.local:8080` (production)
- **Purpose:** Room events, participant join/leave, track publishing
- **Files:** `infra/livekit/values.staging.yaml`, `services/backend/agent/`

### ABDM Callbacks
- **Endpoints:**
  - `POST /abdm/callback/hip/consent` — HIP Consent Callback
  - `POST /abdm/callback/hip/data` — HIP Data Callback
  - `POST /abdm/callback/hiu/notify` — HIU Notify Callback
  - `POST /abdm/callback/gateway/error` — Gateway Error Callback
- **Base URL:** `ABDM_CALLBACK_BASE_URL`
- **Security:** HMAC signature verification on all callbacks
- **Idempotency:** Duplicate callbacks ignored via `request_id` tracking
- **Status:** Implemented but not smoke-tested (blocked on sandbox credentials)
- **Files:**
  - `services/backend/abdm/callbacks.go`
  - `services/backend/abdm/security.go`
  - `scripts/abdm/verify-callback-reachability.mjs`

### Slack Job Failure Webhooks
- **URL:** `JOB_FAILURE_WEBHOOK_URL`
- **Purpose:** Background job failure notifications
- **Files:** `.env.example`

---

## Cloud Infrastructure

### DigitalOcean (Primary Cloud)
- **Region:** `blr1` (Bangalore, India) — DPDP compliant
- **Terraform Provider:** `digitalocean/digitalocean` `>= 2.34.0` (resolved `2.79.0`)
- **Services Used:**
  - **DOKS** — Kubernetes clusters `khanect-omni-staging` / `khanect-omni-production`
  - **VPC** — `10.10.0.0/16` (`infra/terraform/main.tf`)
  - **Container Registry** — `registry.digitalocean.com/khanect-omni`
  - **Block Storage** — PostgreSQL WAL and data volumes
  - **Load Balancers** — LiveKit TURN, web ingress, Supabase Kong
  - **Spaces** — Object storage (disabled in current config)
  - **Firewall** — K8s node firewall rules (ports 22, 80, 443 inbound; all outbound)
- **Node Pools:**
  - `system` — `s-2vcpu-4gb` to `s-4vcpu-8gb`, auto-scaling
  - `app` — `s-4vcpu-8gb`, auto-scaling 3-10 nodes
- **DOKS Version:** `1.32.13-do.0`
- **Files:**
  - `infra/terraform/main.tf`
  - `infra/terraform/doks.tf`
  - `infra/terraform/database.tf`
  - `infra/terraform/redis.tf`
  - `infra/terraform/variables.tf`

### Kubernetes (DOKS)
- **Cluster Name Pattern:** `khanect-omni-{environment}`
- **Deployment Tool:** Kustomize with environment overlays
- **Namespaces:**
  - `supabase` — Database, GoTrue, PostgREST, Realtime, Kong, Gotenberg
  - `data` — Redis StatefulSet
  - `auth` — OpenFGA deployment and migrations
  - `voice-staging` / `voice` — LiveKit media plane
  - `apps-staging` / `apps-production` — Encore backend, web-vite
  - `platform` — Ingress-nginx, cert-manager
  - `observability` — Prometheus, Grafana
  - `cnpg-system` — CloudNativePG operator
- **Ingress:**
  - `db.khanect.com` → Kong (Supabase API)
  - `api.khanect.com` / `api-staging.khanect.com` → Backend
  - `voice.khanect.com` / `voice-staging.khanect.com` → LiveKit
  - `omni.khanect.com` / `omni-staging.khanect.com` → Web
- **TLS:** cert-manager with `letsencrypt-prod` ClusterIssuer
- **Files:**
  - `infra/k8s/base/deployments.yaml`
  - `infra/k8s/base/ingress.yaml`
  - `infra/k8s/base/redis.yaml`
  - `infra/k8s/overlays/staging/kustomization.yaml`
  - `infra/k8s/overlays/production/kustomization.yaml`

### Hostinger VPS
- **Usage:** Legacy/production web hosting fallback
- **IP:** `194.164.149.3`
- **Env File:** `/opt/khanect/.env.production`
- **Files:** `.env.example` (Section 15)

### Prometheus / Observability
- **Usage:** Metrics scraping for LiveKit, backend, auth
- **LiveKit Metrics Port:** `6789`
- **OpenFGA Metrics Port:** `3000`
- **Dashboards:**
  - `infra/observability/livekit/livekit-dashboard.json`
  - `infra/k8s/observability/openfga-shadow-dashboard.json`
- **Alerts:** `infra/observability/livekit/alerts.yaml`
- **Scrape Config:** `infra/observability/livekit/prometheus-scrape.yaml`

---

## Integration Configuration

### Environment Variables
- **Canonical Reference:** `.env.example` (343 lines, 15 sections)
- **Local Dev:** `.env.local` (gitignored)
- **Mobile Patient:** `apps/mobile-patient/.env.example`
- **Mobile Staff:** `apps/mobile-staff/.env.example`

#### Required Secrets (GitHub Actions)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MANAGED_PG_PASSWORD`
- `REDIS_PASSWORD`
- `DIGITALOCEAN_ACCESS_TOKEN`
- `DOKS_CLUSTER_ID`
- `ENCORE_AUTH_KEY`
- `SUPABASE_JWT_SECRET`

#### Optional Secrets
- `DOKS_CLUSTER_ID_PROD`
- `SENTRY_DSN`
- `RESEND_API_KEY`
- `ANTHROPIC_API_KEY`
- `ABDM_CLIENT_ID`
- `ABDM_CLIENT_SECRET`
- `ABDM_CALLBACK_KEY`
- `UPSTASH_REDIS_REST_TOKEN`
- `OPENFGA_API_URL`
- `OPENFGA_STORE_ID`
- `OPENFGA_AUTHORIZATION_MODEL_ID`
- `OPENFGA_API_TOKEN`

### Auth & Identity
- `apps/web-vite/app/lib/supabase/client.ts` — Supabase browser client
- `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts` — JWT interceptor
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` — Tenant resolution
- `apps/web-vite/app/lib/auth/check.ts` — OpenFGA checks with shadow/enforce modes
- `apps/web-vite/app/lib/auth/openfga-client.ts` — OpenFGA SDK client
- `services/backend/auth/service.go` — Encore auth endpoints
- `services/backend/security/jwt/validator.go` — JWT validation library
- `config/openfga/authorization-model.fga` — OpenFGA authorization model v1.1

### AI / Voice
- `services/backend/agent/genkit.go` — Genkit configuration, provider routing, agent system prompts
- `services/backend/agent/livekit_token.go` — LiveKit JWT generation and room management
- `services/backend/agent/livekit_config.go` — LiveKit config loader from env
- `services/backend/agent/service.go` — Agent service initialization
- `apps/web-vite/app/lib/livekit/config.ts` — Web LiveKit config
- `apps/web-vite/app/lib/server-fns/livekit.ts` — Server functions proxying to backend
- `apps/web-vite/app/components/voice/` — Web voice UI components
- `infra/livekit/values.staging.yaml` — LiveKit staging Helm values
- `infra/livekit/values.production.yaml` — LiveKit production Helm values

### Database
- `infra/k8s/supabase/cloudnative-pg.yaml` — PostgreSQL 16 cluster (CloudNativePG 1.25.1)
- `infra/k8s/base/redis.yaml` — Redis 7.4-alpine StatefulSet
- `supabase/migrations/` — Schema migrations (43 files)
- `supabase/complete_schema.sql` — Full schema dump
- `services/backend/infra-config.staging.json` — Encore staging DB/Redis/secrets config
- `services/backend/infra-config.production.json` — Encore production DB/Redis/secrets config

### Billing / PDF / Email
- `infra/k8s/billing/gotenberg.yaml` — Gotenberg 8 PDF service
- `services/backend/billing/service.go` — Billing service with Storage + Gotenberg clients
- `services/backend/reports/email.go` — Resend email client
- `services/backend/agent/notifications.go` — WhatsApp + Resend notification dispatcher

### ABDM
- `services/backend/abdm/service.go` — ABDM service initialization
- `services/backend/abdm/client.go` — ABDM Gateway API client with HMAC signing
- `services/backend/abdm/callbacks.go` — Callback handlers with signature verification
- `services/backend/abdm/security.go` — Security manager for callback verification
- `docs/compliance/abdm-milestones.md` — Compliance guide
- `docs/operations/abdm/phase-21-callback-smoke.md` — Callback verification runbook
- `scripts/abdm/verify-callback-reachability.mjs` — Smoke test script

### CI/CD & Deployment
- `.github/workflows/ci.yaml` — TypeScript lint/typecheck/test/build + Encore checks
- `.github/workflows/deploy-staging.yaml` — Staging deploy (backend + web)
- `.github/workflows/deploy-production.yaml` — Production deploy with confirmation gate
- `.github/workflows/deploy-web-vite-staging.yaml` — Web-vite staging deploy
- `.github/workflows/deploy-web-vite-production.yaml` — Web-vite production deploy
- `scripts/verify-encore-infra.cjs` — Encore infra config validation
- `scripts/verify-k8s-overlays.cjs` — Kustomize overlay validation
- `scripts/generate-supabase-jwt.sh` — Supabase JWT secret generation
- `scripts/apply-encore-migrations.sh` — Encore migration runner
- `scripts/apply-supabase-migrations.sh` — Supabase migration runner

### Infrastructure as Code
- `infra/terraform/main.tf` — Terraform entrypoint (VPC, Registry, Firewall)
- `infra/terraform/doks.tf` — DOKS cluster and node pools
- `infra/terraform/database.tf` — Managed PostgreSQL (commented out, using CloudNativePG)
- `infra/terraform/redis.tf` — Managed Redis/Valkey (commented out)
- `infra/docker/docker-compose.local.yaml` — Local dev stack (backend + Redis)
- `infra/docker/web-vite.Dockerfile` — Web-vite production Docker image
- `infra/docker/backend.Dockerfile` — Backend production Docker image
