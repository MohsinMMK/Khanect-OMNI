# Project Structure

Khanect OMNI is a pnpm-workspace monorepo managed with Nx. It contains three application surfaces (web dashboard, patient mobile, staff mobile), one Go backend built with Encore.go, four shared TypeScript packages, and extensive infrastructure, configuration, documentation, and tooling directories.

---

## Directory Layout

```
D:\Khanect OMNI
├── .agents/                     # Agent skill definitions
│   └── skills/
├── .claude/                     # Claude-specific commands, hooks, profiles, skills
│   ├── agents/
│   ├── commands/
│   ├── get-shit-done/
│   ├── gsd-local-patches/
│   ├── hooks/
│   ├── profiles/
│   ├── settings.local.backups/
│   ├── skills/
│   └── worktrees/
├── .git/                        # Git repository data
├── .github/                     # GitHub workflows and secrets docs
│   ├── workflows/
│   └── SECRETS.md
├── .gsd/                        # GSD templates
│   └── templates/
├── .kiro/                       # Kimi agent skills
│   └── skills/
├── .nx/                         # Nx cache and workspace data
│   ├── cache/
│   └── workspace-data/
├── .planning/                   # Project planning docs
│   ├── codebase/                # Deep-dive docs (ARCHITECTURE, CONVENTIONS, STRUCTURE, etc.)
│   ├── milestones/
│   ├── phases/
│   ├── PROJECT.md
│   ├── ROADMAP.md
│   ├── STATE.md
│   └── REQUIREMENTS.md
├── apps/                        # Application surfaces
│   ├── mobile-patient/          # Expo 55 / React Native (Patient app)
│   │   ├── src/
│   │   │   ├── app/             # Expo Router file-based routes
│   │   │   │   ├── (tabs)/      # Tab group layouts
│   │   │   │   │   ├── appointments.tsx
│   │   │   │   │   ├── billing.tsx
│   │   │   │   │   ├── booking.tsx
│   │   │   │   │   ├── compliance.tsx
│   │   │   │   │   ├── emergency.tsx
│   │   │   │   │   ├── index.tsx
│   │   │   │   │   ├── messages.tsx
│   │   │   │   │   ├── profile.tsx
│   │   │   │   │   ├── records.tsx
│   │   │   │   │   └── voice-call.tsx
│   │   │   │   ├── _layout.tsx
│   │   │   │   ├── ai.tsx
│   │   │   │   ├── login.tsx
│   │   │   │   └── signup.tsx
│   │   │   ├── components/
│   │   │   │   ├── providers/
│   │   │   │   └── voice/
│   │   │   ├── config/
│   │   │   ├── contexts/
│   │   │   ├── db/              # Local database schemas
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   │   ├── api/
│   │   │   │   ├── auth/
│   │   │   │   ├── billing/
│   │   │   │   ├── compliance/
│   │   │   │   ├── data-layer/
│   │   │   │   ├── errors/
│   │   │   │   ├── sync/
│   │   │   │   └── trpc/
│   │   │   ├── stores/
│   │   │   └── types/
│   │   ├── assets/
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   └── auth/
│   │   ├── package.json
│   │   ├── app.json
│   │   ├── eas.json
│   │   ├── tailwind.config.js
│   │   └── vitest.config.ts
│   ├── mobile-staff/            # Expo 55 / React Native (Staff app)
│   │   ├── src/
│   │   │   ├── app/             # Expo Router file-based routes
│   │   │   │   ├── (tabs)/
│   │   │   │   │   ├── alerts.tsx
│   │   │   │   │   ├── index.tsx
│   │   │   │   │   ├── profile.tsx
│   │   │   │   │   ├── scan.tsx
│   │   │   │   │   ├── schedule.tsx
│   │   │   │   │   └── tasks.tsx
│   │   │   │   ├── claims/
│   │   │   │   │   └── upload.tsx
│   │   │   │   ├── patient/
│   │   │   │   │   ├── [id].tsx
│   │   │   │   │   ├── [id]_note.tsx
│   │   │   │   │   └── [id]_vitals.tsx
│   │   │   │   ├── _layout.tsx
│   │   │   │   └── login.tsx
│   │   │   ├── components/
│   │   │   │   ├── diagnoses/
│   │   │   │   ├── mar/
│   │   │   │   ├── notes/
│   │   │   │   ├── providers/
│   │   │   │   ├── vitals/
│   │   │   │   └── __tests__/
│   │   │   ├── db/
│   │   │   │   └── repositories/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   │   ├── auth/
│   │   │   │   ├── data-layer/
│   │   │   │   ├── sync/
│   │   │   │   └── trpc/
│   │   │   └── stores/
│   │   ├── package.json
│   │   ├── app.json
│   │   ├── eas.json
│   │   ├── tailwind.config.js
│   │   └── vitest.config.ts
│   └── web-vite/                # TanStack Start + Vite+ (VP) + React 19
│       ├── src/
│       │   ├── client.tsx
│       │   ├── start.ts
│       │   ├── router.tsx
│       │   ├── routeTree.gen.ts
│       │   ├── routes/          # TanStack Router file-based routes
│       │   │   ├── __root.tsx
│       │   │   ├── _auth.tsx
│       │   │   ├── _authenticated.tsx
│       │   │   ├── _platform.tsx
│       │   │   ├── index.tsx
│       │   │   ├── _auth.login.tsx
│       │   │   ├── _auth.signup.tsx
│       │   │   ├── _auth.consent.$id.tsx
│       │   │   ├── _authenticated._admin.dashboard.tsx
│       │   │   ├── _authenticated._provider.provider_.patients_.$id.tsx
│       │   │   └── ...
│       │   ├── components/
│       │   │   ├── ai/
│       │   │   ├── billing/
│       │   │   ├── dashboard/
│       │   │   │   └── widgets/
│       │   │   ├── facilities/
│       │   │   ├── forms/
│       │   │   │   └── fields/
│       │   │   ├── icons/
│       │   │   ├── patient/
│       │   │   │   ├── modals/
│       │   │   │   ├── odontogram/
│       │   │   │   ├── tabs/
│       │   │   │   └── workspace/
│       │   │   ├── schedule/
│       │   │   ├── shell/
│       │   │   ├── staff/
│       │   │   ├── statistics/
│       │   │   ├── tables/
│       │   │   └── voice/
│       │   ├── lib/
│       │   │   ├── a11y/
│       │   │   ├── auth/
│       │   │   ├── config/
│       │   │   ├── dashboard/
│       │   │   ├── data-layer/
│       │   │   ├── livekit/
│       │   │   ├── observability/
│       │   │   ├── server/
│       │   │   ├── server-fns/
│       │   │   │   └── middleware/
│       │   │   ├── statistics/
│       │   │   ├── supabase/
│       │   │   └── theme/
│       │   ├── hooks/
│       │   ├── test/
│       │   │   └── mocks/
│       │   └── types/
│       ├── server/
│       │   └── routes/
│       │       └── api/
│       ├── vite.config.mjs
│       ├── tanstack-router.config.ts
│       ├── vitest.config.mjs
│       ├── postcss.config.mjs
│       ├── components.json
│       └── package.json
├── packages/                    # Shared packages
│   ├── api-client/              # tRPC types, Zod schemas, proxy client
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── mobile-contract.ts
│   │   │   ├── mobile-contract.typecheck.ts
│   │   │   ├── schemas.ts
│   │   │   └── trpc.ts
│   │   └── package.json
│   ├── data-layer/              # TanStack Query hooks + Valibot contracts
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── client/
│   │   │   │   └── query-client.ts
│   │   │   ├── contracts/
│   │   │   ├── query/
│   │   │   │   └── keys.ts
│   │   │   ├── runtime/
│   │   │   │   └── create-mobile-runtime.ts
│   │   │   └── <domain>/
│   │   │       ├── hooks.ts
│   │   │       └── query-options.ts
│   │   └── package.json
│   ├── shared/                  # Cross-platform utilities, mobile UI primitives
│   │   ├── src/
│   │   │   ├── constants/
│   │   │   ├── mobile-ui/
│   │   │   │   └── components/
│   │   │   ├── navigation/
│   │   │   ├── supabase/
│   │   │   ├── types/
│   │   │   └── validators/
│   │   ├── test/
│   │   ├── tailwind.config.ts
│   │   └── package.json
│   └── ui/                      # shadcn/ui monorepo package
│       ├── src/
│       │   ├── components/      # 60+ Base UI / shadcn components
│       │   ├── hooks/
│       │   │   └── use-mobile.ts
│       │   ├── lib/
│       │   │   └── utils.ts
│       │   └── styles/
│       │       └── globals.css
│       ├── components.json
│       └── package.json
├── services/
│   └── backend/                 # Encore.go application
│       ├── abdm/                # ABDM integration (ABHA, callbacks, FHIR)
│       ├── agent/               # AI / Voice / LiveKit
│       │   ├── audio/           # WAV encoder/decoder
│       │   ├── migrations/
│       │   └── prompts/         # Genkit prompts (booking, escalation, triage)
│       ├── appointments/
│       ├── auditlog/
│       ├── auth/
│       ├── billing/
│       ├── idempotency/
│       ├── inpatient/
│       ├── inventory/
│       ├── jobs/
│       ├── mobile/              # Mobile sync endpoints
│       ├── observability/
│       │   ├── agent/
│       │   └── auth/
│       ├── patients/
│       ├── rbac/
│       ├── reports/
│       ├── security/
│       │   └── jwt/
│       ├── tenant/
│       ├── test/
│       │   └── integration/
│       ├── go.mod
│       ├── encore.app
│       └── project.json
├── supabase/
│   ├── migrations/              # PostgreSQL migrations
│   └── complete_schema.sql
├── infra/
│   ├── docker/
│   ├── k8s/                     # Kubernetes manifests
│   ├── livekit/
│   ├── observability/
│   └── terraform/
├── config/
│   └── openfga/                 # Authorization model and lifecycle
├── scripts/                     # Preflight, audit, and helper scripts
├── tests/                       # Root-level integration and audit tests
├── docs/                        # Architecture, API, ops, and reference docs
└── Root config files
    ├── package.json
    ├── pnpm-workspace.yaml
    ├── nx.json
    ├── tsconfig.base.json
    └── vitest.config.ts
```

---

## Key Locations by Concern

### Routing & Entry Points

| Concern | Location |
|---------|----------|
| Web client entry | `apps/web-vite/src/client.tsx` |
| Web TanStack Start config | `apps/web-vite/src/start.ts` |
| Web router definition | `apps/web-vite/src/router.tsx` |
| Web root route | `apps/web-vite/src/routes/__root.tsx` |
| Web generated route tree | `apps/web-vite/src/routeTree.gen.ts` |
| Web route files | `apps/web-vite/src/routes/` |
| Web API routes (server) | `apps/web-vite/server/routes/api/` |
| Mobile patient entry | `apps/mobile-patient/package.json` (`main: expo-router/entry`) |
| Mobile patient root layout | `apps/mobile-patient/src/app/_layout.tsx` |
| Mobile staff entry | `apps/mobile-staff/package.json` (`main: expo-router/entry`) |
| Mobile staff root layout | `apps/mobile-staff/src/app/_layout.tsx` |
| Patient mobile tab routes | `apps/mobile-patient/src/app/(tabs)/` |
| Staff mobile tab routes | `apps/mobile-staff/src/app/(tabs)/` |
| Staff mobile patient detail | `apps/mobile-staff/src/app/patient/[id].tsx` |

### UI Components

| Concern | Location |
|---------|----------|
| Shared shadcn components | `packages/ui/src/components/` |
| Shared component barrel | `packages/ui/src/index.ts` |
| Web-specific components | `apps/web-vite/src/components/` |
| Web shell / sidebar configs | `apps/web-vite/src/components/shell/` |
| Web dashboard widgets | `apps/web-vite/src/components/dashboard/widgets/` |
| Web icon factory (Phosphor) | `apps/web-vite/src/components/icons/phosphor.tsx` |
| Mobile shared UI primitives | `packages/shared/src/mobile-ui/components/` |
| Patient mobile components | `apps/mobile-patient/src/components/` |
| Staff mobile components | `apps/mobile-staff/src/components/` |

### State, Data & API

| Concern | Location |
|---------|----------|
| TanStack Query hooks (shared) | `packages/data-layer/src/<domain>/hooks.ts` |
| TanStack Query options (shared) | `packages/data-layer/src/<domain>/query-options.ts` |
| Valibot contracts | `packages/data-layer/src/contracts/` |
| tRPC client factory | `packages/api-client/src/trpc.ts` |
| Mobile tRPC contract | `packages/api-client/src/mobile-contract.ts` |
| Zod schemas | `packages/api-client/src/schemas.ts` |
| Web server functions | `apps/web-vite/src/lib/server-fns/` |
| Web server function middleware | `apps/web-vite/src/lib/server-fns/middleware/` |
| Web server function index | `apps/web-vite/src/lib/server-fns/index.ts` |
| Web data fetchers (adapters) | `apps/web-vite/src/lib/server/` |
| Web Supabase browser client | `apps/web-vite/src/lib/supabase/client.ts` |
| Mobile patient tRPC client | `apps/mobile-patient/src/lib/trpc/` |
| Mobile staff tRPC client | `apps/mobile-staff/src/lib/trpc/` |
| Staff mobile offline sync | `apps/mobile-staff/src/lib/sync/` |
| Staff mobile WatermelonDB repos | `apps/mobile-staff/src/db/repositories/` |
| Supabase client (shared) | `packages/shared/src/supabase/client.ts` |

### Backend Services

| Concern | Location |
|---------|----------|
| Patient service | `services/backend/patients/service.go` |
| Appointment service | `services/backend/appointments/service.go` |
| Billing service | `services/backend/billing/service.go` |
| Inpatient service | `services/backend/inpatient/service.go` |
| Inventory service | `services/backend/inventory/service.go` |
| AI agent service | `services/backend/agent/service.go` |
| AI agent API surface | `services/backend/agent/api.go` |
| AI voice gateway | `services/backend/agent/voice_gateway.go` |
| AI LiveKit token | `services/backend/agent/livekit_token.go` |
| Auth service | `services/backend/auth/service.go` |
| Auth middleware | `services/backend/auth/middleware.go` |
| Tenant context | `services/backend/tenant/context.go` |
| Audit logger | `services/backend/auditlog/auditlog.go` |
| RBAC definitions | `services/backend/rbac/roles.go`, `services/backend/rbac/permissions.go` |
| Mobile API | `services/backend/mobile/api.go` |
| Reports + cron | `services/backend/reports/cron.go` |
| Idempotency client | `services/backend/idempotency/client.go` |
| Security / JWT replay | `services/backend/security/jwt/replay.go` |
| Security / JWT validator | `services/backend/security/jwt/validator.go` |
| Redis client | `services/backend/security/redis_client.go` |
| Observability metrics | `services/backend/observability/agent/metrics.go` |
| ABDM callbacks | `services/backend/abdm/callbacks.go` |

### Database & Migrations

| Concern | Location |
|---------|----------|
| Supabase migrations | `supabase/migrations/` |
| Complete schema dump | `supabase/complete_schema.sql` |
| Backend service migrations | `services/backend/<service>/migrations/` |

### Config, Infra & Ops

| Concern | Location |
|---------|----------|
| pnpm workspace config | `pnpm-workspace.yaml` |
| Nx config | `nx.json` |
| Root package scripts | `package.json` |
| OpenFGA authorization model | `config/openfga/authorization-model.fga` |
| OpenFGA lifecycle config | `config/openfga/lifecycle.json` |
| Supabase migrations | `supabase/migrations/` |
| K8s base manifests | `infra/k8s/base/` |
| K8s staging overlays | `infra/k8s/overlays/staging/` |
| K8s production overlays | `infra/k8s/overlays/production/` |
| K8s web-vite manifests | `infra/k8s/web-vite/` |
| Docker compose local | `infra/docker/docker-compose.local.yaml` |
| Terraform modules | `infra/terraform/` |
| LiveKit infra | `infra/livekit/` |
| Preflight / audit scripts | `scripts/` |
| E2E / integration tests | `tests/` |

### Documentation

| Concern | Location |
|---------|----------|
| Architecture deep dive | `docs/architecture/` |
| Agent architecture | `docs/architecture/agents/` |
| Auth guides | `docs/auth/` |
| Security guides | `docs/security/` |
| UI reference / tokens | `docs/reference/` |
| Screen specifications | `docs/reference/screen-specs/` |
| Operations runbooks | `docs/operations/` |
| API docs | `docs/api/` |
| Database docs | `docs/database/` |
| Mobile docs | `docs/mobile/` |

---

## Naming Conventions

### Files

- **Kebab-case** for all TypeScript/JavaScript source files: `patient-detail-header.tsx`, `tenant-context.ts`, `jwt-interceptor.ts`.
- **PascalCase** for React component files: `AdminSidebar.tsx`, `PatientCommandPalette.tsx`, `EditPatientDialog.tsx`.
- **Test files**:
  - Unit tests: `*.test.ts` / `*.test.tsx` / `*_test.go`
  - Integration tests: `*.spec.ts` / `*.spec.tsx`
  - Co-located tests live in `__tests__/` directories (e.g., `src/lib/__tests__/`, `src/components/__tests__/`)
- **TanStack Router routes** use dot-notation and underscore prefixes:
  - Layout routes: `_authenticated.tsx`, `_platform.tsx`
  - Nested layouts: `_authenticated._admin.patients.tsx`
  - Dynamic segments: `$id.tsx`
  - Sibling layouts: `_authenticated._provider.provider_.patients.tsx` (trailing underscore = sibling layout)
  - Lazy-loaded route halves: `*.lazy.tsx` (paired with `*.tsx`)
- **Expo Router routes** use standard file-based routing:
  - Layouts: `_layout.tsx`
  - Tab groups: `(tabs)/`
  - Dynamic segments: `[id].tsx`
  - Route-specific variants: `[id]_note.tsx`, `[id]_vitals.tsx`
- **Go Encore services**:
  - Service definition: `service.go`
  - API handlers: `<domain>.go` (e.g., `patient.go`, `billing.go`, `appointment.go`)
  - Migrations: `<timestamp>_<name>.sql` (Encore-managed)
  - Generated client: `encore.gen.go`
  - Adapter pattern: `agent_adapter.go`

### Directories

- **Domain-oriented grouping** inside `src/components/`, `src/lib/server-fns/`, `packages/data-layer/src/`, and `services/backend/`.
- **Concerns are flat** within a domain; avoid deep nesting beyond 3 levels.
- **Route groups** use parentheses: `(tabs)/`.
- **Backend services** are top-level directories under `services/backend/`, each representing an Encore service boundary.

### Exports

- **Barrel files** (`index.ts`) are used heavily in `packages/ui/`, `packages/data-layer/`, `packages/shared/`, and `packages/api-client/`.
- **Named exports** preferred over default exports for components and utilities.

### shadcn/ui Monorepo Pattern

- Components are added to `packages/ui/src/components/`.
- The CLI updates `packages/ui/src/index.ts` automatically.
- Imports in apps use `@khanect/ui` or `@khanect/ui/components/<name>` for tree-shaking granularity.

---

## Monorepo Boundaries

### Workspace Definition

```yaml
# pnpm-workspace.yaml
packages:
  - apps/*
  - packages/*
```

### Package Names

| Directory | Package Name |
|-----------|--------------|
| `apps/web-vite` | `@khanect/web-vite` |
| `apps/mobile-patient` | `@khanect/mobile-patient` |
| `apps/mobile-staff` | `@khanect/mobile-staff` |
| `packages/ui` | `@khanect/ui` |
| `packages/data-layer` | `@khanect/data-layer` |
| `packages/api-client` | `@khanect/api-client` |
| `packages/shared` | `@khanect/shared` |

### Dependency Rules

- **`packages/ui`** — No app-specific imports. Only React, Base UI, Tailwind, and generic hooks.
- **`packages/data-layer`** — Imports `@khanect/api-client` for types. No React Native or web-only code.
- **`packages/api-client`** — Pure TypeScript + tRPC + Zod. No React or framework dependencies.
- **`packages/shared`** — Cross-platform code. Uses `react-native` types for mobile-ui primitives but must not import app code.
- **`apps/web-vite`** — Can import all workspace packages.
- **`apps/mobile-patient`** / **`apps/mobile-staff`** — Can import all workspace packages except web-vite internals.
- **`services/backend`** — Standalone Go module (`module backend`). No TypeScript imports.

### Nx Caching

- `build`, `lint`, `test`, and `typecheck` targets are cached by Nx.
- `dependsOn: ["^build"]` ensures packages build in dependency order.
- Production inputs exclude test files and `__tests__/` directories.

---

## Configuration Files Map

### Web Build & Routing

| File | Purpose |
|------|---------|
| `apps/web-vite/vite.config.mjs` | Vite+ config: TanStack Start plugin, React plugin, manual chunking, compression |
| `apps/web-vite/tanstack-router.config.ts` | TanStack Router generation config |
| `apps/web-vite/vitest.config.mjs` | Vitest test config |
| `apps/web-vite/postcss.config.mjs` | PostCSS + Tailwind v4 |
| `apps/web-vite/components.json` | shadcn CLI alias config for monorepo |
| `apps/web-vite/index.html` | HTML entry template |

### Mobile Build

| File | Purpose |
|------|---------|
| `apps/mobile-patient/package.json` | Expo scripts, dependencies, `main: expo-router/entry` |
| `apps/mobile-staff/package.json` | Expo scripts, dependencies, `main: expo-router/entry` |
| `apps/mobile-patient/app.json` | Expo app configuration (patient) |
| `apps/mobile-staff/app.json` | Expo app configuration (staff) |
| `apps/mobile-patient/eas.json` | EAS build configuration (patient) |
| `apps/mobile-staff/eas.json` | EAS build configuration (staff) |
| `apps/mobile-patient/metro.config.js` | Metro bundler config with monorepo resolver |
| `apps/mobile-staff/metro.config.js` | Metro bundler config with monorepo resolver |
| `apps/mobile-patient/babel.config.js` | Babel config |
| `apps/mobile-staff/babel.config.js` | Babel config |
| `apps/mobile-patient/tailwind.config.js` | Tailwind v3 config (patient) |
| `apps/mobile-staff/tailwind.config.js` | Tailwind v3 config (staff) |
| `scripts/metro-monorepo-resolver.js` | Shared Metro resolution helper |

### Backend Build

| File | Purpose |
|------|---------|
| `services/backend/go.mod` | Go module definition (module `backend`) |
| `services/backend/project.json` | Nx project metadata for backend |
| `services/backend/encore.app` | Encore application definition |
| `services/backend/.encore/manifest.json` | Encore deployment manifest |
| `services/backend/infra-config.staging.json` | Encore staging infra config |
| `services/backend/infra-config.production.json` | Encore production infra config |
| `services/backend/Dockerfile.livekit` | LiveKit-specific Docker build |

### Monorepo Orchestration

| File | Purpose |
|------|---------|
| `package.json` | Root scripts, devDependencies, engines (`node>=25`, `pnpm>=10`) |
| `pnpm-workspace.yaml` | Workspace globs, pnpm overrides (Vite+), packageExtensions |
| `nx.json` | Nx target defaults, caching, inputs, analytics |
| `tsconfig.base.json` | Base TypeScript configuration |
| `vitest.config.ts` | Root Vitest configuration |

### Design System & Tokens

| File | Purpose |
|------|---------|
| `packages/ui/components.json` | shadcn component registry config |
| `packages/ui/src/styles/globals.css` | Shared global CSS for UI package |
| `packages/shared/tailwind.config.ts` | Shared Tailwind v3 config for mobile |
| `apps/web-vite/src/globals.css` | Web global styles, CSS variables, theme tokens |

### Infrastructure

| File | Purpose |
|------|---------|
| `config/openfga/authorization-model.fga` | OpenFGA authorization model v1.1 |
| `config/openfga/lifecycle.json` | OpenFGA model lifecycle metadata |
| `infra/k8s/**/*.yaml` | Kubernetes manifests (base + overlays) |
| `infra/docker/web.Dockerfile` | Legacy web Docker image |
| `infra/docker/web-vite.Dockerfile` | Web-vite Docker image |
| `infra/docker/docker-compose.local.yaml` | Local Docker Compose stack |
| `infra/terraform/*.tf` | Terraform modules (DOKS, DB, Redis, Spaces) |
| `infra/livekit/**/*.yaml` | LiveKit deployment configs |

### Automation & Verification

| File | Purpose |
|------|---------|
| `scripts/preflight-release-readiness.mjs` | Release readiness gate |
| `scripts/audit-cleanup-candidates.mjs` | Audit for cleanup candidates |
| `scripts/audit-hardcoded-values.mjs` | Audit for hardcoded values |
| `scripts/audit-shadcn-compliance.mjs` | shadcn compliance audit |
| `scripts/check-layout-spacing.mjs` | Layout spacing enforcement |
| `scripts/verify-encore-infra.cjs` | Encore infrastructure verification |
| `scripts/verify-k8s-overlays.cjs` | K8s overlay verification |
| `scripts/apply-supabase-migrations.sh` | Apply Supabase migrations |
| `scripts/apply-encore-migrations.sh` | Apply Encore migrations |
| `scripts/generate-supabase-jwt.sh` | JWT generation for Supabase |
| `scripts/openfga/sync-tuples.mjs` | OpenFGA tuple synchronization |
| `scripts/openfga/publish-model-job.yaml` | OpenFGA model publish K8s job |
| `scripts/openfga/tuple-sync-cronjob.yaml` | OpenFGA tuple sync CronJob |

### Environment

| File | Purpose |
|------|---------|
| `.env.example` | Example environment variables (root) |
| `.env.local` | Local environment overrides (gitignored) |
| `apps/web-vite/.env.example` | Web-specific env example |
| `apps/web-vite/.env.local` | Web-specific local env |
| `apps/mobile-patient/.env.example` | Patient mobile env example |
| `apps/mobile-staff/.env.example` | Staff mobile env example |
| `services/backend/.env.example` | Backend env example |
