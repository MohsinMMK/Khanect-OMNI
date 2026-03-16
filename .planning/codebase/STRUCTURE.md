# Khanect OMNI Health - Structure Document

> **Document Type:** Directory Structure & File Organization  
> **Last Updated:** 2026-03-16  
> **Scope:** Complete codebase organization reference

---

## Table of Contents

1. [Directory Layout](#1-directory-layout)
2. [Directory Purposes](#2-directory-purposes)
3. [Key File Locations](#3-key-file-locations)
4. [Naming Conventions](#4-naming-conventions)
5. [Where to Add New Code](#5-where-to-add-new-code)
6. [Module Dependencies](#6-module-dependencies)

---

## 1. Directory Layout

Complete ASCII tree to 3 levels:

```
khanect-omni-health/
├── .agents/                    # AI agent configuration
│   └── skills/                 # Agent skills (brainstorming, debugging, etc.)
├── .claude/                    # Claude-specific configuration
│   └── get-shit-done/          # GSD project management
├── .context7/                  # Context7 library cache
├── .cursor/                    # Cursor IDE configuration
├── .github/                    # GitHub workflows & templates
│   └── workflows/              # CI/CD workflows
├── .planning/                  # Project planning documents
│   └── codebase/               # Codebase documentation
├── .vscode/                    # VS Code settings
├── apps/                       # APPLICATIONS
│   ├── web/                    # Next.js 16 dashboard
│   ├── mobile-patient/         # Expo 55 patient app
│   └── mobile-staff/           # Expo 55 staff app
├── config/                     # CONFIGURATION
│   └── openfga/                # Authorization model
├── docs/                       # DOCUMENTATION
│   ├── reference/              # UI/UX reference docs
│   ├── auth/                   # Auth architecture guides
│   └── security/               # Security documentation
├── infra/                      # INFRASTRUCTURE
│   ├── docker/                 # Docker configurations
│   ├── k8s/                    # Kubernetes manifests
│   └── terraform/              # Terraform IaC
├── packages/                   # SHARED PACKAGES
│   ├── api-client/             # tRPC contract + Zod schemas
│   └── shared/                 # Types, validators, constants
├── scripts/                    # BUILD SCRIPTS
├── services/                   # BACKEND SERVICES
│   └── backend/                # Go Encore (13 services)
├── supabase/                   # DATABASE
│   └── migrations/             # Shared DB migrations
├── tests/                      # E2E TESTS
└── AGENTS.md                   # Agent instructions
```

### 1.1 Web App Structure (`apps/web/`)

```
apps/web/
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── (auth)/                 # Auth route group
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── signup/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/            # Dashboard route group
│   │   │   ├── ai-assistant/
│   │   │   ├── analytics/
│   │   │   ├── api-docs/
│   │   │   ├── billing/
│   │   │   ├── dashboard/
│   │   │   ├── documents/
│   │   │   ├── patients/
│   │   │   ├── schedule/
│   │   │   ├── settings/
│   │   │   ├── staff/
│   │   │   ├── statistics/
│   │   │   ├── error.tsx
│   │   │   └── layout.tsx
│   │   ├── (facilities)/           # Facilities persona
│   │   │   └── facilities/
│   │   ├── (fulfillment)/          # Fulfillment persona
│   │   │   ├── fulfillment/
│   │   │   ├── inventory/
│   │   │   └── queue/
│   │   ├── (provider)/             # Provider persona
│   │   │   └── provider/
│   │   ├── api/                    # API routes
│   │   │   ├── ai/
│   │   │   ├── health/
│   │   │   ├── live/
│   │   │   ├── ready/
│   │   │   └── trpc/
│   │   ├── auth/                   # Auth callbacks
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/                 # REACT COMPONENTS
│   │   ├── config/                 # Config UI (FeatureFlagPanel)
│   │   ├── icons/                  # Icon components (Phosphor)
│   │   ├── shared/                 # Shared components
│   │   │   ├── layout/             # Layout components
│   │   │   └── providers/          # Context providers
│   │   └── ui/                     # shadcn/ui components
│   ├── config/                     # CONFIGURATION
│   │   └── index.ts                # Central config system
│   ├── contexts/                   # REACT CONTEXTS
│   │   └── CommandPaletteContext.tsx
│   ├── features/                   # FEATURE MODULES
│   │   ├── auth/                   # Authentication
│   │   ├── billing/                # Billing & invoices
│   │   ├── dashboard/              # Control tower
│   │   ├── documents/              # Document management
│   │   ├── facilities/             # Facilities management
│   │   ├── fulfillment/            # Service fulfillment
│   │   ├── marketing/              # Landing page
│   │   ├── patients/               # Patient management
│   │   ├── provider/               # Doctor interface
│   │   ├── schedule/               # Appointment scheduling
│   │   ├── settings/               # User settings
│   │   ├── staff/                  # Staff management
│   │   └── statistics/             # Analytics & reports
│   ├── hooks/                      # CUSTOM HOOKS
│   ├── jobs/                       # BACKGROUND JOBS
│   │   ├── appointment-reminders.ts
│   │   └── pdf-generator.ts
│   ├── lib/                        # SERVICE MODULES
│   │   ├── abdm/                   # ABDM integration
│   │   ├── auth/                   # Auth utilities
│   │   ├── compliance/             # DPDP compliance
│   │   ├── config/                 # Environment config
│   │   ├── errors/                 # Error handling
│   │   ├── features/               # Feature flags
│   │   ├── hooks/                  # Shared hooks
│   │   ├── jobs/                   # Job triggers
│   │   ├── mobile/                 # Mobile services
│   │   ├── notifications/          # Push notifications
│   │   ├── observability/          # Telemetry
│   │   ├── redis/                  # Redis client
│   │   ├── schedule/               # Schedule service
│   │   ├── supabase/               # Supabase clients
│   │   ├── trpc/                   # tRPC setup
│   │   └── utils.ts                # Utilities
│   ├── middleware/                 # NEXT.JS MIDDLEWARE
│   │   └── index.ts                # Auth middleware
│   ├── server/                     # SERVER-SIDE
│   │   └── trpc/                   # tRPC server
│   │       ├── context.ts          # Context creation
│   │       ├── router.ts           # Router composition
│   │       ├── trpc.ts             # tRPC init
│   │       └── routers/            # Domain routers
│   └── test/                       # TESTS
├── public/                         # Static assets
├── components.json                 # shadcn config
├── next.config.ts                  # Next.js config
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

### 1.2 Backend Services Structure (`services/backend/`)

```
services/backend/
├── .encore/                        # Encore generated files
├── abdm/                           # ABDM (Ayushman Bharat) service
│   ├── client.go
│   ├── encore.gen.go
│   ├── migrations/
│   ├── repository.go
│   ├── security.go
│   ├── service.go
│   ├── service_test.go
│   └── types.go
├── agent/                          # AI Agent service (22 files)
│   ├── api.go                      # HTTP endpoints
│   ├── api_test.go
│   ├── audio/                      # Audio processing
│   │   ├── decoder.go
│   │   ├── encoder.go
│   │   ├── encoder_test.go
│   │   └── wav.go
│   ├── booking.go                  # Booking logic
│   ├── booking_confirmation_service_test.go
│   ├── booking_test.go
│   ├── circuit_breaker.go
│   ├── circuit_breaker_test.go
│   ├── confirmation_test.go
│   ├── context.go                  # Agent context
│   ├── context_manager.go
│   ├── context_manager_test.go
│   ├── encore.gen.go
│   ├── genkit.go                   # Genkit integration
│   ├── genkit_test.go
│   ├── language_detector.go
│   ├── language_detector_test.go
│   ├── notification_queue.go
│   ├── notification_queue_test.go
│   ├── notification_test.go
│   ├── notifications.go
│   ├── query.go                    # Query routing
│   ├── query_api_test.go
│   ├── query_test.go
│   ├── repository.go
│   ├── safety.go                   # Content safety
│   ├── safety_test.go
│   ├── service.go                  # Main service
│   ├── stt_client.go               # Speech-to-text
│   ├── stt_client_test.go
│   ├── tools.go                    # Tool definitions
│   ├── tools_test.go
│   ├── triage.go                   # Triage logic
│   ├── triage_test.go
│   ├── tts_client.go               # Text-to-speech
│   ├── tts_client_test.go
│   ├── types.go
│   ├── types_test.go
│   ├── voice_gateway.go
│   ├── voice_gateway_test.go
│   ├── voice_session.go
│   └── voice_session_test.go
├── appointments/                   # Appointment service
│   ├── appointment.go
│   ├── appointment_test.go
│   ├── encore.gen.go
│   ├── migrations/
│   └── service.go
├── auth/                           # Authentication service
│   ├── api.go
│   ├── compat.go
│   ├── context.go
│   ├── encore.gen.go
│   ├── errors.go
│   ├── middleware.go
│   ├── middleware_test.go
│   ├── security_test.go
│   ├── service.go
│   ├── validation.go
│   └── validation_test.go
├── billing/                        # Billing service
│   ├── billing.go
│   ├── billing_test.go
│   ├── encore.gen.go
│   ├── migrations/
│   └── service.go
├── inventory/                      # Inventory service
│   ├── encore.gen.go
│   ├── inventory.go
│   ├── inventory_test.go
│   ├── migrations/
│   └── service.go
├── jobs/                           # Job processing service
│   ├── agent_adapter.go            # Agent integration
│   ├── api.go
│   ├── encore.gen.go
│   ├── migrations/
│   ├── repository.go
│   ├── repository_test.go
│   ├── service.go
│   ├── types.go
│   ├── worker.go
│   └── worker_test.go
├── observability/                  # Observability service
│   └── auth/
│       ├── alerts.go
│       ├── logging.go
│       └── metrics.go
├── patients/                       # Patient service
│   ├── encore.gen.go
│   ├── migrations/
│   ├── patient.go
│   ├── patient_test.go
│   └── service.go
├── rbac/                           # RBAC service
│   ├── checker.go
│   ├── middleware.go
│   ├── permissions.go
│   ├── rbac_test.go
│   └── roles.go
├── reports/                        # Reports service
│   ├── encore.gen.go
│   ├── migrations/
│   ├── reports.go
│   ├── reports_test.go
│   └── service.go
├── security/                       # Security utilities
│   ├── jwt/
│   │   ├── config.go
│   │   ├── replay.go
│   │   └── validator.go
│   ├── redis_client.go
│   └── redis_client_test.go
├── tenant/                         # Tenant service
│   ├── context.go
│   ├── middleware.go
│   ├── repository.go
│   ├── security_test.go
│   └── tenant_test.go
└── test/                           # Integration tests
    └── integration/
        ├── auth/
        │   └── auth_flow_test.go
        └── fixtures/
            └── tokens.go
```

### 1.3 Shared Packages Structure (`packages/`)

```
packages/
├── api-client/                     # API Contract Package
│   ├── src/
│   │   ├── index.ts                # Public exports
│   │   ├── mobile-contract.ts      # Mobile tRPC contract
│   │   ├── mobile-contract.typecheck.ts
│   │   ├── schemas.ts              # Zod schemas
│   │   └── trpc.ts                 # tRPC utilities
│   ├── package.json
│   └── tsconfig.json
└── shared/                         # Shared Utilities Package
    ├── src/
    │   ├── constants/
    │   │   └── index.ts
    │   ├── index.ts
    │   ├── load-web-env.test.ts
    │   ├── release-readiness.test.ts
    │   ├── run-web-command-env.test.ts
    │   ├── supabase/
    │   │   └── client.ts
    │   ├── types/
    │   │   └── index.ts
    │   └── validators/
    │       ├── example.test.ts
    │       └── index.ts
    ├── package.json
    └── tsconfig.json
```

### 1.4 Infrastructure Structure (`infra/`)

```
infra/
├── docker/                         # Docker configurations
│   ├── docker-compose.web.yml      # Web app compose
│   └── Dockerfile.web
├── k8s/                            # Kubernetes manifests
│   ├── base/                       # Base Kustomize
│   │   └── kustomization.yaml
│   ├── overlays/                   # Environment overlays
│   │   ├── production/
│   │   └── staging/
│   └── supabase/                   # Supabase K8s manifests
│       ├── gotrue.yaml
│       ├── kong.yaml
│       ├── postgrest.yaml
│       └── realtime.yaml
└── terraform/                      # Terraform IaC
    ├── .terraform/
    ├── backend.tf
    ├── cluster.tf
    ├── database.tf
    ├── main.tf
    ├── networking.tf
    ├── outputs.tf
    ├── providers.tf
    ├── redis.tf
    ├── spaces.tf
    ├── terraform.tfvars
    ├── testing.tfvars
    └── variables.tf
```

### 1.5 Documentation Structure (`docs/`)

```
docs/
├── reference/                      # UI/UX Reference
│   ├── 01-color-and-theme/         # Color system
│   ├── 02-spacing-and-layout/      # Layout standards
│   ├── 03-typography-and-data-display/
│   ├── 04-components-and-patterns/
│   ├── 05-motion-and-interaction/
│   ├── 06-implementation-and-audit/
│   ├── 07-screen-specifications/
│   ├── 08-design-system-quick-reference.md
│   ├── 09-frontend-optimization.md
│   ├── 10-shadcn-compliance.md
│   └── 11-frontend-optimization-summary.md
├── auth/                           # Auth Documentation
└── security/                       # Security Documentation
    ├── auth-configuration.md
    ├── openfga-enforce-staging-runbook.md
    ├── openfga-rbac-abac-implementation.md
    ├── replay-protection.md
    └── tenant-isolation.md
```

---

## 2. Directory Purposes

### 2.1 Application Directories (`apps/`)

#### `apps/web/`
- **Purpose:** Next.js 16 dashboard application
- **Contains:** 378+ source files (145 .ts, 233 .tsx)
- **Key Technologies:** React 19, TypeScript, Tailwind v4, tRPC, shadcn/ui
- **Subdirectories:**
  - `src/app/` - Next.js App Router pages and layouts
  - `src/components/` - React components (ui/, shared/, config/)
  - `src/features/` - Feature modules (11 domains)
  - `src/lib/` - Service modules and utilities
  - `src/server/trpc/` - tRPC server implementation
  - `src/test/` - Test utilities and integration tests

#### `apps/mobile-patient/`
- **Purpose:** Expo 55 patient-facing mobile app
- **Contains:** React Native screens and components
- **Key Technologies:** Expo 55, React Native 0.83.2, shared tRPC contract

#### `apps/mobile-staff/`
- **Purpose:** Expo 55 staff-facing mobile app
- **Contains:** React Native screens for hospital staff
- **Key Technologies:** Expo 55, React Native 0.83.2, shared tRPC contract

### 2.2 Backend Directories (`services/`)

#### `services/backend/`
- **Purpose:** Go 1.24 modular monolith with Encore.go
- **Contains:** 13 services, 113+ Go files
- **Key Technologies:** Go 1.24.1, Encore v1.52.1, Genkit v1.4.0
- **Services:**
  | Service | Files | Purpose |
  |---------|-------|---------|
  | `agent/` | 36 | AI orchestration |
  | `auth/` | 12 | Authentication |
  | `tenant/` | 6 | Tenant management |
  | `rbac/` | 5 | Role-based access |
  | `patients/` | 5 | Patient domain |
  | `appointments/` | 5 | Scheduling |
  | `billing/` | 5 | Invoicing |
  | `inventory/` | 5 | Stock management |
  | `reports/` | 5 | Reporting |
  | `abdm/` | 8 | ABDM integration |
  | `jobs/` | 10 | Async processing |
  | `security/` | 6 | Security utilities |
  | `observability/` | 3 | Monitoring |

### 2.3 Shared Package Directories (`packages/`)

#### `packages/api-client/`
- **Purpose:** TypeScript API contract for web-mobile parity
- **Contains:** tRPC definitions, Zod schemas
- **Key Files:**
  - `src/mobile-contract.ts` - Shared mobile contract
  - `src/schemas.ts` - All Zod schemas
  - `src/trpc.ts` - tRPC utilities

#### `packages/shared/`
- **Purpose:** Shared utilities across all apps
- **Contains:** Types, validators, constants, Supabase helpers
- **Key Files:**
  - `src/types/index.ts` - Shared TypeScript types
  - `src/validators/index.ts` - Shared validators
  - `src/supabase/client.ts` - Shared Supabase utilities

### 2.4 Configuration Directories (`config/`)

#### `config/openfga/`
- **Purpose:** Fine-grained authorization model
- **Contains:**
  - `authorization-model.fga` - OpenFGA model definition
  - `lifecycle.json` - Model lifecycle metadata

### 2.5 Database Directories (`supabase/`)

#### `supabase/migrations/`
- **Purpose:** Shared database migrations
- **Contains:** 28+ SQL migration files
- **Applies To:** All services using shared schema

### 2.6 Infrastructure Directories (`infra/`)

#### `infra/docker/`
- **Purpose:** Docker configurations
- **Contains:** Docker Compose files, Dockerfiles

#### `infra/k8s/`
- **Purpose:** Kubernetes manifests
- **Contains:**
  - `base/` - Base Kustomize configuration
  - `overlays/` - Environment-specific overlays
  - `supabase/` - Self-hosted Supabase manifests

#### `infra/terraform/`
- **Purpose:** Infrastructure as Code
- **Contains:** DigitalOcean resource definitions

### 2.7 Documentation Directories (`docs/`)

#### `docs/reference/`
- **Purpose:** UI/UX design system documentation
- **Contains:** 11 reference documents covering colors, spacing, typography, components

#### `docs/auth/`
- **Purpose:** Authentication architecture guides
- **Contains:** API guides, troubleshooting, security incident procedures

#### `docs/security/`
- **Purpose:** Security implementation guides
- **Contains:** OpenFGA runbooks, tenant isolation, replay protection

---

## 3. Key File Locations

### 3.1 Entry Points

| Purpose | File Path |
|---------|-----------|
| Web Root Layout | `apps/web/src/app/layout.tsx` |
| Web Landing Page | `apps/web/src/app/page.tsx` |
| Web Login Page | `apps/web/src/app/(auth)/login/page.tsx` |
| Web Dashboard | `apps/web/src/app/(dashboard)/dashboard/page.tsx` |
| tRPC API Handler | `apps/web/src/app/api/trpc/[trpc]/route.ts` |
| AI Chat API | `apps/web/src/app/api/ai/chat/route.ts` |
| Health Check | `apps/web/src/app/api/health/route.ts` |
| Backend Main | `services/backend/agent/api.go` |
| Mobile Patient Entry | `apps/mobile-patient/src/app/index.tsx` |
| Mobile Staff Entry | `apps/mobile-staff/src/app/index.tsx` |

### 3.2 Configuration Files

| Purpose | File Path |
|---------|-----------|
| Web App Config | `apps/web/src/config/index.ts` |
| Environment Variables | `apps/web/src/lib/config/env.ts` |
| Feature Flags | `apps/web/src/lib/features/feature-flags.tsx` |
| tRPC Context | `apps/web/src/server/trpc/context.ts` |
| tRPC Router | `apps/web/src/server/trpc/trpc.ts` |
| OpenFGA Model | `config/openfga/authorization-model.fga` |
| Next.js Config | `apps/web/next.config.ts` |
| Tailwind Config | `apps/web/tailwind.config.ts` |
| shadcn Config | `apps/web/components.json` |
| Monorepo Root | `package.json` |
| pnpm Workspaces | `pnpm-workspace.yaml` |
| Nx Config | `nx.json` |

### 3.3 Core Logic Areas

| Purpose | Location |
|---------|----------|
| Auth Middleware | `apps/web/src/middleware/index.ts` (516 lines) |
| OpenFGA Helper | `apps/web/src/lib/auth/openfga.ts` (324 lines) |
| Role Capabilities | `apps/web/src/lib/auth/role-capabilities.ts` |
| Error Handling | `apps/web/src/lib/errors/` (messages.ts: 475 lines) |
| Schedule Service | `apps/web/src/lib/schedule/` |
| ABDM Adapter | `apps/web/src/lib/abdm/adapter.ts` |
| Supabase Client | `apps/web/src/lib/supabase/client.ts` |
| Backend Auth | `services/backend/auth/middleware.go` |
| Backend RBAC | `services/backend/rbac/permissions.go` |
| Backend Tenant | `services/backend/tenant/middleware.go` |
| Agent API | `services/backend/agent/api.go` (784 lines) |
| Agent Triage | `services/backend/agent/triage.go` |
| Agent Safety | `services/backend/agent/safety.go` |

### 3.4 Test Files

| Purpose | Location |
|---------|----------|
| Web Unit Tests | `apps/web/src/**/*.test.ts(x)` |
| Web Integration | `apps/web/src/test/integration/` |
| Go Unit Tests | `services/backend/*/*_test.go` |
| Go Integration | `services/backend/test/integration/` |
| Shared Tests | `packages/shared/src/*.test.ts` |
| Test Setup | `apps/web/src/test/setup.ts` |
| Vitest Config | `vitest.config.ts` |

### 3.5 Documentation Files

| Purpose | File Path |
|---------|-----------|
| Main README | `README.md` |
| Agent Instructions | `AGENTS.md` |
| Architecture | `CLAUDE.md` |
| Agent Architecture | `AGENT-ARCHITECTURE.md` |
| Security Guide | `SECURITY.md` |
| Design System Quick Ref | `docs/reference/08-design-system-quick-reference.md` |
| Auth API Guide | `docs/auth/api-guide.md` |
| OpenFGA Runbook | `docs/security/openfga-enforce-staging-runbook.md` |

---

## 4. Naming Conventions

### 4.1 TypeScript/React Files

| Type | Convention | Example |
|------|------------|---------|
| Utilities | `kebab-case.ts` | `role-capabilities.ts` |
| React Components | `PascalCase.tsx` | `UniversalLayout.tsx` |
| Hooks | `useCamelCase.ts` | `useSignOut.ts` |
| Tests | `*.test.ts(x)` | `openfga.test.ts` |
| Styles | `*.css` or inline | `globals.css` |
| Config | `*.config.ts` | `next.config.ts` |

### 4.2 Go Files

| Type | Convention | Example |
|------|------------|---------|
| Source Files | `snake_case.go` | `agent_adapter.go` |
| Test Files | `*_test.go` | `service_test.go` |
| Exported Functions | `PascalCase` | `QueryAgent()` |
| Private Functions | `camelCase` | `resolveIdentity()` |
| Constants | `PascalCase` or `ALL_CAPS` | `CompatRoleAdmin` |

### 4.3 Directories

| Type | Convention | Example |
|------|------------|---------|
| All Directories | `kebab-case` | `feature-flags/`, `mobile-patient/` |
| Feature Modules | `kebab-case` | `error-handling/`, `schedule/` |

### 4.4 React Components

| Type | Pattern | Example |
|------|---------|---------|
| Pages | `*Page.tsx` | `BillingPage.tsx` |
| Layouts | `*Layout.tsx` | `UniversalLayout.tsx` |
| Cards | `*Card.tsx` | `StatsCard.tsx` |
| Tabs | `*Tab.tsx` | `AppearanceTab.tsx` |
| Contexts | `*Context.tsx` | `TenantContext.tsx` |
| Providers | `*Provider.tsx` | `ThemeProvider.tsx` |

### 4.5 Database

| Type | Convention | Example |
|------|------------|---------|
| Tables | `snake_case` (plural) | `patients`, `appointments` |
| Columns | `snake_case` | `tenant_id`, `created_at` |
| Constraints | `snake_case` | `tenant_isolation_policy` |
| Indexes | `idx_*` | `idx_patients_tenant_id` |
| Migrations | `YYYYMMDDHHMMSS_*.sql` | `20260301000001_create_patients.sql` |

### 4.6 API Endpoints

| Type | Pattern | Example |
|------|---------|---------|
| tRPC Procedures | `domain.action` | `schedule.createAppointment` |
| REST (AI) | `/api/ai/*` | `/api/ai/query`, `/api/ai/booking/slots` |
| Health | `/api/health` | Liveness probes |
| Webhooks | `/api/webhook/*` | External integrations |

---

## 5. Where to Add New Code

### 5.1 Adding a New Web Feature

**Location:** `apps/web/src/features/{feature-name}/`

**Structure:**
```
features/{feature-name}/
├── components/           # React components
│   ├── FeaturePage.tsx
│   └── FeatureCard.tsx
├── hooks/                # Custom hooks
│   └── useFeatureData.ts
├── lib/                  # Business logic
│   └── featureApi.ts
├── types/                # TypeScript types
│   └── index.ts
├── pages/                # Page components
│   └── FeaturePageContent.tsx
└── index.ts              # Public exports
```

**Steps:**
1. Create feature directory under `apps/web/src/features/`
2. Add components in `components/` subdirectory
3. Add API calls in `lib/` subdirectory
4. Export public API from `index.ts`
5. Add route in `app/(dashboard)/{feature}/page.tsx`
6. Use `UniversalLayout` in page

### 5.2 Adding a New Backend Service

**Location:** `services/backend/{service}/`

**Structure:**
```
services/backend/{service}/
├── service.go            # Main service definition
├── api.go                # API endpoints (optional)
├── repository.go         # Database layer
├── types.go              # Domain types
├── migrations/           # Database migrations
│   └── 001_create_table.up.sql
└── {service}_test.go     # Tests
```

**Steps:**
1. Create service directory
2. Define service struct in `service.go`
3. Add Encore API endpoints
4. Create database migrations
5. Add tests
6. Run `encore run` to verify

### 5.3 Adding a New Mobile Screen

**Location:** `apps/mobile-{patient,staff}/src/app/{screen}/`

**Structure:**
```
app/{screen}/
├── index.tsx             # Screen component
├── components/           # Screen-specific components
└── hooks/                # Screen-specific hooks
```

**Steps:**
1. Create screen directory
2. Implement screen component
3. Add to navigation
4. Update tRPC contract if needed

### 5.4 Adding a New tRPC Procedure

**Location:** `apps/web/src/server/trpc/routers/{domain}.ts`

**Steps:**
1. Add Zod schema to `packages/api-client/src/schemas.ts`
2. Add procedure to appropriate router
3. Implement service call in `apps/web/src/lib/{domain}/`
4. Use `authorizeAccess()` for permission checks
5. Add error handling with SafeMessage pattern

### 5.5 Adding a Shared Type

**Location:** `packages/shared/src/types/index.ts`

**Steps:**
1. Add TypeScript interface/type
2. Export from `packages/shared/src/index.ts`
3. Import from `@khanect/shared` in consuming code

### 5.6 Adding a New Component

**Location depends on usage:**

| Usage | Location | Example |
|-------|----------|---------|
| Feature-specific | `apps/web/src/features/{feature}/components/` | `BillingStatCard.tsx` |
| Shared across features | `apps/web/src/components/ui/` | `button.tsx` |
| Layout-related | `apps/web/src/components/shared/layout/` | `Sidebar.tsx` |
| Config-related | `apps/web/src/components/config/` | `FeatureFlagPanel.tsx` |

### 5.7 Adding a Database Migration

**Shared Schema:** `supabase/migrations/YYYYMMDDHHMMSS_description.sql`

**Service-Specific:** `services/backend/{service}/migrations/`

**Steps:**
1. Create migration file with timestamp prefix
2. Write up migration SQL
3. Test locally
4. Commit and deploy via CI/CD

---

## 6. Module Dependencies

### 6.1 Web App Dependency Graph

```
app/page.tsx
├── app/layout.tsx
│   └── lib/trpc/react.tsx
│       └── server/trpc/router.ts
│           ├── routers/schedule.ts
│           │   ├── lib/schedule/service.ts
│           │   └── lib/auth/openfga.ts
│           ├── routers/mobile.ts
│           └── routers/abdm.ts
│
features/*/components/*
├── components/ui/*
├── components/shared/layout/UniversalLayout.tsx
│   └── features/auth/context/TenantContext.tsx
└── config/index.ts
```

### 6.2 Import Rules

| From | Can Import |
|------|------------|
| `app/*` | `features/*`, `components/*`, `lib/*`, `config/*` |
| `features/*` | `components/*`, `lib/*`, `config/*` |
| `components/ui/*` | `lib/utils.ts` only |
| `components/shared/*` | `components/ui/*`, `lib/*` |
| `lib/*` | `config/*`, `packages/shared` |
| `server/trpc/*` | `lib/*`, `packages/api-client` |
| `packages/api-client` | `packages/shared` |
| `packages/shared` | No internal deps |

### 6.3 Backend Service Dependencies

```
agent/
├── jobs/agent_adapter.go
│   └── jobs/service.go
├── appointments/ (via adapter)
└── patients/ (via adapter)

auth/
├── security/jwt/validator.go
└── rbac/permissions.go

tenant/
├── security/redis_client.go
└── auth/context.go
```

---

## Appendix: File Statistics

| Category | Files | Lines (approx) |
|----------|-------|----------------|
| Web TypeScript (.ts) | 145+ | 12,000+ |
| Web TSX (.tsx) | 233+ | 25,000+ |
| Go (.go) | 113+ | 18,000+ |
| Go Tests (_test.go) | 40+ | 6,000+ |
| SQL Migrations | 28+ | 2,000+ |
| YAML Configs | 20+ | 1,500+ |
| Markdown Docs | 30+ | 5,000+ |

---

*Document generated by GSD Codebase Mapper - Architecture Focus*
