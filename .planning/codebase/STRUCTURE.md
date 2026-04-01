# Codebase Structure

**Analysis Date:** 2026-03-31

## Directory Layout

```
[project-root]/
├── apps/                      # Application surfaces
│   ├── mobile-patient/        # Expo patient mobile app
│   ├── mobile-staff/          # Expo staff mobile app
│   └── web-vite/              # TanStack Start web app
├── packages/                  # Shared packages
│   ├── api-client/            # tRPC client types
│   ├── data-layer/            # React Query hooks + contracts
│   ├── shared/                # Shared utilities
│   └── ui/                    # UI components
├── services/                  # Backend services
│   └── backend/               # Go/Encore monolith
├── infra/                     # Deployment and platform manifests
├── patches/                   # Workspace patch files
├── supabase/                  # Database migrations
│   └── migrations/            # PostgreSQL schema migrations
├── config/                    # Configuration files
│   └── openfga/               # Authorization model
├── scripts/                   # Build/deploy scripts
├── src/                       # Root-level shared source tree
├── tests/                     # Root test tree and integration checks
├── docs/                      # Documentation
├── .planning/                 # Project planning docs
└── .claude/                   # GSD system files
```

## Directory Purposes

**apps/web-vite/:**
- Purpose: Main web dashboard application
- Contains: TanStack Router routes, React components, server functions
- Key subdirs: `app/routes/`, `app/components/`, `app/lib/`
- Routing: File-based via TanStack Router

**apps/mobile-patient/:**
- Purpose: Patient-facing mobile application
- Contains: Expo Router screens, React Native components
- Key subdirs: `src/app/`, `src/components/`, `src/hooks/`
- Features: Offline sync, LiveKit voice, appointments
- Entry: `apps/mobile-patient/src/app/_layout.tsx`

**apps/mobile-staff/:**
- Purpose: Staff-facing mobile application
- Contains: Expo Router screens, nursing tools
- Key subdirs: `src/app/`, `src/components/`, `src/hooks/`
- Similar structure to mobile-patient
- Entry: `apps/mobile-staff/src/app/_layout.tsx`

**packages/data-layer/:**
- Purpose: Type-safe data fetching layer
- Contains: TanStack Query hooks, valibot contracts
- Key subdirs: `src/contracts/`, `src/query/`, `src/*/hooks.ts`

**packages/api-client/:**
- Purpose: tRPC client configuration
- Contains: tRPC client types, router types
- Note: Minimal - types only

**services/backend/:**
- Purpose: Go backend services using Encore
- Contains: Domain services with API definitions
- Key subdirs: `agent/`, `appointments/`, `billing/`, `patients/`, etc.

**supabase/migrations/:**
- Purpose: Database schema versioning
- Contains: SQL migration files
- Pattern: `YYYYMMDDHHMMSS_description.sql`

## Key File Locations

**Entry Points:**
- `apps/web-vite/app/main.tsx` - Web app bootstrap
- `apps/mobile-patient/src/app/_layout.tsx` - Patient app root layout
- `apps/mobile-staff/src/app/_layout.tsx` - Staff app root layout
- `services/backend/encore.app` - Encore app definition

**Configuration:**
- `package.json` - Root workspace configuration
- `pnpm-workspace.yaml` - pnpm workspace definition
- `nx.json` - NX task caching configuration
- `tsconfig.base.json` - Shared TypeScript config
- `apps/web-vite/vitest.config.mjs` - Web test runner configuration

**Core Logic:**
- `apps/web-vite/app/lib/server-fns/*.ts` - Server-side API functions
- `apps/web-vite/app/lib/auth/*.ts` - Authentication utilities
- `packages/data-layer/src/*/hooks.ts` - Data fetching hooks
- `services/backend/agent/*.go` - AI agent implementation

**Testing:**
- `*.test.ts` / `*.test.tsx` - Co-located tests
- `**/__tests__/**` - Nested test directories
- `tests/**` - Root test tree and integration checks
- `apps/web-vite/app/**` - Web route and server-fn tests
- `apps/web-vite/src/test/**` - Web test utilities and mocks
- `apps/web-vite/vitest.config.mjs` - Web test configuration

## Naming Conventions

**Files:**
- Routes: `*.lazy.tsx` (code-split), `*.tsx` (eager)
- Components: PascalCase (e.g., `AdminSidebar.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useLiveKit.ts`)
- Server functions: camelCase (e.g., `getPatients.ts`)
- Tests: `*.test.ts` / `*.test.tsx` and nested `__tests__/` directories

**Directories:**
- Routes: Underscore prefix for layout groups (e.g., `_authenticated/`)
- Features: kebab-case (e.g., `ai-assistant/`)
- Services: lowercase (e.g., `billing/`, `patients/`)

## Where to Add New Code

**New Web Route:**
- Route file: `apps/web-vite/app/routes/[route-path].tsx`
- Component: `apps/web-vite/app/components/[feature]/ComponentName.tsx`
- Server function: `apps/web-vite/app/lib/server-fns/[feature].ts`
- Data contract: `packages/data-layer/src/contracts/[feature].ts`

**New Backend Service:**
- Service dir: `services/backend/[servicename]/`
- API file: `services/backend/[servicename]/api.go`
- Service file: `services/backend/[servicename]/service.go`
- Tests: Co-located `*_test.go` files

**New Database Table:**
- Migration: `supabase/migrations/YYYYMMDDHHMMSS_description.sql`
- TypeScript types: `packages/data-layer/src/contracts/[entity].ts`
- Go types: `services/backend/[service]/types.go`

**New Agent:**
- Agent code: `services/backend/agent/[agent_name].go`
- Tools: `services/backend/agent/tools.go`
- Tests: `services/backend/agent/[agent_name]_test.go`

## Special Directories

**.claude/:**
- Purpose: GSD project management system
- Generated: No (version controlled)
- Committed: Yes

**.planning/:**
- Purpose: Project specifications and documentation
- Generated: Partially (codebase/ is mapped)
- Committed: Yes

**infra/:**
- Purpose: Deployment and platform manifests
- Generated: No
- Committed: Yes

**patches/:**
- Purpose: Package manager patch files
- Generated: No
- Committed: Yes

**tests/:**
- Purpose: Root-level tests and integration checks
- Generated: No
- Committed: Yes

**node_modules/:**
- Purpose: Dependencies
- Generated: Yes (pnpm install)
- Committed: No (gitignored)

**services/backend/.encore/:**
- Purpose: Encore generated code
- Generated: Yes (encore run)
- Committed: No (gitignored)

**apps/web-vite/app/routes/:**
- Purpose: File-based routes
- Generated: Partially (TanStack Router codegen)
- Note: Both `.tsx` (route config) and `.lazy.tsx` (component)

---

*Structure analysis: 2026-03-31*
