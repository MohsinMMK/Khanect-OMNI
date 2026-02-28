# Codebase Structure

**Analysis Date:** 2026-02-28

## Directory Layout

```
khanect-omni-health/
├── apps/                                    # Monorepo applications
│   ├── web/                                 # Next.js 16 web dashboard
│   │   ├── src/
│   │   │   ├── app/                         # Next.js App Router routes
│   │   │   │   ├── (auth)/                  # Unauthenticated routes (login, signup, reset)
│   │   │   │   ├── (dashboard)/             # Authenticated dashboard routes
│   │   │   │   ├── api/                     # API route handlers
│   │   │   │   │   ├── health/              # Kubernetes probes
│   │   │   │   │   ├── v1/                  # API versioning
│   │   │   │   │   │   ├── mobile/          # Mobile app API endpoints
│   │   │   │   │   │   ├── abdm/            # ABDM health exchange endpoints
│   │   │   │   │   │   └── schedule/        # Schedule management endpoints
│   │   │   │   │   └── auth/callback        # OAuth callback handler
│   │   │   │   ├── layout.tsx               # Root layout (providers, themes)
│   │   │   │   └── page.tsx                 # Dashboard index
│   │   │   ├── components/                  # Shared components
│   │   │   │   ├── shared/                  # Layout components (Header, Sidebar, Footer)
│   │   │   │   └── ui/                      # Base UI components (Button, Modal, etc.)
│   │   │   ├── features/                    # Feature-domain components
│   │   │   │   ├── auth/                    # Authentication logic (hooks, services)
│   │   │   │   ├── dashboard/               # Dashboard components (stats, charts)
│   │   │   │   ├── patients/                # Patient management (list, detail, create)
│   │   │   │   ├── schedule/                # Appointment scheduling (calendar, timeline)
│   │   │   │   ├── appointments/            # Appointment management
│   │   │   │   ├── billing/                 # Billing/invoicing
│   │   │   │   ├── inventory/               # Stock management
│   │   │   │   ├── facilities/              # Organization management
│   │   │   │   ├── provider/                # Provider profiles
│   │   │   │   ├── settings/                # User settings, theme
│   │   │   │   ├── statistics/              # Analytics dashboards
│   │   │   │   └── fulfillment/             # Order/task fulfillment board
│   │   │   ├── lib/                         # Utilities and helpers
│   │   │   │   ├── api/                     # API client factory
│   │   │   │   │   ├── client.ts            # Base HTTP client
│   │   │   │   │   ├── clients/             # Domain-specific API clients (patients, appointments, etc.)
│   │   │   │   │   └── types.ts             # Shared API types
│   │   │   │   ├── auth/                    # Authentication utilities
│   │   │   │   │   ├── token.ts             # JWT token utils
│   │   │   │   │   ├── jwt.ts               # JWT parsing and validation
│   │   │   │   │   ├── client.ts            # Auth-aware API client
│   │   │   │   │   ├── store.ts             # Zustand auth store
│   │   │   │   │   ├── session-provider.tsx # React Context provider
│   │   │   │   │   ├── auth-fetch.ts        # Authenticated fetch wrapper
│   │   │   │   │   └── useAuth.ts           # Custom auth hook
│   │   │   │   ├── supabase/                # Supabase client initialization
│   │   │   │   │   ├── client.ts            # Browser client
│   │   │   │   │   ├── server.ts            # Server-side client
│   │   │   │   │   └── service-role.ts      # Admin service role client
│   │   │   │   ├── mobile/                  # Mobile-specific utilities
│   │   │   │   │   ├── sync/                # Delta sync for offline support
│   │   │   │   │   ├── upload/              # Chunked file upload
│   │   │   │   │   └── rate-limit.ts        # API rate limiting
│   │   │   │   ├── compliance/              # Compliance utilities
│   │   │   │   │   ├── audit/               # Audit logging
│   │   │   │   │   └── consent/             # Consent management
│   │   │   │   ├── abdm/                    # ABDM integration
│   │   │   │   │   ├── adapter.ts           # ABDM gateway adapter
│   │   │   │   │   ├── fhir-mapper.ts       # FHIR resource mapping
│   │   │   │   │   └── types.ts             # ABDM-specific types
│   │   │   │   ├── schedule/                # Schedule utilities
│   │   │   │   │   ├── index.ts             # Schedule service
│   │   │   │   │   ├── handlers.ts          # Event handlers
│   │   │   │   │   └── types.ts             # Schedule types
│   │   │   │   ├── config/                  # Configuration
│   │   │   │   │   └── env.ts               # Environment variables
│   │   │   │   ├── errors/                  # Error handling
│   │   │   │   ├── observability/           # Logging and telemetry
│   │   │   │   │   └── api-telemetry.ts     # Request tracing
│   │   │   │   ├── notifications/           # Push notifications
│   │   │   │   ├── jobs/                    # Background job triggers
│   │   │   │   └── utils.ts                 # General utilities
│   │   │   ├── middleware.ts                # Edge middleware (auth, tenant context)
│   │   │   ├── proxy.ts                     # Request proxying to backend
│   │   │   └── test/                        # Test setup and fixtures
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── mobile-patient/                      # Expo/React Native patient mobile app
│   │   ├── src/
│   │   │   ├── app/                         # Expo Router navigation
│   │   │   │   ├── _layout.tsx              # Root stack navigator
│   │   │   │   ├── (auth)/                  # Auth flow screens
│   │   │   │   ├── (app)/                   # Authenticated app screens
│   │   │   │   └── [...]                    # Dynamic routes
│   │   │   ├── components/                  # Reusable React Native components
│   │   │   ├── features/                    # Feature-specific components
│   │   │   ├── lib/                         # Utilities
│   │   │   │   ├── api/                     # API client for mobile
│   │   │   │   ├── auth/                    # Token storage and auth utilities
│   │   │   │   ├── supabase.ts              # Supabase initialization
│   │   │   │   └── push.ts                  # Push notification handler
│   │   │   └── stores/                      # Zustand stores for state
│   │   ├── nativewind-env.d.ts             # Tailwind types
│   │   └── package.json
│   └── mobile-staff/                        # Expo/React Native staff mobile app (similar structure)
├── packages/                                # Shared packages
│   └── shared/
│       ├── src/
│       │   ├── types/                       # Shared TypeScript types
│       │   ├── validators/                  # Zod validation schemas
│       │   ├── constants/                   # Shared constants
│       │   ├── supabase/                    # Supabase client export
│       │   └── index.ts                     # Barrel export
│       └── package.json
├── services/                                # Backend services
│   └── backend/                             # Go Encore.dev modular monolith
│       ├── auth/                            # Auth service (JWT verification, token refresh)
│       │   ├── api.go                       # HTTP endpoints
│       │   ├── service.go                   # Business logic
│       │   ├── middleware.go                # Auth middleware
│       │   ├── context.go                   # Context helpers
│       │   ├── jwt/                         # JWT validation
│       │   │   ├── config.go
│       │   │   ├── validator.go
│       │   │   └── replay.go
│       │   ├── security/                    # Sensitive operations
│       │   └── errors.go                    # Auth error types
│       ├── patients/                        # Patient service
│       │   ├── service.go                   # Patient CRUD operations
│       │   ├── patient.go                   # Domain model
│       │   └── [*]_test.go                  # Tests
│       ├── appointments/                    # Appointment scheduling service
│       ├── billing/                         # Invoice and payment service
│       ├── inventory/                       # Medical inventory service
│       ├── reports/                         # Analytics and reporting
│       ├── abdm/                            # ABDM compliance service
│       │   ├── service.go                   # ABDM operations
│       │   ├── client.go                    # ABDM gateway client
│       │   ├── repository.go                # Data access
│       │   ├── types.go                     # Domain types
│       │   └── security.go                  # Encryption/signing
│       ├── rbac/                            # Role-based access control
│       │   ├── roles.go                     # Role definitions
│       │   ├── permissions.go               # Permission matrix
│       │   ├── middleware.go                # RBAC middleware
│       │   └── checker.go                   # Permission checking
│       ├── tenant/                          # Multi-tenancy support
│       │   ├── middleware.go                # Tenant context extraction
│       │   ├── context.go                   # Tenant context helpers
│       │   └── repository.go                # Tenant data access
│       ├── fhir/                            # FHIR resource mapping
│       │   └── mapper.go                    # Domain → FHIR transformation
│       ├── observability/                   # Logging and metrics
│       │   ├── auth/                        # Auth-specific observability
│       │   └── [*].go                       # Logging, metrics, alerts
│       ├── security/                        # Security utilities
│       │   ├── jwt/                         # JWT configuration
│       │   ├── validator.go                 # Token validation
│       │   └── replay.go                    # Replay attack prevention
│       ├── test/                            # Integration tests
│       │   ├── integration/                 # API-level tests
│       │   └── fixtures/                    # Test data
│       ├── go.mod                           # Go module definition
│       └── go.sum                           # Dependency lock file
├── supabase/                                # Database setup
│   ├── migrations/                          # Numbered SQL migrations
│   │   ├── 20260228120000_tenant_rls_policies.sql  # RLS setup
│   │   ├── 20260228160000_inventory_and_reports_tables.sql
│   │   └── [...]_*.sql
│   └── complete_schema.sql                  # Full schema dump
├── projects/                                # Feature projects and research
│   ├── feature-stack-migration/
│   │   ├── services/
│   │   │   ├── ai/                          # Python FastAPI AI services
│   │   │   │   ├── agents/                  # Domain-specific agents
│   │   │   │   │   ├── triage_agent/        # Symptom triage
│   │   │   │   │   ├── booking_agent/       # Appointment optimization
│   │   │   │   │   ├── billing_agent/       # Claim processing
│   │   │   │   │   ├── clinical_agent/      # Clinical analysis
│   │   │   │   │   └── compliance_agent/    # Audit and compliance
│   │   │   │   ├── main.py                  # FastAPI app
│   │   │   │   └── requirements.txt         # Python dependencies
│   │   │   └── backend/                     # Alternative backend path
│   │   └── evidence/
│   │       └── phase-06/                    # Infrastructure as Code
│   │           ├── EVID-P06-terraform-doks-20260227.tf   # K8s cluster
│   │           ├── EVID-P06-terraform-network-20260227.tf  # VPC setup
│   │           ├── EVID-P06-terraform-registry-20260227.tf # Container registry
│   │           └── EVID-P06-terraform-ingress-20260227.tf  # Ingress config
│   └── feature-base-ui-migration/           # UI component library
├── scripts/                                 # Workspace utilities
│   ├── run-web-command.mjs                  # Web dev/build runner with preflight
│   ├── preflight-web-runtime.mjs            # Environment validation
│   └── sync-agents.js                       # AI agent synchronization
├── docs/                                    # Documentation
│   ├── auth/                                # Authentication guides
│   └── security/                            # Security policies and best practices
├── .planning/                               # Planning and documentation
│   ├── codebase/                            # Architecture analysis (this directory)
│   │   ├── ARCHITECTURE.md                  # Overall architecture pattern
│   │   ├── STRUCTURE.md                     # This file
│   │   ├── STACK.md                         # Technology stack
│   │   ├── INTEGRATIONS.md                  # External integrations
│   │   ├── CONVENTIONS.md                   # Code conventions
│   │   ├── TESTING.md                       # Testing patterns
│   │   └── CONCERNS.md                      # Tech debt and issues
│   ├── phases/                              # Phase implementation plans
│   ├── research/                            # Design and architecture research
│   └── specs/                               # Feature specifications
├── .gsd/                                    # GSD framework config
├── package.json                             # Workspace root (Bun monorepo)
├── bun-workspace.yaml                       # Bun workspace configuration
├── tsconfig.json                            # Root TypeScript config
├── .eslintrc.js                             # ESLint config
├── tailwind.config.js                       # Tailwind CSS config (web)
├── jest.config.js                           # Jest test config
├── vitest.config.ts                         # Vitest config
└── README.md
```

## Key File Locations

**Entry Points:**
- `apps/web/src/app/layout.tsx` - Web app root, initializes providers, renders layout
- `apps/web/src/app/page.tsx` - Dashboard home page
- `apps/mobile-patient/src/app.tsx` - Mobile patient app root
- `apps/web/src/middleware.ts` - Edge middleware for auth, tenant context
- `services/backend/auth/api.go` - Auth service entry point
- `apps/web/src/app/api/v1/` - API gateway for mobile apps

**Configuration:**
- `apps/web/src/lib/config/env.ts` - Environment variable schema
- `apps/web/src/lib/supabase/client.ts` - Supabase client initialization
- `services/backend/go.mod` - Go module dependencies
- `supabase/migrations/` - Database schema evolution
- `package.json` - Workspace definition, root scripts
- `bun-workspace.yaml` - Bun monorepo config

**Core Logic:**
- `services/backend/patients/service.go` - Patient business logic
- `services/backend/auth/service.go` - Authentication logic
- `services/backend/appointments/service.go` - Appointment scheduling
- `apps/web/src/features/auth/lib/rbac.ts` - Client-side RBAC
- `apps/web/src/lib/api/clients/` - Domain-specific API clients

**Shared Code:**
- `packages/shared/src/types/` - Shared TypeScript interfaces
- `packages/shared/src/validators/` - Zod validation schemas
- `packages/shared/src/supabase/client.ts` - Supabase client export

**Testing:**
- `services/backend/[service]/*_test.go` - Go unit and integration tests
- `apps/web/src/__tests__/` - Web app tests
- `apps/web/src/**/*.test.ts` - Component/utility tests

## Naming Conventions

**Files:**
- Go services: `service.go` (business logic), `api.go` (HTTP handlers), `middleware.go` (middleware), `context.go` (context helpers), `types.go` (domain models), `repository.go` (data access), `errors.go` (error definitions)
- TypeScript: `index.ts` or `[name].ts` for modules, `[name].tsx` for React components
- React components: PascalCase (e.g., `PatientForm.tsx`), utility functions: camelCase (e.g., `formatDate.ts`)
- Test files: `[module].test.ts` or `[module].spec.ts` (both supported)
- API routes: Nested directory structure matching URL path (e.g., `/api/v1/patients/[id]/route.ts` → `GET /api/v1/patients/123`)

**Directories:**
- Feature directories: kebab-case (e.g., `patient-form/`, `appointment-calendar/`)
- Utility/lib directories: kebab-case (e.g., `error-handling/`, `api-client/`)
- Domain packages (Go): lowercase-no-separator (e.g., `patients`, `appointments`)
- API route groups: parentheses for layout grouping (e.g., `(auth)`, `(dashboard)`)

## Where to Add New Code

**New Feature:**
- TypeScript/React:
  - Feature components: `apps/web/src/features/[feature-name]/`
  - Feature API clients: `apps/web/src/lib/api/clients/[feature].ts`
  - Feature types: `apps/web/src/lib/api/types.ts` (shared with Go)
  - Tests: `apps/web/src/features/[feature-name]/__tests__/`
- Go Backend:
  - Service package: `services/backend/[feature-name]/`
  - Service file: `services/backend/[feature-name]/service.go` (CRUD operations)
  - API handlers: `services/backend/[feature-name]/api.go` (HTTP endpoints)
  - Domain types: `services/backend/[feature-name]/[feature].go`
  - Tests: `services/backend/[feature-name]/*_test.go`

**New Shared Type:**
- Location: `packages/shared/src/types/index.ts`
- Export from: `packages/shared/src/index.ts`
- Import in: All apps and services via `@khanect/shared`

**New Validation Schema:**
- Location: `packages/shared/src/validators/[domain].ts`
- Pattern: Export Zod schema objects, use with `.parse()` or `.safeParse()`
- Example: `export const createPatientSchema = z.object({ ... })`

**Utility/Helper:**
- Shared across all: `packages/shared/src/` (only if truly shared)
- Web-specific: `apps/web/src/lib/[domain]/` or `apps/web/src/utils/`
- Mobile-specific: `apps/mobile-patient/src/lib/`
- Backend-specific: `services/backend/[feature]/` or top-level if cross-cutting

**New Middleware/Cross-Cutting Concern:**
- Web Edge Middleware: `apps/web/src/middleware.ts` (auth, tenant context extraction)
- Go Middleware: `services/backend/[concern]/middleware.go` (auth, RBAC, tenant)
- Shared logic: `packages/shared/src/validators/` (input validation)

**Database Schema Change:**
- Create SQL migration: `supabase/migrations/[timestamp]_[description].sql`
- Timestamp format: `YYYYMMDDHHmmss` (e.g., `20260228120000`)
- Naming: `{timestamp}_{verb}_{noun}.sql` (e.g., `20260228120000_add_medical_history_table.sql`)
- Content: BEGIN/COMMIT transaction, RLS policies, helper functions
- Example:
  ```sql
  -- Migration: Add medical_history table
  BEGIN;
  CREATE TABLE medical_history (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    patient_id UUID NOT NULL REFERENCES patients(id)
  );
  ALTER TABLE medical_history ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "tenant_isolation" ON medical_history
    USING (tenant_id = current_setting('app.current_tenant')::uuid);
  COMMIT;
  ```

## Special Directories

**node_modules:**
- Purpose: Installed npm/bun dependencies
- Generated: Yes (via `bun install` or `npm install`)
- Committed: No (in .gitignore, using lock file: `bun.lockb`)

**.next:**
- Purpose: Next.js build output and cache
- Generated: Yes (via `npm run build`)
- Committed: No (in .gitignore)

**.turbo:**
- Purpose: Turborepo cache
- Generated: Yes (via build system)
- Committed: No (in .gitignore)

**supabase/migrations:**
- Purpose: Database schema change history
- Generated: No (manually created SQL files)
- Committed: Yes (versioned for reproducibility)

**projects/feature-*/evidence:**
- Purpose: Implementation evidence and infrastructure code for feature phases
- Generated: Partially (Terraform generates plan files)
- Committed: Yes (IaC should be versioned)

---

*Structure analysis: 2026-02-28*
