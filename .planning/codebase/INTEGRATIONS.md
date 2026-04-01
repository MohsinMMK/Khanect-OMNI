# External Integrations

**Analysis Date:** 2026-03-31

## APIs & External Services

**Authentication & Identity:**
- **Supabase Auth** (GoTrue) - Primary authentication provider
  - Client: `@supabase/supabase-js`
  - Env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in web-vite; `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` remain accepted as compatibility fallbacks; `SUPABASE_SERVICE_ROLE_KEY` for server-side access
  - Self-hosted on Kubernetes

**Database:**
- **PostgreSQL** 16 - Primary database via CloudNativePG
  - Connection: Via Supabase/PostgREST
  - Client: `@supabase/supabase-js`, `pgx/v5` (Go)
  - Location: Self-hosted on DOKS BLR1 (India)

**AI/ML:**
- **Sarvam AI** - Indian language speech-to-text and text-to-speech
  - Env vars: `SARVAM_API_KEY`
  - Used in: Go backend voice pipeline
  - Circuit breaker protection via `gobreaker`

- **Anthropic Claude** - Primary LLM for agent responses
  - SDK: `github.com/anthropics/anthropic-sdk-go`
  - Env vars: `ANTHROPIC_API_KEY`

- **Google Gemini** - Secondary/fallback LLM
  - SDK: `google.golang.org/genai`
  - Env vars: `GOOGLE_API_KEY`

- **Firebase Genkit** - AI orchestration framework
  - Version: v1.4.0
  - Used for: Agent workflows, model routing

**Real-time Communication:**
- **LiveKit** - Voice gateway and real-time audio
  - Client SDK: `livekit-client` (web), `@livekit/react-native` (mobile)
  - Server SDK: `github.com/livekit/server-sdk-go/v2`
  - Media SDK: `github.com/livekit/media-sdk`
  - Env vars: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`

**Authorization:**
- **OpenFGA** - Fine-grained authorization (currently in shadow mode)
  - SDK: `@openfga/sdk` (TypeScript)
  - Model location: `config/openfga/authorization-model.fga`
  - Status: Deployed but not enforced (no env vars set)

**Monitoring & Observability:**
- **Sentry** - Error tracking
  - Client: not configured in the repo
  - Go SDK: `github.com/getsentry/sentry-go`

- **Prometheus** - Metrics collection
  - Go client: `github.com/prometheus/client_golang`
  - Scraping configured through deployment and observability config managed outside this repo

**Caching:**
- **Redis** - Session/cache store
  - Go client: `github.com/redis/go-redis/v9`
  - Deployment: Kubernetes with Redis operator

## Data Storage

**Databases:**
- **PostgreSQL** (Primary)
  - Provider: CloudNativePG operator on Kubernetes
  - Connection: Via Supabase
  - Migrations: `supabase/migrations/`
  - Location: DOKS BLR1 (India) - DPDP compliance

**Local Storage (Mobile):**
- **WatermelonDB** - Local SQLite for offline support
  - Package: `@nozbe/watermelondb`
  - Used in: Patient mobile app

**File Storage:**
- Supabase Storage (via Supabase self-hosted)

**Caching:**
- **Redis** - Distributed caching
  - Deployment managed through cluster configuration outside this repo
  - Deployment managed through cluster configuration outside this repo

## CI/CD & Deployment

**Hosting:**
- **DigitalOcean Kubernetes (DOKS)** - Primary infrastructure
  - Region: BLR1 (Bangalore, India)
  - Namespace isolation per environment

**CI Pipeline:**
- **GitHub Actions** - `.github/workflows/web-vite-ci.yml`
  - Build, test, and deploy automation
  - ~12 minute builds with NX affected

**Container Orchestration:**
- **Kubernetes** with Kustomize overlays
  - Base and overlay manifests are managed outside this repo

**GitOps:**
- GitHub-hosted runner on Hostinger VPS
- `doctl` for DigitalOcean authentication

## Environment Configuration

**Required Environment Variables:**
```bash
# Supabase
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_JWT_SECRET

# LiveKit
LIVEKIT_URL
LIVEKIT_API_KEY
LIVEKIT_API_SECRET

# AI Services
ANTHROPIC_API_KEY
GOOGLE_API_KEY
SARVAM_API_KEY

# OpenFGA (optional - not currently enforced)
OPENFGA_API_URL
OPENFGA_STORE_ID
OPENFGA_AUTHORIZATION_MODEL_ID

# Other
SENTRY_DSN
REDIS_URL
```

**Secrets Location:**
- Local: `.env.local` (gitignored)
- CI/CD: GitHub Secrets
- Production: Kubernetes Secrets
  - `web-env` secret for web app
  - `supabase-jwt` for JWT validation
  - Service-specific secrets

## Webhooks & Callbacks

**Incoming:**
- **ABDM Callbacks** - Ayushman Bharat Digital Mission webhooks
  - Status: Implemented but verification blocked (needs sandbox credentials)
  - Location: Backend callback handlers

- **Supabase database change events** - Real-time notification source
  - Status: not explicitly wired as a dedicated webhook handler in the repo

- **LiveKit room and participant events** - Voice-session lifecycle signals
  - Status: not explicitly wired as a dedicated webhook handler in the repo

**Outgoing:**
- **Sarvam AI API** - Speech synthesis and recognition
- **LiveKit Cloud API** - Room management (if using cloud)

## Compliance & Security

**Data Sovereignty:**
- All patient data stored in India (DPDP Act 2023 compliance)
- DigitalOcean BLR1 region
- Self-hosted Supabase (not cloud)

**Audit Logging:**
- Custom audit log implementation in Go backend
- DPDP-compliant audit trails across 5 domain services

**Network Security:**
- Kubernetes NetworkPolicies for pod-to-pod traffic
- Ingress controllers with TLS termination
- Rate limiting on tRPC routes (Redis + in-memory fallback)

---

*Integration audit: 2026-03-31*
