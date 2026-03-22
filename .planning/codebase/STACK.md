# Technology Stack

**Analysis Date:** 2026-03-23

## Languages

**Primary:**
- TypeScript 5.9.3 - Web app, mobile apps, shared packages
- Go 1.25.0 - Backend services (Encore modular monolith)

**Secondary:**
- SQL - Database migrations (`supabase/migrations/`, `services/backend/*/migrations/`)
- YAML - K8s manifests, CI workflows, Docker Compose
- HCL - Terraform infrastructure (`infra/terraform/`)

## Runtime

**Environment:**
- Node.js 22 (CI uses `actions/setup-node` with `node-version: 22`)
- Go 1.25.0 (CI uses `actions/setup-go` with `go-version: "1.24"`, go.mod declares 1.25.0)

**Package Manager:**
- pnpm 10 (configured via `pnpm/action-setup@v4` with `version: 10`)
- Lockfile: `pnpm-lock.yaml` (present, used with `--frozen-lockfile` in CI)
- Go modules (`services/backend/go.mod`, `services/backend/go.sum`)

## Frameworks

**Core:**
- Next.js 16.2.0 - Web application framework (`apps/web/`)
- React 19.2.4 - UI library (web + mobile)
- React Native 0.83.2 - Mobile framework (`apps/mobile-patient/`, `apps/mobile-staff/`)
- Expo 55 - Mobile development platform (expo-router for navigation)
- Encore.go v1.52.1 - Backend framework (modular monolith with service discovery)

**Testing:**
- Vitest 4.0.18 - TypeScript test runner (all TS projects)
- Playwright 1.58.2 - E2E testing (`apps/web/` devDependency)
- Go `testing` + `testify` v1.11.1 - Backend tests

**Build/Dev:**
- Nx 22.5.4 - Monorepo build orchestration with affected-based execution
- Turbopack - Next.js dev server (enabled via `apps/web/next.config.ts` turbopack config)
- Webpack - Next.js production builds (`next build --webpack`)
- React Compiler 19.0.0-beta - Enabled via `reactCompiler: true` in `apps/web/next.config.ts`

## Frontend Stack

### Web (Next.js)

**Framework:** Next.js 16.2.0 with App Router
- Output mode: `standalone` (Docker-optimized)
- React Compiler: enabled
- Turbopack: enabled for dev, webpack for prod builds
- Path alias: `@/*` maps to `./src/*` (`apps/web/tsconfig.json`)

**State & Data:**
- tRPC v11.12.0 - Type-safe API layer (`@trpc/client`, `@trpc/react-query`, `@trpc/server`)
- TanStack React Query v5.90.21 - Server state management
- React Hook Form v7.71.2 + `@hookform/resolvers` v5.2.2 - Form handling
- Zod v4.3.6 - Schema validation (shared across all packages)
- Zustand v5.0.3 - Client state (used in mobile apps)

**UI System:**
- Tailwind CSS v4.2.1 - Utility-first styling
- shadcn v4.0.3 - Component library (base-nova registry)
- Radix UI v1.4.3 - Headless primitives
- Base UI (`@base-ui-components/react` 1.0.0-rc.0, `@base-ui/react` v1.2.0) - Additional primitives
- class-variance-authority v0.7.1 + clsx v2.1.1 + tailwind-merge v3.5.0 - Class composition
- Framer Motion v12.35.2 - Animations
- GSAP v3.14.2 - Advanced animations
- tw-animate-css v1.4.0 - Tailwind animation utilities
- next-themes v0.4.6 - Theme switching

**Icons:**
- Phosphor Icons (`@phosphor-icons/react` v2.1.10) - Primary icon library
- Lucide React v0.577.0 - Secondary icons
- Tabler Icons (`@tabler/icons-react` v3.40.0) - Additional icons
- Remix Icons (`@remixicon/react` v4.9.0) - Additional icons

**Charts & Data Viz:**
- Recharts v3.8.0 - Chart library

**Drag & Drop:**
- dnd-kit (`@dnd-kit/core` v6.3.1, `@dnd-kit/sortable` v10.0.0) - Drag and drop

**Date Handling:**
- date-fns v4.1.0 - Date utilities
- react-day-picker v9.14.0 - Date picker component

**AI SDK (frontend):**
- Vercel AI SDK (`ai` v6.0.116) - AI integration
- `@ai-sdk/openai-compatible` v2.0.35 - OpenAI-compatible provider
- `@ai-sdk/react` v3.0.118 - React hooks for AI

**Error Tracking:**
- Sentry (`@sentry/nextjs` v10.43.0) - Error tracking and performance monitoring

**Other:**
- cmdk v1.1.1 - Command palette
- sonner v2.0.7 - Toast notifications
- `@scalar/api-reference-react` v0.9.6 - API documentation
- `@fontsource-variable/dm-sans` v5.2.8 - Font

### Mobile (Expo/React Native)

**Patient App (`apps/mobile-patient/`):**
- Expo 55 with expo-router for file-based routing
- LiveKit React Native (`@livekit/react-native` v2.9.6, `@livekit/react-native-webrtc` v137.0.2) - Voice/video
- WatermelonDB (`@nozbe/watermelondb` v0.28.0) - Offline-first local database
- expo-notifications v55.0.11 - Push notifications
- expo-local-authentication v55.0.8 - Biometric auth
- expo-haptics v55.0.9 - Haptic feedback
- expo-av v15.0.2 - Audio/video playback
- expo-secure-store v55.0.8 - Secure credential storage
- NativeWind v4.1.0 - Tailwind for React Native
- Zustand v5.0.3 - State management
- livekit-client v2.17.3 - LiveKit JS client

**Staff App (`apps/mobile-staff/`):**
- Same Expo 55 + expo-router stack
- expo-camera v55.0.9 + expo-barcode-scanner v14.0.1 - QR/barcode scanning
- WatermelonDB for offline support
- NativeWind for styling
- Zustand for state

**Shared Mobile Dependencies:**
- `@react-native-async-storage/async-storage` v2.2.0 - Key-value storage
- `@react-native-community/netinfo` v11.5.2 - Network status
- react-native-reanimated v4.2.2 - Animations
- react-native-safe-area-context v5.7.0 - Safe area handling
- react-native-screens v4.24.0 - Native navigation

### Shared Packages

**`packages/shared/` (`@khanect/shared`):**
- Exports: validators, types, env loaders, Supabase helpers
- Dependencies: `@supabase/supabase-js` v2.99.0, Zod v4.3.6
- ESM module with TypeScript compilation to `dist/`

**`packages/api-client/` (`@khanect/api-client`):**
- tRPC client types, input schemas, mobile contract
- Dependencies: `@trpc/client` v11.12.0, `@trpc/server` v11.12.0, Zod v4.3.6
- No runtime tests (contract validated via typecheck only)

## Backend Stack

### Go Encore Services

**Framework:** Encore.go v1.52.1 (`services/backend/encore.app`)
- App ID: `khanect-backend-66p2`
- Services: auth, tenant, rbac, patients, appointments, billing, inventory, reports, abdm, jobs, security, observability, agent
- Each service has own `migrations/` directory
- Infra config templates: `infra-config.staging.json`, `infra-config.production.json` (secrets via envsubst)

**Key Go Dependencies:**
- `github.com/firebase/genkit/go` v1.4.0 - AI agent framework
- `github.com/livekit/server-sdk-go/v2` v2.16.0 - LiveKit server SDK
- `github.com/livekit/protocol` v1.45.0 - LiveKit protocol
- `github.com/livekit/media-sdk` - LiveKit media handling
- `github.com/pion/webrtc/v4` v4.2.6 - WebRTC stack
- `github.com/pion/opus` - Opus audio codec
- `github.com/getsentry/sentry-go` v0.43.0 - Error tracking
- `github.com/golang-jwt/jwt/v5` v5.2.0 - JWT handling
- `github.com/google/uuid` v1.6.0 - UUID generation
- `github.com/gorilla/websocket` v1.5.4 - WebSocket support
- `github.com/redis/go-redis/v9` v9.18.0 - Redis client
- `github.com/sony/gobreaker` v1.0.0 - Circuit breaker pattern
- `github.com/prometheus/client_golang` v1.23.2 - Prometheus metrics
- `github.com/stretchr/testify` v1.11.1 - Test assertions
- `github.com/jackc/pgx/v5` v5.7.6 - PostgreSQL driver (indirect, via Encore)
- `github.com/anthropics/anthropic-sdk-go` v1.19.0 - Anthropic Claude SDK (indirect, via Genkit)
- `google.golang.org/genai` v1.41.0 - Google AI SDK (indirect, via Genkit)
- OpenTelemetry (`go.opentelemetry.io/otel` v1.40.0) - Distributed tracing (indirect)

### Database

**Primary:** CloudNativePG (PostgreSQL 16) on DOKS BLR1
- Operator: CloudNativePG v1.25.1
- Namespace: `supabase`
- Cluster name: `khanect-pg`
- Databases: agent, abdm, appointments, auth, billing, inventory, jobs, patients, reports, openfga (10 total)
- Database users: `postgres` (superuser), `encore_backend` (backend services), `supabase_services` (Supabase stack)
- Config: `infra/k8s/supabase/cloudnative-pg.yaml`

**Migrations:**
- Shared Supabase migrations: `supabase/migrations/` (30 files)
- Per-service Encore migrations: `services/backend/*/migrations/`
- Applied via scripts: `scripts/apply-encore-migrations.sh`, `scripts/apply-supabase-migrations.sh`

**Client Libraries:**
- Web: `@supabase/supabase-js` v2.99.0 + `@supabase/ssr` v0.9.0
- Mobile: `@supabase/supabase-js` v2.99.0
- Backend: Encore's built-in `sqldb` (wraps pgx/v5)

### Cache & Queues

**Redis:**
- Web client: ioredis v5.10.0 (`apps/web/src/lib/redis/client.ts`)
- Backend client: go-redis/v9 v9.18.0
- Dev: Upstash Redis (cloud, REST API)
- Production: Self-hosted Redis 7.4 StatefulSet on DOKS (`data` namespace)
- Config: `REDIS_URL` env var, lazy connection, 3 max retries, 5s connect timeout, 2s command timeout

**Job System:**
- Custom implementation in `apps/web/src/lib/jobs/trigger.ts`
- Features: retry with exponential backoff, timeout, Sentry error capture, webhook alerts (Slack), runtime metrics
- Defaults: 3 max retries, 1.5s initial backoff, 2x multiplier, 30s max backoff, 45s timeout
- PII sanitization built into job logging (masks name, email, phone, aadhaar, etc.)

## AI & Voice Stack

### Genkit Agent Framework

**Runtime:** Firebase Genkit for Go v1.4.0 (`services/backend/agent/genkit.go`)
- Providers: Anthropic (Claude 3.7 Sonnet) and Google (Gemini 2.5 Flash)
- Provider selection: `AI_PROVIDER_MODE` env var (`anthropic` | `google` | `mock`)
- Default models: `anthropic/claude-3-7-sonnet-20250219`, `googleai/gemini-2.5-flash`
- Agent types: Triage, Booking, Clinical, Billing, Compliance
- Role-based access control per agent type
- Mock mode for testing (`DeterministicQueryRuntime`)

### Voice Pipeline

**Speech-to-Text:** Sarvam AI STT
- Model: saaras:v3 (default)
- Languages: en-IN, hi-IN, te-IN, ta-IN, kn-IN, ur-IN
- Modes: transcribe, translate, verbatim, translit, codemix
- Circuit breaker protected (`services/backend/agent/circuit_breaker.go`)

**Text-to-Speech:** Sarvam AI TTS
- Model: bulbul:v3 (default)
- Same language support as STT
- Speaker styles: default, friendly, professional
- Circuit breaker protected

**Voice Gateway:** LiveKit
- Server SDK: `livekit/server-sdk-go/v2` v2.16.0
- WebRTC: pion/webrtc v4.2.6
- Config: `services/backend/agent/livekit_config.go` (env vars: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)
- Token generation: `services/backend/agent/livekit_token.go`
- Agent implementation: `services/backend/agent/livekit_agent.go`
- Voice sessions: `services/backend/agent/voice_session.go`
- Audio publishing: `services/backend/agent/audio_publish.go` (with CGO/stub variants)

**Frontend AI:**
- Vercel AI SDK v6.0.116 (`apps/web/`)
- `@ai-sdk/openai-compatible` for backend communication
- `@ai-sdk/react` for streaming UI hooks

### Safety & Resilience

- Circuit breakers for STT/TTS (gobreaker): configurable threshold, interval, timeout via env vars
- Safety module: `services/backend/agent/safety.go`
- Escalation handling: `services/backend/agent/escalation.go`
- Feature flags: `services/backend/agent/feature_flags.go`
- Audit logging: `services/backend/agent/audit.go`
- Language detection: `services/backend/agent/language_detector.go`

## DevOps & Infrastructure

### CI/CD

**GitHub Actions:**
- CI workflow: `.github/workflows/ci.yaml`
  - Path-based skip: infra-only changes skip TypeScript CI
  - NX affected builds (PR vs base, push vs HEAD~1)
  - Single consolidated TypeScript job (lint, typecheck, test, build — sequential)
  - Separate backend job (Encore check + test)
- Staging deploy: `.github/workflows/deploy-staging.yaml`
  - Triggered on push to main/master (path-filtered)
  - CI gate (calls ci.yaml), conditional backend + web deploys
  - Encore docker build with infra-config, push to DOCR, Kustomize apply
- Production deploy: `.github/workflows/deploy-production.yaml`
  - Manual `workflow_dispatch` with confirmation gate

**CI Runners:**
- 2x self-hosted on Hostinger VPS (labels: `hostinger-khanect-omni`, `hostinger-khanect-omni-2`)
- 3GB RAM each
- Node.js 22, pnpm 10, persistent local store (no remote cache)
- `NODE_OPTIONS: "--max-old-space-size=2560"`
- `NEXT_BUILD_WORKERS: "2"`, `NEXT_TURBO: "1"`

**Build Orchestration:**
- Nx 22.5.4 with affected-based execution
- Target caching: build, lint, test, typecheck
- Named inputs: `default`, `production`, `sharedGlobals`
- Shared packages (`@khanect/shared`, `@khanect/api-client`) built in parallel before main jobs

### Hosting

| Component | Platform | Details |
|-----------|----------|---------|
| Web App | Hostinger VPS | Docker + Traefik reverse proxy, Let's Encrypt TLS, `omni.khanect.com`, 512MB mem limit |
| Backend | DOKS BLR1 | `apps-staging` namespace, Kustomize overlays |
| Database | DOKS BLR1 | CloudNativePG in `supabase` namespace |
| Supabase | DOKS BLR1 | GoTrue, PostgREST, Realtime, Kong in `supabase` namespace |
| Redis | DOKS BLR1 | StatefulSet in `data` namespace |
| OpenFGA | DOKS BLR1 | Deployment in `auth` namespace |
| Container Registry | DigitalOcean DOCR | `registry.digitalocean.com/khanect-omni` |

**K8s Namespaces:** platform, supabase, data, apps-staging, apps-production, observability, auth

### Monitoring & Observability

**Error Tracking:**
- Sentry (web): `@sentry/nextjs` v10.43.0, conditional on `SENTRY_DSN`
- Sentry (backend): `sentry-go` v0.43.0, sanitized events (`services/backend/agent/sentry.go`)

**Metrics:**
- Prometheus client (Go): `prometheus/client_golang` v1.23.2
- Custom MetricsCollector interface (`services/backend/agent/circuit_breaker.go`)
- Tracks: circuit breaker state, voice sessions, escalations, tool calls, request durations, LiveKit room events

**Telemetry:**
- API telemetry wrapper: `apps/web/src/lib/observability/api-telemetry.ts`
- OpenTelemetry (indirect in Go): tracing via otel SDK v1.40.0
- Structured logging with correlation IDs (`apps/web/src/lib/errors/correlation.ts`)

**Job Monitoring:**
- Runtime metrics per job: total/success/failed runs, consecutive failures, avg duration
- Webhook alerts (Slack) on job failure: `JOB_FAILURE_WEBHOOK_URL`
- Sentry capture on exhausted retries

## Configuration

**Environment:**
- Dev: `.env.local` (copy from `.env.example`)
- Production web: `/opt/khanect/.env.production` on Hostinger VPS
- Production backend: K8s Secrets + Encore infra-config (envsubst templating)
- Feature flags via env vars: `NEXT_PUBLIC_FEATURE_ANALYTICS`, `NEXT_PUBLIC_FEATURE_NOTIFICATIONS`, `NEXT_PUBLIC_FEATURE_REALTIME`, `NEXT_PUBLIC_FEATURE_AI`
- Centralized env access: `apps/web/src/lib/config/env.ts`

**Build:**
- `apps/web/next.config.ts` - Next.js config with Sentry, standalone output, React Compiler
- `apps/web/tsconfig.json` - TS config with path aliases (`@/*`, `@khanect/*`)
- `nx.json` - Monorepo orchestration, caching, named inputs
- `services/backend/infra-config.staging.json` / `infra-config.production.json` - Encore infra templates

**Docker:**
- `infra/docker/web.Dockerfile` - Web app production image
- `infra/docker/docker-compose.web.yml` - VPS deployment with Traefik, 512MB mem limit

## Platform Requirements

**Development:**
- Node.js 22+
- pnpm 10+
- Go 1.24+ (for backend)
- Encore CLI (for backend development and builds)
- Docker (optional, for local Supabase/Redis)

**Production:**
- DOKS (DigitalOcean Kubernetes) BLR1 region (India data residency for DPDP Act compliance)
- Hostinger VPS (web app Docker hosting)
- CloudNativePG operator v1.25.1
- kubectl + kustomize (deployment tooling)
- doctl (DigitalOcean CLI for DOCR auth and cluster config)

---

*Stack analysis: 2026-03-23*
