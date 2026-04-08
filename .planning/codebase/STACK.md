# Technology Stack

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start - Dependencies Updated)

## Languages

**Primary:**
- **TypeScript** 6.0.2 - Frontend apps (TanStack Start, Expo/React Native), shared packages, tRPC APIs
- **Go** 1.26.0 - Backend services using Encore.go framework
- **YAML** - Kubernetes manifests, CI/CD workflows, Docker Compose

**Secondary:**
- **SQL** - PostgreSQL migrations in `supabase/migrations/`
- **Bash** - Deployment scripts in `scripts/`

## Runtime

**Environment:**
- **Node.js** 25.9.0 Current (managed via `.nvmrc`)
- **Go** 1.26.0 with Encore.go framework

**Package Manager:**
- **pnpm** 10.33.0 - Primary package manager
- Lockfile: `pnpm-lock.yaml` present
- Workspace config: `pnpm-workspace.yaml` with `apps/*` and `packages/*`

## Frameworks

**Core:**
- **TanStack Start** 1.167.16+ - Web frontend at `apps/web-vite/` on Vite+
- **TanStack Router** 1.168.10+ (pinned) - File-based routing for web
- **TanStack Router Plugin** 1.167.12+ (pinned) - Vite plugin for route code-splitting
- **TanStack Router Devtools** 1.166.11+ (pinned) - Lazy-loaded, tree-shaken in production
- **Expo** 55.0.11 - Mobile apps (patient & staff) - SDK 56 coming Q2 2026
- **React** 19.2.4 - UI framework for web and mobile
- **React Native** 0.85.0 - Native mobile apps
- **Encore.go** v1.56.4 - Go backend framework with built-in observability
- **tRPC** 11.12.x - Type-safe APIs between frontend and backend

**Testing:**
- **Vitest** 4.1.3 - Unit testing framework (unified across root, mobile, and packages)
- **Playwright** 1.58.2 - E2E testing (dependency present, no committed spec suite)
- **@testing-library/react** 16.3.2 - React component testing
- **@testing-library/jest-dom** 6.9.1 - DOM assertions
- **@testing-library/user-event** 14.6.1 - User interaction simulation
- **MSW** 2.12.14 - API mocking
- **happy-dom** 20.8.9 - DOM environment for tests (web-vite devDep)

**Build/Dev:**
- **NX** 22.6.4 - Monorepo task runner and caching
- **Vite+ (VP)** 0.1.14 CLI / 0.1.15 core - Extended Vite tooling (`vite` is aliased to `@voidzero-dev/vite-plus-core` via pnpm overrides)
- **@vitejs/plugin-react** 6.0.1 - React Fast Refresh and JSX transform
- **Tailwind CSS** 4.2.2 (web), 3.4.19 (mobile) - Styling
- **TypeScript** 6.0.2 - Type checking
- **ESLint** 10.x - Linting
- **shadcn** 4.1.2 - Component scaffolding CLI

## Key Dependencies

**Critical Infrastructure:**
- **@supabase/supabase-js** 2.102.1 (unified across web, mobile, and shared) - Database client
- **@supabase/ssr** 0.9.0 - Server-side rendering with Supabase
- **@tanstack/react-query** 5.90.21 (unified across web, mobile, and data-layer) - Server state management
- **@tanstack/react-form** 1.28.6 - Form management
- **@tanstack/react-table** 8.21.3 - Table management
- **@tanstack/react-virtual** 3.13.23 - Virtualized lists
- **@tanstack/react-store** 0.9.3 - Reactive store
- **@tanstack/valibot-form-adapter** 0.42.1 - Form validation bridge
- **valibot** 1.3.1 (unified across all packages) - Schema validation (primary)
- **zod** 4.3.6 - Schema validation (api-client and shared only)

**UI System:**
- **@base-ui/react** 1.3.0 - Base UI primitives (peer dep of `@khanect/ui`)
- **@phosphor-icons/react** 2.1.10 - Icon library (web) - fully migrated, `lucide-react` and `@radix-ui/react-icons` removed
- **phosphor-react-native** 3.0.4 - Icon library (mobile)
- **class-variance-authority** 0.7.1 - Component variant management
- **clsx** 2.1.1 - Conditional class names
- **tailwind-merge** 3.5.0 (unified across web and ui) - Tailwind class deduplication
- **cmdk** 1.1.1 - Command palette
- **recharts** 3.8.1 - Charting library
- **tw-animate-css** 1.4.0 - Tailwind animation utilities
- **@fontsource-variable/inter** 5.2.8 - Primary font
- **@fontsource-variable/outfit** 5.2.8 - Secondary font

**AI & Voice:**
- **github.com/firebase/genkit/go** 1.4.0 - AI/LLM orchestration (Go backend)
- **livekit-client** 2.18.1 - Real-time voice/video
- **@livekit/react-native** 2.10.0 - LiveKit for mobile
- **@livekit/components-react** 2.9.20 - LiveKit React components
- **github.com/livekit/server-sdk-go/v2** 2.16.0 - LiveKit server SDK

**Authorization:**
- **@openfga/sdk** 0.9.4 - Fine-grained authorization

**Mobile-Specific:**
- **expo-router** ~55.0.7 - File-based routing for mobile
- **nativewind** 4.2.3 - Tailwind for React Native (v5 is pre-release, requires Tailwind v4)
- **@nozbe/watermelondb** 0.28.0 - Local SQLite database
- **zustand** 5.0.3 - Client state management
- **react-native-reanimated** 4.2.1 - Animations
- **react-native-css-interop** 0.2.2 - CSS interop for NativeWind
- **expo-secure-store** - Secure credential storage
- **expo-notifications** - Push notifications
- **expo-haptics** - Haptic feedback
- **expo-camera** / **expo-barcode-scanner** - Camera and scanning (staff app)

**Backend Go:**
- **encore.dev** v1.52.1 (SDK), Encore CLI v1.56.4 - Backend framework
- **github.com/jackc/pgx/v5** - PostgreSQL driver (indirect, used by Encore)
- **github.com/redis/go-redis/v9** 9.18.0 - Redis client
- **github.com/golang-jwt/jwt/v5** 5.2.0 - JWT handling
- **github.com/pion/webrtc/v4** 4.2.6 - WebRTC for voice
- **github.com/getsentry/sentry-go** 0.43.0 - Error tracking
- **github.com/sony/gobreaker** 1.0.0 - Circuit breaker pattern
- **github.com/prometheus/client_golang** 1.23.2 - Metrics
- **github.com/stretchr/testify** 1.11.1 - Test assertions
- **github.com/google/uuid** 1.6.0 - UUID generation
- **github.com/livekit/protocol** 1.45.0 - LiveKit protocol definitions
- **github.com/anthropics/anthropic-sdk-go** 1.19.0 - Anthropic API (indirect dep via Genkit)

## Build Optimization (Web)

**Vendor Chunk Splitting** (`apps/web-vite/vite.config.mjs`):
Manual chunks split into 7 vendor bundles for optimal caching:
- `vendor-react` - React + ReactDOM
- `vendor-tanstack` - All @tanstack/* packages
- `vendor-base-ui` - @base-ui/react
- `vendor-recharts` - Recharts + D3 dependencies
- `vendor-phosphor` - @phosphor-icons/react
- `vendor-livekit` - livekit-client + @livekit/*
- `vendor-supabase` - @supabase/*

**Compression:**
- **vite-plugin-compression2** 2.5.3 - Brotli + gzip compression (threshold: 1024 bytes, production only)

**Bundle Analysis:**
- **rollup-plugin-visualizer** 7.0.1 - Bundle size visualization
- Run: `cd apps/web-vite && pnpm run analyze` (opens interactive treemap)

**Other Build Settings:**
- Target: `esnext`
- CSS code splitting: enabled
- Sourcemaps: `hidden` (generated but not publicly referenced)
- Assets inline limit: 4096 bytes

## Router Performance (Web)

Configured in `apps/web-vite/src/router.tsx`:
- `defaultPreload`: `"intent"` - Preload on hover/focus intent
- `defaultPreloadStaleTime`: 30,000ms - Cache preloaded data for 30s
- `defaultPendingMs`: 400ms - Delay before showing pending UI
- `defaultPendingMinMs`: 200ms - Minimum pending UI display time
- `defaultPendingComponent`: `ContentSkeleton` - Skeleton loader during navigation
- `scrollRestoration`: enabled
- `autoCodeSplitting`: enabled (via router plugin)

## VP CLI Scripts (Web)

Run from `apps/web-vite/`:
- `pnpm run fmt` - Format code with VP formatter
- `pnpm run staged` - Format staged files only
- `pnpm run analyze` - Build with bundle analyzer
- `pnpm run check` - Lint without auto-fix (`--no-fmt`)
- `pnpm run lint` - Lint with VP

## Configuration

**Environment:**
- Environment variables loaded from `.env.local` (gitignored)
- `.env.example` documents required variables
- Key configs: `VITE_SUPABASE_*` / `NEXT_PUBLIC_SUPABASE_*` (web fallback support), `SUPABASE_*` (server/runtime), `OPENFGA_*`, `LIVEKIT_*`, `SARVAM_*`, `API_URL`, `SITE_URL`

**Build:**
- `tsconfig.base.json` - Base TypeScript config
- `nx.json` - NX task configuration with caching (tasks: build, lint, test, typecheck)
- `apps/web-vite/vitest.config.mjs` - Web test configuration
- `postcss.config.mjs` - PostCSS with Tailwind
- `apps/web-vite/tanstack-router.config.ts` - Router configuration
- `apps/web-vite/vite.config.mjs` - Web bundler/runtime config (vite-plus + TanStack Start)
- `apps/web-vite/app/lib/config/runtime-shared.ts` - Shared runtime env resolution
- `apps/web-vite/server/routes/api/ready.ts` - Readiness checks and env validation

**Path Aliases (web):**
- `@/*` -> `apps/web-vite/src/*`
- `~/*` -> `apps/web-vite/app/*`
- `@khanect/data-layer` -> `packages/data-layer/src/index.ts`
- `@khanect/ui` -> `packages/ui/src/index.ts`

**Monorepo Packages:**

| Package | Location | Exports |
|---------|----------|---------|
| `@khanect/web-vite` | `apps/web-vite/` | App (not published) |
| `@khanect/mobile-patient` | `apps/mobile-patient/` | App (not published) |
| `@khanect/mobile-staff` | `apps/mobile-staff/` | App (not published) |
| `@khanect/ui` | `packages/ui/` | `.`, `./components/*`, `./lib/*`, `./hooks/*` |
| `@khanect/data-layer` | `packages/data-layer/` | `.` (built to `dist/`) |
| `@khanect/shared` | `packages/shared/` | `.`, `./types`, `./validators`, `./supabase` (includes `Database` type), `./navigation` |
| `@khanect/api-client` | `packages/api-client/` | `.` (built to `dist/`) |

## Platform Requirements

**Development:**
- Node.js 22.22.2+ LTS / 25.9.0+ Current (use nvm: `nvm use`)
- pnpm 10.33.0+ / 11 Beta package manager
- Go 1.26.0+ (for backend)
- Encore CLI (`encore` command)
- Docker (for local Supabase)
- VP CLI (`vp`) installed via vite-plus

**Production:**
- Kubernetes (DOKS - DigitalOcean Kubernetes, BLR1 region)
- Self-hosted Supabase on CloudNativePG (PG 16)
- LiveKit Cloud or self-hosted (infrastructure not yet deployed)
- Redis 7.4 for caching/sessions
- OpenFGA for authorization (env-gated; effectively disabled until deployed)
- DNS prefetch + preconnect configured for `db.khanect.com`

---

*Stack analysis: 2026-04-08*
