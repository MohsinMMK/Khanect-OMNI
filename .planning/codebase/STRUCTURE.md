# Codebase Structure

**Analysis Date:** 2026-04-22

## Directory Layout

```
[project-root]/
├── apps/
│   ├── mobile-patient/     # Expo 55 patient mobile app
│   ├── mobile-staff/       # Expo 55 staff mobile app
│   └── web-vite/           # TanStack Start web dashboard
├── packages/
│   ├── api-client/         # tRPC types + Zod schemas
│   ├── data-layer/         # Valibot contracts + TanStack Query hooks
│   ├── shared/             # Cross-surface utilities, env loaders, types
│   └── ui/                 # shadcn/ui primitives (monorepo pattern)
├── services/
│   └── backend/            # Go 1.26 Encore.go backend monolith
├── supabase/
│   └── migrations/         # PostgreSQL schema migrations
├── config/
│   └── openfga/            # Authorization model + lifecycle config
├── docs/
│   ├── api/                # API documentation
│   ├── architecture/       # Agent, pattern, and system architecture
│   ├── auth/               # Auth architecture and guides
│   ├── compliance/         # ABDM, DPDP compliance docs
│   ├── database/           # Schema documentation
│   ├── mobile/             # Mobile-specific docs
│   ├── operations/         # Runbooks and operational guides
│   ├── plans/              # Implementation plans and designs
│   ├── reference/          # UI design system, screen specs, data layer
│   ├── security/           # Security guides and checklists
│   └── testing/            # Test strategy and plans
├── infra/
│   ├── docker/             # Dockerfiles
│   ├── k8s/                # Kubernetes manifests (base + overlays)
│   ├── livekit/            # LiveKit staging/production configs
│   ├── observability/      # Grafana dashboards, alerts
│   └── terraform/          # DOKS, DB, Redis, Spaces infra
├── scripts/                # Preflight, verification, migration, sync scripts
├── tests/                  # Root-level integration tests
├── .agents/                # Agent skills (brainstorming, TDD, debugging, etc.)
├── .claude/                # GSD system (agents, commands, workflows, hooks)
├── .github/                # CI/CD workflows
├── .gsd/                   # GSD templates (HIPAA, frontend, backend checklists)
├── .nx/                    # Nx cache and workspace data
└── .planning/              # Codebase analysis docs
    └── codebase/
```

## Directory Purposes

**apps/web-vite:**
- Purpose: Primary web dashboard surface
- Contains: React 19 routes, components, server functions, auth logic, e2e tests
- Key files: `app/router.tsx`, `app/routes/__root.tsx`, `app/client.tsx`, `vite.config.ts`, `playwright.config.ts`

**apps/mobile-patient:**
- Purpose: Patient-facing mobile application
- Contains: Expo Router screens, tab layouts, booking, records, billing, voice call
- Key files: `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `app.json`, `eas.json`

**apps/mobile-staff:**
- Purpose: Hospital staff mobile application
- Contains: Clinical workspace, vitals, notes, MAR, tasks, alerts, claims upload
- Key files: `src/app/_layout.tsx`, `src/app/patient/[id].tsx`, `app.json`

**packages/data-layer:**
- Purpose: Surface-agnostic data contracts and query logic
- Contains: Valibot contracts, query option builders, shared hooks, query keys, runtime types
- Key files: `src/index.ts`, `src/runtime/types.ts`, `src/contracts/*`, `src/*/query-options.ts`, `src/*/hooks.ts`

**packages/api-client:**
- Purpose: Type-safe API surface for mobile tRPC
- Contains: tRPC router types, mobile contract types, Zod schemas
- Key files: `src/trpc.ts`, `src/mobile-contract.ts`, `src/schemas.ts`

**packages/shared:**
- Purpose: Utilities shared by all TypeScript packages
- Contains: Validators, constants, Supabase client, navigation helpers, mobile UI primitives, env loaders
- Key files: `src/index.ts`, `src/supabase/client.ts`, `src/validators/index.ts`, `src/navigation/routes.ts`

**packages/ui:**
- Purpose: Shared React component library using shadcn/ui monorepo pattern
- Contains: 50+ UI primitives, `cn` utility, theme styles
- Key files: `src/index.ts`, `src/components/*`, `src/lib/utils.ts`, `components.json`

**services/backend:**
- Purpose: Go backend monolith with Encore.go
- Contains: 20+ domain services, each with API, service logic, repository, middleware, migrations, tests
- Key files: `encore.app`, `go.mod`, `patients/service.go`, `auth/api.go`, `agent/service.go`

**supabase/migrations:**
- Purpose: PostgreSQL schema definitions and RLS policies
- Contains: SQL migration files for tenants, profiles, patients, appointments, billing, inventory, etc.
- Key files: `complete_schema.sql`, `002_profiles.sql`, `tenant_rls_policies.sql`

**config/openfga:**
- Purpose: Fine-grained authorization model and lifecycle metadata
- Contains: FGA DSL, generated JSON model, lifecycle config
- Key files: `authorization-model.fga`, `model.json`, `lifecycle.json`

**infra/k8s:**
- Purpose: Kubernetes manifests for DOKS BLR1
- Contains: Base deployments, overlays for staging/production, auth, billing, supabase, web-vite
- Key files: `base/deployments.yaml`, `overlays/production/`, `supabase/cloudnative-pg.yaml`

**scripts:**
- Purpose: Automation, verification, and operational scripts
- Contains: Shell scripts, Node.js scripts for OpenFGA, billing, auth, LiveKit, migrations
- Key files: `test-backend.sh`, `preflight-release-readiness.mjs`, `openfga/sync-tuples.mjs`, `openfga/transform-model.mjs`

## Key File Locations

**Entry Points:**
- `apps/web-vite/app/client.tsx`: Web app hydration entry
- `apps/web-vite/app/router.tsx`: TanStack Router configuration
- `apps/web-vite/app/routes/__root.tsx`: Root route (HTML shell, providers)
- `apps/mobile-patient/src/app/_layout.tsx`: Patient mobile root layout
- `apps/mobile-staff/src/app/_layout.tsx`: Staff mobile root layout
- `services/backend/encore.app`: Encore application definition

**Configuration:**
- `apps/web-vite/vite.config.ts`: Vite+ build config (aliases, plugins, compression)
- `apps/web-vite/components.json`: shadcn/ui aliases and registry config
- `nx.json`: Nx workspace task defaults and caching
- `package.json`: Workspace root with PNPM workspaces, scripts, devDependencies
- `.env.example`: Documented environment variables (secrets excluded)

**Core Logic:**
- `apps/web-vite/app/lib/server-fns/`: Server function handlers per domain
- `apps/web-vite/app/lib/server-fns/middleware/`: Auth, tenant, audit middleware
- `packages/data-layer/src/runtime/types.ts`: `DataLayerRuntime` interface
- `packages/data-layer/src/contracts/`: Domain contracts (patients, billing, schedule, etc.)
- `services/backend/*/service.go`: Domain service implementations
- `services/backend/*/middleware.go`: Encore API middleware (auth, tenant, rate limit)

**Testing:**
- `apps/web-vite/app/test/`: Vitest setup, MSW mocks, test utilities
- `apps/web-vite/e2e/`: Playwright E2E specs (auth, patients, billing, facilities, security, a11y)
- `apps/web-vite/app/routes/__tests__/`: Route-level unit tests
- `services/backend/*_test.go`: Go unit and integration tests
- `tests/`: Root-level cross-package integration tests

## Naming Conventions

**Files:**
- React components: PascalCase (`PatientCard.tsx`, `AdminSidebar.tsx`)
- Routes: kebab-case with TanStack Router file-based conventions (`_authenticated._admin.patients.tsx`)
- Server functions: camelCase domain name (`patients.ts`, `billing.ts`)
- Go files: snake_case aligned with Go conventions (`service.go`, `middleware.go`, `patient_test.go`)
- Tests: Co-located with source as `*.test.ts` or `*.test.tsx` (Vitest), `*_test.go` (Go)
- Contracts: camelCase domain (`patients.ts`, `billing.ts`) in `packages/data-layer/src/contracts/`

**Directories:**
- Domain-scoped folders: plural nouns (`patients/`, `billing/`, `appointments/`)
- Feature-scoped components: singular feature name (`shell/`, `forms/`, `voice/`)
- Routes grouped by persona: `_admin.`, `_provider.`, `_facilities.`, `_fulfillment.`, `_platform.`

## Where to Add New Code

**New Web Feature:**
- Route: `apps/web-vite/app/routes/_authenticated._admin.<feature>.tsx`
- Server function: `apps/web-vite/app/lib/server-fns/<feature>.ts`
- Component: `apps/web-vite/app/components/<feature>/`
- Tests: Co-located `*.test.tsx` or `apps/web-vite/e2e/<feature>/`

**New Mobile Screen:**
- Patient app: `apps/mobile-patient/src/app/<screen>.tsx`
- Staff app: `apps/mobile-staff/src/app/<screen>.tsx`
- Shared hook: `packages/data-layer/src/<domain>/hooks.ts`

**New Component/Module:**
- Web primitive: `packages/ui/src/components/<component>.tsx`
- Web feature component: `apps/web-vite/app/components/<feature>/<Component>.tsx`
- Mobile shared UI: `packages/shared/src/mobile-ui/components/<Component>.tsx`

**New Backend Service:**
- API + types: `services/backend/<domain>/<domain>.go`
- Service logic: `services/backend/<domain>/service.go`
- Middleware: `services/backend/<domain>/middleware.go`
- Migrations: `services/backend/<domain>/migrations/001_<domain>_tables.up.sql`
- Tests: `services/backend/<domain>/<domain>_test.go`

**New Contract/Schema:**
- Valibot contract: `packages/data-layer/src/contracts/<domain>.ts`
- Query options: `packages/data-layer/src/<domain>/query-options.ts`
- Hooks: `packages/data-layer/src/<domain>/hooks.ts`
- Runtime method: `packages/data-layer/src/runtime/types.ts` (update `DataLayerRuntime`)

**Utilities:**
- Shared helpers: `packages/shared/src/<category>/`
- Web-only helpers: `apps/web-vite/app/lib/<category>/`
- Auth utilities: `apps/web-vite/app/lib/auth/`

## Special Directories

**.nx/:**
- Purpose: Nx computation cache, terminal outputs, and workspace graph data
- Generated: Yes
- Committed: No (partial — `workspace-data/*.db` may be cached locally)

**apps/web-vite/.tanstack/:**
- Purpose: TanStack Router generated code and temporary build artifacts
- Generated: Yes
- Committed: No

**apps/web-vite/dist/:**
- Purpose: Vite+ production build output (client + server bundles)
- Generated: Yes
- Committed: No

**services/backend/.encore/:**
- Purpose: Encore-generated manifest and API client code
- Generated: Yes
- Committed: No

**node_modules/:**
- Purpose: PNPM-managed dependencies across the monorepo
- Generated: Yes
- Committed: No

**.claude/:**
- Purpose: GSD (Get Shit Done) system — agent definitions, commands, workflows, hooks
- Generated: No
- Committed: Yes

**.agents/:**
- Purpose: Agent skill definitions (brainstorming, TDD, debugging, Expo, LiveKit, etc.)
- Generated: No
- Committed: Yes

---

*Structure analysis: 2026-04-22*
