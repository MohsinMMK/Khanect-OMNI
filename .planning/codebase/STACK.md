# Technology Stack

**Analysis Date:** 2026-04-22

## Languages

**Primary:**
- TypeScript ~5.7 — Frontend web (`apps/web-vite/`), mobile (`apps/mobile-patient/`, `apps/mobile-staff/`), shared packages (`packages/*`)
- Go 1.26 — Backend API surface and AI service (`services/backend/`)

**Secondary:**
- Shell / Bash — Deployment scripts (`scripts/apply-*.sh`, `scripts/generate-*.sh`, `scripts/test-backend.sh`)
- HCL — Infrastructure provisioning (`infra/terraform/*.tf`)
- YAML — Kubernetes manifests (`infra/k8s/**/*.yaml`), GitHub Actions (`.github/workflows/*.yaml`)

## Runtime

**Environment:**
- Node.js 25.9.0 (specified in `.nvmrc`)
- Go 1.26.0 (specified in `services/backend/go.mod`)

**Package Manager:**
- pnpm 10.33.0 — Workspace monorepo manager
- Lockfile: `pnpm-lock.yaml` present

## Frameworks

**Core:**
- TanStack Start 1.167.42 — Full-stack React framework with SSR/SPA hybrid (`apps/web-vite/`)
- TanStack Router 1.168.23 — File-based routing (`apps/web-vite/app/routes/`)
- React 19.2.5 — UI library (web + mobile via React Native)
- Expo SDK 55.0.15 — Mobile app framework (`apps/mobile-patient/`, `apps/mobile-staff/`)
- React Native 0.83.0 — Native mobile runtime
- Encore.go v1.52.1 — Go backend framework with built-in service discovery, auth, and tracing (`services/backend/`)
- Base UI / shadcn/ui 4.3.1 — Headless component primitives and monorepo component registry (`packages/ui/`)

**Testing:**
- Vitest (via Vite+ / `@voidzero-dev/vite-plus-test@0.1.18`) — Unit/component tests across all TypeScript packages
- Playwright 1.59.1 — End-to-end browser tests (`apps/web-vite/e2e/`)
- `@testing-library/react` 16.3.2 — React component testing utilities
- happy-dom 20.9.0 — DOM environment for Vitest
- Go testify v1.11.1 — Go assertion and mock library (`services/backend/`)

**Build/Dev:**
- Vite+ (`@voidzero-dev/vite-plus-core@0.1.18`) — Build tool, dev server, and test runner for web
- rolldown — Bundler used under Vite+ with custom code-splitting groups (`apps/web-vite/vite.config.ts`)
- Nx 22.6.5 — Task orchestration and caching across monorepo
- Tailwind CSS 4.2.2 (web), 3.4.19 (mobile) — Utility-first CSS
- Docker + BuildKit — Container builds (`infra/docker/web-vite.Dockerfile`)
- Kustomize + kubectl — Kubernetes manifest management (`infra/k8s/`)

## Key Dependencies

**Critical:**
- `@tanstack/react-start` 1.167.42 / `@tanstack/react-router` 1.168.23 — Web framework and routing
- `@tanstack/react-query` 5.99.2 — Server-state synchronization
- `@supabase/supabase-js` 2.104.0 — Supabase client (used in web, mobile, and shared packages)
- `@trpc/client` / `@trpc/server` 11.16.0 — Type-safe API contracts for mobile
- `encore.dev` v1.52.1 — Go backend framework
- `github.com/firebase/genkit/go` v1.6.1 — AI orchestration and LLM pipelines
- `valibot` 1.3.1 / `zod` 4.3.6 — Schema validation
- `@openfga/sdk` 0.9.5 / `@openfga/syntax-transformer` 0.2.1 — Fine-grained authorization

**Infrastructure:**
- `github.com/livekit/server-sdk-go/v2` v2.16.2 / `livekit-client` 2.18.4 — Real-time voice/video
- `github.com/redis/go-redis/v9` v9.18.0 — Redis client
- `github.com/getsentry/sentry-go` v0.45.1 — Error tracking
- `github.com/golang-jwt/jwt/v5` v5.3.1 — JWT validation
- `github.com/prometheus/client_golang` v1.23.2 — Metrics exposition
- `github.com/xuri/excelize/v2` v2.10.1 — Excel report generation
- `@nozbe/watermelondb` 0.28.0 — Local SQLite ORM for offline mobile data
- `nativewind` 4.2.3 — Tailwind CSS for React Native
- `recharts` 3.8.1 — Data visualization charts

## Configuration

**Environment:**
- `.env.example` — Template with all required variables (never commit real values)
- `.env.local` — Local development secrets (gitignored)
- Runtime secrets injected via Kubernetes Secrets in production/staging

**Build:**
- `apps/web-vite/vite.config.ts` — Vite+ build config with rolldown code-splitting, compression, and test sharding
- `apps/web-vite/tsconfig.json` — TypeScript compiler options (ES2022, bundler moduleResolution)
- `services/backend/encore.app` — Encore app manifest (`id: khanect-backend-66p2`)
- `pnpm-workspace.yaml` — Workspace definition with Vite+ overrides and package extensions
- `package.json` (root) — Workspace scripts, engines, and shared devDependencies

## Platform Requirements

**Development:**
- Node.js >= 25.0.0
- pnpm >= 10.0.0
- Go 1.26
- Docker (for Encore local dev and tests)
- Encore CLI (`encore run`, `encore test`)

**Production:**
- DigitalOcean Kubernetes (DOKS) on BLR1 region
- CloudNativePG operator for PostgreSQL 16 clusters
- DigitalOcean Container Registry (DOCR)
- Self-hosted Supabase stack (Kong, GoTrue, PostgREST, Realtime, Storage)
- Redis (in-cluster or Upstash)

---

*Stack analysis: 2026-04-22*
