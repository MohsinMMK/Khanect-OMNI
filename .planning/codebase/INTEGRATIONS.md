# External Integrations

**Analysis Date:** 2026-04-16

## APIs & External Services

**Authentication & Identity:**
- **Supabase Auth** — Primary identity provider using JWT-based authentication
  - SDK: `@supabase/supabase-js` (TS), custom JWT verifier in Go (`services/backend/auth/`)
  - Env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  - Pattern: Supabase issues JWTs; backend (`services/backend/auth/`) verifies tokens via `/auth/verify` and `/auth/introspect`

**AI / LLM:**
- **Anthropic Claude** — Primary LLM for agent orchestration
  - SDK: `github.com/anthropics/anthropic-sdk-go` (via Genkit plugin)
  - Default model: `anthropic/claude-3-7-sonnet-20250219`
  - Env var: `ANTHROPIC_API_KEY`
- **Google Gemini** — Secondary/fallback LLM
  - SDK: `github.com/firebase/genkit/go/plugins/googlegenai`
  - Default model: `googleai/gemini-2.5-flash`
  - Env var: `GOOGLE_AI_API_KEY`
- **Genkit** — AI framework for routing, prompt management, and voice pipelines
  - Location: `services/backend/agent/genkit.go`, `services/backend/agent/genkit_voice_pipeline.go`

**Voice / Real-Time:**
- **LiveKit** — Self-hosted voice infrastructure for AI-agent calls
  - SDK: `livekit-client` (web), `@livekit/react-native` (mobile), `github.com/livekit/server-sdk-go/v2` (backend)
  - Endpoints: `POST /api/ai/livekit/token`, `POST /api/ai/livekit/session/end`
  - Env vars: `VITE_LIVEKIT_WS_URL`, `LIVEKIT_API_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
  - Deployment: Staging LB `144.126.252.205` (`voice-staging.khanect.com`)

**Email:**
- **Resend** — Transactional email delivery
  - SDK: Direct HTTPS (`https://api.resend.com/emails`)
  - Usage: Billing reports cron (`services/backend/reports/email.go`), agent notifications (`services/backend/agent/notifications.go`)
  - Env vars: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`

**Messaging:**
- **WhatsApp Business API (Meta)** — Patient notifications via WhatsApp
  - SDK: Direct HTTPS to Meta Graph API
  - Usage: `services/backend/agent/notifications.go`
  - Env vars: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`

**Healthcare / Government:**
- **ABDM (Ayushman Bharat Digital Mission)** — Indian health data interoperability
  - SDK: Custom HTTP client (`services/backend/abdm/client.go`)
  - Callbacks: `POST /abdm/callback/hip/consent`, `POST /abdm/callback/hip/data`, `POST /abdm/callback/hiu/notify`, `POST /abdm/callback/gateway/error`
  - Env vars: `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY`
  - Status: Blocked pending sandbox credentials

**PDF Generation:**
- **Gotenberg 8** — HTML-to-PDF conversion service
  - SDK: Custom HTTP client (`services/backend/billing/gotenberg.go`)
  - Env var: `GOTENBERG_URL`
  - Local: `http://localhost:3001`; K8s: `http://gotenberg.supabase.svc.cluster.local:3000`

**Fine-Grained Authorization:**
- **OpenFGA** — Relationship-based access control (RBAC + ABAC)
  - SDK: `@openfga/sdk` (web), direct HTTP (backend)
  - Model: `config/openfga/authorization-model.fga`
  - Mode: `shadow` (logs denials but allows)
  - Env vars: `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`, `OPENFGA_API_TOKEN`, `OPENFGA_ENFORCEMENT_MODE`
  - Store ID: `01KP6EDQ2TFVPJ70K81EB0EH0M` (staging); Model ID: `01KP6FG65C69GNAD8M4YW6KA58`

## Data Storage

**Databases:**
- **PostgreSQL 16** — Primary relational database
  - Deployment: CloudNativePG on DigitalOcean Kubernetes (DOKS BLR1)
  - Connection: managed via K8s Secret `supabase-db` (`POSTGRES_PASSWORD`, `DATABASE_URL`)
  - Client: Supabase stack (PostgREST, Go `pgx` indirectly via Encore)
  - Migrations: `supabase/migrations/`

**Local / Mobile Database:**
- **SQLite via WatermelonDB** — Offline-first clinical data on staff mobile app
  - SDK: `@nozbe/watermelondb`
  - Entities: patients, vitals, notes, diagnoses, medications

**File Storage:**
- **Supabase Storage** — Document and asset storage
  - Buckets: Billing documents, claims uploads
  - Webhook / client: `@supabase/supabase-js`

**Caching:**
- **Redis** — Rate limiting, session caching, API throttling
  - SDK: `github.com/redis/go-redis/v9` (Go)
  - Options: Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) or self-hosted (`REDIS_URL`)
  - K8s: `redis.data.svc.cluster.local:6379`

## Authentication & Identity

**Auth Provider:** Supabase Auth (see above)
- **Implementation:** JWT verification in `services/backend/auth/` with custom claims (`x-user-id`, `x-tenant-id`, `x-role`)
- **Middleware:** `jwtInterceptorMiddleware` (web server functions), `tenantFunctionMiddleware` (tenant isolation)
- **Emergency access:** Time-limited emergency JWTs (`services/backend/auth/emergency.go`)

## Monitoring & Observability

**Error Tracking:**
- **Sentry** — Application error monitoring
  - SDK: `github.com/getsentry/sentry-go` (Go)
  - Env var: `SENTRY_DSN`

**Metrics:**
- **Prometheus** — Backend metrics exposition
  - SDK: `github.com/prometheus/client_golang`
  - Custom metrics: LiveKit room joins, agent latency, audio publish failures (`services/backend/observability/agent/metrics.go`)

**Logs:**
- Encore structured logging (`encore.dev/rlog`) in backend
- Console / Vite dev server logs in frontend

## CI/CD & Deployment

**Hosting:**
- **DigitalOcean Kubernetes (DOKS)** — Primary staging and production platform (BLR1 region)
- **Hostinger VPS** — Web production backup (`194.164.149.3`)

**CI Pipeline:**
- **GitHub Actions** — `.github/workflows/`
  - `ci.yaml` — Lint, typecheck, test, build (Nx); Encore `check --tests` and `encore test`
  - `deploy-staging.yaml`, `deploy-production.yaml` — DOKS deployments
  - `deploy-web-vite-staging.yaml`, `deploy-web-vite-production.yaml` — Web app deployments
  - `sync-web-vite-env.yaml` — Environment synchronization
  - Runners: self-hosted for TS, `ubuntu-latest` for Go/Encore

**Container Orchestration:**
- **Kubernetes** — Manifests in `infra/k8s/`
  - Namespaces: `supabase`, `data`, `auth`, `voice-staging`, `web`
  - Secrets: `supabase-jwt`, `redis-credentials`, `web-env`

**Backend Deployment:**
- **Encore** — Managed Go platform (`encore.app` id: `khanect-backend-66p2`)
  - Commands: `encore run` (dev), `encore check --tests`, `encore test ./...`

## Environment Configuration

**Required env vars (sample):**
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SESSION_SECRET` (TanStack Start cookies)
- `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` / `LIVEKIT_API_URL`
- `ANTHROPIC_API_KEY` or `GOOGLE_AI_API_KEY`
- `RESEND_API_KEY`
- `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`
- `REDIS_URL` or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`

**Secrets location:**
- Local: `.env.local` (gitignored)
- CI/CD: GitHub Secrets
- DOKS: Kubernetes Secrets
- VPS: `/opt/khanect/.env.production`

## Webhooks & Callbacks

**Incoming:**
- `POST /abdm/callback/hip/consent` — ABDM consent notifications
- `POST /abdm/callback/hip/data` — ABDM health data transfer
- `POST /abdm/callback/hiu/notify` — ABDM HIU notifications
- `POST /abdm/callback/gateway/error` — ABDM gateway error callbacks

**Outgoing:**
- `POST https://api.resend.com/emails` — Email dispatch
- Meta WhatsApp Graph API — WhatsApp message dispatch
- LiveKit server API — Room and token management
- ABDM Gateway API — ABHA creation, consent requests, patient linking
- Slack `JOB_FAILURE_WEBHOOK_URL` — CI failure notifications

---

*Integration audit: 2026-04-16*
