# Codebase Structure

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start)

## Directory Layout

```
[project-root]/
├── apps/                          # Application surfaces
│   ├── mobile-patient/            # Expo 55 patient mobile app
│   ├── mobile-staff/              # Expo 55 staff mobile app
│   └── web-vite/                  # TanStack Start + Vite+ web app (primary surface)
├── packages/                      # Shared packages (pnpm workspace)
│   ├── api-client/                # tRPC client types
│   ├── data-layer/                # React Query hooks + Valibot contracts + DataLayerRuntime
│   ├── shared/                    # Shared utilities, constants, validators, mobile UI
│   └── ui/                        # shadcn/ui components (monorepo pattern)
├── services/                      # Backend services
│   └── backend/                   # Go/Encore modular monolith (14 services)
├── infra/                         # Deployment and platform manifests
│   ├── docker/                    # Dockerfiles and compose configs
│   ├── k8s/                       # Kubernetes manifests (base, overlays, supabase, web)
│   ├── livekit/                   # LiveKit Helm values (staging + production)
│   ├── observability/             # Observability configs (LiveKit monitoring)
│   └── terraform/                 # IaC (DOKS, database, Redis, Spaces)
├── config/                        # Configuration files
│   └── openfga/                   # Authorization model + lifecycle config
├── supabase/                      # Supabase configuration
│   └── migrations/                # Shared PostgreSQL schema migrations (30+)
├── scripts/                       # Build, deploy, audit, and preflight scripts
├── patches/                       # pnpm workspace patch files
├── src/                           # Root-level shared source tree (currently empty)
├── tests/                         # Root-level integration and audit tests
├── docs/                          # Documentation (70+ files)
│   ├── architecture/              # Architecture docs (agents subsystem)
│   ├── auth/                      # Auth architecture and troubleshooting
│   ├── operations/                # Runbooks (ABDM, LiveKit, pilot rollout)
│   ├── reference/                 # UI/design system specs
│   └── security/                  # Security docs (OpenFGA, tenant isolation, secrets)
├── .planning/                     # Project planning and codebase analysis
│   └── codebase/                  # Auto-generated codebase docs (this directory)
└── .claude/                       # Claude Code system files and GSD workflows
```

## Directory Purposes

**apps/web-vite/:**
- Purpose: Main web dashboard application (sole supported web surface)
- Framework: TanStack Start + Vite+ (`vp`) + React 19
- Key subdirs:
  - `app/routes/` - File-based routes (TanStack Router)
  - `app/components/` - Feature components (shell, tables, forms, ai, voice, billing, dashboard, patient, staff, statistics)
  - `app/lib/` - Core libraries (server-fns, auth, data-layer, config, observability, livekit, statistics, supabase)
  - `src/` - Entry points (client.tsx, router.tsx, start.ts, globals.css)
- Entry: `src/client.tsx` hydrates the full document; `src/router.tsx` creates the router
- Build config: `vite.config.mjs` with vendor chunk splitting

**apps/web-vite/app/routes/:**
- Purpose: File-based route definitions
- Layout groups (underscore prefix):
  - `_auth.*` - Public auth routes (login, signup, consent, unauthorized)
  - `_authenticated.*` - Auth-gated routes (requires valid session)
  - `_authenticated._admin.*` - Admin persona (dashboard, patients, staff, billing, schedule, etc.)
  - `_authenticated._provider.*` - Provider persona (patients, schedule, settings)
  - `_authenticated._facilities.*` - Facilities persona (alerts, history, map, schedule, settings)
  - `_authenticated._fulfillment.*` - Fulfillment persona (alerts, inventory, queue)
  - `_platform.*` - Super admin platform management (hospitals, users, settings)
  - `_authenticated.voice.*` - Voice session interface
- Pattern: file-based routing with mixed flat and directory files. Route config lives in `.tsx`; when a route uses `createLazyFileRoute`, the non-critical UI moves to a `.lazy.tsx` companion file.
- Tests: `__tests__/` subdirectory for route-level tests

**apps/web-vite/app/components/:**
- Purpose: React components organized by feature domain
- Subdirs:
  - `shell/` - App shell, sidebars (Admin, Provider, Facilities, Fulfillment, Platform), breadcrumbs, skeletons, error components
  - `tables/` - Data tables (patients, staff, schedule, platform hospitals/users, facilities history, fulfillment inventory)
  - `forms/` - Form components and field primitives
  - `patient/` - Patient detail views, data table, cards, odontogram, tabs
  - `staff/` - Staff management views, cards, filters, detail sheets
  - `billing/` - Billing table, invoice rows, payment flows
  - `dashboard/` - Dashboard stat cards (wait time, occupancy, revenue, inpatient overview)
  - `statistics/` - Statistics and reporting dashboard
  - `ai/` - AI assistant sidebar, chat messages, streaming content
  - `voice/` - Voice call UI (ActiveCall, CallControls, PreJoin)
  - `icons/` - Consolidated Phosphor icon re-exports (`phosphor.tsx`)

**apps/web-vite/app/lib/:**
- Purpose: Core application libraries
- Subdirs:
  - `server-fns/` - 15 server function files + middleware directory
  - `server-fns/middleware/` - `tenant-context.ts` (auth middleware)
  - `auth/` - Browser session, login flow, role capabilities, route guards, OpenFGA client, error classification
  - `data-layer/` - `runtime.ts` (web DataLayerRuntime implementation)
  - `config/` - Runtime config loader, route access helpers
  - `observability/` - Error boundary, logging, performance/Web Vitals
  - `livekit/` - LiveKit config, types, useLiveKit hook
  - `statistics/` - Export utilities, reporting view model
  - `supabase/` - Server-side Supabase client factory
  - `server/` - Supabase query helpers (billing-data, patients-data, staff-data)

**apps/mobile-patient/:**
- Purpose: Patient-facing mobile application
- Contains: Expo Router screens, React Native components
- Key subdirs: `src/app/`, `src/components/`, `src/hooks/`
- Entry: `src/app/_layout.tsx`

**apps/mobile-staff/:**
- Purpose: Staff-facing mobile application
- Contains: Expo Router screens, nursing tools
- Key subdirs: `src/app/`, `src/components/`, `src/hooks/`
- Entry: `src/app/_layout.tsx`

**packages/data-layer/:**
- Purpose: Surface-agnostic data fetching layer with type contracts
- Key subdirs:
  - `src/contracts/` - Valibot schemas (ai, schedule, tenant, patients, staff, billing, compliance, facilities, fulfillment, table, tasks, wards, alerts)
  - `src/runtime/` - `DataLayerRuntime` interface (`types.ts`), mobile runtime factory (`create-mobile-runtime.ts`)
  - `src/client/` - `createDataLayerQueryClient()` factory
  - `src/query/` - Centralized query keys
  - `src/[domain]/` - Per-domain query options and hooks (schedule, patients, staff, billing, compliance, facilities, fulfillment, tasks, wards, alerts, tenant, statistics, documents)
- Entry: `src/index.ts` barrel export

**packages/ui/:**
- Purpose: shadcn/ui component library (monorepo pattern)
- Components: `src/components/` - 25 components (alert, avatar, badge, bento-grid, button, card, chart, checkbox, collapsible, command, dialog, dropdown-menu, input, label, progress, scroll-area, select, separator, sheet, sidebar, skeleton, table, tabs, textarea, tooltip)
- Hooks: `src/hooks/` - Utility hooks
- Utilities: `lib/utils.ts` - cn() helper (clsx + tailwind-merge)
- Exports: Granular sub-path exports for tree-shaking:
  - `@khanect/ui` - Main barrel (all components)
  - `@khanect/ui/components/*` - Individual components
  - `@khanect/ui/lib/*` - Utility modules
  - `@khanect/ui/hooks/*` - Individual hooks

**packages/api-client/:**
- Purpose: tRPC client configuration and types
- Contains: Type definitions, minimal runtime code
- Validated via typecheck (no dedicated runtime tests)

**packages/shared/:**
- Purpose: Cross-cutting utilities shared by all surfaces
- Key subdirs:
  - `src/constants/` - App-wide constants
  - `src/types/` - Shared TypeScript types
  - `src/validators/` - Shared validation utilities
  - `src/navigation/` - Navigation helpers
  - `src/supabase/` - Supabase helper utilities
  - `src/mobile-ui/` - Mobile-specific UI components

**services/backend/:**
- Purpose: Go modular monolith using Encore.go v1.52.1
- Services (14): `abdm`, `agent`, `appointments`, `auth`, `billing`, `idempotency`, `inventory`, `jobs`, `observability`, `patients`, `rbac`, `reports`, `security`, `tenant`
- Each service contains: `service.go` (or `api.go`), domain logic files, `migrations/` directory, `*_test.go` files
- Special: `agent/` has 66 Go files (voice gateway, Genkit flows, safety screening, circuit breakers, STT/TTS clients)
- Integration tests: `test/integration/` with fixtures

## Key File Locations

**Entry Points:**
- `apps/web-vite/src/client.tsx` - Web app hydration (hydrates full document)
- `apps/web-vite/src/router.tsx` - Router factory with preloading config
- `apps/web-vite/src/start.ts` - TanStack Start instance
- `apps/web-vite/app/routes/__root.tsx` - Root route (HTML shell, QueryClient, devtools)
- `apps/mobile-patient/src/app/_layout.tsx` - Patient app root layout
- `apps/mobile-staff/src/app/_layout.tsx` - Staff app root layout
- `services/backend/encore.app` - Encore app definition

**Configuration:**
- `package.json` - Root workspace configuration
- `pnpm-workspace.yaml` - pnpm workspace definition
- `nx.json` - NX task caching configuration
- `tsconfig.base.json` - Shared TypeScript config
- `apps/web-vite/vite.config.mjs` - Vite+ build config (vendor chunks, compression, aliases)
- `apps/web-vite/vitest.config.mjs` - Web test runner configuration
- `config/openfga/authorization-model.fga` - OpenFGA authorization model
- `config/openfga/lifecycle.json` - OpenFGA lifecycle configuration

**Core Logic:**
- `apps/web-vite/app/lib/server-fns/*.ts` - Server-side API functions (15 domain files)
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` - Auth middleware
- `apps/web-vite/app/lib/data-layer/runtime.ts` - Web DataLayerRuntime adapter
- `apps/web-vite/app/lib/auth/*.ts` - Authentication utilities (16 files)
- `packages/data-layer/src/runtime/types.ts` - DataLayerRuntime interface definition
- `packages/data-layer/src/contracts/*.ts` - Valibot type contracts
- `packages/data-layer/src/*/hooks.ts` - Data fetching hooks per domain
- `services/backend/agent/*.go` - AI agent implementation (66 files)

**Testing:**
- `*.test.ts` / `*.test.tsx` - Co-located test files
- `**/__tests__/**` - Nested test directories
- `tests/` - Root-level integration and audit tests
- `apps/web-vite/src/test/` - Web test utilities and mocks

## Naming Conventions

**Files:**
- Routes: route config in `.tsx`, with optional `.lazy.tsx` companion files for non-critical route configuration
- Components: PascalCase (e.g., `AdminSidebar.tsx`, `PatientCard.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useLiveKit.ts`)
- Server functions: camelCase (e.g., `patients.ts`, `billing.ts`)
- Sidebar configs: kebab-case with `-sidebar-config` suffix (e.g., `admin-sidebar-config.ts`)
- Tests: `*.test.ts` / `*.test.tsx` co-located, or in `__tests__/` directories
- Icons: Single file `phosphor.tsx` with all re-exports
- Go files: snake_case (e.g., `voice_gateway.go`, `circuit_breaker.go`)

**Directories:**
- Route layout groups: Underscore prefix (e.g., `_authenticated`, `_admin`, `_platform`)
- Feature domains: kebab-case (e.g., `ai-assistant/`, `server-fns/`)
- Backend services: lowercase (e.g., `billing/`, `patients/`, `agent/`)
- Package domains: kebab-case (e.g., `data-layer/`, `api-client/`)

## Where to Add New Code

**New Web Route:**
- Route config: `apps/web-vite/app/routes/_authenticated._[persona].[feature].tsx`
- Optional lazy companion: `apps/web-vite/app/routes/_authenticated._[persona].[feature].lazy.tsx`
- Feature components: `apps/web-vite/app/components/[feature]/ComponentName.tsx`
- Server function: `apps/web-vite/app/lib/server-fns/[feature].ts`
- Data contract: `packages/data-layer/src/contracts/[feature].ts`
- Query hooks: `packages/data-layer/src/[feature]/hooks.ts` + `query-options.ts`
- Runtime adapter: Add methods to `apps/web-vite/app/lib/data-layer/runtime.ts`
- Runtime interface: Extend `DataLayerRuntime` in `packages/data-layer/src/runtime/types.ts`

**New Persona/Layout:**
- Auth layout: `apps/web-vite/app/routes/_authenticated._[persona].tsx`
- Sidebar component: `apps/web-vite/app/components/shell/[Persona]Sidebar.tsx`
- Sidebar config: `apps/web-vite/app/components/shell/[persona]-sidebar-config.ts`
- Register in `AppShell.tsx` sidebar component map
- Add role to `ROLE_ALLOWED` in `apps/web-vite/app/components/shell/route-labels.ts`

**New Backend Service:**
- Service dir: `services/backend/[servicename]/`
- API file: `services/backend/[servicename]/api.go` or `service.go`
- Migrations: `services/backend/[servicename]/migrations/`
- Tests: Co-located `*_test.go` files

**New Database Table:**
- Shared migration: `supabase/migrations/YYYYMMDDHHMMSS_description.sql`
- Service migration: `services/backend/[service]/migrations/N_description.up.sql`
- TypeScript types: `packages/data-layer/src/contracts/[entity].ts`
- Go types: `services/backend/[service]/types.go`

**New UI Component:**
- Add via CLI: `cd apps/web-vite && pnpm dlx shadcn@latest add <component>`
- Components install to: `packages/ui/src/components/`
- Auto-exported via `@khanect/ui` barrel and `@khanect/ui/components/*` sub-path

**New Agent:**
- Agent code: `services/backend/agent/[agent_name].go`
- Tools: `services/backend/agent/tools.go`
- Tests: `services/backend/agent/[agent_name]_test.go`
- Prompts: `services/backend/agent/prompts/`

**New Script:**
- Location: `scripts/[name].mjs` (Node) or `scripts/[name].sh` (Bash)
- Cross-platform: Provide both `.sh` and `.ps1` variants when needed

## Special Directories

**.claude/:**
- Purpose: Claude Code configuration, GSD workflows, commands, skills, hooks
- Generated: No (version controlled)
- Committed: Yes

**.planning/:**
- Purpose: Project planning, phase specs, codebase analysis docs
- Generated: Partially (`codebase/` is auto-mapped)
- Committed: Yes

**infra/:**
- Purpose: Deployment and platform manifests
- Subdirs: `docker/` (Dockerfiles, compose), `k8s/` (manifests by concern), `livekit/` (Helm values), `observability/` (monitoring), `terraform/` (IaC)
- Generated: No
- Committed: Yes

**patches/:**
- Purpose: pnpm workspace patch files for dependency fixes
- Generated: No
- Committed: Yes

**tests/:**
- Purpose: Root-level integration tests and audit scripts
- Contains: Frontend audit tests, JWT tests, mobile config tests, shadcn compliance tests
- Generated: No
- Committed: Yes

**node_modules/:**
- Purpose: Dependencies (pnpm)
- Generated: Yes
- Committed: No (gitignored)

**services/backend/.encore/:**
- Purpose: Encore generated code
- Generated: Yes (encore run)
- Committed: No (gitignored)

**apps/web-vite/app/routeTree.gen.ts:**
- Purpose: Auto-generated route tree from TanStack Router
- Generated: Yes (during dev/build by the TanStack Router bundler plugin)
- Committed: Yes (checked in)

---

*Structure analysis: 2026-04-08*
