# Technology Stack

**Analysis Date:** 2026-03-31

## Languages

**Primary:**
- **TypeScript** 5.9.3 - Frontend apps (TanStack Start, Expo/React Native), shared packages, tRPC APIs
- **Go** 1.25.0 - Backend services using Encore.go framework
- **YAML** - Kubernetes manifests, CI/CD workflows, Docker Compose

**Secondary:**
- **SQL** - PostgreSQL migrations in `supabase/migrations/`
- **Bash** - Deployment scripts in `scripts/`

## Runtime

**Environment:**
- **Node.js** 20.11.0 (managed via `.nvmrc`)
- **Go** 1.25.0 with Encore.go framework

**Package Manager:**
- **pnpm** (latest) - Primary package manager
- Lockfile: `pnpm-lock.yaml` present
- Workspace config: `pnpm-workspace.yaml` with `apps/*` and `packages/*`

## Frameworks

**Core:**
- **TanStack Start** 1.167.8 - Web frontend at `apps/web-vite/` on Vite
- **Expo** 55.0.5 - Mobile apps (patient & staff)
- **React** 19.x - UI framework for web and mobile
- **React Native** 0.83.2 - Native mobile apps
- **Encore.go** v1.52.1 - Go backend framework with built-in observability
- **TanStack Router** 1.168.x - File-based routing for web
- **tRPC** 11.12.x - Type-safe APIs between frontend and backend

**Testing:**
- **Vitest** 4.1.2 - Unit testing framework
- **Playwright** 1.58.2 - E2E testing
- **@testing-library/react** 16.3.2 - React component testing
- **@testing-library/jest-dom** 6.9.1 - DOM assertions
- **@testing-library/user-event** 14.6.1 - User interaction simulation
- **MSW** 2.12.14 - API mocking
- **jsdom** 27.0.0 - DOM environment for tests

**Build/Dev:**
- **NX** 22.5.4 - Monorepo task runner and caching
- **Vite** 8.0.2 - Build tool for web app
- **vite-plus** 0.1.14 - Extended Vite tooling
- **Tailwind CSS** 4.2.2 (web), 3.4.19 (mobile) - Styling
- **TypeScript** 5.9.3 - Type checking
- **ESLint** 10.0.3 - Linting

## Key Dependencies

**Critical Infrastructure:**
- **@supabase/supabase-js** 2.49.4 web / 2.99.0 mobile+shared - Database client
- **@supabase/ssr** 0.9.0 - Server-side rendering with Supabase
- **@tanstack/react-query** 5.90.21 web / 5.66.0 mobile+data-layer - Server state management
- **@tanstack/react-form** 1.28.5 - Form management
- **valibot** 1.1.0 - Schema validation
- **zod** 4.3.6 - Schema validation (in api-client)

**AI & Voice:**
- **github.com/firebase/genkit/go** 1.4.0 - AI/LLM orchestration (Go backend)
- **livekit-client** 2.17.3 - Real-time voice/video
- **@livekit/react-native** 2.9.6 - LiveKit for mobile
- **@livekit/components-react** 2.9.20 - LiveKit React components
- **github.com/livekit/server-sdk-go/v2** 2.16.0 - LiveKit server SDK

**Authorization:**
- **@openfga/sdk** 0.9.3 - Fine-grained authorization

**Mobile-Specific:**
- **expo-router** 55.0.7 - File-based routing for mobile
- **nativewind** 4.1.0 - Tailwind for React Native
- **@nozbe/watermelondb** 0.28.0 - Local SQLite database
- **zustand** 5.0.3 - Client state management
- **react-native-reanimated** 4.2.1 - Animations

**Backend Go:**
- **encore.dev** v1.52.1 - Backend framework
- **github.com/jackc/pgx/v5** - PostgreSQL driver
- **github.com/redis/go-redis/v9** - Redis client
- **github.com/golang-jwt/jwt/v5** - JWT handling
- **github.com/pion/webrtc/v4** - WebRTC for voice
- **github.com/getsentry/sentry-go** - Error tracking
- **github.com/sony/gobreaker** - Circuit breaker pattern
- **github.com/prometheus/client_golang** - Metrics

## Configuration

**Environment:**
- Environment variables loaded from `.env.local` (gitignored)
- `.env.example` documents required variables
- Key configs: `VITE_SUPABASE_*` / `NEXT_PUBLIC_SUPABASE_*` (web fallback support), `SUPABASE_*` (server/runtime), `OPENFGA_*`, `LIVEKIT_*`, `SARVAM_*`, `API_URL`, `SITE_URL`

**Build:**
- `tsconfig.base.json` - Base TypeScript config
- `nx.json` - NX task configuration with caching
- `apps/web-vite/vitest.config.mjs` - Web test configuration
- `postcss.config.mjs` - PostCSS with Tailwind
- `tanstack-router.config.ts` - Router configuration
- `apps/web-vite/vite.config.mjs` - Web bundler/runtime config (`vite-plus` + TanStack Start)
- `apps/web-vite/app/lib/config/runtime-shared.ts` - Shared runtime env resolution
- `apps/web-vite/server/routes/api/ready.ts` - Readiness checks and env validation

**Monorepo Structure:**
```
apps/
  web-vite/         # TanStack Start web app
  mobile-patient/   # Expo patient app
  mobile-staff/     # Expo staff app
packages/
  api-client/       # tRPC client types
  data-layer/       # Data fetching hooks
  shared/           # Shared utilities
  ui/               # UI components (if present)
```

## Platform Requirements

**Development:**
- Node.js 20.11.0+ (use nvm: `nvm use`)
- pnpm package manager
- Go 1.25.0+ (for backend)
- Encore CLI (`encore` command)
- Docker (for local Supabase)

**Production:**
- Kubernetes (DOKS - DigitalOcean Kubernetes)
- Self-hosted Supabase on CloudNativePG
- LiveKit Cloud or self-hosted
- Redis for caching/sessions
- OpenFGA for authorization (env-gated; effectively disabled until configured)

---

*Stack analysis: 2026-03-31*
