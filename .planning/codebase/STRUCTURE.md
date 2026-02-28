# Codebase Structure

**Analysis Date:** 2026-02-28

## Directory Layout

```
khanect-omni-health/
├── apps/                                  # Monorepo apps
│   ├── web/                               # Next.js web dashboard (primary)
│   ├── mobile-patient/                    # React Native patient mobile app
│   ├── mobile-staff/                      # React Native staff mobile app
│   └── [app]/package.json
├── packages/                              # Shared packages
│   └── shared/                            # Shared types, validators, Supabase config
├── supabase/                              # Database migrations and schema
│   ├── migrations/                        # SQL migration files
│   └── complete_schema.sql
├── scripts/                               # Workspace utilities
│   ├── run-web-command.mjs                # Web app command runner with preflight checks
│   └── preflight-web-runtime.mjs          # Runtime environment validation
├── docs/                                  # Documentation
│   ├── auth/                              # Authentication guide
│   └── security/                          # Security policies
├── .planning/                             # Planning documents (this section)
│   └── codebase/                          # Architecture and structure analysis
├── .gsd/                                  # GSD framework config
├── package.json                           # Workspace root
├── bun-workspace.yaml                     # Bun monorepo config
└── tsconfig.json                          # Root TypeScript config
```

## Directory Purposes

**apps/web:**
- Purpose: Next.js 16 web dashboard - main user interface for hospital staff, providers, and admins
- Contains: Page routes, API routes, React components, features, middleware
- Key files: `src/app/layout.tsx`, `src/middleware/index.ts`

**apps/web/src/app:**
- Purpose: Next.js App Router routes organized by feature group
- Contains: Grouped route directories (auth, dashboard, facilities, fulfillment, provider), layout files, API routes
- Patterns: Group routes with parentheses `(auth)`, `(dashboard)` for shared layouts without URL segments

**apps/web/src/app/(auth):**
- Purpose: Unauthenticated routes for login, signup, password reset
- Contains: `login/page.tsx`, `signup/page.tsx` with form components and auth submission

**apps/web/src/app/(dashboard):**
- Purpose: Multi-tenant authenticated dashboard for admin/provider/staff roles
- Contains: Subdirectories for patients, appointments, schedule, analytics, billing, settings, documents, statistics
- Each page imports feature component and renders with minimal wrapper

**apps/web/src/app/(facilities):**
- Purpose: Facilities management section (taskmaster module)
- Contains: Facilities list, alerts, map view, schedule, settings

**apps/web/src/app/(fulfillment):**
- Purpose: Fulfillment workflow (diagnostic/pharmacy processing)
- Contains: Fulfillment queue, inventory, alerts, schedule

**apps/web/src/app/(provider):**
- Purpose: Provider-specific dashboard (medical staff view)
- Contains: Patient list, patient details specific to provider

**apps/web/src/app/api:**
- Purpose: Backend API routes serving mobile apps and external clients
- Contains: Health checks, mobile API endpoints, ABDM compliance endpoints

**apps/web/src/app/api/v1/mobile:**
- Purpose: Mobile app API endpoints (patients, schedule, alerts, sync, notifications)
- Contains: `patients/route.ts`, `schedule/route.ts`, `alerts/route.ts` with tenant filtering

**apps/web/src/app/api/v1/abdm:**
- Purpose: ABDM (Indian health records) compliance endpoints
- Contains: Consent management, health record discovery/fetch, audit logging

**apps/web/src/features:**
- Purpose: Domain-driven feature modules organized by business capability
- Contains: 11 feature directories (auth, billing, dashboard, documents, facilities, fulfillment, patients, provider, schedule, settings, statistics)

**apps/web/src/features/{domain}:**
- Purpose: Centralize all code for one business domain
- Structure within each: `components/`, `pages/`, `hooks/`, `utils/`
- Example: `patients/` contains PatientCard, PatientDetails, PatientsIndexPageContent, PatientDetailsPageContent

**apps/web/src/features/patients/components:**
- Purpose: Reusable patient-related components
- Contains: `clinical/` (vitals, medical history), `sidebar/` (patient info panel), `visit/` (visit details)

**apps/web/src/features/patients/pages:**
- Purpose: Page-level composition components (not routing)
- Contains: `PatientsIndexPageContent.tsx` (list page), `PatientDetailsPageContent.tsx` (detail page)
- Pattern: Imported by route pages, can be reused across routes (dashboard vs provider)

**apps/web/src/components:**
- Purpose: Reusable UI component library
- Contains: `ui/` (primitives) and `shared/` (domain-agnostic)

**apps/web/src/components/ui:**
- Purpose: Atomic design system components (buttons, inputs, dialogs, cards, etc.)
- Contains: 30+ components: button, card, dialog, input, table, badge, breadcrumb, calendar, etc.
- Built on: Radix UI, shadcn/ui patterns with Tailwind CSS

**apps/web/src/components/shared:**
- Purpose: Cross-cutting layout and provider components
- Contains: `layout/` (AppShell sidebar/header), `providers/` (ThemeProvider, contexts)

**apps/web/src/lib:**
- Purpose: Utility modules for business logic and integration
- Contains: `api/`, `auth/`, `supabase/`, `compliance/`, `observability/`, `schedule/`, and more

**apps/web/src/lib/api:**
- Purpose: Type-safe API client with automatic token refresh
- Contains: `client.ts` (base HTTP client), `types.ts` (OpenAPI-generated types), `clients/` (domain clients)

**apps/web/src/lib/api/clients:**
- Purpose: Domain-specific API client factories
- Contains: `patients.ts`, `appointments.ts`, `billing.ts`, `auth.ts`, `inventory.ts`, `reports.ts`, `abdm.ts`
- Pattern: Each exports factory function (e.g., `createPatientsApi(apiClient)`) that returns domain client with methods

**apps/web/src/lib/auth:**
- Purpose: Authentication and authorization utilities
- Contains: `token-manager.ts`, `jwt.ts`, `store.ts`, `session-provider.tsx`, `middleware.ts` integration

**apps/web/src/lib/auth/store.ts:**
- Purpose: Reactive auth state management with Zustand
- Provides: useAuthStore hook, useCurrentUser, useTenantId, useUserRole hooks
- Pattern: Syncs with Supabase session, emits events on token refresh

**apps/web/src/lib/compliance:**
- Purpose: Regulatory compliance features
- Contains: `audit/` (audit logging), `consent/` (patient consent management)

**apps/web/src/lib/supabase:**
- Purpose: Supabase client creation and utilities
- Contains: `server.ts` (server-side Supabase client), `browser.ts` (client-side Supabase client)

**apps/web/src/middleware:**
- Purpose: Next.js edge middleware for auth and authorization
- Contains: `index.ts` - single middleware file handling JWT validation, role-based access, request enrichment

**apps/web/src/contexts:**
- Purpose: React Context providers
- Contains: `CommandPaletteContext.tsx`, `TenantContext` (via features)

**apps/web/src/__tests__:**
- Purpose: Test files for web app
- Contains: Subdirectories for API tests, auth tests, integration tests

**apps/mobile-patient:**
- Purpose: React Native Expo app for patients
- Contains: Tabs navigation (home, appointments, records), auth screens
- Dependencies: Expo, React Native, expo-router, Zustand (state), React Query (data fetching)

**apps/mobile-staff:**
- Purpose: React Native Expo app for hospital staff
- Contains: Schedule, inventory, tasks navigation

**packages/shared:**
- Purpose: Shared code across all apps
- Contains: `types/` (TypeScript types), `validators/` (Zod schemas), `supabase/` (client config)

**packages/shared/src/types:**
- Purpose: Centralized type definitions for domain models
- Contains: Patient, Appointment, User, Invoice, and related types
- Pattern: Imported by web app from workspace alias `@khanect/shared`

**packages/shared/src/validators:**
- Purpose: Zod runtime validators for type coercion and validation
- Contains: Validators for Patient, Appointment, User, etc.

**supabase/migrations:**
- Purpose: Database schema versioning
- Contains: Numbered SQL files (001, 002, ..., 011+) creating tables, RLS policies, functions
- Order matters: Load sequentially

**scripts:**
- Purpose: Automation scripts for development and CI/CD
- Contains: `run-web-command.mjs` (runs web commands with preflight), `preflight-web-runtime.mjs` (validates runtime config)

## Key File Locations

**Entry Points:**
- `apps/web/src/app/layout.tsx`: Root layout with theme provider, toaster, tooltip provider
- `apps/web/src/app/page.tsx`: Public landing page (/)
- `apps/web/src/app/(dashboard)/layout.tsx`: Dashboard layout with TenantProvider and AppShell
- `apps/web/src/middleware/index.ts`: Edge middleware for auth/authz
- `apps/mobile-patient/src/app/_layout.tsx`: Mobile patient app root

**Configuration:**
- `apps/web/package.json`: Web app dependencies (Next 16, React 19, Supabase, Tailwind)
- `apps/web/tsconfig.json`: Path aliases (@/*, @khanect/shared), module resolution
- `bun-workspace.yaml`: Bun workspace configuration
- `package.json`: Root workspace with scripts (dev, build, test, lint)

**Core Logic:**
- `apps/web/src/lib/api/client.ts`: Base HTTP client with auth, retry, token refresh
- `apps/web/src/lib/auth/store.ts`: Auth state with Zustand + token manager integration
- `apps/web/src/lib/auth/jwt.ts`: JWT parsing, claim extraction, validation
- `apps/web/src/middleware/index.ts`: Edge middleware with role-based access control

**Testing:**
- `apps/web/vitest.config.ts`: Vitest configuration (if exists at app level)
- `vitest.config.ts`: Root vitest config
- `apps/web/src/__tests__/`: Integration, API, security tests

**Database:**
- `supabase/complete_schema.sql`: Full schema snapshot
- `supabase/migrations/`: Numbered SQL files for schema versioning

## Naming Conventions

**Files:**
- Route files: `page.tsx` (page), `layout.tsx` (layout), `error.tsx` (error boundary), `route.ts` (API)
- Feature files: `ComponentName.tsx` (PascalCase for components), `index.ts` (barrel export)
- Utilities: `utils.ts`, `constants.ts`, `types.ts`
- Tests: `*.test.ts`, `*.test.tsx`

**Directories:**
- Feature directories: PascalCase for major, lowercase for subdirs (e.g., `patients/components/clinical/`)
- Grouped routes: Parentheses for layout groups, no URL segment (e.g., `(auth)`, `(dashboard)`)
- Bucketed API routes: `v1/` prefix for versioning, domain-based path (e.g., `/api/v1/mobile/patients`)

**Components:**
- Page components: `{Feature}PageContent.tsx` pattern for reusable page logic (e.g., PatientsIndexPageContent)
- Utility components: PascalCase with clear purpose (ErrorFallback, MetricCard)
- Hooks: `use{Feature}` pattern (useAuthStore, useCurrentUser, useTenantId)

**Types:**
- User roles: `'admin' | 'provider' | 'staff' | 'patient'`
- Status enums: PascalCase with specific domain (AppointmentStatus, PatientStatus, InvoiceStatus)

## Where to Add New Code

**New Feature:**
- Primary code: `apps/web/src/features/{domain}/`
  - Create: `components/`, `pages/`, `hooks/`, `utils/`, `index.ts` (barrel)
  - Pages: `{Feature}PageContent.tsx` composition components
  - Components: Organize under `components/` with clear subdirectories
- Tests: `apps/web/src/__tests__/features/{domain}/` or co-located in feature
- Route handler: `apps/web/src/app/(route-group)/{path}/page.tsx`

**New API Endpoint:**
- Location: `apps/web/src/app/api/v{VERSION}/{domain}/{resource}/route.ts`
- Pattern: Validate auth context from middleware headers, filter by tenant ID
- Reuse: Create domain client in `src/lib/api/clients/{domain}.ts` if needed

**New Component:**
- Reusable UI: `apps/web/src/components/ui/{component}.tsx`
- Domain-specific: `apps/web/src/features/{domain}/components/{SubCategory}/{Component}.tsx`
- Shared layout: `apps/web/src/components/shared/{category}/{Component}.tsx`

**New Utilities:**
- Auth: `apps/web/src/lib/auth/{utility}.ts`
- API: `apps/web/src/lib/api/{utility}.ts`
- Business: `apps/web/src/lib/{domain}/{utility}.ts`

**Shared Code (used by multiple apps):**
- Types: `packages/shared/src/types/{domain}.ts`
- Validators: `packages/shared/src/validators/{domain}.ts`
- Supabase: `packages/shared/src/supabase/{utility}.ts`

## Special Directories

**apps/web/src/jobs:**
- Purpose: Background jobs, scheduled tasks (if implemented)
- Generated: No (manually created if needed)
- Committed: Yes

**apps/web/src/test:**
- Purpose: Test utilities, test data factories, mocks
- Contains: Helpers for integration tests, security tests
- Generated: No
- Committed: Yes

**apps/web/.next:**
- Purpose: Next.js build output and cache
- Generated: Yes (created by `npm/bun run build`)
- Committed: No (in .gitignore)

**supabase/migrations:**
- Purpose: Database schema versioning
- Generated: Manually (new files created for schema changes)
- Committed: Yes (critical for reproducibility)

**node_modules:**
- Purpose: Installed dependencies
- Generated: Yes (by bun install)
- Committed: No

---

*Structure analysis: 2026-02-28*
