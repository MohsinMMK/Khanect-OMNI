# Codebase Structure

**Analysis Date:** 2026-04-16

## Directory Layout

```
D:\Khanect OMNI/
├── apps/                    # Application surfaces
│   ├── mobile-patient/      # Expo 55 patient mobile app
│   ├── mobile-staff/        # Expo 55 staff mobile app
│   └── web-vite/            # TanStack Start web dashboard
├── packages/                # Shared libraries (monorepo packages)
│   ├── api-client/          # tRPC types and Zod schemas
│   ├── data-layer/          # TanStack Query hooks + Valibot contracts
│   ├── shared/              # Cross-surface utilities, types, validators
│   └── ui/                  # shadcn/ui components exported as @khanect/ui
├── services/                # Backend services
│   └── backend/             # Go 1.26 + Encore.go monolithic service repo
├── supabase/                # PostgreSQL migrations and schema
│   ├── migrations/          # Supabase SQL migrations
│   └── complete_schema.sql  # Full schema snapshot
├── config/                  # External service configuration
│   └── openfga/             # Authorization model and lifecycle config
├── infra/                   # Infrastructure as code
│   ├── docker/              # Docker manifests
│   ├── k8s/                 # Kubernetes manifests
│   ├── livekit/             # LiveKit voice gateway configs
│   ├── observability/       # Monitoring configs
│   └── terraform/           # Terraform modules
├── docs/                    # Documentation
│   ├── api/                 # API documentation
│   ├── architecture/        # Architecture deep dives (agents, etc.)
│   ├── auth/                # Auth architecture and guides
│   ├── compliance/          # Compliance docs
│   ├── database/            # DB documentation
│   ├── mobile/              # Mobile-specific docs
│   ├── onboarding/          # Onboarding guides
│   ├── operations/          # Runbooks
│   ├── reference/           # UI/design system reference
│   └── security/            # Security guides
├── scripts/                 # Automation and verification scripts
├── tests/                   # Root-level test files
├── .planning/               # GSD planning documents
│   ├── codebase/            # Codebase analysis docs (this directory)
│   ├── milestones/          # Milestone archives
│   ├── phases/              # Phase plans
│   ├── PROJECT.md           # Project overview
│   ├── ROADMAP.md           # Roadmap
│   └── STATE.md             # Current state
├── .agents/                 # Agent skills
├── .claude/                 # Claude-specific GSD config
├── .github/                 # GitHub Actions workflows
├── .nx/                     # Nx cache and workspace data
└── [config files]           # package.json, pnpm-workspace.yaml, nx.json, etc.
```

## Directory Purposes

**`apps/web-vite/`:**
- Purpose: Primary web dashboard for providers, admins, and platform users
- Contains: Routes, components, server functions, hooks, lib utilities
- Key files: `src/routes/__root.tsx`, `src/lib/data-layer/runtime.ts`, `vite.config.mjs`

**`apps/mobile-patient/`:**
- Purpose: Patient-facing mobile app (Expo Router)
- Contains: Screens, components, hooks, stores, lib utilities
- Key files: `src/app/_layout.tsx`, `src/app/(tabs)/index.tsx`

**`apps/mobile-staff/`:**
- Purpose: Staff-facing mobile app with offline sync (WatermelonDB)
- Contains: Screens, components, db models, hooks, stores
- Key files: `src/app/_layout.tsx`, `src/db/`, `src/app/patient/[id].tsx`

**`packages/ui/`:**
- Purpose: Shared UI component library using shadcn/ui monorepo pattern
- Contains: React components, hooks, styles, `cn()` utility
- Key files: `src/index.ts` (barrel), `src/components/button.tsx`, `src/lib/utils.ts`

**`packages/data-layer/`:**
- Purpose: Shared data contracts and TanStack Query hooks
- Contains: Contracts, query options, hooks, runtime types, mobile runtime factory
- Key files: `src/index.ts`, `src/runtime/types.ts`, `src/runtime/create-mobile-runtime.ts`

**`packages/shared/`:**
- Purpose: Cross-surface shared code (validators, constants, navigation helpers, mobile UI primitives)
- Contains: Types, validators, navigation utilities, Supabase client helpers
- Key files: `src/index.ts`, `src/validators/`, `src/navigation/`

**`packages/api-client/`:**
- Purpose: tRPC types and Zod schemas
- Contains: tRPC router types, validation schemas
- Key files: `src/index.ts`

**`services/backend/`:**
- Purpose: Go backend with Encore framework
- Contains: Domain services, each with APIs, models, migrations
- Key files: `go.mod`, `patients/service.go`, `tenant/middleware.go`, `agent/api.go`

**`supabase/migrations/`:**
- Purpose: Database schema evolution for the Supabase-hosted PostgreSQL
- Contains: Sequential SQL migration files
- Key files: `complete_schema.sql`, numbered migration files

**`config/openfga/`:**
- Purpose: OpenFGA authorization model configuration
- Contains: `.fga` model file, lifecycle JSON
- Key files: `authorization-model.fga`

**`scripts/`:**
- Purpose: Build helpers, audits, verification scripts
- Contains: Shell scripts, Node.js audit scripts
- Key files: `check-ci.sh`, `audit-*.mjs`

## Key File Locations

**Entry Points:**
- `apps/web-vite/src/routes/__root.tsx`: Web app root route
- `apps/mobile-patient/src/app/_layout.tsx`: Patient mobile root layout
- `apps/mobile-staff/src/app/_layout.tsx`: Staff mobile root layout
- `services/backend/go.mod`: Backend module root
- `packages/ui/src/index.ts`: UI library barrel export

**Configuration:**
- `package.json`: Root monorepo config, pnpm workspaces
- `pnpm-workspace.yaml`: Workspace definitions, dependency overrides (Vite+)
- `nx.json`: Nx task orchestration and caching
- `apps/web-vite/vite.config.mjs`: Web build config
- `apps/web-vite/tanstack-router.config.ts`: File-based router config
- `apps/web-vite/components.json`: shadcn CLI config for monorepo
- `packages/ui/components.json`: shadcn component library config

**Core Logic:**
- `apps/web-vite/src/lib/server-fns/`: TanStack Start server functions
- `apps/web-vite/src/lib/server/`: Server-side data access (Supabase queries)
- `apps/web-vite/src/lib/auth/`: Web auth utilities, session, route guards
- `packages/data-layer/src/contracts/`: Valibot schemas and TS types
- `packages/data-layer/src/*/hooks.ts`: TanStack Query hooks per domain
- `packages/data-layer/src/*/query-options.ts`: Query option factories per domain
- `services/backend/*/service.go`: Encore service definitions per domain
- `services/backend/*/api.go` or `*.go`: Encore API handlers

**Testing:**
- `apps/web-vite/src/routes/*.test.ts(x)`: Route tests co-located with routes
- `apps/web-vite/src/lib/server-fns/*.test.ts`: Server function tests
- `apps/web-vite/src/lib/server/*.test.ts`: Server data tests
- `packages/data-layer/src/__tests__/`: Data-layer package tests
- `packages/shared/test/` and `src/**/__tests__/`: Shared package tests
- `services/backend/*/*_test.go`: Go unit tests co-located with source
- `tests/`: Root-level integration and audit tests

## Naming Conventions

**Files:**
- Routes: `_authenticated._provider.provider_.patients.tsx` (TanStack Router file-based convention with dot nesting and lazy splits)
- Server functions: `patients.ts`, `billing.ts` (domain name, camelCase)
- Server function tests: `patients.test.ts` (co-located)
- Components: `PatientCard.tsx`, `AdminSidebar.tsx` (PascalCase)
- Hooks: `usePatientRecordQuery.ts`, `useDashboardLayout.ts` (camelCase, `use` prefix)
- Go services: `service.go` (main API file), `types.go` (models), `repository.go` (data access)
- Go tests: `service_test.go`, `api_test.go` (suffix `_test.go`)

**Directories:**
- Domain-based grouping: `patients/`, `billing/`, `schedule/` (lowercase, plural)
- Layer-based grouping: `components/`, `hooks/`, `lib/`, `server/`, `server-fns/`
- Mobile screens grouped by route: `app/(tabs)/`, `app/patient/`, `app/claims/`

## Where to Add New Code

**New Web Route:**
- Route file: `apps/web-vite/src/routes/_authenticated._<persona>.<route-name>.tsx`
- Lazy split: `apps/web-vite/src/routes/_authenticated._<persona>.<route-name>.lazy.tsx`
- Route test: Co-located `.test.ts(x)` in same directory

**New Server Function:**
- Domain file: `apps/web-vite/src/lib/server-fns/<domain>.ts`
- Data access: `apps/web-vite/src/lib/server/<domain>-data.ts`
- Test: `apps/web-vite/src/lib/server-fns/<domain>.test.ts`
- Add to runtime adapter: `apps/web-vite/src/lib/data-layer/runtime.ts`

**New Data Contract:**
- Valibot schema + types: `packages/data-layer/src/contracts/<domain>.ts`
- Export: `packages/data-layer/src/index.ts`
- Query options: `packages/data-layer/src/<domain>/query-options.ts`
- Hooks: `packages/data-layer/src/<domain>/hooks.ts`

**New UI Component:**
- Implementation: `packages/ui/src/components/<component-name>.tsx`
- Export: `packages/ui/src/index.ts`
- Use shadcn CLI from `apps/web-vite/` to add official components

**New Backend Service or API:**
- Create directory: `services/backend/<domain>/`
- Service struct: `services/backend/<domain>/service.go`
- Types: `services/backend/<domain>/types.go`
- API methods: `services/backend/<domain>/api.go` or `service.go`
- Migrations: `services/backend/<domain>/migrations/001_<description>.sql`
- Database: `var db<Domain> = sqldb.NewDatabase("<domain>", sqldb.DatabaseConfig{Migrations: "./migrations"})`

**New Mobile Screen:**
- Patient app: `apps/mobile-patient/src/app/<route>.tsx`
- Staff app: `apps/mobile-staff/src/app/<route>.tsx`
- Tab screen: `apps/mobile-<app>/src/app/(tabs)/<screen>.tsx`
- If data-layer integration needed, update `packages/data-layer/src/runtime/create-mobile-runtime.ts`

**Utilities:**
- Cross-surface helpers: `packages/shared/src/<category>/`
- Web-only helpers: `apps/web-vite/src/lib/<category>/`
- Mobile-only helpers: `apps/mobile-<app>/src/lib/<category>/`

## Special Directories

**`.nx/cache/`:**
- Purpose: Nx computation cache
- Generated: Yes
- Committed: No (gitignored)

**`apps/web-vite/.tanstack/`:**
- Purpose: TanStack Router generated types and temp files
- Generated: Yes
- Committed: No (gitignored)

**`apps/web-vite/dist/`:**
- Purpose: Vite build output
- Generated: Yes
- Committed: No (gitignored)

**`services/backend/.encore/`:**
- Purpose: Encore generated code and manifests
- Generated: Yes
- Committed: Partially (some `encore.gen.go` files are committed)

**`node_modules/` and app-local `node_modules/`:**
- Purpose: pnpm-installed dependencies
- Generated: Yes
- Committed: No (gitignored)

**`.worktrees/`:**
- Purpose: Git worktrees for isolated feature branches
- Generated: Yes (managed by GSD workflow)
- Committed: No (gitignored)

---

*Structure analysis: 2026-04-16*
