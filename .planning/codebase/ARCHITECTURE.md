# Khanect OMNI Health - Architecture Document

> **Document Type:** Technical Architecture Reference  
> **Last Updated:** 2026-03-16  
> **Scope:** Full-stack multi-tenant hospital management platform

---

## Table of Contents

1. [Pattern Overview](#1-pattern-overview)
2. [Architecture Layers](#2-architecture-layers)
3. [Data Flows](#3-data-flows)
4. [Key Abstractions](#4-key-abstractions)
5. [Entry Points](#5-entry-points)
6. [Cross-Cutting Concerns](#6-cross-cutting-concerns)

---

## 1. Pattern Overview

### 1.1 System Architecture

Khanect OMNI Health is a **multi-tenant SaaS platform** designed for hospital management in India, specifically targeting 5-10 hospitals in Hyderabad. The architecture follows a **modular monolith** pattern with clear separation of concerns.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                      │
│  │   Web App    │  │Mobile Patient│  │ Mobile Staff │                      │
│  │  (Next.js)   │  │   (Expo)     │  │   (Expo)     │                      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                      │
└─────────┼─────────────────┼─────────────────┼──────────────────────────────┘
          │                 │                 │
          └─────────────────┼─────────────────┘
                            │ HTTPS/WebSocket
┌───────────────────────────▼─────────────────────────────────────────────────┐
│                          API GATEWAY                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Next.js API Routes                               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │   │
│  │  │  /api/trpc/* │  │ /api/ai/*    │  │ /api/health  │              │   │
│  │  │  (tRPC)      │  │ (AI Compat)  │  │  (Health)    │              │   │
│  │  └──────┬───────┘  └──────┬───────┘  └──────────────┘              │   │
│  └─────────┼─────────────────┼────────────────────────────────────────┘   │
└────────────┼─────────────────┼──────────────────────────────────────────────┘
             │                 │
             │                 └──────────────────────┐
             │                                        │
┌────────────▼────────────────────────────────────────▼──────────────────────┐
│                         SERVICE LAYER                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    Go Encore Backend (13 Services)                  │   │
│  │  ┌────────┬────────┬────────┬────────┬────────┬────────┬────────┐  │   │
│  │  │  auth  │ tenant │  rbac  │patients│appoint │ billing│inventory│  │   │
│  │  └────────┴────────┴────────┴────────┴────────┴────────┴────────┘  │   │
│  │  ┌────────┬────────┬────────┬────────┬────────┬────────┐            │   │
│  │  │ reports│  abdm  │  jobs  │observab│security│ agent  │            │   │
│  │  └────────┴────────┴────────┴────────┴────────┴────────┘            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼───────────────────────────────────────┐
│                          DATA LAYER                                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │   PostgreSQL    │  │     Redis       │  │   OpenFGA       │             │
│  │  (CloudNativePG)│  │  (In-cluster)   │  │  (Fine-grained  │             │
│  │   9 databases   │  │                 │  │   auth model)   │             │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Web Frontend | Next.js | 16.1.6 | React framework with App Router |
| Web UI | React | 19.2.4 | UI library |
| Mobile | Expo | 55.0.5 | React Native platform |
| Backend | Go | 1.24.1 | Service implementation |
| Backend Framework | Encore.go | 1.52.1 | Modular monolith framework |
| AI Runtime | Genkit | 1.4.0 | AI/ML orchestration |
| Database | PostgreSQL | 16 | Primary data store |
| Cache | Redis | 7.4 | Session & rate limiting |
| Auth | OpenFGA | - | Fine-grained authorization |
| Package Manager | pnpm | - | Monorepo package management |
| Build System | Nx | 22.5.4 | Task orchestration |

### 1.3 Monorepo Structure

The project uses **pnpm workspaces** with **Nx** for task orchestration:

- **Apps:** `apps/web`, `apps/mobile-patient`, `apps/mobile-staff`
- **Packages:** `packages/api-client`, `packages/shared`
- **Services:** `services/backend/*` (Go Encore services)

---

## 2. Architecture Layers

### 2.1 Presentation Layer

**Purpose:** User interface rendering and interaction handling

**Location:** 
- Web: `apps/web/src/app/` (Next.js App Router)
- Mobile: `apps/mobile-*/src/app/` (Expo Router)

**Contains:**
- Page components (`page.tsx`)
- Layout components (`layout.tsx`)
- React Native screens
- Client-side state management

**Key Files:**
| File | Purpose |
|------|---------|
| `apps/web/src/app/(dashboard)/layout.tsx` | Dashboard layout wrapper |
| `apps/web/src/app/(dashboard)/dashboard/page.tsx` | Main dashboard page |
| `apps/web/src/app/(auth)/login/page.tsx` | Authentication pages |
| `apps/web/src/app/page.tsx` | Landing/marketing page |

**Depends On:**
- API Layer (tRPC clients)
- Shared UI components
- Feature modules

**Used By:**
- End users (web browsers)
- Mobile app users (iOS/Android)

---

### 2.2 API Layer

**Purpose:** HTTP request handling, routing, and protocol translation

**Location:** `apps/web/src/server/trpc/`

**Contains:**
- tRPC router definitions
- Procedure implementations
- Input/output validation (Zod)
- API middleware

**Key Files:**
| File | Purpose |
|------|---------|
| `apps/web/src/server/trpc/trpc.ts` | tRPC initialization, procedures |
| `apps/web/src/server/trpc/context.ts` | Request context creation |
| `apps/web/src/server/trpc/router.ts` | Main router composition |
| `apps/web/src/server/trpc/routers/schedule.ts` | Schedule domain router |
| `apps/web/src/server/trpc/routers/mobile.ts` | Mobile API router |
| `apps/web/src/server/trpc/routers/abdm.ts` | ABDM integration router |
| `apps/web/src/server/trpc/routers/dashboard.ts` | Dashboard data router |

**Router Structure:**
```typescript
// apps/web/src/server/trpc/trpc.ts
export const publicProcedure = t.procedure
export const authedProcedure = publicProcedure.use(enforceAuthenticated)
export const tenantProcedure = authedProcedure.use(enforceTenantContext)
export function roleProcedure(roles: readonly string[])
```

**Depends On:**
- Service Layer (feature modules)
- Data Layer (Supabase clients)
- Auth Layer (OpenFGA helpers)

**Used By:**
- Presentation Layer (tRPC client hooks)
- Mobile apps (via tRPC contract)
- External AI agents (REST compatibility endpoints)

---

### 2.3 Service Layer

**Purpose:** Business logic implementation and domain operations

**Location:**
- Web: `apps/web/src/lib/`, `apps/web/src/features/`
- Backend: `services/backend/*`

**Web Feature Modules (`apps/web/src/features/`):**
| Module | Purpose | Key Files |
|--------|---------|-----------|
| `auth/` | Authentication flows | `hooks/useSignOut.ts`, `services/clientAuthService.ts` |
| `billing/` | Invoice & payments | `components/BillingPage.tsx`, `components/InvoiceTable.tsx` |
| `dashboard/` | Control tower UI | `components/DashboardPageClient.tsx`, `components/StatsBentoCards.tsx` |
| `patients/` | Patient management | `pages/PatientDetailsPageContent.tsx`, `components/clinical/` |
| `provider/` | Doctor interface | `components/PatientCardStack.tsx`, `components/TaskStream.tsx` |
| `schedule/` | Appointment scheduling | `components/SchedulePageContent.tsx`, `lib/scheduleApi.ts` |
| `settings/` | User preferences | `pages/SettingsPageContent.tsx`, `components/*Tab.tsx` |
| `statistics/` | Analytics & reports | `components/overview/`, `components/clinical/`, `components/financial/` |
| `facilities/` | Facilities mgmt | `components/JobStream.tsx`, `components/PriorityAlert.tsx` |
| `fulfillment/` | Service fulfillment | `components/KanbanBoard.tsx`, `lib/board-adapter.ts` |
| `documents/` | Document handling | `components/DocumentsPage.tsx` |

**Backend Services (`services/backend/`):**
| Service | Files | Purpose |
|---------|-------|---------|
| `agent/` | 22 Go files, 14 test files | AI orchestration & Genkit integration |
| `auth/` | `api.go`, `middleware.go`, `service.go` | JWT validation, authentication |
| `tenant/` | `context.go`, `middleware.go`, `repository.go` | Multi-tenant isolation |
| `rbac/` | `checker.go`, `middleware.go`, `permissions.go`, `roles.go` | Role-based access |
| `patients/` | `patient.go`, `service.go` | Patient domain logic |
| `appointments/` | `appointment.go`, `service.go` | Scheduling logic |
| `billing/` | `billing.go`, `service.go` | Invoice & payment logic |
| `inventory/` | `inventory.go`, `service.go` | Stock management |
| `reports/` | `reports.go`, `service.go` | Report generation |
| `abdm/` | `client.go`, `service.go`, `security.go` | ABDM (Ayushman Bharat) integration |
| `jobs/` | `api.go`, `worker.go`, `repository.go`, `agent_adapter.go` | Async job processing |
| `security/` | `jwt/`, `redis_client.go` | Security utilities |
| `observability/` | `auth/`, `logging.go`, `metrics.go` | Monitoring & alerting |

**Depends On:**
- Data Layer (database clients)
- Auth Layer (permission checks)

**Used By:**
- API Layer (tRPC routers)
- AI Agent (via adapter pattern)

---

### 2.4 Data Layer

**Purpose:** Data persistence, retrieval, and access control

**Location:**
- Web: `apps/web/src/lib/supabase/`
- Backend: Service-specific repositories
- Shared: `supabase/migrations/`

**Key Files:**
| File | Purpose |
|------|---------|
| `apps/web/src/lib/supabase/client.ts` | Browser Supabase client |
| `apps/web/src/lib/supabase/server.ts` | Server-side Supabase client |
| `apps/web/src/lib/supabase/service-role.ts` | Admin operations client |
| `packages/shared/src/supabase/client.ts` | Shared Supabase utilities |

**Database Architecture:**
- **CloudNativePG** in-cluster on DOKS BLR1
- **9 databases:** agent, abdm, appointments, auth, billing, inventory, jobs, patients, reports, supabase_web
- **Shared migrations:** `supabase/migrations/` (28+ migrations)
- **Per-service migrations:** `services/backend/*/migrations/`

**Row Level Security (RLS):**
All tables enforce tenant isolation via PostgreSQL RLS policies:
```sql
CREATE POLICY tenant_isolation ON patients
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
```

**Depends On:**
- PostgreSQL (CloudNativePG)
- Redis (session/cache)

**Used By:**
- Service Layer (repositories)
- Auth Layer (user/tenant lookups)

---

### 2.5 Auth Layer

**Purpose:** Identity verification and authorization enforcement

**Location:**
- Web: `apps/web/src/lib/auth/`, `apps/web/src/middleware/`
- Backend: `services/backend/auth/`, `services/backend/rbac/`, `services/backend/tenant/`
- Config: `config/openfga/`

**Key Files:**
| File | Purpose |
|------|---------|
| `apps/web/src/middleware/index.ts` | Next.js auth middleware (516 lines) |
| `apps/web/src/lib/auth/openfga.ts` | OpenFGA `authorizeAccess()` helper |
| `apps/web/src/lib/auth/role-capabilities.ts` | Role-to-capability mapping |
| `apps/web/src/lib/auth/token-manager.ts` | JWT token handling |
| `apps/web/src/lib/auth/session-provider.tsx` | React auth context |
| `services/backend/auth/middleware.go` | Go JWT middleware |
| `services/backend/rbac/permissions.go` | RBAC permission definitions |
| `config/openfga/authorization-model.fga` | OpenFGA authorization model |

**Three-Layer Auth System:**

1. **Supabase Auth (Identity):** JWT issuance with custom claims
2. **OpenFGA (Fine-grained):** Relationship-based authorization
3. **RBAC (Application):** Role capability checks

**OpenFGA Model Types:**
```
type user
type tenant
  relations: member, admin, provider, receptionist, fulfillment, patient
type patient
  relations: tenant, self_user, assigned_provider, can_read, can_edit_clinical
type appointment
  relations: tenant, patient, assigned_provider, can_update
```

**Depends On:**
- Data Layer (user/tenant lookups)
- OpenFGA API

**Used By:**
- All layers for permission checks

---

## 3. Data Flows

### 3.1 Web Request Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Browser │────▶│  Traefik │────▶│ Next.js  │────▶│  tRPC    │────▶│ Service  │
│          │     │  (VPS)   │     │  App     │     │  Router  │     │  Layer   │
└──────────┘     └──────────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
                                       │                │                │
                                       ▼                ▼                ▼
                                  ┌──────────┐     ┌──────────┐     ┌──────────┐
                                  │Middleware│     │  Context │     │ Supabase │
                                  │   Auth   │     │  Create  │     │   Query  │
                                  └──────────┘     └──────────┘     └──────────┘
```

**Step-by-Step:**

1. **Browser Request:** User navigates to `/dashboard` or calls API
2. **Traefik Routing:** Reverse proxy routes to Next.js container (port 3000)
3. **Middleware Auth (`apps/web/src/middleware/index.ts`):**
   - Validates JWT from cookie/header
   - Checks role-based route access
   - Injects `X-Tenant-ID`, `X-User-ID`, `X-Correlation-ID` headers
4. **Next.js Routing:** App Router directs to page or API route
5. **tRPC Router (`apps/web/src/server/trpc/[trpc]/route.ts`):**
   - Creates context via `createTrpcContext()`
   - Extracts `userId`, `tenantId`, `role`, `patientId`
6. **Procedure Execution:**
   - Validates input with Zod schemas
   - Calls `authorizeAccess()` for OpenFGA checks
   - Invokes service layer functions
7. **Service Layer:**
   - Applies business logic
   - Queries Supabase with RLS
8. **Response:** JSON response → tRPC → Client

---

### 3.2 Mobile Request Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│   App    │────▶│  tRPC    │────▶│ Next.js  │────▶│  tRPC    │────▶│ Backend  │
│ (Expo)   │     │ Contract │     │  API     │     │  Router  │     │ Services │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
```

**Step-by-Step:**

1. **Mobile App:** Expo app calls tRPC procedure via shared contract
2. **tRPC Contract (`packages/api-client/src/mobile-contract.ts`):**
   - Type-safe API definitions
   - Shared between mobile and web
3. **Next.js API:** `/api/trpc/*` handles request
4. **Mobile Router (`apps/web/src/server/trpc/routers/mobile.ts`):**
   - Mobile-specific procedures
   - Optimized for app usage patterns
5. **Backend Integration:** Calls Go services for heavy operations

---

### 3.3 AI Request Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Retell  │────▶│  Agent   │────▶│  Triage  │────▶│   Go     │────▶│ Service  │
│  Voice   │     │   API    │     │  Router  │     │  Genkit  │     │ Adapters │
└──────────┘     └────┬─────┘     └──────────┘     └──────────┘     └────┬─────┘
                      │                                                   │
                      ▼                                                   ▼
               ┌──────────┐                                         ┌──────────┐
               │  Safety  │                                         │appointments│
               │  Check   │                                         │ patients  │
               └──────────┘                                         │   jobs    │
                                                                    └──────────┘
```

**Step-by-Step:**

1. **Incoming Request:** Retell voice gateway or direct HTTP to `/api/ai/*`
2. **Agent API (`services/backend/agent/api.go`):**
   - `QueryAgent()` - Synchronous queries
   - `QueryAgentStream()` - Streaming responses
   - Identity resolution via `resolveIdentity()`
3. **Safety Check (`services/backend/agent/safety.go`):**
   - `DetectSensitiveContent()` - PII detection
   - `SanitizeInput()` - Input validation
4. **Triage Router (`services/backend/agent/triage.go`):**
   - Intent classification
   - Agent selection (triage, booking, clinical)
5. **Genkit Runtime (`services/backend/agent/genkit.go`):**
   - Model selection (deterministic fallback if AI unavailable)
   - Prompt construction
6. **Tool Execution (`services/backend/agent/tools.go`):**
   - Tool catalog lookup
   - Permission validation
7. **Service Adapter (`services/backend/jobs/agent_adapter.go`):**
   - `appointmentAdapter.GetSlots()`
   - `appointmentAdapter.Create()`
   - Tenant-scoped database calls
8. **Response Aggregation:** Results compiled and returned

---

### 3.4 Auth Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│   User   │────▶│  GoTrue  │────▶│   JWT    │────▶│Middleware│────▶│ OpenFGA  │
│  Login   │     │ (Supabase)│     │  Token   │     │  Check   │     │  Check   │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └────┬─────┘
                                                                          │
                                                                          ▼
                                                                   ┌──────────┐
                                                                   │ Resource │
                                                                   │  Access  │
                                                                   └──────────┘
```

**Step-by-Step:**

1. **User Login:** Credentials → Supabase GoTrue
2. **JWT Issuance:** Token with claims:
   - `sub` - User ID
   - `app_metadata.tenant_id` - Tenant ID
   - `app_metadata.role` - User role
3. **Token Validation:**
   - Next.js middleware parses JWT
   - Go backend `auth/middleware.go` validates signature
4. **Context Creation:**
   - `userId`, `tenantId`, `role` extracted
   - Headers injected for downstream services
5. **OpenFGA Check (`authorizeAccess()`):**
   - Maps action to tuple (user, relation, object)
   - Builds contextual tuples for role/patient relationships
   - Calls OpenFGA Check API
6. **Enforcement Modes:**
   - `disabled` - Skip checks, allow all
   - `shadow` - Log denials but allow
   - `enforce` - Strict enforcement

---

## 4. Key Abstractions

### 4.1 UniversalLayout

**Purpose:** Single source of truth for all persona-based dashboard layouts

**Location:** `apps/web/src/components/shared/layout/UniversalLayout.tsx`

**Features:**
- Enforces 16px (`p-4`) padding standard across all personas
- Persona-specific sidebar selection
- Right sidebar visibility per persona
- Consistent scroll behavior

**Usage:**
```tsx
import { UniversalLayout } from '@/components/shared/layout'

export default function Page() {
  return (
    <UniversalLayout persona="admin">  {/* or 'provider', 'facilities', 'fulfillment' */}
      <YourContent />
    </UniversalLayout>
  )
}
```

**Personas:**
| Persona | Sidebar | Right Sidebar | Use Case |
|---------|---------|---------------|----------|
| `admin` | AdminSidebar | None | Hospital administrators |
| `provider` | ProviderSidebar | ProviderRightSidebar | Doctors/nurses |
| `facilities` | FacilitiesSidebar | None | Facilities staff |
| `fulfillment` | FulfillmentSidebar | None | Service fulfillment |

---

### 4.2 tRPC Context

**Purpose:** Request-scoped context for all tRPC procedures

**Location:** `apps/web/src/server/trpc/context.ts`

**Interface:**
```typescript
export interface TrpcContext {
  req: Request
  headers: Headers
  origin: string
  supabase: SupabaseServerClient
  authSource: 'bearer' | 'cookie' | 'none'
  userId: string | null
  tenantId: string | null
  role: string | null
  patientId: string | null
}
```

**Creation Flow:**
1. Extract Supabase session
2. Query `users` table for tenant/role/patient_id
3. Resolve effective role (handles role_override)
4. Inject headers for backend propagation
5. Return populated context

**Usage in Procedures:**
```typescript
export const createAppointment = tenantProcedure
  .input(createAppointmentSchema)
  .mutation(async ({ ctx, input }) => {
    // ctx.userId, ctx.tenantId, ctx.role available
  })
```

---

### 4.3 authorizeAccess()

**Purpose:** OpenFGA authorization helper with shadow mode support

**Location:** `apps/web/src/lib/auth/openfga.ts`

**Interface:**
```typescript
export interface AuthorizationInput {
  action: AuthorizationAction
  userId: string
  tenantId: string
  role?: string | null
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
  isAssignedProvider?: boolean
}

export async function authorizeAccess(
  input: AuthorizationInput
): Promise<AuthorizationDecision>
```

**Actions:**
- `patient.read`, `patient.register`, `patient.edit_profile`, `patient.edit_clinical`
- `appointment.book`, `appointment.update`
- `report.upload`, `scan.lookup`

**Decision:**
```typescript
interface AuthorizationDecision {
  allowed: boolean
  mode: 'disabled' | 'shadow' | 'enforce'
  source: 'openfga' | 'fallback'
  reason?: string
}
```

---

### 4.4 SafeMessage Pattern

**Purpose:** User-friendly error messages with PII masking

**Location:** `apps/web/src/lib/errors/messages.ts`

**Features:**
- Backend error code mapping (`AUTH_001` → friendly message)
- HTTP status code mapping
- PII masking (emails, phones, SSNs, API keys)
- Localization structure
- Error severity configuration

**Key Functions:**
```typescript
export function getErrorMessageForCode(code: string): string
export function maskPII(text: string): string
export function createAppError(error: unknown, overrides?: Partial<AppError>): AppError
```

**Error Categories:**
- `api` - Connection errors
- `auth` - Authentication failures
- `validation` - Input validation
- `business` - Business rule violations
- `timeout` - Request timeouts
- `unknown` - Unclassified errors

---

### 4.5 Agent Adapters (Go)

**Purpose:** Bridge between AI agent layer and business services

**Location:** `services/backend/*/agent_adapter.go`

**Implemented Adapters:**
| Adapter | Location | Methods |
|---------|----------|---------|
| Jobs | `services/backend/jobs/agent_adapter.go` | Async job creation, notifications |
| Appointments | `services/backend/appointments/` | `GetSlots`, `Create`, `Cancel`, `Reschedule` |
| Patients | `services/backend/patients/` | Patient lookup, history |
| Billing | `services/backend/billing/` | Invoice queries |

**Pattern:**
```go
// Each adapter validates tenant_id independently
func (a *AppointmentAdapter) GetSlots(ctx context.Context, req *SlotsRequest) ([]Slot, error) {
    // Validate tenant isolation
    // Call service methods
    // Return domain-specific types
}
```

**Agent Tools:**
- `triage.Assess()` - Symptom assessment
- `booking.GetSlots()` - Available appointments
- `booking.Create()` - Book appointment
- `deep_work.Start()` - Async job creation

---

### 4.6 Config System with Feature Flags

**Purpose:** Centralized, runtime-configurable settings

**Location:** `apps/web/src/config/index.ts`

**Configuration Categories:**

1. **APP_CONFIG:**
   - `features.analytics`, `features.aiAssistant`
   - `api.timeout`, `api.retryAttempts`
   - `auth.sessionTimeout`
   - `compliance.dpdpEnabled`

2. **UI_CONFIG:**
   - `layout.sidebar.expandedWidth` (200px)
   - `layout.content.padding` (16px)
   - `zIndex.modal` (500)
   - `animation.fast` (150ms)

3. **THEME_CONFIG:**
   - `colorThemes` - emerald, sky, teal
   - `defaultMode` - system
   - `radius` - border radius scale

4. **NAV_CONFIG:**
   - Persona route definitions
   - Default routes per persona

**Feature Flags:**
```typescript
features: {
  timeline: {
    useRealData: process.env.NEXT_PUBLIC_FEATURE_TIMELINE_REAL_DATA === 'true',
  },
}
```

---

## 5. Entry Points

### 5.1 Web Application Entry Points

| Entry Point | Location | Triggers | Responsibilities |
|-------------|----------|----------|------------------|
| **Root Layout** | `apps/web/src/app/layout.tsx` | All page loads | Providers, fonts, metadata, global styles |
| **Landing Page** | `apps/web/src/app/page.tsx` | `GET /` | Marketing content, CTAs |
| **Dashboard Layout** | `apps/web/src/app/(dashboard)/layout.tsx` | `/dashboard/*` | Auth wrapper, UniversalLayout injection |
| **Login Page** | `apps/web/src/app/(auth)/login/page.tsx` | `/login` | Authentication form |
| **tRPC API** | `apps/web/src/app/api/trpc/[trpc]/route.ts` | `/api/trpc/*` | tRPC request handler |
| **AI API** | `apps/web/src/app/api/ai/chat/route.ts` | `/api/ai/chat` | AI chat endpoint |
| **Health Check** | `apps/web/src/app/api/health/route.ts` | `/api/health` | Liveness probe |

### 5.2 Backend Service Entry Points

| Service | Entry Point | Triggers | Responsibilities |
|---------|-------------|----------|------------------|
| **Agent API** | `services/backend/agent/api.go` | `/api/ai/*` | AI orchestration endpoints |
| **Auth Handler** | `services/backend/auth/api.go` | Encore auth | JWT validation |
| **Appointments** | `services/backend/appointments/service.go` | Internal calls | Scheduling logic |
| **Patients** | `services/backend/patients/service.go` | Internal calls | Patient CRUD |
| **Jobs Worker** | `services/backend/jobs/worker.go` | Background | Async job processing |

### 5.3 Mobile Application Entry Points

| App | Entry Point | Purpose |
|-----|-------------|---------|
| **mobile-patient** | `apps/mobile-patient/src/app/index.tsx` | Patient-facing mobile app |
| **mobile-staff** | `apps/mobile-staff/src/app/index.tsx` | Staff-facing mobile app |

---

## 6. Cross-Cutting Concerns

### 6.1 Tenant Isolation

**Mechanism:** Multi-layered approach

1. **RLS (Row Level Security):**
   - PostgreSQL policies on all tables
   - `tenant_id` column on every record
   - `current_setting('app.current_tenant')` enforcement

2. **Middleware Enforcement (`apps/web/src/middleware/index.ts`):**
   - Extracts `tenant_id` from JWT
   - Injects `X-Tenant-ID` header
   - Validates tenant access

3. **Backend Validation (`services/backend/tenant/middleware.go`):**
   - Re-validates tenant context
   - Sets database session variable

4. **Repository Pattern:**
   - All queries include `WHERE tenant_id = ?`
   - Service layer validates tenant match

---

### 6.2 Correlation IDs

**Purpose:** Request tracing across services

**Location:** `apps/web/src/lib/errors/correlation.ts`

**Flow:**
1. Middleware generates `X-Correlation-ID` (or uses incoming)
2. Header propagated to all downstream calls
3. Included in all error responses
4. Logged with every request

**Format:**
```typescript
`${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`
// Example: "lxtg3z2h-9k2m8p4q5r"
```

---

### 6.3 Error Boundaries

**Location:** `apps/web/src/lib/errors/boundary.tsx`

**Features:**
- React error boundaries for component crashes
- Safe error rendering (no PII exposure)
- Recovery options (retry, reload)
- Correlation ID display for support

**Usage:**
```tsx
<ErrorBoundary fallback={<ErrorFallback />}>
  <YourComponent />
</ErrorBoundary>
```

---

### 6.4 Feature Flags

**Location:** `apps/web/src/lib/features/feature-flags.tsx`

**Implementation:**
- Environment variable-based
- Runtime evaluation
- Component-level gating

**Example:**
```typescript
const features = {
  timelineRealData: process.env.NEXT_PUBLIC_FEATURE_TIMELINE_REAL_DATA === 'true',
  aiAssistant: false, // Controlled rollout
}
```

---

### 6.5 Observability

**Components:**

| Component | Location | Purpose |
|-----------|----------|---------|
| **API Telemetry** | `apps/web/src/lib/observability/api-telemetry.ts` | Request/response logging |
| **Auth Observability** | `apps/web/src/lib/auth/openfga-observability.ts` | OpenFGA decision logging |
| **Backend Metrics** | `services/backend/observability/metrics.go` | Service metrics |
| **Backend Alerts** | `services/backend/observability/auth/alerts.go` | Security alerting |

**Metrics Collected:**
- Request latency
- Error rates
- Auth failure patterns
- OpenFGA decision latency

---

## Appendix A: File Count Summary

| Category | Count | Location |
|----------|-------|----------|
| Web TypeScript files | 145+ | `apps/web/src/**/*.ts` |
| Web TSX files | 233+ | `apps/web/src/**/*.tsx` |
| Go backend files | 113+ | `services/backend/**/*.go` |
| Test files | 39 web files + Go tests | Various |
| Supabase migrations | 28+ | `supabase/migrations/` |

---

## Appendix B: Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| next | 16.1.6 | Web framework |
| react | 19.2.4 | UI library |
| @trpc/server | ^11.12.0 | API layer |
| @supabase/supabase-js | ^2.99.0 | Database client |
| encore.dev | v1.52.1 | Go backend framework |
| genkit | 1.4.0 | AI runtime |
| tailwindcss | v4 | Styling |
| zod | ^3.24.2 | Validation |

---

*Document generated by GSD Codebase Mapper - Architecture Focus*
