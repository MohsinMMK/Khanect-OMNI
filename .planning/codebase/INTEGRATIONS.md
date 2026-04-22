# External Integrations

**Analysis Date:** 2026-04-22

## APIs & External Services

**Database & Backend Services:**
- Supabase (Self-hosted) — PostgreSQL 16, Auth (GoTrue), REST API (PostgREST), Realtime, Storage
  - SDK/Client: `@supabase/supabase-js` (TS), `@supabase/ssr` (web SSR), direct `pgx` via Encore (Go)
  - Auth: `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_ANON_KEY`

**AI / LLM:**
- Anthropic Claude — Primary LLM provider for AI insights and agent orchestration
  - SDK: `github.com/anthropics/anthropic-sdk-go` (indirect via Genkit)
  - Auth: `ANTHROPIC_API_KEY`
- Google Gemini — Secondary LLM provider
  - SDK: `google.golang.org/genai` (indirect via Genkit)
  - Auth: `GOOGLE_AI_API_KEY`
- Firebase Genkit Go v1.6.1 — AI framework for flow orchestration and model abstraction
  - File: `services/backend/agent/`

**Voice / Real-time Communication:**
- LiveKit — Voice/video infrastructure for provider-patient calls and AI voice agents
  - SDK: `livekit-client` 2.18.4, `@livekit/components-react` 2.9.20, `@livekit/react-native` 2.10.0, `github.com/livekit/server-sdk-go/v2`
  - Auth: `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
- Retell AI — Voice AI gateway for conversational agents
  - Auth: `RETELL_WEBHOOK_SECRET`
  - Config: `RETELL_DEFAULT_LANGUAGES=hi,te,en`

**Authorization:**
- OpenFGA — Fine-grained authorization (Zanzibar-style) with 24 domain types
  - SDK: `@openfga/sdk` 0.9.5, `@openfga/syntax-transformer` 0.2.1
  - Auth: `OPENFGA_API_TOKEN`
  - Config: `OPENFGA_ENFORCEMENT_MODE` (shadow/enforce/disabled), `OPENFGA_ENFORCE_CANARY_TENANTS`

**Government Health Integration:**
- ABDM (Ayushman Bharat Digital Mission) — Indian digital health ID (ABHA) creation, linking, and verification
  - File: `services/backend/abdm/abha.go`
  - Auth: `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY`

**Messaging & Notifications:**
- Resend — Transactional email delivery
  - File: `services/backend/reports/email.go`
  - Auth: `RESEND_API_KEY`
  - Config: `RESEND_FROM_EMAIL`
- WhatsApp Business API — Patient notifications
  - Auth: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`

**PDF Generation:**
- Gotenberg 8 — HTML-to-PDF conversion service
  - File: `services/backend/billing/gotenberg.go`
  - Config: `GOTENBERG_URL`

**Error Tracking:**
- Sentry — Error monitoring and crash reporting
  - SDK: `github.com/getsentry/sentry-go` (Go), `@sentry/react` (not explicitly in deps but DSN configured)
  - Auth: `SENTRY_DSN`
  - File: `services/backend/agent/sentry.go`

## Data Storage

**Databases:**
- PostgreSQL 16 — Primary relational database
  - Hosted via CloudNativePG operator on DOKS BLR1
  - Connection: `DATABASE_URL` (K8s Secret `supabase-db`)
  - Go client: `github.com/jackc/pgx/v5` (indirect via Encore)
- SQLite (WatermelonDB) — Local offline database on mobile apps
  - Client: `@nozbe/watermelondb`

**File Storage:**
- Supabase Storage — Patient documents, billing exports, and clinical attachments
  - Bucket: `patient-documents` with RLS policies
  - Used via Supabase Storage API and signed URLs

**Caching:**
- Redis — Session caching, rate limiting, and token revocation
  - Client: `github.com/redis/go-redis/v9`
  - Config: `REDIS_URL` or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`

## Authentication & Identity

**Auth Provider:**
- Supabase GoTrue — JWT-based authentication with custom claims
  - Implementation: Supabase Auth with custom `EncoreAuthHandler` in backend
  - Mobile: Secure store (`expo-secure-store`) for JWT persistence
  - Web: `@supabase/ssr` for server-side auth with cookie-based sessions
  - Tenant isolation enforced via RLS policies and middleware

## Monitoring & Observability

**Error Tracking:**
- Sentry — Go backend panic recovery, agent error capture, PII redaction
  - Config: `SENTRY_DSN`, environment-based sample rates

**Metrics:**
- Prometheus — Go backend metrics via `prometheus/client_golang`

**Logs:**
- Structured logging via Encore framework
- OpenFGA shadow-mode denial logs for authorization audit

## CI/CD & Deployment

**Hosting:**
- DigitalOcean Kubernetes (DOKS) — BLR1 region (India)
- DigitalOcean Container Registry (DOCR) — `registry.digitalocean.com/khanect-omni`
- DigitalOcean Spaces — Object storage (configured in Terraform)
- Hostinger VPS — Legacy production web hosting (`.env.production` at `/opt/khanect/`)

**CI Pipeline:**
- GitHub Actions — Self-hosted runners for TypeScript builds; `ubuntu-latest` for Go/Encore
  - `ci.yaml` — Lint, typecheck, test (Vitest sharded 4 ways), build, Encore checks
  - `deploy-staging.yaml` — Kustomize + kubectl + DOCR push for backend and web
  - `deploy-production.yaml` — Production promotion
  - `eas-build.yaml` — Expo EAS builds for mobile apps

**Infrastructure as Code:**
- Terraform — DOKS cluster, VPC, registry, firewall, Redis, Spaces, databases
  - Provider: `digitalocean/digitalocean` >= 2.34.0

## Environment Configuration

**Required env vars:**
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` — Supabase public config
- `SUPABASE_SERVICE_ROLE_KEY` — Server-side database access
- `SESSION_SECRET` — TanStack Start session cookie signing
- `REDIS_URL` or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — Caching
- `SENTRY_DSN` — Error tracking
- `RESEND_API_KEY` / `RESEND_FROM_EMAIL` — Email delivery
- `OPENFGA_API_URL` / `OPENFGA_STORE_ID` / `OPENFGA_AUTHORIZATION_MODEL_ID` / `OPENFGA_API_TOKEN` — Authorization
- `ANTHROPIC_API_KEY` or `GOOGLE_AI_API_KEY` — LLM access
- `LIVEKIT_API_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` — Voice infrastructure
- `GOTENBERG_URL` — PDF generation

**Secrets location:**
- Local dev: `.env.local` (gitignored)
- CI/CD: GitHub Secrets (`SENTRY_DSN`, `RESEND_API_KEY`, `ANTHROPIC_API_KEY`, `ABDM_*`, `DIGITALOCEAN_ACCESS_TOKEN`, etc.)
- Production/Staging: Kubernetes Secrets in relevant namespaces (`supabase`, `data`, `auth`, `apps-staging`, `apps-production`)
- VPS: `/opt/khanect/.env.production` on Hostinger

## Webhooks & Callbacks

**Incoming:**
- ABDM callbacks — Health data gateway callbacks with HMAC+ECDSA verification (`services/backend/abdm/`)
- Retell AI webhooks — Voice agent event callbacks (`services/backend/agent/`)
- Slack incoming webhooks — Job failure notifications (`JOB_FAILURE_WEBHOOK_URL`)

**Outgoing:**
- Resend API — Email sending (`https://api.resend.com/emails`)
- Gotenberg API — PDF generation (`/forms/chromium/convert/html`)
- LiveKit server API — Room management and token generation
- OpenFGA API — Authorization checks and tuple writes

---

*Integration audit: 2026-04-22*
