# ARCHITECTURE.md - Khanect OMNI System Architecture

> **System Design Document** — Architecture patterns, layers, data flows, and key abstractions.
> Last updated: 2026-03-18

---

## 1. Overview

Khanect OMNI is a multi-tenant hospital management platform serving 5-10 hospitals in Hyderabad, India. The architecture follows a **modular monolith** pattern with clear separation of concerns across multiple technology stacks.

### 1.1 Core Principles

| Principle | Implementation |
|-----------|---------------|
| **Multi-tenancy** | Hospital-level RLS isolation via PostgreSQL |
| **Zero-trust security** | JWT validation + OpenFGA fine-grained authorization |
| **Compliance-first** | DPDP Act 2023 — all patient data in India (BLR1) |
| **Type safety** | End-to-end TypeScript + Zod schemas + Go static types |
| **API-first** | tRPC for internal, REST compatibility for AI/voice endpoints |

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├─────────────────┬─────────────────┬─────────────────┬───────────────────────┤
│   Web Dashboard │  Patient Mobile │   Staff Mobile  │    External APIs      │
│   (Next.js 16)  │   (Expo 55)     │   (Expo 55)     │    (ABDM/FHIR)        │
└────────┬────────┴────────┬────────┴────────┬────────┴───────────┬───────────┘
         │                 │                 │                    │
         └─────────────────┴────────┬────────┴────────────────────┘
                                    │
                    ┌───────────────▼────────────────┐
                    │      Next.js API Routes        │
                    │    /api/trpc/*  /api/ai/*      │
                    └───────────────┬────────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         │                          │                          │
┌────────▼─────────┐    ┌───────────▼────────────┐   ┌────────▼─────────┐
│   tRPC Routers   │    │   AI/Voice Gateway     │   │  ABDM Adapter    │
│  (apps/web/src)  │    │  (Go agent service)    │   │  (lib/abdm/)     │
└────────┬─────────┘    └───────────┬────────────┘   └────────┬─────────┘
         │                          │                         │
         │              ┌───────────▼────────────┐            │
         │              │   LiveKit WebRTC       │            │
         │              │   Voice Pipeline       │            │
         │              └───────────┬────────────┘            │
         │                          │                         │
         └──────────────────────────┼─────────────────────────┘
                                    │
┌───────────────────────────────────▼───────────────────────────────────────┐
│                         BACKEND LAYER (Go + Encore)                        │
│  ┌─────────┬─────────┬─────────┬─────────┬─────────┬──────────────────┐  │
│  │  Auth   │ Tenant  │ Patients│Appts    │ Billing │      Agent       │  │
│  │ Service │ Service │ Service │Service  │ Service │     Service      │  │
│  └────┬────┴────┬────┴────┬────┴────┬────┴────┬────┴────────┬─────────┘  │
│       │         │         │         │         │             │            │
│       └─────────┴─────────┴────┬────┴─────────┴─────────────┘            │
│                                │                                         │
│                    ┌───────────▼────────────┐                             │
│                    │   Encore.go Runtime    │                             │
│                    │ (RPC, Tracing, Secrets)│                             │
│                    └───────────┬────────────┘                             │
└────────────────────────────────┼─────────────────────────────────────────┘
                                 │
┌────────────────────────────────▼─────────────────────────────────────────┐
│                           DATA LAYER                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  PostgreSQL  │  │    Redis     │  │  OpenFGA     │  │   LiveKit    │  │
│  │  (CNPG 16)   │  │  (in-cluster)│  │  (pending)   │  │    Cloud     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 3. System Layers

### 3.1 Web Layer (Next.js 16)

**Location:** `apps/web/src/`

| Component | Purpose | Key Files |
|-----------|---------|-----------|
| **App Router** | File-based routing with layouts | `app/(dashboard)/`, `app/(provider)/`, `app/(facilities)/`, `app/(fulfillment)/` |
| **API Routes** | tRPC handler + AI compatibility | `app/api/trpc/[trpc]/route.ts`, `app/api/ai/chat/route.ts` |
| **Middleware** | JWT parsing, tenant headers | `middleware/index.ts` |
| **Edge Runtime** | Auth at the edge | `app/auth/callback/route.ts` |

**Route Groups (Persona-based):**

| Route Group | Persona | Layout |
|-------------|---------|--------|
| `(dashboard)` | Admin | `UniversalLayout persona="admin"` |
| `(provider)` | Doctors/Nurses | `UniversalLayout persona="provider"` |
| `(facilities)` | Facilities staff | `UniversalLayout persona="facilities"` |
| `(fulfillment)` | Lab/Pharmacy | `UniversalLayout persona="fulfillment"` |
| `(platform)` | Super Admin | `PlatformLayout` — dedicated sidebar, no tenant switcher |
| `(auth)` | Unauthenticated | Minimal layout |

### 3.2 tRPC Layer

**Location:** `apps/web/src/server/trpc/`

```
Request → tRPC Handler → Context Factory → Procedure Pipeline → Service Module
                              ↓
                    ┌────────┴────────┐
                    ↓                 ↓
              JWT Decode      Tenant Resolution
              Supabase Auth   Role Resolution
```

**Procedure Types:**

```typescript
// Public - no auth required
publicProcedure

// Authenticated - must have valid JWT
authedProcedure

// Tenant-scoped - must have tenant context
tenantProcedure

// Role-gated - specific role required
roleProcedure(['admin', 'provider'])
```

**Router Composition:**

| Router | Domain | File |
|--------|--------|------|
| `dashboard` | Control tower, analytics | `routers/dashboard.ts` |
| `schedule` | Appointments, calendar | `routers/schedule.ts` |
| `mobile` | Mobile app contract | `routers/mobile.ts` |
| `abdm` | Health data exchange | `routers/abdm.ts` |

### 3.3 Service Layer (lib/)

**Location:** `apps/web/src/lib/`

Service modules encapsulate business logic and external integrations:

| Module | Purpose | Key Exports |
|--------|---------|-------------|
| `auth/` | Authentication & OpenFGA | `authorizeAccess()`, `useAuth()`, token manager |
| `schedule/` | Appointment logic | `ScheduleService`, mappers, authorization |
| `supabase/` | Database clients | `createClient()` (server/browser/service-role) |
| `trpc/` | Client setup | `api` client, React provider |
| `errors/` | Error handling | `SafeMessage`, error boundaries, correlation IDs |
| `mobile/` | Mobile backend | Sync, upload, task services |
| `abdm/` | Health exchange | FHIR mapper, ABDM adapter |
| `compliance/` | Audit & consent | `AuditLogger`, `ConsentManager` |
| `observability/` | Telemetry | API telemetry, logging |
| `redis/` | Caching | Redis client |
| `config/` | Environment | `env.ts` with validation |
| `features/` | Feature flags | `FeatureFlagPanel`, i18n |

### 3.4 Feature Layer

**Location:** `apps/web/src/features/`

Feature-based organization following **Clean Architecture** principles:

```
features/{domain}/
├── components/        # React components (UI layer)
│   └── __tests__/     # Component tests
├── pages/             # Page-level components
├── hooks/             # React hooks
├── lib/               # Domain logic (pure functions)
├── services/          # External service calls
├── types/             # TypeScript types
└── index.ts           # Public API
```

| Feature | Domain | Components |
|---------|--------|------------|
| `auth/` | Login, signup, RBAC | `TenantContext`, auth hooks |
| `billing/` | Invoices, payments | `BillingPage`, `InvoiceTable` |
| `dashboard/` | Control tower | `DashboardPageClient`, `StatsCards`, `Timeline` |
| `documents/` | File management | `DocumentsPage` |
| `facilities/` | Facilities mgmt | `JobStream`, `PriorityAlert` |
| `fulfillment/` | Lab/pharmacy | `KanbanBoard`, `ServiceQueue` |
| `patients/` | Patient records | `PatientDetailsPageContent`, clinical charts |
| `provider/` | Provider view | `PatientCardStack`, `TaskStream` |
| `schedule/` | Calendar | `SchedulePageContent`, timeline views |
| `settings/` | User preferences | `SettingsTabs`, `AppearanceTab` |
| `staff/` | Staff management | `StaffPageContent` |
| `statistics/` | Analytics | Multi-tab analytics with charts |

### 3.5 Backend Layer (Go + Encore)

**Location:** `services/backend/`

Encore.go provides:
- Service discovery and RPC
- Secret management
- Distributed tracing
- Infrastructure provisioning

**Service Structure:**

```
services/backend/
├── {service}/
│   ├── service.go           # Service definition + API methods
│   ├── *.go                 # Domain logic
│   ├── *_test.go            # Unit tests
│   ├── migrations/          # Database migrations
│   │   ├── {NNN}_{name}.up.sql
│   │   └── {NNN}_{name}.down.sql
│   └── encore.gen.go        # Generated (gitignored)
```

| Service | Responsibility | Key Files |
|---------|---------------|-----------|
| `auth/` | JWT validation, session mgmt | `verifier.go`, `middleware.go` |
| `tenant/` | Multi-tenancy, isolation | `context.go`, `middleware.go` |
| `rbac/` | Role-based permissions | `checker.go`, `permissions.go` |
| `patients/` | Patient CRUD | `patient.go`, `service.go` |
| `appointments/` | Scheduling | `appointment.go`, `booking.go` |
| `billing/` | Payments, invoices | `billing.go` |
| `inventory/` | Stock management | `inventory.go` |
| `jobs/` | Background jobs | `worker.go`, `agent_adapter.go` |
| `abdm/` | Health data exchange | `client.go`, `fhir-mapper.go` |
| `reports/` | Reporting | `reports.go` |
| `agent/` | AI/Voice gateway | 26 Go files (see AI section) |
| `observability/` | Monitoring | `logging.go`, `metrics.go` |
| `security/` | JWT, replay protection | `jwt/`, `redis_client.go` |

---

## 4. Data Flow

### 4.1 Web → Database Flow

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Browser   │────▶│  Next.js App │────▶│  tRPC Router │────▶│    Supabase  │
│             │◀────│   (App Dir)  │◀────│   (Server)   │◀────│  (Postgres)  │
└─────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                           │                    │
                           │              ┌─────┴─────┐
                           │              ↓           ↓
                           │      Service Module  OpenFGA Auth
                           │      (lib/schedule/) (authorizeAccess)
                           │
                    ┌──────▼──────┐
                    │  Go Backend │
                    │ (Encore RPC)│
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │   CNPG DB   │
                    └─────────────┘
```

### 4.2 AI/Voice Flow (LiveKit)

```
Mobile App ──▶ POST /api/ai/voice/token ──▶ Go Agent Service
                                                  │
                                                  ▼
                                         ┌──────────────────┐
                                         │  LiveKit Cloud   │
                                         │  (WebRTC/SFU)    │
                                         └────────┬─────────┘
                                                  │
                          ┌───────────────────────┼───────────────────────┐
                          │                       │                       │
                          ▼                       ▼                       ▼
                   Patient Audio            Agent Joins              TTS Audio
                   (Microphone)              Room                    Playback
                                                  │
                    ┌─────────────────────────────┼─────────────────────────────┐
                    │                             ▼                             │
                    │  ┌─────────────────────────────────────────────────────┐  │
                    │  │              Genkit Voice Pipeline                  │  │
                    │  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │  │
                    │  │  │  Intent  │─▶│ Entities │─▶│  Tools   │           │  │
                    │  │  │Classifier│  │Extraction│  │  Call    │           │  │
                    │  │  └──────────┘  └──────────┘  └──────────┘           │  │
                    │  │        │                                    │        │  │
                    │  │        └────────────────────────────────────┘        │  │
                    │  │                          │                          │  │
                    │  │                          ▼                          │  │
                    │  │              ┌─────────────────────┐                │  │
                    │  │              │  Response Generator │                │  │
                    │  │              │  (Gemini 2.5 Flash) │                │  │
                    │  │              └─────────────────────┘                │  │
                    │  └─────────────────────────────────────────────────────┘  │
                    │                              │                            │
                    │                              ▼                            │
                    │  ┌─────────────────────────────────────────────────────┐  │
                    │  │              audio_publish_cgo.go                     │  │
                    │  │         (PCMLocalTrack + Opus encoding)               │  │
                    │  └─────────────────────────────────────────────────────┘  │
                    └───────────────────────────────────────────────────────────┘
```

### 4.3 Mobile Sync Flow

```
Mobile App ──▶ tRPC (mobile router) ──▶ Delta Sync Engine
                                               │
                         ┌─────────────────────┼─────────────────────┐
                         ▼                     ▼                     ▼
                    Sync Queue            Conflict Res.          Background
                    (SQLite)              (last-write-wins)      Jobs (Go)
                         │                     │                     │
                         └─────────────────────┴─────────────────────┘
                                               │
                                               ▼
                                         Supabase DB
                                      (with RLS policies)
```

---

## 5. Key Abstractions

### 5.1 tRPC Context

```typescript
interface TrpcContext {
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

Context is built at request time:
1. Parse JWT from cookie or bearer token
2. Query `users` table for tenant/role
3. Resolve effective role (handling overrides)
4. Set `x-tenant-id` and `x-user-role` headers

### 5.2 OpenFGA Authorization

```typescript
interface AuthorizationInput {
  action: 'patient.read' | 'patient.register' | 'appointment.book' | ...
  userId: string
  tenantId: string
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
  isAssignedProvider?: boolean
}

interface AuthorizationDecision {
  allowed: boolean
  mode: 'disabled' | 'shadow' | 'enforce'
  source: 'openfga' | 'fallback'
  reason?: string
}
```

**Enforcement Modes:**
- `disabled`: Skip authorization (not recommended)
- `shadow`: Log but allow (default during rollout)
- `enforce`: Deny if check fails

### 5.3 Service Module Pattern

```typescript
// Pure function with explicit dependencies
export async function scheduleService(
  deps: {
    supabase: SupabaseClient
    authorize: typeof authorizeAccess
  },
  input: ScheduleInput
): Promise<ScheduleResult> {
  // 1. Authorization check
  await deps.authorize({ action: 'appointment.book', ... })
  
  // 2. Business logic
  // 3. Database operations
  // 4. Return result
}
```

### 5.4 Go Service Pattern (Encore)

```go
// Service definition with API endpoints
package appointments

import "encore.dev/api"

//encore:api public
type BookAppointmentParams struct {
    PatientID string `json:"patient_id"`
    // ...
}

type BookAppointmentResponse struct {
    AppointmentID string `json:"appointment_id"`
}

//encore:api public
func BookAppointment(ctx context.Context, p *BookAppointmentParams) (*BookAppointmentResponse, error) {
    // Implementation
}
```

---

## 6. Entry Points

### 6.1 Web Application

| Entry Point | File | Purpose |
|-------------|------|---------|
| Root layout | `app/layout.tsx` | Global providers, fonts, metadata |
| Dashboard layout | `app/(dashboard)/layout.tsx` | Persona wrapper, auth guards |
| API handler | `app/api/trpc/[trpc]/route.ts` | tRPC HTTP handler |
| AI routes | `app/api/ai/*/route.ts` | AI compatibility endpoints |
| Health checks | `app/api/{health,live,ready}/route.ts` | K8s probes |

### 6.2 Mobile Applications

| Entry Point | Location | Purpose |
|-------------|----------|---------|
| Root layout | `app/_layout.tsx` | Providers, navigation setup |
| Tab navigation | `app/(tabs)/_layout.tsx` | Main app navigation |
| Voice call | `app/voice-call.tsx` | LiveKit voice UI |
| Booking | `app/booking.tsx` | Appointment booking flow |

### 6.3 Backend Services

| Service | Entry Point | Protocol |
|---------|-------------|----------|
| All services | `encore.app` (config) | Encore RPC |
| Agent HTTP | `agent/api.go` | REST for `/api/ai/*` |
| WebSocket | `agent/voice_gateway.go` | WebSocket (legacy) |
| LiveKit | `agent/livekit_agent.go` | WebRTC via LiveKit SDK |

---

## 7. Multi-Tenancy Architecture

### 7.1 Tenant Isolation Model

```
┌────────────────────────────────────────────────────────────────┐
│                        Database Level                           │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  RLS Policy: tenant_id = current_setting('app.tenant_id')│  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                              │
┌────────────────────────────────────────────────────────────────┐
│                     Application Level                          │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  tRPC Context: tenantId from JWT + users table lookup   │  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                              │
┌────────────────────────────────────────────────────────────────┐
│                      Authorization Level                        │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  OpenFGA: user → tenant relation checks                 │  │
│  └─────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

### 7.2 Tenant Resolution Flow

```
JWT (sub claim)
     │
     ▼
Supabase Auth (validate)
     │
     ▼
users table lookup ──▶ tenant_id, role, role_override
     │
     ▼
resolveEffectiveRole() ──▶ effectiveRole
     │
     ▼
Set headers: x-tenant-id, x-user-role
     │
     ▼
All queries include tenant_id filter
```

### 7.3 Data Segregation

| Level | Mechanism | Implementation |
|-------|-----------|----------------|
| Database | Row-Level Security | PostgreSQL RLS policies on all tables |
| API | Context propagation | tRPC context enforces tenant scoping |
| Auth | OpenFGA tuples | `user:X member tenant:Y` relationships |
| Cache | Key prefixing | `tenant:{id}:key` pattern in Redis |

---

## 8. AI/Voice Agent Architecture

### 8.1 Agent Service Structure

**Location:** `services/backend/agent/` (26 Go files + 14 test files)

| Component | File | Purpose |
|-----------|------|---------|
| API endpoints | `api.go` | HTTP handlers for `/api/ai/*` |
| Voice pipeline | `genkit_voice_pipeline.go` | Multi-step LLM pipeline |
| LiveKit agent | `livekit_agent.go` | Room join, track subscription |
| Token generator | `livekit_token.go` | JWT generation for LiveKit |
| Config | `livekit_config.go` | LiveKit Cloud connection |
| Audio publishing | `audio_publish*.go` | TTS audio to room (CGO/Stub) |
| STT client | `stt_client.go` | Speech-to-text (Sarvam/Google) |
| TTS client | `tts_client.go` | Text-to-speech |
| Intent classifier | `genkit.go` | Intent detection |
| Context manager | `context_manager.go` | Session state |
| Safety layer | `safety.go` | PHI filtering, validation |
| Booking logic | `booking.go` | Appointment booking |
| Tools | `tools.go` | Function calling |

### 8.2 Voice Pipeline Stages

```
┌─────────────────────────────────────────────────────────────────┐
│                     Voice Pipeline Stages                        │
├─────────────────────────────────────────────────────────────────┤
│  1. AUDIO CAPTURE                                                │
│     Patient speech → LiveKit track → PCM decoder                 │
├─────────────────────────────────────────────────────────────────┤
│  2. SPEECH RECOGNITION (STT)                                     │
│     PCM → STT client → Transcript text                           │
├─────────────────────────────────────────────────────────────────┤
│  3. INTENT CLASSIFICATION                                        │
│     Transcript → Genkit/Gemini → Intent + Entities               │
├─────────────────────────────────────────────────────────────────┤
│  4. SAFETY CHECK                                                 │
│     Intent → PHI filter → Medical safety validation              │
├─────────────────────────────────────────────────────────────────┤
│  5. TOOL CALLING                                                 │
│     Intent → Tool selection → Parameter extraction               │
├─────────────────────────────────────────────────────────────────┤
│  6. EXECUTION                                                    │
│     Tool call → Backend service → Result                         │
├─────────────────────────────────────────────────────────────────┤
│  7. RESPONSE GENERATION                                          │
│     Result → Gemini 2.5 Flash → Natural language response        │
├─────────────────────────────────────────────────────────────────┤
│  8. SPEECH SYNTHESIS (TTS)                                       │
│     Response → TTS client → PCM audio → LiveKit publish          │
└─────────────────────────────────────────────────────────────────┘
```

### 8.3 Deterministic Fallback

When LLM is unavailable, keyword-based fallback handles:
- "book appointment" → Booking flow
- "cancel" → Cancellation flow
- "doctor available" → Availability check
- "emergency" → Urgent escalation

---

## 9. Security Architecture

### 9.1 Authentication Flow

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│   Client    │────────▶│   Supabase   │────────▶│   GoTrue     │
│             │         │   Auth       │         │  (self-hosted)│
└─────────────┘         └──────────────┘         └──────────────┘
                               │
                               ▼
                        ┌──────────────┐
                        │  JWT Token   │
                        │  (RS256)     │
                        └──────┬───────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│  Web Middleware │   │  tRPC Context   │   │  Go Backend     │
│  (edge)         │   │  (resolve user) │   │  (JWT verify)   │
└─────────────────┘   └─────────────────┘   └─────────────────┘
```

### 9.2 Authorization Layers

```
┌──────────────────────────────────────────────────────────────┐
│  Layer 1: Role-Based (RBAC)                                   │
│  roleProcedure(['admin', 'provider'])                         │
├──────────────────────────────────────────────────────────────┤
│  Layer 2: Resource-Based (OpenFGA)                            │
│  authorizeAccess({ action: 'patient.read', ... })             │
├──────────────────────────────────────────────────────────────┤
│  Layer 3: Database (RLS)                                      │
│  tenant_id check in PostgreSQL                                │
└──────────────────────────────────────────────────────────────┘
```

### 9.3 Replay Protection

JWT tokens include `jti` claim + Redis-backed replay cache:
- Tokens validated against `security/jwt/replay.go`
- 24-hour replay window
- Automatic cleanup of expired entries

---

## 10. Observability

### 10.1 Correlation IDs

All requests carry `x-correlation-id`:
- Generated at edge middleware
- Propagated through tRPC context
- Included in all logs
- Returned in response headers

### 10.2 Telemetry Flow

```
Request ──▶ API Telemetry Middleware ──▶ Prometheus Metrics
                │
                ├──▶ Structured Logs (correlation ID)
                │
                └──▶ Encore Distributed Tracing
```

### 10.3 Health Checks

| Endpoint | Purpose | K8s Usage |
|----------|---------|-----------|
| `/api/health` | Service health | livenessProbe |
| `/api/ready` | Ready for traffic | readinessProbe |
| `/api/live` | Basic alive check | startupProbe |

---

## 11. Infrastructure

### 11.1 Hosting Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                      Hostinger VPS                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │  Next.js    │  │  GitHub     │  │  Monitoring (Grafana)   │ │
│  │  Web App    │  │  Runners    │  │  Prometheus, cAdvisor   │ │
│  │  (Docker)   │  │  (Docker)   │  │                         │ │
│  └──────┬──────┘  └─────────────┘  └─────────────────────────┘ │
│         │                                                       │
│  ┌──────▼──────┐                                               │
│  │   Traefik   │  Reverse Proxy + TLS (Let's Encrypt)          │
│  └──────┬──────┘                                               │
└─────────┼───────────────────────────────────────────────────────┘
          │
          │ HTTPS
          ▼
┌────────────────────────────────────────────────────────────────┐
│               DigitalOcean DOKS (BLR1)                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │  Encore Go  │  │  Supabase   │  │  CloudNativePG          │ │
│  │  Backend    │  │  Services   │  │  (PostgreSQL 16)        │ │
│  │             │  │  (GoTrue,   │  │                         │ │
│  │             │  │   PostgREST)│  │  10 databases           │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │  Redis      │  │  LiveKit    │  │  OpenFGA (pending)      │ │
│  │  (Cache)    │  │  (Voice)    │  │                         │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```

### 11.2 Database Topology

| Database | Service | Purpose |
|----------|---------|---------|
| `auth` | `auth` | User sessions, credentials |
| `tenant` | `tenant` | Tenant metadata |
| `patients` | `patients` | Patient records |
| `appointments` | `appointments` | Scheduling |
| `billing` | `billing` | Invoices, payments |
| `inventory` | `inventory` | Stock management |
| `jobs` | `jobs` | Background job queue |
| `agent` | `agent` | Voice sessions, bookings |
| `abdm` | `abdm` | Health exchange data |
| `reports` | `reports` | Analytics data |
| `supabase_web` | Web app | Web-specific data |

---

## 12. Key Design Decisions

### 12.1 Why tRPC?
- End-to-end type safety
- Automatic client generation
- Built-in middleware pipeline
- React Query integration

### 12.2 Why Encore.go?
- Infrastructure from code
- Built-in distributed tracing
- Secret management
- Service discovery

### 12.3 Why LiveKit for Voice?
- SFU architecture (scalable)
- Native WebRTC
- Cross-platform SDKs
- Production-grade at scale

### 12.4 Why OpenFGA?
- Fine-grained authorization
- Relationship-based (ReBAC)
- Google Zanzibar-inspired
- Audit-friendly permissions

---

## 13. Related Documentation

| Document | Purpose |
|----------|---------|
| `STRUCTURE.md` | Directory organization |
| `CONVENTIONS.md` | Coding standards |
| `TESTING.md` | Test patterns |
| `INTEGRATIONS.md` | External services |
| `CONCERNS.md` | Known issues |
| `docs/auth/` | Auth architecture |
| `docs/security/` | Security guides |
