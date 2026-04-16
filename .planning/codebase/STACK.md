# Technology Stack

**Analysis Date:** 2026-04-16

## Languages

**Primary:**
- **TypeScript** — Frontend web (`apps/web-vite/`), mobile (`apps/mobile-patient/`, `apps/mobile-staff/`), shared packages (`packages/*`), and infrastructure scripts (`scripts/`)
- **Go 1.26** — Backend API services (`services/backend/`)
- **SQL** — Database migrations (`supabase/migrations/`)
- **YAML** — Kubernetes manifests, GitHub Actions, Docker Compose

**Secondary:**
- **PowerShell / Bash** — Deployment scripts and CI runners
- **Dockerfile** — Container builds (`infra/docker/`, `services/backend/Dockerfile.livekit`)

## Runtime

**Environment:**
- **Node.js** `>=25.0.0` (managed via `.nvmrc` at `25.9.0`)
- **Go 1.26.0`

**Package Manager:**
- **pnpm** `10.33.0` (enforced via `packageManager` field)
- Lockfile: `pnpm-lock.yaml` present
- Workspace config: `pnpm-workspace.yaml`

## Frameworks

**Core:**
- **TanStack Start** `1.167.16` + **TanStack React Router** `1.168.10` — Full-stack web framework (`apps/web-vite/`)
- **Expo SDK 55** + **React Native 0.85** — Mobile apps (`apps/mobile-patient/`, `apps/mobile-staff/`)
- **Encore.go** `v1.52.1` — Go backend framework with built-in service discovery, API generation, and secrets management (`services/backend/`)
- **Genkit Go** `v1.4.0` — AI orchestration and agent pipelines (`services/backend/agent/`)

**UI:**
- **React 19.2.4**
- **shadcn/ui** (monorepo pattern) — UI primitives live in `packages/ui/`, configured with `style: base-mira` and `iconLibrary: phosphor`
- **Tailwind CSS** v4.2.2 (web via `@tailwindcss/postcss`), v3.4.19 (mobile)
- **Base UI React** `^1.3.0` — Headless component foundation
- **Phosphor Icons** — `@phosphor-icons/react` (web), `phosphor-react-native` (mobile)

**Data & State:**
- **TanStack React Query** `^5.90.21` — Server-state caching across all surfaces
- **TanStack React Form** `^1.28.6` + **Valibot** `^1.3.1` — Form handling and validation (web)
- **tRPC** `^11.12.0` (`@trpc/client` / `@trpc/server`) — Type-safe APIs (mobile consumption, schema definitions in `packages/api-client/`)
- **Zod** `^4.3.6` — Schema validation in `packages/api-client/` and `packages/shared/`
- **Zustand** `^5.0.3` — Client state (mobile)
- **WatermelonDB** `^0.28.0` — Local SQLite sync on mobile staff app

**Voice & Real-Time:**
- **LiveKit** — `livekit-client` (web), `@livekit/react-native` + `@livekit/react-native-webrtc` (mobile), `github.com/livekit/server-sdk-go/v2` (backend)
- **Pion WebRTC v4** + **Pion Opus** — Low-level voice pipeline in Go

**Charts & Visualization:**
- **Recharts** `3.8.0` — Data visualization (web)

**Testing:**
- **Vitest** `^4.1.3` (via `vite-plus` override `@voidzero-dev/vite-plus-test@0.1.16`) — Unit/integration tests
- **Happy DOM** `^20.8.9` — Web test environment
- **Testing Library** (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`) — React component tests
- **Playwright** `^1.58.2` + `@axe-core/playwright` — E2E and accessibility testing
- **MSW** `^2.12.14` — API mocking in web tests
- **Go standard `testing`** + **stretchr/testify** `v1.11.1` — Backend tests

**Build / Dev:**
- **Vite+ (VP)** `0.1.16` (`@voidzero-dev/vite-plus-core`) — Build tool and dev server for web
- **Nx** `^22.6.4` — Monorepo task orchestration and caching
- **Babel** `^7.20.0` — Metro / Expo transpilation (mobile)
- **Rollup Plugin Visualizer** — Bundle analysis
- **vite-plugin-compression2** — Brotli + gzip asset compression

## Key Dependencies

**Critical:**
- `@supabase/supabase-js` `^2.102.1` + `@supabase/ssr` `^0.9.0` — Database, auth, and storage client
- `@openfga/sdk` `^0.9.4` — Fine-grained authorization (currently shadow mode)
- `@firebase/genkit/go` `v1.4.0` + `github.com/anthropics/anthropic-sdk-go` — AI agents and LLM orchestration
- `github.com/livekit/server-sdk-go/v2` `v2.16.0` — LiveKit voice gateway
- `github.com/redis/go-redis/v9` `v9.18.0` — Redis client for rate limiting and caching
- `github.com/xuri/excelize/v2` `v2.10.1` — Excel report generation
- `github.com/getsentry/sentry-go` `v0.43.0` — Error tracking

**Infrastructure:**
- `encore.dev` `v1.52.1` — Backend framework and runtime
- `github.com/golang-jwt/jwt/v5` `v5.2.0` — JWT validation in Go
- `github.com/prometheus/client_golang` `v1.23.2` — Metrics exposition
- `github.com/sony/gobreaker` `v1.0.0` — Circuit breaker pattern

## Configuration

**Environment:**
- Root `.env.example` documents all required variables; `.env.local` is gitignored and used for local development
- Key prefixes: `VITE_*` (web public), `EXPO_PUBLIC_*` (mobile public), `SUPABASE_*` / `LIVEKIT_*` / `OPENFGA_*` (server-side)

**Build:**
- `apps/web-vite/vite.config.mjs` — Vite+ config with TanStack Start plugin, manual code-splitting (UI + LiveKit chunks), and aliases to `packages/`
- `apps/web-vite/vitest.config.mjs` — Test config with Happy DOM, MSW server setup, and `v8` coverage
- `apps/web-vite/postcss.config.mjs` — PostCSS with Tailwind CSS v4
- `apps/web-vite/tanstack-router.config.ts` — File-based routing config
- `apps/mobile-*/babel.config.js` + `metro.config.js` + `tailwind.config.js` — Expo / React Native build pipeline
- `packages/shared/tailwind.config.ts` — Shared design tokens (colors, spacing, border radius)
- `services/backend/encore.app` — Encore project manifest (`id: khanect-backend-66p2`)
- `nx.json` — Nx workspace configuration with task caching and named inputs

**TypeScript:**
- Root `tsconfig.base.json` + per-package `tsconfig.json` files
- Path aliases: `@/` → local `src/`, `@khanect/ui` → `packages/ui/`, `@khanect/data-layer` → `packages/data-layer/`

## Platform Requirements

**Development:**
- Node.js `>=25.0.0`
- pnpm `>=10.0.0`
- Go `1.26`
- Docker (for Encore tests and local Gotenberg)
- Encore CLI (for backend development)

**Production:**
- **Web:** Static build served from container or VPS (Hostinger VPS at `194.164.149.3` for production, DOKS for staging)
- **Mobile:** EAS Build / Expo (iOS App Store, Google Play Store)
- **Backend:** Encore Cloud / DOKS Kubernetes
- **Database:** Self-hosted Supabase on DigitalOcean Kubernetes (DOKS BLR1 region)
- **AI/Voice:** LiveKit self-hosted on DOKS, Genkit with Anthropic/Google AI

---

*Stack analysis: 2026-04-16*
