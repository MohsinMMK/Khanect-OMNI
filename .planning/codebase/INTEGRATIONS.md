# External Integrations

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start)

## APIs & External Services

**Authentication & Identity:**
- **Supabase Auth** (GoTrue) - Primary authentication provider
  - Client: `@supabase/supabase-js` 2.102.1 (unified across web/mobile), `@supabase/ssr` 0.9.0
  - Env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (client-side); `SUPABASE_SERVICE_ROLE_KEY` (server-side)
  - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` accepted as compatibility fallbacks
  - Self-hosted on DOKS BLR1 in `supabase` namespace
  - DNS prefetch + preconnect configured for `db.khanect.com` in the web app HTML shell
  - Server client: `apps/web-vite/app/lib/supabase/server.ts` (uses service role key)

**Authorization:**
- **OpenFGA** - Fine-grained authorization
  - SDK: `@openfga/sdk` 0.9.4 (TypeScript)
  - Model: `config/openfga/authorization-model.fga`
  - Lifecycle: `config/openfga/lifecycle.json`
  - Client: `apps/web-vite/app/lib/auth/openfga-client.ts`
  - Enforcement: `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce`
  - Status: Not deployed (allow-all fallback). No OpenFGA server on DOKS or VPS, no `OPENFGA_*` env vars set.
  - Env vars: `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`, `OPENFGA_API_TOKEN`

**Database:**
- **PostgreSQL 16** - Primary database via CloudNativePG
  - Connection: Via Supabase (PostgREST + Realtime)
  - Client: `@supabase/supabase-js`, `pgx/v5` (Go)
  - Location: Self-hosted on DOKS BLR1 (India)

**AI/ML:**
- **Anthropic Claude** - Primary LLM for agent responses
  - SDK: `github.com/anthropics/anthropic-sdk-go` (indirect dep via Genkit)
  - Env vars: `ANTHROPIC_API_KEY`, `ANTHROPIC_BASE_URL`
  - Provider mode: `AI_PROVIDER_MODE=anthropic`

- **Google Gemini** - Secondary/fallback LLM
  - SDK: `google.golang.org/genai`
  - Env vars: `GOOGLE_AI_API_KEY`

- **Firebase Genkit** - AI orchestration framework
  - Version: v1.4.0
  - Used for: Agent workflows, model routing, tool orchestration
  - Location: `services/backend/agent/`

- **Sarvam AI** - Indian language speech-to-text and text-to-speech
  - Env vars: `SARVAM_API_KEY`
  - Used in: Go backend voice pipeline (`services/backend/agent/stt_client.go`, `tts_client.go`)
  - Circuit breaker protection via `gobreaker`

**Real-time Communication:**
- **LiveKit** - Voice gateway and real-time audio
  - Client SDK: `livekit-client` 2.18.1 (web), `@livekit/react-native` 2.10.0 (mobile)
  - React components: `@livekit/components-react` 2.9.20
  - Server SDK: `github.com/livekit/server-sdk-go/v2` 2.16.0
  - Media SDK: `github.com/livekit/media-sdk`
  - Env vars: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
  - Status: Code ready, infrastructure not yet deployed
  - Voice gateway: `services/backend/agent/livekit_{config,token,agent}.go`

**Monitoring & Observability:**
- **Sentry** - Error tracking
  - Go SDK: `github.com/getsentry/sentry-go` 0.43.0
  - Env var: `SENTRY_DSN`
  - Web client SDK: not configured in repo

- **Prometheus** - Metrics collection
  - Go client: `github.com/prometheus/client_golang` 1.23.2
  - Scraping configured through deployment config outside repo

**Notifications:**
- **Resend** - Email delivery
  - Env vars: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`

- **WhatsApp** - Message delivery
  - Env vars: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`

**Caching:**
- **Redis 7.4** - Session/cache store
  - Go client: `github.com/redis/go-redis/v9` 9.18.0
  - Deployment: DOKS BLR1, `data` namespace, StatefulSet with `redis-credentials` secret
  - Upstash option for local dev: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

## Data Storage

**Databases:**
- **PostgreSQL** (Primary)
  - Provider: CloudNativePG operator on Kubernetes
  - Connection: Via Supabase (PostgREST + Realtime)
  - Shared migrations: `supabase/migrations/` (30+ files)
  - Per-service migrations: `services/backend/*/migrations/`
  - Total databases: 8 Encore + 1 Supabase web
  - Location: DOKS BLR1 (India) - DPDP compliance

**Local Storage (Mobile):**
- **WatermelonDB** - Local SQLite for offline support
  - Package: `@nozbe/watermelondb` 0.28.0
  - Used in: Both patient and staff mobile apps

**File Storage:**
- Supabase Storage (via self-hosted Supabase)

**Caching:**
- **Redis** - Distributed caching on DOKS (`data` namespace)

## CI/CD & Deployment

**Hosting:**
- **DigitalOcean Kubernetes (DOKS)** - Primary infrastructure
  - Region: BLR1 (Bangalore, India)
  - Cluster: `do-blr1-khanect-omni-staging` (`333fde02-fa8d-421a-9df6-245640e1fb11`)
  - Namespaces: `apps-staging`, `apps-production`, `supabase`, `data`
  - Registry: DOCR (DigitalOcean Container Registry)

**DNS:**
- **Hostinger** - Domain and DNS management
  - `omni-staging.khanect.com` (staging)
  - `omni.khanect.com` (production)
  - `db.khanect.com` (Supabase)

**CI Pipeline:**
- **GitHub Actions** - `.github/workflows/web-vite-ci.yml`
  - Jobs: test (with coverage), typecheck, lint, build (after gate), verify (migration)
  - Coverage uploaded as artifact (7-day retention)
  - Build artifacts uploaded (7-day retention)
  - Concurrency: cancel-in-progress per branch
  - Path filters: `apps/web-vite/**`, `packages/**`

- **Self-hosted Runners** on Hostinger VPS
  - 2 runners: `hostinger-khanect-omni`, `hostinger-khanect-omni-2`
  - 3GB RAM each
  - ~12 minute builds with NX affected

**Backend Deployment:**
- **Encore** - Go backend build and deploy
  - App ID: `khanect-backend-66p2`
  - Config: `services/backend/encore.app`
  - Infra configs: `services/backend/infra-config.{staging,production}.json`
  - Docker build: `encore build docker --config infra-config`
  - Auto-deploy disabled (manual only)

**Production Deploy:**
- Manual `workflow_dispatch` with confirmation gate
- `doctl` for DigitalOcean authentication

## Environment Configuration

**Required Environment Variables:**
```bash
# Supabase (Required)
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
NEXT_PUBLIC_SUPABASE_URL          # Fallback alias
NEXT_PUBLIC_SUPABASE_ANON_KEY     # Fallback alias
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_JWT_SECRET

# Session
SESSION_SECRET

# Redis
REDIS_URL
UPSTASH_REDIS_REST_URL            # Alternative for local dev
UPSTASH_REDIS_REST_TOKEN          # Alternative for local dev

# LiveKit (blocked - infra not deployed)
LIVEKIT_URL
LIVEKIT_API_KEY
LIVEKIT_API_SECRET

# AI Services
AI_PROVIDER_MODE                   # anthropic | google
ANTHROPIC_API_KEY
ANTHROPIC_BASE_URL
GOOGLE_AI_API_KEY
SARVAM_API_KEY

# OpenFGA (optional - not enforced)
OPENFGA_ENFORCEMENT_MODE           # disabled | shadow | enforce
OPENFGA_API_URL
OPENFGA_STORE_ID
OPENFGA_AUTHORIZATION_MODEL_ID
OPENFGA_API_TOKEN

# Notifications
RESEND_API_KEY
RESEND_FROM_EMAIL
WHATSAPP_TOKEN
WHATSAPP_PHONE_NUMBER_ID

# Monitoring
SENTRY_DSN
VITE_SITE_URL

# Mobile
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY
EXPO_PUBLIC_API_URL
EXPO_PUBLIC_TRPC_URL

# Rate Limiting
MOBILE_API_RATE_LIMIT_WINDOW_MS
MOBILE_API_RATE_LIMIT_MAX

# Backend
RETELL_WEBHOOK_SECRET
RETELL_DEFAULT_LANGUAGES           # hi,te,en
JOB_FAILURE_WEBHOOK_URL
```

**Secrets Location:**
- Local: `.env.local` (gitignored), copy from `.env.example`
- CI/CD: GitHub Secrets
- Production: Kubernetes Secrets
  - `web-env` secret for web app
  - `supabase-jwt` for JWT validation (reconciled by `scripts/generate-supabase-jwt.sh`)
  - `redis-credentials` for Redis
  - Service-specific secrets per namespace

## Webhooks & Callbacks

**Incoming:**
- **ABDM Callbacks** - Ayushman Bharat Digital Mission health data exchange
  - Status: Implemented, verification blocked (needs ABDM sandbox credentials)
  - Location: `services/backend/abdm/`
  - Smoke test: `docs/operations/abdm/phase-21-callback-smoke.md`

- **Supabase Realtime** - Database change events
  - Status: Available via self-hosted Realtime service (v2.78.12)

- **LiveKit room and participant events** - Voice-session lifecycle signals
  - Status: Not yet wired (awaiting infrastructure deployment)

**Outgoing:**
- **Sarvam AI API** - Speech synthesis and recognition
- **LiveKit Cloud API** - Room management (when deployed)
- **ABDM** - Health data exchange via ABHA IDs, consent management, FHIR R4
- **Slack Webhook** - Job failure notifications (`JOB_FAILURE_WEBHOOK_URL`)

## Compliance & Security

**Data Sovereignty:**
- All patient data stored in India (DPDP Act 2023 compliance)
- DigitalOcean BLR1 region exclusively
- Self-hosted Supabase (not Supabase Cloud)

**Health Data:**
- ABDM integration for ABHA ID-based health data exchange
- FHIR R4 format for health records
- Consent management required

**Audit Logging:**
- Custom audit log implementation in Go backend (`services/backend/auditlog/`)
- DPDP-compliant audit trails across 5 domain services
- Correlation IDs for request tracing

**Multi-Tenant Isolation:**
- Hospital-level Row-Level Security (RLS)
- Tenant context derived from JWT middleware, never client-supplied
- Middleware: `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`

**Network Security:**
- Kubernetes NetworkPolicies for pod-to-pod traffic
- Ingress controllers with TLS termination
- Kong API gateway for Supabase services
- Rate limiting on API routes (Redis + in-memory fallback)

---

*Integration audit: 2026-04-08*
