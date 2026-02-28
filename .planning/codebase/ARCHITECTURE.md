# Architecture

**Analysis Date:** 2026-02-28

## System Design

```
┌─────────────────────────────────────────────────────────────────────┐
│                           CLIENTS                                   │
│                                                                     │
│  Next.js 16.1.6 Web    Expo Mobile (Patient)    Expo Mobile (Staff) │
│  apps/web/              apps/mobile-patient/     apps/mobile-staff/  │
│  React 19 + Tailwind    React Native 0.82        React Native 0.82  │
│  OpenAPI REST clients   Zustand + AsyncStorage   Camera + Barcode   │
└────────┬───────────────────────┬──────────────────────┬─────────────┘
         │ REST /api/v1/*        │ REST /api/v1/mobile/* │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS API GATEWAY                               │
│                    apps/web/src/app/api/v1/                          │
│                                                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────┐  ┌────────────┐ │
│  │ /mobile/*   │  │ /schedule/*  │  │ /abdm/*   │  │ /auth/*    │ │
│  │ patients    │  │ events       │  │ consent   │  │ callback   │ │
│  │ tasks       │  │ slots        │  │ records   │  │ signup     │ │
│  │ alerts      │  │              │  │ audit     │  │            │ │
│  │ sync        │  │              │  │           │  │            │ │
│  │ push        │  │              │  │           │  │            │ │
│  │ upload      │  │              │  │           │  │            │ │
│  └──────┬──────┘  └──────┬───────┘  └─────┬─────┘  └─────┬──────┘ │
│         │                │                │               │        │
│  ┌──────┴────────────────┴────────────────┴───────────────┴──────┐ │
│  │              MIDDLEWARE (src/middleware/index.ts)              │ │
│  │  JWT Parse → Role Check → Tenant Extract → Correlation ID    │ │
│  │  Headers: X-User-ID, X-Tenant-ID, X-User-Role, X-Corr-ID   │ │
│  └──────────────────────────┬───────────────────────────────────┘ │
└─────────────────────────────┼───────────────────────────────────────┘
                              │ REST
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│              GO MODULAR MONOLITH (Encore.go v1.46.2)                │
│              services/backend/                                       │
│                                                                     │
│  ┌─────────┐ ┌──────────────┐ ┌─────────┐ ┌───────────┐           │
│  │  auth   │ │ appointments │ │ billing │ │ patients  │           │
│  │ JWT     │ │ scheduling   │ │ invoice │ │ CRUD      │           │
│  │ verify  │ │ recurrence   │ │ payment │ │ search    │           │
│  │ refresh │ │ conflicts    │ │ refund  │ │ history   │           │
│  │ revoke  │ │ availability │ │ claims  │ │ idempot.  │           │
│  └────┬────┘ └──────────────┘ └─────────┘ └───────────┘           │
│       │                                                             │
│  ┌────┴────┐ ┌───────────┐ ┌──────────┐ ┌────────────────┐        │
│  │  rbac   │ │ inventory │ │ reports  │ │     abdm       │        │
│  │ 6 roles │ │ stock     │ │ MIS      │ │ ABHA create    │        │
│  │ perms   │ │ tracking  │ │ finance  │ │ consent mgmt   │        │
│  └─────────┘ └───────────┘ └──────────┘ │ record fetch   │        │
│                                          │ callback       │        │
│  ┌─────────┐ ┌────────────┐ ┌────────┐ └────────────────┘        │
│  │ tenant  │ │observabil. │ │security│ ┌────────────────┐        │
│  │ isolate │ │ metrics    │ │ JWT    │ │     fhir       │        │
│  │ context │ │ logging    │ │ replay │ │ R4 mapper      │        │
│  │ RLS set │ │ corr. IDs  │ │ mask   │ │ bundles        │        │
│  └─────────┘ └────────────┘ └────────┘ └────────────────┘        │
│                                                                     │
│  Middleware Chain: Auth → Tenant → RBAC → Handler                   │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ SQL (Encore SDK)
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│              POSTGRESQL (Supabase)                                   │
│                                                                     │
│  Tables: patients, appointments, invoices, inventory, tasks,        │
│          audit_logs, consent_artifacts, documents, push_tokens,      │
│          wards, tenants                                              │
│                                                                     │
│  RLS: tenant_id = current_setting('app.current_tenant'::uuid)       │
│  Functions: set_tenant_context(), clear_tenant_context()             │
│  Migrations: supabase/migrations/ (20+ files)                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│              AI SERVICES (Python FastAPI) ⚠ STUB                    │
│              projects/feature-stack-migration/services/ai/           │
│                                                                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ triage   │ │ booking  │ │ billing  │ │ clinical │ │compliance││
│  │ agent    │ │ agent    │ │ agent    │ │ agent    │ │ agent    ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘│
│                                                                     │
│  Status: Scaffold only. Agno not installed. MCP servers missing.    │
│  See FIXES_NEEDED.md Priority 3 for implementation plan.            │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│              EXTERNAL SERVICES                                       │
│                                                                     │
│  Supabase Auth     Resend (Email)     WhatsApp Business API         │
│  JWT + GoTrue      Appointment         Appointment notifications    │
│                    reminders                                        │
│                                                                     │
│  Upstash Redis     Sentry             ABDM Gateway                  │
│  Rate limiting     Error tracking      India health data exchange   │
│  (REST API)        (optional)          ABHA + FHIR R4              │
│                                                                     │
│  ⚠ NOT YET: Retell AI (voice), DO Managed Redis, pgboss            │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│              INFRASTRUCTURE ⚠ MISLOCATED                            │
│              projects/feature-stack-migration/evidence/phase-06/     │
│              (Should be at infra/)                                   │
│                                                                     │
│  Terraform: DOKS cluster, networking, ingress, container registry   │
│  K8s: Namespaces, network policies, RBAC, resource quotas           │
│  Target: DigitalOcean BLR1 (Bangalore) — DPDP Act compliance       │
│  Docker: AI service Dockerfile exists                               │
│  ⚠ Missing: CI/CD (.github/workflows/), backend Dockerfile         │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│              SHARED PACKAGE                                          │
│              packages/shared/src/                                    │
│                                                                     │
│  TypeScript types (Patient, Appointment, etc.)                      │
│  Zod validators (createPatientSchema, etc.)                         │
│  Supabase client config                                             │
│  Used by: apps/web, apps/mobile-patient, apps/mobile-staff          │
└─────────────────────────────────────────────────────────────────────┘
```

## Monorepo Structure

```
khanect-omni-health/                        Bun workspace (⚠ target: Nx + pnpm)
│
├── apps/
│   ├── web/                                Next.js 16.1.6 hospital dashboard
│   │   ├── src/app/                        App Router (routes + API)
│   │   │   ├── (auth)/                       login, signup, reset
│   │   │   ├── (dashboard)/                  main dashboard routes
│   │   │   ├── (provider)/provider/          provider persona (5 pages)
│   │   │   ├── (fulfillment)/                fulfillment + inventory + queue
│   │   │   ├── (facilities)/                 facilities management (7 pages)
│   │   │   └── api/v1/                       API gateway → Go backend
│   │   │       ├── mobile/                     patient/staff mobile endpoints
│   │   │       ├── abdm/                       health data exchange
│   │   │       └── schedule/                   appointment scheduling
│   │   ├── src/features/                   Feature modules
│   │   │   ├── patients/                     21 files — patient management
│   │   │   ├── billing/                      invoices, transactions, revenue
│   │   │   ├── schedule/                     appointment UI
│   │   │   ├── fulfillment/                  Kanban board (920 lines)
│   │   │   ├── provider/                     clinical UI (901 lines)
│   │   │   ├── settings/                     profile, security, appearance
│   │   │   ├── auth/                         RBAC, tenant context, auth service
│   │   │   └── dashboard/                    stats, charts, overview
│   │   ├── src/components/                 Shared UI (button, card, dialog, etc.)
│   │   ├── src/lib/                        Core libraries
│   │   │   ├── api/                          REST client + OpenAPI domain clients
│   │   │   ├── auth/                         JWT, token manager, session
│   │   │   ├── abdm/                         ABDM adapter + FHIR mapper
│   │   │   ├── mobile/                       rate-limit, sync, upload
│   │   │   └── supabase/                     server + client Supabase init
│   │   └── src/middleware/                 Edge middleware (JWT, RBAC, tenant)
│   │
│   ├── mobile-patient/                     Expo SDK 54 patient app
│   │   ├── src/app/(tabs)/                   appointments, records, profile, messages
│   │   ├── src/app/booking.tsx               booking flow with validation
│   │   ├── src/lib/api/                      API client (346 lines, token refresh)
│   │   └── src/lib/auth/                     SecureStore token storage
│   │
│   └── mobile-staff/                       Expo SDK 54 staff app
│       ├── src/app/(tabs)/                   alerts, scan, tasks, schedule
│       ├── src/lib/api/                      API client (69 Encore endpoints)
│       └── src/lib/auth/                     SecureStore + auth client
│
├── packages/
│   └── shared/                             @khanect/shared
│       └── src/                              types, Zod validators, Supabase client
│
├── services/
│   └── backend/                            Go 1.22 + Encore.go v1.46.2
│       ├── encore.app                        {"id":"khanect-backend","lang":"go"}
│       ├── go.mod                            encore.dev + golang-jwt
│       ├── auth/                             JWT verify, refresh, revoke (⚠ stray .ts file)
│       ├── patients/                         CRUD, search, idempotency
│       ├── appointments/                     scheduling, recurrence, conflicts
│       ├── billing/                          invoices, payments, refunds, claims
│       ├── inventory/                        stock tracking, management
│       ├── reports/                          MIS dashboards, finance
│       ├── abdm/                             ABHA, consent, health records
│       ├── fhir/                             FHIR R4 mapper
│       ├── rbac/                             6 roles, permission matrix
│       ├── tenant/                           isolation middleware, RLS
│       ├── observability/                    metrics, logging, correlation
│       └── security/                         JWT config, replay protection
│
├── projects/
│   └── feature-stack-migration/            Migration project (30 phases)
│       ├── services/ai/                    ⚠ Python FastAPI AI service (should be at services/ai/)
│       │   ├── app/main.py                   FastAPI entry point
│       │   ├── agents/                       5 agents (stub — Agno not installed)
│       │   ├── tools/                        registry, safety (ICD-11 etc. missing)
│       │   └── Dockerfile                    production container
│       ├── evidence/phase-06/              ⚠ Infra code (should be at infra/)
│       │   ├── EVID-P06-terraform-*.tf       DOKS, networking, ingress, registry
│       │   └── EVID-P06-k8s-*.yaml          namespaces, network policies, RBAC
│       ├── phases/                           phase-01.md through phase-30.md
│       ├── evidence/                         294 evidence files
│       └── docs/                             TECH_STACK.md, closeout, runbooks
│
├── supabase/
│   └── migrations/                         20+ SQL migrations
│       ├── 006_core_schema_patients.sql      core tables
│       ├── 004_rls_policies.sql              tenant isolation
│       └── 20260228*_tenant_rls.sql          latest RLS policies
│
├── FIXES_NEEDED.md                         Gaps between target and actual
├── package.json                            Bun workspace root
├── bun-workspace.yaml                      workspace config
└── bun.lock                                lockfile
```

## Pattern Overview

**Overall:** Polyglot distributed architecture with three independent language stacks (TypeScript/React, Go/Encore, Python/FastAPI) connected via REST APIs and shared PostgreSQL/Supabase backend. Multi-tenant, role-based access control architecture with service-to-service communication and comprehensive audit logging.

**Key Characteristics:**
- **Three independent technology stacks** independently deployable (Next.js web, Expo mobile, Go modular monolith, Python AI services)
- **Multi-tenant isolation** enforced at database layer (RLS policies) and application middleware (tenant context)
- **API-first design** with Encore.dev for Go backend routing, Next.js API routes for TypeScript layer, FastAPI for Python
- **Token-based authentication** with JWT tokens generated by Supabase, verified by Go auth gateway, consumed by web/mobile clients
- **Role-based access control (RBAC)** with six roles: Admin, Provider, Staff, Patient, Guest, Unknown
- **Modular monolith** in Go with independent services: auth, patients, appointments, billing, inventory, reports, ABDM, RBAC, tenant, FHIR, observability, security
- **Shared types and utilities** via `@khanect/shared` workspace package used by web and mobile apps
- **Event-driven compliance** with audit logging at application layer

## Layers

**Frontend Layer (TypeScript/React):**
- Purpose: Web UI and client-side business logic
- Location: `apps/web/src/`
- Contains: Next.js App Router components, API clients, hooks, features (patients, schedule, billing, dashboard)
- Depends on: Supabase client, shared package, external APIs (Stripe for billing)
- Used by: End users (patients, staff, providers)

**Mobile Layer (TypeScript/React Native):**
- Purpose: Mobile applications for patients and staff
- Location: `apps/mobile-patient/`, `apps/mobile-staff/`
- Contains: Expo/React Native components, Zustand stores, API clients, local storage
- Depends on: Supabase client, shared package, native modules (async storage, biometric auth)
- Used by: Mobile users (patients, clinical staff)

**Shared Package (TypeScript):**
- Purpose: Centralized types, validators, constants, Supabase client initialization
- Location: `packages/shared/src/`
- Contains: TypeScript interfaces, validation schemas, environment loaders
- Depends on: Supabase SDK, Zod validators
- Used by: Web, mobile-patient, mobile-staff, backend integrations

**API Gateway Layer (Next.js):**
- Purpose: Server-side API route handlers that proxy to Go backend and Supabase
- Location: `apps/web/src/app/api/v1/`
- Contains: Route handlers for mobile APIs, ABDM, auth callbacks, health checks
- Depends on: Go backend (`services/backend`), Supabase, JWT token management
- Used by: Web frontend, mobile apps via REST API
- Routes: `/health`, `/live`, `/ready` (health checks), `/auth/callback` (OAuth), `/mobile/*` (mobile API), `/abdm/*` (health exchange), `/schedule/*` (appointments)

**Backend Service Layer (Go/Encore.dev):**
- Purpose: Core business logic, database access, inter-service orchestration
- Location: `services/backend/`
- Services:
  - **auth**: JWT token verification, refresh, revocation, token introspection (RFC 7662), service initialization
  - **patients**: Patient CRUD, search, medical history, idempotency, sensitive field tracking
  - **appointments**: Appointment scheduling, recurrence patterns, availability checking, conflict resolution
  - **billing**: Invoices, payments, refunds, insurance claims, payment processing
  - **inventory**: Medical inventory tracking, stock management, usage tracking
  - **reports**: Analytics and reporting endpoints, financial summaries
  - **abdm**: Indian health data exchange compliance (ABHA number handling, consent management, health record discovery/fetch)
  - **rbac**: Role definitions (6 roles), permission sets, permission checking
  - **tenant**: Tenant isolation, tenant context extraction from JWT, RLS enforcement
  - **fhir**: FHIR resource mapping, health record format transformation
  - **observability**: Metrics, structured logging, correlation ID tracking, alerts
  - **security**: JWT config, token validation, replay attack protection, sensitive data masking
- Depends on: PostgreSQL via Encore.dev SDK, `github.com/golang-jwt/jwt/v5` for token parsing
- Used by: Web API routes, mobile API gateway, external integrations
- Communication: RESTful via Encore routing (`:api` comments on functions)

**AI Service Layer (Python/FastAPI):**
- Purpose: Intelligent decision-making via domain-specific agents
- Location: `projects/feature-stack-migration/services/ai/`
- Contains: 5 agents - Triage (symptom analysis), Booking (appointment optimization), Billing (claim processing), Clinical (data analysis), Compliance (audit/consent)
- Depends on: LLM APIs (OpenAI/similar), medical knowledge bases, healthcare datasets
- Used by: Clinical decision support workflows, billing automation, compliance verification
- Not yet integrated with web/mobile (candidate for Phase 23)

**Database Layer (PostgreSQL via Supabase):**
- Purpose: Persistent data storage with row-level security
- Location: `supabase/migrations/`
- Contains: Tables with tenant isolation: patients, appointments, invoices, inventory, tasks, audit_logs, consent_artifacts, documents
- RLS Policies: All tenant-scoped tables use `tenant_id = current_setting('app.current_tenant'::uuid)` isolation
- Functions: `set_tenant_context(uuid)`, `clear_tenant_context()`, `get_current_tenant()` for session-level tenant control
- Used by: All backend services via Encore.dev database connection

**Infrastructure Layer (Terraform/Kubernetes):**
- Purpose: Cloud deployment and orchestration
- Location: `projects/feature-stack-migration/evidence/phase-06/`
- Contains: DigitalOcean Kubernetes (DOKS) cluster config, networking, container registry, ingress
- Deployment regions: BLR1 (Bangalore, India compliance with local data residency)
- Node pools: Staging (2-4 nodes, auto-scaling s-2vcpu-4gb), Production (configurable auto-scaling)
- Certificate management: DigitalOcean LoadBalancer with TLS termination

## Data Flow

**Authentication Flow:**

1. User logs in via Next.js login form (`apps/web/src/features/auth/`)
2. Supabase handles password verification, returns JWT access/refresh tokens
3. Client stores tokens in browser/mobile secure storage
4. For API requests:
   - Attach `Authorization: Bearer <token>` header
   - Go auth service (`services/backend/auth/api.go` VerifyToken) validates JWT signature
   - Returns claims (userID, tenantID, role, email) if valid
5. Token refresh (5-min buffer before expiry):
   - Client detects expiry via `isTokenExpiringSoon()` in `apps/web/src/lib/auth/jwt.ts`
   - Calls `RefreshAccessToken` endpoint with refresh token
   - Go backend validates refresh token via Supabase SDK
   - Returns new access token without user re-authentication
6. Token revocation on logout:
   - Client calls `RevokeToken` with refresh token
   - Go backend invalidates refresh token in Supabase
   - Client clears local tokens

**Patient Data Flow (Web → API → Database):**

1. Web app calls `createPatientsApi(apiClient).create(patientData)` from `apps/web/src/lib/api/clients/`
2. Lands on Next.js API route `apps/web/src/app/api/v1/mobile/patients/route.ts`
3. Route handler:
   - Extracts JWT token from `Authorization` header
   - Calls Go auth service to verify token and extract claims
   - Extracts tenant ID from `x-tenant-id` claim
   - Validates user has patient creation permission
4. Forwards request to Go backend `services/backend/patients/service.go` CreatePatient method
5. Go service:
   - Validates tenant context is present (from middleware)
   - Checks idempotency key for duplicate prevention
   - Validates patient data (name, phone, gender required)
   - Stores patient in PostgreSQL with `tenant_id` included
   - RLS policy enforces: row inserted only if tenant matches session variable
   - Writes audit log to `audit_logs` table with action, before/after values, user ID
6. Response returns to Next.js route, reformatted as JSON
7. Frontend receives patient with ID, timestamps, created metadata
8. React state updated via TanStack Query cache, UI reflects new patient

**Appointment Scheduling (Mobile → API → Backend → Database):**

1. Mobile patient app calls appointment API from Zustand store (`apps/mobile-patient/src/stores/`)
2. Hits Next.js API route `apps/web/src/app/api/v1/mobile/schedule/events/route.ts`
3. Next.js route:
   - Validates token, extracts tenant/user context
   - Validates user is patient or staff (via RBAC middleware)
4. Forwards to Go `services/backend/appointments/service.go`:
   - Extracts provider availability from appointments table
   - Generates time slots respecting provider schedule
   - Checks for conflicts with existing appointments
   - Applies recurrence rules if recurring appointment
   - Inserts appointment with idempotency key
   - Triggers notification job (scheduled task)
5. Database RLS: Row only visible to users in same tenant_id via policy
6. Mobile app receives appointment confirmation, updates local AsyncStorage cache
7. Mobile app syncs via delta-sync mechanism (`apps/web/src/lib/mobile/sync/delta-sync.ts`)

**ABDM/Health Data Exchange Flow (Compliance):**

1. Patient initiates consent request from web UI (`apps/web/src/app/api/v1/abdm/consent/request/route.ts`)
2. Request includes: ABHA number (India's unique health ID), consent scope, duration, purpose
3. Next.js API route validates token, extracts tenant context
4. Forwards to Go backend `services/backend/abdm/service.go`:
   - Validates patient ABHA number format
   - Creates consent record with scope (specific records or all), purpose (treatment/research)
   - Stores consent artifact in `consent_artifacts` table (RLS: tenant-scoped)
   - Registers consent with ABDM gateway (external REST API)
5. Health provider system calls `/abdm/health-records/discover` endpoint:
   - Provides ABHA number + consent ID
   - Go backend validates provider credentials
   - Queries patient's health records from `patients` table
   - Checks patient consent status and scope in `consent_artifacts`
   - Returns discoverable FHIR resources using `services/backend/fhir/mapper.go`
6. Provider calls `/abdm/health-records/fetch` with record reference:
   - Validates provider can access (consent check)
   - Retrieves record, transforms to FHIR format
   - Encrypts with patient's ABHA public key
7. Audit log records: consent request, consent approval, data access, fulfillment
8. Go observability service logs access metrics to monitoring

**Tenant Isolation Enforcement (Database → Go → API):**

1. Request arrives at Go backend with JWT containing `x-tenant-id` claim (set by Supabase)
2. `services/backend/tenant/middleware.go` TenantMiddleware runs:
   - Extracts tenant ID from auth context set by previous auth middleware
   - Sets PostgreSQL session variable: `SET app.current_tenant = 'tenant-uuid'`
3. All database queries transparently use RLS policy:
   - `WHERE tenant_id = current_setting('app.current_tenant'::uuid)`
4. Result: Patient from tenant A cannot query/update/delete data from tenant B (DB-level guarantee)
5. Audit logs include tenant_id to track data access, enable compliance reporting
6. Response includes `X-Tenant-ID` response header for debugging (contains only tenant's own ID)

**State Management (Client-Side):**
- Web: React Context via `SessionProvider` for auth state, TanStack Query for server state caching, React hooks for local state
- Mobile: Zustand stores (`apps/mobile-patient/src/stores/authStore.ts`) for reactive auth/user state, local AsyncStorage for persistence across app restarts
- Shared package: No client-state library included (each platform chooses own)

## Key Abstractions

**Service (Go):**
- Purpose: Encapsulates business logic, database access, validation, and orchestration
- Examples: `Service` type in `services/backend/patients/service.go`, `services/backend/appointments/service.go`
- Pattern: Receiver methods on `Service` struct with `db *sqldb.Database` dependency, tenant context validation
- Methods: Create, Get, Update, List, Delete operations with error handling and audit logging
- Example structure:
  ```go
  type Service struct {
    db *sqldb.Database
  }
  func (s *Service) CreatePatient(ctx context.Context, req *CreatePatientRequest) (*Patient, error) {
    tenantID, err := requireTenant(ctx)  // Extract tenant from auth context
    // ... validate, insert to DB, audit log
  }
  ```

**API Handler (Encore.dev):**
- Purpose: HTTP endpoint definition with routing and request/response marshaling
- Examples: `VerifyToken`, `CreatePatient`, `RefreshAccessToken` in Go service files
- Pattern: Functions with `//encore:api` directive comment for route definition
- Route comment syntax: `//encore:api method=POST path=/patients` (auto marshals JSON)
- Encore framework handles request parsing, response serialization, error marshaling to HTTP status codes

**Client API (TypeScript):**
- Purpose: Type-safe HTTP client factory for domain-specific APIs
- Examples: `createPatientsApi`, `createAuthApi` from `apps/web/src/lib/api/clients/`
- Pattern: Factory function returns interface with typed methods (list, get, create, update, delete)
- Response: Standardized `ApiResponse<T> | ApiError` from `apps/web/src/lib/api/types.ts`
- Example:
  ```typescript
  const api = createPatientsApi(httpClient);
  const result = await api.get(patientId);
  if (result.error) { /* handle error */ } else { /* use result.data */ }
  ```

**Repository (Go):**
- Purpose: Data access layer with parameterized queries to prevent SQL injection
- Examples: `abdm/repository.go` for consent artifacts, patient queries in `patients/service.go`
- Pattern: Methods for find/save/delete/list operations, SQL queries with $1, $2 placeholders
- Used by: Service layer to persist/retrieve entities without exposing SQL

**Middleware (Go):**
- Purpose: Cross-cutting concerns: authentication, RBAC, tenant isolation, observability
- Examples:
  - `services/backend/auth/middleware.go` VerifyToken - validates JWT and sets auth context
  - `services/backend/rbac/middleware.go` RBACMiddleware - checks role/permissions
  - `services/backend/tenant/middleware.go` TenantMiddleware - sets PostgreSQL session tenant
- Pattern: Encore middleware signature: `func(ctx Context, req Request) (Response, error)` wrapped in handler
- Applied: Globally via Encore routing or per-endpoint via `//encore:middleware` directives
- Chain order: Auth → Tenant → RBAC → Handler

**Mapper (TypeScript + Go):**
- Purpose: Transform domain models to/from API formats (especially FHIR for ABDM compliance)
- Examples:
  - `apps/web/src/lib/abdm/fhir-mapper.ts` (TS) - transforms patient data to FHIR Bundle
  - `services/backend/fhir/mapper.go` (Go) - maps DB rows to FHIR resources
- Pattern: Functions that take domain object, return formatted output
- Used for: FHIR resource generation, OpenAPI schema compliance, external API responses

**Store (Zustand/React Context):**
- Purpose: Reactive state management for UI components
- Examples:
  - `apps/mobile-patient/src/stores/authStore.ts` (Zustand) - auth/user/tenant state
  - React Context in web for modal state, sidebar state
- Pattern: Create store factory, subscribe components via hooks, publish events on state change
- Used by: UI components to read/write auth, user, tenant state without prop drilling

**API Client (TypeScript):**
- Purpose: HTTP client with automatic authentication, token refresh, error handling
- Examples: `apps/web/src/lib/api/client.ts` (main client), `apps/web/src/lib/auth/auth-fetch.ts` (low-level fetch wrapper)
- Pattern: Constructor takes config (base URL, token getter), methods for get/post/put/delete
- Features:
  - Injects `Authorization: Bearer <token>` header on all requests
  - Intercepts 401 responses, refreshes token, retries request
  - Marshals response to `ApiResponse<T>` with typed error handling
  - Logs correlation ID on errors for tracing

**Agent (Python):**
- Purpose: AI-driven decision-making for specific business domain (not yet deployed)
- Examples: TriageAgent (symptom analysis → triage level), BookingAgent (availability optimization)
- Pattern: Initialize with LLM client + system prompt, invoke with domain data
- Used by: Clinical workflows (future), billing automation (future), compliance checks (future)

## Entry Points

**Web Frontend:**
- Location: `apps/web/src/app/layout.tsx` (Next.js root layout)
- Triggers: Browser navigation to https://khanect-omni.health/
- Responsibilities: Load root layout, initialize Supabase client, render auth provider, dispatch auth state check, render dashboard or login

**Web API Routes:**
- Location: `apps/web/src/app/api/v1/` directory
- Triggers: Mobile apps and frontend making REST API calls to `/api/v1/*`
- Responsibilities: Extract/validate tenant/auth context from JWT, proxy requests to Go backend, handle response formatting/errors, return JSON

**Go Backend Entry Point:**
- Location: `services/backend/` (Encore.dev automatically routes based on package structure)
- Triggers: API requests from web API routes or external clients hitting `/backend/*`
- Responsibilities: Apply auth/RBAC/tenant middleware, validate JWT, extract tenant context, route to appropriate service, execute business logic

**Mobile App Entry:**
- Location: `apps/mobile-patient/src/app.tsx` or `app/_layout.tsx` (Expo Router root)
- Triggers: App launch on iOS/Android (native entry point)
- Responsibilities: Initialize Supabase client, check local AsyncStorage for auth token, render RootStack navigation or login screen

**Auth Callback (OAuth):**
- Location: `apps/web/src/app/auth/callback/route.ts` (Next.js API route)
- Triggers: Supabase OAuth provider redirects to this URL after user approves sign-in
- Responsibilities: Exchange auth code for JWT tokens, store in session/cookie, redirect to dashboard

**Health Checks (Kubernetes Probes):**
- Locations:
  - `apps/web/src/app/api/health/route.ts` - Comprehensive health status (dependencies checked)
  - `apps/web/src/app/api/live/route.ts` - Liveness probe (app running)
  - `apps/web/src/app/api/ready/route.ts` - Readiness probe (ready to accept traffic)
- Triggers: Kubernetes probes every 10 seconds during deployment and runtime
- Responsibilities: Check database connectivity, cache availability, return HTTP 200 if healthy, 503 if degraded

## Error Handling

**Strategy:** Layered error handling with correlation IDs for tracing across services, standardized error formats, and safe error messages for clients

**Patterns:**

1. **Go Backend Errors:**
   - Use `encore.dev/beta/errs` package with codes: Internal, InvalidArgument, PermissionDenied, NotFound, Unauthenticated, AlreadyExists, Unavailable
   - Return error directly from handler (Encore serializes to JSON with HTTP status code)
   - Example: `return nil, &errs.Error{Code: errs.NotFound, Message: "patient not found"}`
   - Internal errors logged with correlation ID but return generic message to client (security)

2. **TypeScript API Errors:**
   - Wrap in `ApiResponse<T>` with `error?: ApiError` field
   - ApiError structure: `{ code: string, message: string, details?: Record<string, any> }`
   - Client-side consumers check `if (response.error)` before accessing data
   - Example: `const result = await api.get(id); if (result.error) { /* show toast */ } else { /* use result.data */ }`
   - Validation errors include `details` with field-level errors

3. **Middleware Error Handling:**
   - Auth middleware: Returns 401 Unauthenticated if token missing/expired/invalid
   - RBAC middleware: Returns 403 Forbidden if role lacks required permission
   - Tenant middleware: Returns 403 Forbidden if tenant context missing/invalid
   - Error response includes correlation ID for tracing: `{"error": {"code": "Forbidden", "correlation_id": "..."}}`

4. **Database Errors:**
   - Go service catches `sql.ErrNoRows` → returns `errs.NotFound`
   - Catches constraint violations (unique, foreign key) → returns `errs.InvalidArgument` with field context
   - Logs unexpected errors with correlation ID, stack trace, query context (sanitized)
   - Wraps DB errors in service-level error to prevent SQL details leaking to client

5. **Audit Trail on Error:**
   - Security/auth middleware logs all unauthorized attempts: failed auth, permission denied, tenant mismatch
   - Log includes: correlation ID, user ID (masked), tenant ID, resource accessed, action attempted, timestamp
   - Enables compliance audit reports, security incident investigation

6. **Error Recovery:**
   - Network errors: Client implements exponential backoff with jitter (1s, 2s, 4s max)
   - Token refresh failure: Redirect to login page
   - Database unavailable: Return 503 Service Unavailable, Kubernetes will restart pod
   - Validation errors: Return 400 Bad Request with field errors, don't retry

## Cross-Cutting Concerns

**Logging:**
- Go: Structured logging using Encore's `rlog` package (Info, Error, Warning levels)
- TypeScript: console.log in browser (dev), structured logging to external service in production
- Correlation IDs: Generated per request in auth middleware via `uuid.New()`, passed to all downstream services in headers
- Sensitive fields: Email (first 3 chars), phone (last 4 digits), patient ID (first 8 chars) masked in logs
- Log aggregation: All logs include correlation ID, allowing cross-service request tracing

**Validation:**
- Go: Service methods call `.Validate()` on domain objects before database operations
  - `Patient.Validate()` checks required fields, email format, phone format
  - Returns domain-specific error (e.g., "first name is required")
- TypeScript: Zod schemas in `packages/shared/src/validators/` validate request bodies before API calls
  - `createPatientSchema = z.object({ firstName: z.string().min(1), ... })`
  - Client-side validation shows immediate feedback, server-side validation is authoritative
- API routes: Next.js route handlers use `parseRequest<T>(schema)` to validate incoming data before forwarding to Go backend

**Authentication:**
- Supabase handles user registration and password management (out of scope for backend code)
- JWT tokens issued by Supabase contain claims:
  - `sub` (subject): user UUID
  - `iss` (issuer): "https://default.supabase.co"
  - `aud` (audience): "authenticated"
  - `x-tenant-id`: custom claim with tenant UUID
  - `x-role`: custom claim with user role (admin, provider, staff, patient)
  - `x-user-id`: custom claim with user UUID (duplicate of sub for clarity)
  - `email`: user email address
  - `exp`, `iat`, `nbf`: standard expiry/issued-at/not-before timestamps
- Go auth service verifies token:
  - Fetches Supabase public key (cached, refreshed hourly)
  - Validates signature with RS256 algorithm
  - Checks expiry (current time < exp)
  - Checks audience and issuer
  - Returns claims if valid, error if invalid/expired

**Authorization (RBAC):**
- Roles defined in `services/backend/rbac/roles.go`:
  - Admin: Full system access, user management, tenant settings
  - Provider: Create/manage appointments, view patient records (own patients)
  - Staff: View/update appointments, inventory, check-in patients
  - Patient: View own appointments, request consent, view own health records
  - Guest: Read-only access to public clinic information
- Permissions matrix in `services/backend/rbac/permissions.go` defines which roles have which permissions
- RBAC middleware extracts role from JWT, injects into context
- Endpoint handlers call `RequireRole(RoleAdmin)` or `HasPermission(ctx, PermissionCreate)` to check access
- Example: `CreatePatient` endpoint requires `RequireStaff()` middleware

**Tenant Isolation:**
- Every table includes `tenant_id UUID NOT NULL` column (foreign key to tenants table)
- RLS policy on all tables: `CREATE POLICY tenant_isolation ON table_name USING (tenant_id = current_setting('app.current_tenant'::uuid))`
- Go middleware (tenant/middleware.go) sets tenant context:
  1. Extracts tenant ID from JWT `x-tenant-id` claim
  2. Validates tenant ID is a valid UUID
  3. Sets PostgreSQL session variable: `SET app.current_tenant = '<tenant-uuid>'` before queries
  4. Automatically filters all SELECT/UPDATE/DELETE by tenant
- Result: Queries from one tenant's session never return/modify another tenant's data (database-level guarantee)
- Bypass prevention: Application code cannot override RLS (enforced by PostgreSQL)

**Observability:**
- Correlation IDs:
  - Generated per request in auth middleware via UUID
  - Passed to all downstream services in `X-Correlation-ID` header
  - Logged in every log entry, enabling distributed tracing
- Metrics: Go services export Prometheus metrics via Encore:
  - Request count/latency by endpoint, method, status code
  - Database query count/latency
  - Auth token verify latency
- Alerts: Terraform configures alerts for:
  - Error rate > 5% on any endpoint
  - Latency p95 > 2s
  - Database connections approaching max
  - Pod restarts > 3 in 5 minutes
- Tracing: Not yet implemented; candidate for Jaeger/OpenTelemetry integration in Phase 24
- Monitoring dashboard: Grafana panels visualize metrics by service, endpoint, tenant

---

*Architecture analysis: 2026-02-28*
