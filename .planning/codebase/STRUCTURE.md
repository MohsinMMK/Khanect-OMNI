# File Structure

> Last updated: 2026-04-30
> Verified against: live directory listings, `package.json` files, `nx.json`, `vite.config.ts`, `encore.app`, source trees in `apps/`, `packages/`, `services/`, `infra/`, `docs/`, `scripts/`, `supabase/`, `tests/`

---

## Repository Layout

```
D:\Khanect OMNI\
├── .agents/
│   └── skills/                    # Agent skills (GSD, debugging, UI/UX, etc.)
├── .claude/
│   ├── agents/
│   ├── commands/
│   ├── get-shit-done/
│   ├── hooks/
│   ├── profiles/
│   ├── settings.local.backups/
│   ├── skills/                    # Additional skills (saas-ui-master, web-design-guidelines)
│   └── ...
├── .github/
│   ├── workflows/                 # CI/CD workflows (EAS build, test sharding, deploy)
│   └── SECRETS.md
├── .gsd/
│   └── templates/                 # GSD checklists (accessibility, HIPAA, frontend, backend, design)
├── .nx/
│   ├── cache/
│   └── workspace-data/
├── .planning/
│   └── codebase/                  # Deep docs (STACK, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS, INTEGRATIONS)
├── apps/
│   ├── mobile-patient/            # Expo 55 patient mobile app
│   ├── mobile-staff/              # Expo 55 staff mobile app
│   └── web-vite/                  # TanStack Start web dashboard
├── config/
│   └── openfga/                   # OpenFGA authorization model and lifecycle config
├── docs/
│   ├── api/                       # Backend API endpoint docs
│   ├── architecture/              # Agent architecture docs, patterns
│   ├── archive/                   # Historical documentation
│   ├── auth/                      # Auth architecture and flows
│   ├── compliance/                # ABDM milestones, compliance docs
│   ├── database/                  # Schema, RLS policies, migration reference
│   ├── mobile/                    # Mobile app architecture
│   ├── onboarding/                # New developer setup
│   ├── operations/                # Runbooks (ABDM, voice/LiveKit, mobile)
│   ├── plans/                     # Implementation plans
│   ├── reference/                 # UI/design system, tokens, patterns, screen specs
│   ├── security/                  # Security, OpenFGA, secret management, tenant isolation
│   ├── testing/                   # Enterprise test upgrade plans
│   └── troubleshooting/           # Consolidated debugging guides
├── infra/
│   ├── docker/                    # Dockerfiles and start wrappers
│   ├── k8s/                       # Kubernetes manifests (base + overlays)
│   ├── livekit/                   # LiveKit Helm values and service configs
│   ├── observability/             # Grafana dashboards, Prometheus scrape configs
│   └── terraform/                 # DOKS, database, Redis, Spaces infrastructure
├── node_modules/                  # pnpm monorepo node_modules
├── packages/
│   ├── api-client/                # tRPC types, Zod schemas, mobile contracts
│   ├── data-layer/                # TanStack Query hooks, Valibot contracts, query keys
│   ├── shared/                    # Validators, env loaders, constants, types, Supabase helpers, mobile UI tokens
│   └── ui/                        # shadcn/ui components library
├── patches/                       # pnpm patches
├── scripts/                       # Preflight, verification, sync, helper scripts
├── services/
│   └── backend/                   # Go Encore backend monolith
├── supabase/
│   ├── migrations/                # PostgreSQL migrations (public schema, RLS)
│   └── complete_schema.sql        # Full schema dump
├── tests/
│   ├── integration/               # Integration test suites
│   └── *.test.ts                  # Root-level tests (JWT, mobile config, signup trigger)
├── .dockerignore
├── .env.example
├── .env.local                     # Local dev secrets (gitignored)
├── .gitattributes
├── .gitignore
├── .mcp.json                      # MCP server configuration
├── .nvmrc
├── AGENTS.md                      # Agent instructions, skills, design system
├── CLAUDE.md                      # Architecture & operations guide
├── nx.json                        # Nx monorepo configuration
├── package.json                   # Root package.json (pnpm workspaces)
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── README.md
├── SECURITY.md
├── tsconfig.base.json
└── vite.config.ts                 # [UNVERIFIED] Root-level Vite config (may be legacy)
```

---

## Directory Purposes

| Directory | Purpose | Key Subdirectories |
|-----------|---------|-------------------|
| `apps/web-vite/` | TanStack Start web surface | `app/routes/`, `app/components/`, `app/lib/server-fns/`, `app/lib/server/`, `e2e/` |
| `apps/mobile-patient/` | Expo Router patient mobile app | `src/app/`, `src/components/`, `src/db/`, `src/lib/`, `src/stores/` |
| `apps/mobile-staff/` | Expo Router staff mobile app | `src/app/`, `src/components/`, `src/db/`, `src/lib/`, `src/stores/` |
| `packages/api-client/` | Shared API types and contracts | `src/schemas.ts`, `src/trpc.ts`, `src/mobile-contract.ts` |
| `packages/data-layer/` | Shared data fetching layer | `src/contracts/`, `src/*/hooks.ts`, `src/*/query-options.ts`, `src/runtime/` |
| `packages/shared/` | Cross-cutting utilities | `src/types/`, `src/validators/`, `src/supabase/`, `src/navigation/`, `src/mobile-ui/` |
| `packages/ui/` | Shared React UI primitives | `src/components/`, `src/hooks/`, `src/lib/`, `src/styles/` |
| `services/backend/` | Go Encore backend services | `auth/`, `tenant/`, `patients/`, `appointments/`, `billing/`, `agent/`, `inpatient/`, `inventory/`, `abdm/`, `rbac/`, `security/`, `auditlog/`, `observability/` |
| `supabase/migrations/` | Database migrations | SQL files for public schema, RLS policies, helper functions |
| `infra/k8s/` | Kubernetes manifests | `base/`, `overlays/production/`, `auth/`, `web-vite/`, `supabase/`, `network-policies/` |
| `infra/terraform/` | Infrastructure as Code | `main.tf`, `doks.tf`, `database.tf`, `redis.tf`, `spaces.tf` |
| `infra/docker/` | Container build artifacts | `web-vite.Dockerfile`, `web-vite-start.mjs` |
| `infra/livekit/` | Voice infrastructure configs | `values.production.yaml`, `ingress.production.yaml`, `service.turn.yaml` |
| `docs/10-system/` | Architecture, auth/security, API, database | `architecture.md`, `auth-and-security.md`, `api.md`, `database.md` |
| `docs/20-design/` | UI/UX reference | `index.md`, `screen-*.md`, `components.md`, `patterns.md`, `accessibility.md`, `mobile.md` |
| `scripts/` | Automation and verification | `openfga/`, `abdm/`, `preflight-release-readiness.mjs`, `test-backend.sh` |
| `tests/` | Root-level tests | `integration/`, `*.test.ts` |

---

## Key Files by Category

### Configuration

| File | Purpose |
|------|---------|
| `package.json` | Root monorepo config: pnpm workspaces (`apps/*`, `packages/*`), scripts, engines (`node>=25`, `pnpm>=10`) |
| `pnpm-workspace.yaml` | pnpm workspace definition |
| `nx.json` | Nx cache config, target defaults (build, lint, test, typecheck), named inputs |
| `tsconfig.base.json` | Base TypeScript config for monorepo |
| `apps/web-vite/vite.config.ts` | Vite+ (VP) config: TanStack Start plugin, rolldown code splitting, compression, test config with sharding |
| `apps/web-vite/package.json` | Web app dependencies (React 19, TanStack Start, Tailwind v4, shadcn, Phosphor icons) |
| `apps/mobile-patient/package.json` | Patient app dependencies (Expo 55, LiveKit, WatermelonDB, NativeWind) |
| `apps/mobile-staff/package.json` | Staff app dependencies (Expo 55, expo-camera, WatermelonDB, NativeWind) |
| `services/backend/encore.app` | Encore app config (`{"id": "khanect-backend-66p2", "lang": "go"}`) |
| `services/backend/go.mod` | Go module definition: Go 1.26, Encore v1.52.1, Genkit v1.6.1, LiveKit SDK v2 |
| `services/backend/infra-config.production.json` | Encore production infrastructure config |
| `config/openfga/authorization-model.fga` | OpenFGA authorization model source (24 types) |
| `config/openfga/lifecycle.json` | OpenFGA model lifecycle config |
| `.env.example` | Template for local environment variables |

### Entry Points

| File | Purpose | Application |
|------|---------|-------------|
| `apps/web-vite/app/client.tsx` | React hydration root for TanStack Start | Web |
| `apps/web-vite/app/start.ts` | TanStack Start instance creation | Web |
| `apps/web-vite/app/router.tsx` | TanStack Router configuration with query client context | Web |
| `apps/web-vite/app/routes/__root.tsx` | Root route: HTML shell, theme script, runtime config loading, error boundaries | Web |
| `apps/mobile-patient/src/app/_layout.tsx` | Expo Router root layout | Patient Mobile |
| `apps/mobile-staff/src/app/_layout.tsx` | Expo Router root layout | Staff Mobile |
| `services/backend/*/service.go` | Encore service initialization (`//encore:service`) | Backend |
| `services/backend/*/api.go` | Encore API endpoint definitions (`//encore:api`) | Backend |
| `services/backend/agent/api.go` | AI agent raw HTTP endpoints (`/api/ai/query`, etc.) | Backend |

### Core Modules

| Module | Purpose | Key Files |
|--------|---------|-----------|
| **Web Routes** | File-based TanStack Router tree with persona-based route groups | `apps/web-vite/app/routes/_auth.*`, `apps/web-vite/app/routes/_authenticated.*`, `apps/web-vite/app/routes/_platform.*`, `apps/web-vite/app/routes/api.*` |
| **Web Server Functions** | TanStack Start `createServerFn` with middleware chain | `apps/web-vite/app/lib/server-fns/*.ts`, `apps/web-vite/app/lib/server-fns/middleware/*.ts` |
| **Web Server Data** | Supabase query helpers (server-only) for all domains | `apps/web-vite/app/lib/server/*-data.ts` |
| **Web Auth** | JWT interceptor, tenant context, OpenFGA checks, role guards | `apps/web-vite/app/lib/auth/*.ts`, `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts`, `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` |
| **Web Components** | Feature and shell components organized by domain | `apps/web-vite/app/components/shell/`, `apps/web-vite/app/components/patient/`, `apps/web-vite/app/components/schedule/`, `apps/web-vite/app/components/billing/`, etc. |
| **Data Layer Contracts** | Valibot schemas for all domain entities | `packages/data-layer/src/contracts/*.ts` |
| **Data Layer Hooks** | TanStack Query hooks per domain | `packages/data-layer/src/*/hooks.ts`, `packages/data-layer/src/*/query-options.ts` |
| **Backend Auth** | JWT validation, context injection, token service | `services/backend/auth/*.go`, `services/backend/security/jwt/*.go` |
| **Backend Tenant** | Tenant context extraction and middleware | `services/backend/tenant/*.go` |
| **Backend Patients** | Patient CRUD with idempotency and audit logging | `services/backend/patients/*.go` |
| **Backend Agent** | AI voice/chat: Genkit pipeline, LiveKit gateway, triage, booking | `services/backend/agent/*.go`, `services/backend/agent/prompts/*.go`, `services/backend/agent/audio/*.go` |
| **Backend Appointments** | Scheduling with agent adapter | `services/backend/appointments/*.go` |
| **Backend Billing** | Invoices, payments, claims, reports, XLSX export | `services/backend/billing/*.go` |
| **Backend Inpatient** | Wards, beds, admission, discharge | `services/backend/inpatient/*.go` |
| **Backend ABDM** | Ayushman Bharat Digital Mission integration | `services/backend/abdm/*.go` |
| **Mobile Auth** | Supabase session with secure store | `apps/mobile-patient/src/lib/auth/*.ts`, `apps/mobile-staff/src/lib/auth/*.ts` |
| **Mobile Sync** | WatermelonDB sync worker and reconciliation | `apps/mobile-patient/src/lib/sync/worker.ts`, `apps/mobile-staff/src/lib/sync/worker.ts` |
| **Mobile DB** | WatermelonDB schema and repositories | `apps/mobile-patient/src/db/*.ts`, `apps/mobile-staff/src/db/*.ts` |
| **OpenFGA Model** | Relation-based authorization model | `config/openfga/authorization-model.fga`, `config/openfga/model.json` |
| **K8s Base** | Shared K8s manifests | `infra/k8s/base/deployments.yaml`, `infra/k8s/base/network-policies.yaml`, `infra/k8s/base/ingress.yaml` |
| **K8s Production** | Production Kustomize overlay | `infra/k8s/overlays/production/kustomization.yaml`, `infra/k8s/web-vite/overlays/production/` |

---

## Shell Components (`apps/web-vite/app/components/shell/`)

The web dashboard shell is built from a small set of composable components. All persona-specific sidebars are thin wrappers around the shared `AppSidebar` engine.

| File | Purpose | Notes |
|------|---------|-------|
| `AppShell.tsx` | Root layout orchestrator | Wraps `SidebarProvider` + `RightSidebarDrawerProvider`, renders persona sidebar + `SidebarInset` + `TopNav` + `RightSidebarDrawer` |
| `AppSidebar.tsx` | Shared sidebar rendering engine | Reads `SharedSidebarConfig`, renders flat items and dropdown groups via `Collapsible` + `SidebarMenuSub`, includes command palette (`⌘K`) |
| `TopNav.tsx` | Global action bar (all breakpoints) | `h-14` sticky nav; hamburger hidden on `md+`; triggers for assistant, calendar, notifications |
| `RightSidebarDrawer.tsx` | Drawer-only right panel | Fixed `480px` panel at `top-[4.5rem] bottom-4 right-4`; calendar + lazy-loaded assistant panels |
| `AdminSidebar.tsx` | Admin persona wrapper | Imports `adminSidebarConfig`, passes to `AppSidebar` |
| `ProviderSidebar.tsx` | Provider persona wrapper | Imports `providerSidebarConfig`, passes to `AppSidebar` |
| `FacilitiesSidebar.tsx` | Facilities persona wrapper | Imports `facilitiesSidebarConfig`, passes to `AppSidebar` |
| `FulfillmentSidebar.tsx` | Fulfillment persona wrapper | Imports `fulfillmentSidebarConfig`, passes to `AppSidebar` |
| `PlatformSidebar.tsx` | Platform persona wrapper | Imports `platformSidebarConfig`, passes to `AppSidebar` |
| `admin-sidebar-config.ts` | Admin nav config (7 flat + 3 dropdown groups) | Engagement, Compliance, AI & Tools dropdowns |
| `provider-sidebar-config.ts` | Provider nav config | Flat items for provider workflow |
| `facilities-sidebar-config.ts` | Facilities nav config | Flat items for facilities workflow |
| `fulfillment-sidebar-config.ts` | Fulfillment nav config | Flat items for fulfillment workflow |
| `platform-sidebar-config.ts` | Platform nav config | Flat items for platform admin |
| `sidebar-config.ts` | Shared types + guards + `isRouteActive` | `SidebarNavItem`, `SidebarSubNavItem`, `SidebarNavDropdown`, `SidebarNavGroupItem`, `isDropdownItem()`, `isRouteActive()` |
| `AppBreadcrumb.tsx` | Breadcrumb navigation | Derived from current route |
| `LogoutButton.tsx` | Standalone logout action | Used in auth flows |
| `PlatformShell.tsx` | Platform-specific shell wrapper | Separate layout for platform admin pages |
| `error-components.tsx` | Shell-level error UI | Error boundaries and fallback states |
| `skeletons.tsx` | Shared skeleton components | Loading states for shell content |
| `route-labels.ts` | Human-readable route labels | Maps route paths to display labels |

**Deleted components (no longer present):**
- `SidebarShell.tsx` — was orphaned and removed
- `MobileHeader.tsx` — replaced by `TopNav.tsx`

---

## Sidebar Config Naming Conventions

| Pattern | Applies To | Example |
|---------|------------|---------|
| `{persona}-sidebar-config.ts` | Persona-specific navigation config files | `admin-sidebar-config.ts`, `provider-sidebar-config.ts` |
| `{persona}Sidebar.tsx` | Thin wrapper component that imports config and renders `AppSidebar` | `AdminSidebar.tsx`, `ProviderSidebar.tsx` |

Each config file exports a `SharedSidebarConfig` object shaped as:

```ts
{
  groups: [
    {
      label: "Platform",
      items: [
        // Flat item
        { to: "/dashboard", label: "Dashboard", icon: SquaresFour, match: "prefix" },
        // Dropdown group
        {
          type: "dropdown",
          label: "Engagement",
          icon: Chats,
          items: [
            { to: "/inbox", label: "Inbox", icon: Envelope },
            { to: "/feedback", label: "Feedback", icon: ThumbsUp },
          ],
        },
      ],
    },
  ],
  account: {
    profilePath: "/profile",
    settingsPath: "/settings",
    initialsFallback: "JD",
    name: "John Doe",
    email: "john@khanect.com",
  },
}
```

---

## Route Structure and Sidebar Mapping

Routes are organized by persona using TanStack Router's file-based layout groups. The sidebar config `to` values must match registered route paths.

| Route File | Persona | Sidebar Config | Path |
|------------|---------|---------------|------|
| `_authenticated._admin.dashboard.lazy.tsx` | Admin | `admin-sidebar-config.ts` | `/dashboard` |
| `_authenticated._admin.patients.tsx` | Admin | `admin-sidebar-config.ts` | `/patients` |
| `_authenticated._admin.patients.$id.tsx` | Admin | `admin-sidebar-config.ts` | `/patients/$id` |
| `_authenticated._admin.schedule.*` | Admin | `admin-sidebar-config.ts` | `/schedule` |
| `_authenticated._admin.billing.*` | Admin | `admin-sidebar-config.ts` | `/billing` |
| `_authenticated._admin.settings.tsx` | Admin | `admin-sidebar-config.ts` | `/settings` |
| `_authenticated._provider.*` | Provider | `provider-sidebar-config.ts` | `/provider/*` |
| `_authenticated._facilities.*` | Facilities | `facilities-sidebar-config.ts` | `/facilities/*` |
| `_authenticated._fulfillment.*` | Fulfillment | `fulfillment-sidebar-config.ts` | `/fulfillment/*` |
| `_platform.*` | Platform | `platform-sidebar-config.ts` | `/platform/*` |

**Sidebar active state matching:**
- `prefix` (default): active if `currentPath === to` or `currentPath.startsWith(to + "/")`
- `exact`: active only if `currentPath === to`
- `root-or-exact`: active if `currentPath === to` or `currentPath === "/"`

---

## Naming Conventions

| Pattern | Applies To | Example |
|---------|------------|---------|
| `*.server.ts` | Server-only modules (Supabase server client, session) | `app/lib/supabase/server.ts`, `app/lib/server/session.server.ts` |
| `*.test.ts` `*.test.tsx` | Vitest test files co-located with source | `app/components/billing/PaymentSheet.test.tsx`, `app/lib/server-fns/fulfillment.test.ts` |
| `__tests__/` | Test directories for complex modules | `app/routes/__tests__/login-form.test.tsx`, `packages/shared/src/navigation/__tests__/routes.test.ts` |
| `encore.gen.go` | Encore-generated routing/infra code | Every `services/backend/*/` package |
| `*.migrations/` | Database migrations per service | `services/backend/patients/migrations/`, `supabase/migrations/` |
| `_*.tsx` | TanStack Router layout/parent routes (private) | `app/routes/_authenticated.tsx`, `app/routes/_auth.tsx` |
| `*.lazy.tsx` | Lazy-loaded TanStack Router routes | `app/routes/_authenticated._admin.dashboard.lazy.tsx` |
| `$id.tsx` | Dynamic route segments | `app/routes/_authenticated._admin.patients.$id.tsx` |
| `[id].tsx` | Expo Router dynamic segments | `apps/mobile-staff/src/app/patient/[id].tsx` |
| `(tabs)/` | Expo Router tab groups | `apps/mobile-patient/src/app/(tabs)/` |
| `*-data.ts` | Server data query helpers | `app/lib/server/patients-data.ts`, `app/lib/server/billing-data.ts` |
| `query-options.ts` | TanStack Query query option factories | `packages/data-layer/src/patients/query-options.ts` |
| `hooks.ts` | TanStack Query hook factories | `packages/data-layer/src/patients/hooks.ts` |
| `runtime.ts` | Data layer runtime adapter | `packages/data-layer/src/runtime/create-mobile-runtime.ts`, `apps/web-vite/app/lib/data-layer/runtime.ts` |
| `phosphor.tsx` | Icon factory (Phosphor only) | `apps/web-vite/app/components/icons/phosphor.tsx` |
| `{persona}-sidebar-config.ts` | Persona sidebar navigation config | `admin-sidebar-config.ts`, `provider-sidebar-config.ts` |
| Conventional commits | Git history | `feat(schedule): add appointment booking`, `fix(auth): resolve JWT expiration` |

---

## Important Files

| File | Purpose | Why It's Important |
|------|---------|-------------------|
| `apps/web-vite/app/routes/__root.tsx` | Root HTML shell and app wrapper | Defines the entire page structure, theme hydration script, runtime config loading, error boundaries, and query client provider |
| `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts` | Client-side JWT injection for server functions | Fixes cross-origin cookie issue; **must be first** in every auth server function middleware chain |
| `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` | Server-side JWT validation and tenant resolution | Canonical auth boundary for all protected server functions; resolves `userId`, `tenantId`, `role` |
| `apps/web-vite/app/lib/auth/check.ts` | OpenFGA authorization check with circuit breaker | Core fine-grained authorization logic; supports `disabled`/`shadow`/`enforce` modes and canary tenant enforcement |
| `apps/web-vite/app/routes/_authenticated.tsx` | Route guard for all authenticated pages | Redirects unauthenticated users to `/login`; checks account status (revoked/suspended/inactive) |
| `apps/web-vite/app/components/shell/AppShell.tsx` | Dashboard layout orchestrator | Composes sidebar, top nav, main content, and right drawer; switches persona sidebars dynamically |
| `apps/web-vite/app/components/shell/AppSidebar.tsx` | Unified sidebar rendering engine | Single component renders any persona config including dropdown groups; includes command palette integration |
| `apps/web-vite/app/components/shell/sidebar-config.ts` | Sidebar type system and route matching | Source of truth for nav item shapes, dropdown guards, and active-state logic |
| `packages/data-layer/src/index.ts` | Barrel export for all data layer contracts and hooks | Central contract surface between web/mobile and backend; changes here affect all consumers |
| `services/backend/auth/service.go` | Encore auth service | Token refresh, verify, introspect, me endpoints; in-memory refresh token storage [UNVERIFIED: durable storage not yet implemented] |
| `services/backend/security/jwt/validator.go` | Comprehensive JWT validation | Algorithm enforcement, issuer/audience checks, replay detection; critical security boundary |
| `services/backend/tenant/context.go` | Go tenant context management | Extracts tenant from Encore auth data; used by all backend services for multi-tenant isolation |
| `services/backend/agent/service.go` | AI service initialization | Orchestrates Genkit runtime, LiveKit agent, STT/TTS clients, triage engine, circuit breakers |
| `services/backend/agent/livekit_agent.go` | LiveKit voice agent | Joins rooms, processes STT→LLM→TTS pipeline, manages session lifecycle; core of voice AI feature |
| `config/openfga/authorization-model.fga` | Authorization relation model | Defines 24 types for fine-grained access control; source of truth for `model.json` |
| `supabase/migrations/004_rls_policies.sql` | Core RLS policies | Foundation of multi-tenant data isolation |
| `infra/k8s/base/network-policies.yaml` | K8s network policies | Controls inter-namespace traffic; previously blocked port 3000 and required live patching |
| `infra/docker/web-vite-start.mjs` | Production Node.js HTTP wrapper | Wraps TanStack Start handler for Docker/K8s deployment with health/readiness probes |
| `scripts/preflight-release-readiness.mjs` | Release readiness checker | Validates build, tests, typecheck, and security before production deploy |
| `scripts/test-backend.sh` | Backend test runner | Runs all Go tests across 21 packages; used in CI and local verification |
| `CLAUDE.md` | Architecture & operations guide | Canonical reference for hosting, commands, current state, and tech debt |
| `AGENTS.md` | Agent instructions | Design system standards, shadcn patterns, critical security rules, GSD workflow |

---

## Test File Distribution

| Surface | Count | Location Pattern |
|---------|-------|------------------|
| Web unit | ~82 files, ~379 tests | `apps/web-vite/app/**/*.test.ts`, `apps/web-vite/app/**/*.test.tsx` |
| Web e2e | 12 Playwright specs | `apps/web-vite/e2e/*.spec.ts` |
| Backend Go | 72 files across 21 packages | `services/backend/*/*_test.go` |
| Mobile Patient | 8 files | `apps/mobile-patient/src/**/*.test.ts` |
| Mobile Staff | 10 files | `apps/mobile-staff/src/**/*.test.ts` |
| Shared / Packages | 29 files | `packages/*/src/**/*.test.ts`, `tests/*.test.ts` |
| Root tests | 6 files, 57 tests | `tests/*.test.ts` |

---

## Migration File Distribution

| Location | Purpose | Naming |
|----------|---------|--------|
| `supabase/migrations/` | Public schema, RLS, helper functions, core tables | `001_rls_policies.sql`, `006_core_schema_patients.sql`, `20260201042542_001_tenants.sql`, etc. |
| `services/backend/appointments/migrations/` | Appointment service tables | Encore-managed per-service migrations |
| `services/backend/billing/migrations/` | Billing tables | Encore-managed per-service migrations |
| `services/backend/patients/migrations/` | Patient tables | Encore-managed per-service migrations |
| `services/backend/inventory/migrations/` | Inventory tables | Encore-managed per-service migrations |
| `services/backend/agent/migrations/` | Agent tables | Encore-managed per-service migrations |

---

## [UNVERIFIED] Areas

- Exact total line counts for large Go files (`reports/service.go`, `rbac/permissions.go`, `abdm/repository.go`) were not independently verified.
- The full set of Encore-generated `encore.gen.go` files across all 21 backend packages was assumed but not enumerated individually.
- Some `docs/` subdirectories (e.g., `docs/40-plans/`, `docs/_archive/`) may contain additional files not captured in the glob sweep.
- Root-level `vite.config.ts` purpose is unclear; it may be a legacy file or used by root tooling.
