# Architecture

**Analysis Date:** 2026-03-31

## Pattern Overview

**Overall:** Multi-tenant modular monolith with domain-driven service boundaries

**Key Characteristics:**
- **Multi-tenancy:** Hospital-level isolation with RLS policies
- **Full-stack type safety:** tRPC + TanStack Query + valibot schemas
- **Role-based access:** Persona-driven UI shells (admin, provider, facilities, fulfillment, platform)
- **AI-first:** Genkit-powered agents with LiveKit voice gateway
- **Compliance-focused:** DPDP Act 2023 compliant, audit logging throughout

## Layers

**Frontend (Web):**
- Purpose: Hospital management dashboard with persona-based navigation
- Location: `apps/web-vite/`
- Contains: TanStack Router routes, React components, server functions
- Depends on: Backend APIs (server-fns), Supabase auth, data-layer hooks
- Used by: Hospital staff (admins, providers, nurses)

**Frontend (Mobile):**
- Purpose: Patient and staff mobile experiences
- Location: `apps/mobile-patient/`, `apps/mobile-staff/`
- Contains: Expo Router screens, React Native components
- Depends on: tRPC client, data-layer, local SQLite (WatermelonDB)
- Used by: Patients, mobile nursing staff

**Backend Services (Go/Encore):**
- Purpose: Domain-driven microservices with type-safe APIs
- Location: `services/backend/`
- Contains: Encore services (appointments, billing, patients, agent, etc.)
- Depends on: PostgreSQL, Redis, external APIs (LiveKit, Sarvam)
- Used by: Frontend apps, AI agents

**Shared Packages:**
- Purpose: Cross-cutting concerns and type contracts
- Location: `packages/`
- Contains: API client types, data layer hooks, UI components
- Depends on: tRPC, TanStack Query, valibot
- Used by: All frontend applications

**Infrastructure:**
- Purpose: Kubernetes deployment, networking, observability
- Location: `config/`, `scripts/`, `services/backend/`, `supabase/`, `docs/operations/`
- Contains: OpenFGA config, backend deploy config, migrations, runbooks, and release scripts
- Depends on: DigitalOcean, CloudNativePG, Kubernetes, GitHub Actions
- Used by: Production and staging deployments

## Data Flow

**Authenticated Request Flow:**

1. **Client Request:** User action triggers TanStack Query mutation/query
2. **Auth Check:** Supabase auth validates JWT from cookie
3. **Tenant Context:** `tenantFunctionMiddleware` resolves tenantId, role, userId
4. **Authorization:** OpenFGA checks permissions (shadow mode currently)
5. **Server Function:** TanStack Start server function processes request
6. **Backend Call:** Encore client calls Go service API
7. **Business Logic:** Service validates, processes, writes to PostgreSQL
8. **Audit Log:** Async audit logging for DPDP compliance
9. **Response:** Typed response flows back through the stack

**Voice/AI Flow:**

1. **Initiation:** User starts voice session via LiveKit
2. **STT:** Sarvam AI converts speech to text (Indian languages)
3. **Agent Routing:** Genkit orchestrates to appropriate agent (triage, booking, clinical, billing, compliance)
4. **LLM:** Claude/Gemini generates response with tool access
5. **TTS:** Sarvam converts response to speech
6. **Escalation:** Safety screening triggers human handoff if needed

**State Management:**

- **Server State:** TanStack Query with `createDataLayerQueryClient()`
  - Standardized staleTime and gcTime
  - Contract-driven query keys
- **Client State:** Zustand (mobile) or React context (web)
- **Local DB:** WatermelonDB for offline-first mobile

## Key Abstractions

**Persona-Based Shell:**
- Purpose: Role-appropriate navigation and permissions
- Files: `apps/web-vite/app/components/shell/*Sidebar.tsx`
- Pattern: Each persona (`admin`, `provider`, `facilities`, `fulfillment`) has dedicated sidebar
- Platform admin uses `PlatformShell.tsx` for cross-tenant management

**Server Functions:**
- Purpose: Type-safe backend-for-frontend API layer
- Files: `apps/web-vite/app/lib/server-fns/*.ts`
- Pattern: TanStack Start `createServerFn` with middleware chain
- Middleware stack: `tenantFunctionMiddleware` → authorization → audit

**Agent System:**
- Purpose: AI agents for patient interaction
- Files: `services/backend/agent/`
- Pattern: Genkit flows with tool definitions
- Agents: Triage, Booking, Clinical, Billing, Compliance

**Audit Logging:**
- Purpose: DPDP-compliant audit trails
- Files: `services/backend/auditlog/`
- Pattern: Async logging to PostgreSQL with structured events

## Entry Points

**Web Application:**
- Location: `apps/web-vite/app/main.tsx`
- Triggers: Browser navigation
- Responsibilities: React root, QueryClient, router initialization

**Root Route:**
- Location: `apps/web-vite/app/routes/__root.tsx`
- Triggers: All route loads
- Responsibilities: Runtime config, error boundaries, auth context

**Mobile Apps:**
- Location: `apps/mobile-patient/src/app/_layout.tsx` and `apps/mobile-staff/src/app/_layout.tsx` (Expo Router app roots)
- Triggers: App launch
- Responsibilities: Navigation structure, auth provider

**Backend Services:**
- Location: Each service has `service.go` with Encore API definitions
- Triggers: HTTP requests from frontend or inter-service calls
- Responsibilities: Domain logic, database access, external API calls

## Error Handling

**Strategy:** Layered error handling with safe messages

**Patterns:**
- **Frontend:** Error boundaries at route level (`RootErrorComponent`)
- **Server Functions:** Try/catch with `SafeMessage` pattern
- **Backend:** Structured errors with Encore's error types
- **External APIs:** Circuit breakers (Sarvam AI, LiveKit)

**Safe Message Pattern:**
```typescript
// Never expose internal errors
throw safeError('Failed to load patient', { cause: error })
```

## Cross-Cutting Concerns

**Logging:**
- Sentry for error tracking (Go + TypeScript)
- Structured logging in Go services
- Web Vitals tracking in web app

**Validation:**
- Valibot schemas for type validation
- Zod in api-client package
- Database constraints for data integrity

**Authentication:**
- Supabase Auth with JWT
- Cookie-based session management
- Profile-based tenant resolution

**Rate Limiting:**
- Redis-based on tRPC routes
- In-memory fallback
- Per-tenant isolation

**Multi-tenancy:**
- RLS policies in PostgreSQL
- tenantId in all service calls
- Hospital-level data isolation

---

*Architecture analysis: 2026-03-31*
