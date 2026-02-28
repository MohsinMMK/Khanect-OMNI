# Architecture

**Analysis Date:** 2026-02-28

## Pattern Overview

**Overall:** Multi-app monorepo with role-based domain-driven architecture and clear separation between frontend, API integration layers, and mobile applications.

**Key Characteristics:**
- **Monorepo structure** with 3 apps (web dashboard, mobile-patient, mobile-staff) and 1 shared package
- **Multi-tenant design** with tenant isolation via middleware and RLS policies
- **Role-based access control** (admin, provider, staff, patient) enforced at middleware and API layers
- **Feature-driven organization** with features grouped by domain (patients, appointments, billing, etc.)
- **Server-first architecture** for Next.js with edge middleware for auth and lightweight client hydration
- **OpenAPI-generated clients** for type-safe API integration

## Layers

**Middleware Layer:**
- Purpose: Edge-level authentication, authorization, role-based access, and request context injection
- Location: `src/middleware/index.ts`
- Contains: JWT parsing, token validation, role checking, request enrichment (X-Tenant-ID, X-User-ID, X-Correlation-ID headers)
- Depends on: Supabase auth session, JWT parsing utilities
- Used by: All protected routes and API endpoints

**API Integration Layer:**
- Purpose: Type-safe HTTP client with automatic token refresh and error handling
- Location: `src/lib/api/client.ts`, `src/lib/api/clients/*.ts`
- Contains: Base API client, domain-specific API clients (patients, appointments, billing, auth, inventory, reports, ABDM)
- Depends on: Supabase session, TokenManager for token lifecycle management
- Used by: Page components, server actions, features

**Authentication & Authorization Layer:**
- Purpose: Token management, session handling, auth context, and protected route composition
- Location: `src/lib/auth/`
- Contains: TokenManager, JWT utilities, auth store (Zustand), session provider, authenticated fetch wrapper
- Depends on: Supabase auth, localStorage/sessionStorage
- Used by: Middleware, page routes, API routes, client components

**Page/Route Layer:**
- Purpose: Page rendering and request handling for user-facing features
- Location: `src/app/`
- Contains: Next.js App Router directories with layouts, pages, and API routes organized by feature group
- Depends on: Feature components, auth layer, API clients
- Used by: Direct user navigation, API consumer clients

**Feature Layer:**
- Purpose: Domain-specific business logic, component organization, and page composition
- Location: `src/features/{domain}/`
- Contains: Feature-specific components, pages, hooks, utilities organized by domain (patients, appointments, billing, schedule, etc.)
- Depends on: UI components, API clients, auth context
- Used by: Page routes

**Component Library:**
- Purpose: Reusable UI components and design system primitives
- Location: `src/components/ui/`, `src/components/shared/`
- Contains: Base UI components (button, card, dialog, etc.), shared layout components (AppShell, Sidebar), providers
- Depends on: Tailwind CSS, Radix UI, react
- Used by: Features, pages

**Shared Package:**
- Purpose: Shared types, validators, Supabase client configuration across all apps
- Location: `packages/shared/src/`
- Contains: TypeScript types (Patient, Appointment, etc.), Zod validators, Supabase utilities
- Depends on: Zod, @supabase/supabase-js
- Used by: Web app, mobile apps via workspace dependency

## Data Flow

**Authentication Flow:**

1. User submits credentials on `/login`
2. Supabase auth issues JWT token with claims (sub=userId, app_metadata={tenant_id, role})
3. Next.js middleware intercepts request:
   - Parses JWT (no verification, handled by backend)
   - Validates token expiration with 5s buffer
   - Extracts user role and tenant ID from app_metadata claims
   - Checks role-based access for route
   - Injects headers: X-User-ID, X-Tenant-ID, X-Correlation-ID, X-User-Role
   - Sets khanect_auth_info cookie for client-side auth state
4. Client-side auth store syncs with Supabase session via SessionProvider
5. Subsequent requests include JWT in Authorization header

**Patient Data Fetch Flow:**

1. Page route (e.g., `/patients`) renders feature page component
2. Page imports PatientsIndexPageContent from feature layer
3. Component calls API via createPatientsApi(apiClient) factory
4. API client:
   - Gets token from TokenManager
   - Constructs request with Authorization header
   - Intercepts 401 responses, attempts token refresh
   - Returns typed ApiResponse<Patient[]>
5. Component renders patient cards, links to detail pages

**API Route Handling Flow (Backend Integration):**

1. Client sends request to `/api/v1/mobile/patients` with Authorization header
2. Next.js edge middleware validates JWT, injects context headers
3. Route handler (e.g., `api/v1/mobile/patients/route.ts`):
   - Extracts auth context from headers (X-Tenant-ID, X-User-ID, X-User-Role)
   - Calls Supabase with tenant_id to enforce RLS (multi-tenant isolation)
   - Returns tenant-filtered results
4. Response sent to client with correlation ID

**State Management Flow:**

1. Auth store (useAuthStore) initializes from Supabase session
2. Token events trigger store updates (token_refreshed, token_expired)
3. Components subscribe to auth changes via React Context (AuthStoreProvider)
4. UI updates reactively on role, tenant, or login status changes
5. Feature components read auth state: useCurrentUser(), useTenantId(), useUserRole()

## Key Abstractions

**API Client Factory Pattern:**

- Purpose: Generate type-safe, domain-specific API clients from OpenAPI contracts
- Examples: `createPatientsApi()`, `createAppointmentsApi()`, `createBillingApi()`
- Pattern: Factory functions accept base ApiClient, return domain client with typed methods (get, list, create, update)
- Located in: `src/lib/api/clients/*.ts`

**Feature Page Composition:**

- Purpose: Separate page routes from reusable feature logic
- Examples: `PatientsIndexPageContent`, `PatientDetailsPageContent`, `AppointmentsPageContent`
- Pattern: Page route imports feature component, passes minimal props (title, base paths)
- Located in: `src/features/{domain}/pages/`

**Auth Context Extraction:**

- Purpose: Thread tenant/user/role information through middleware and into API requests
- Pattern: Middleware parses JWT, injects headers; route handlers extract from headers; features read via auth hooks
- Located in: `src/middleware/index.ts`, `src/lib/auth/jwt.ts`

**Role-Based Route Protection:**

- Purpose: Enforce role-based access at edge middleware before route handler execution
- Pattern: ROLE_PROTECTED_ROUTES config maps path prefixes to allowed roles; middleware checks role in JWT before allowing request
- Located in: `src/middleware/index.ts` (ROLE_PROTECTED_ROUTES config)

**Tenant Isolation:**

- Purpose: Ensure multi-tenant data isolation at database and API layers
- Pattern: Middleware injects X-Tenant-ID header; API routes read header and filter Supabase queries by tenant_id
- Located in: Database RLS policies, API route handlers

## Entry Points

**Web Shell (Primary User Interface):**
- Location: `src/app/layout.tsx` (root), `src/app/(dashboard)/layout.tsx` (authenticated)
- Triggers: User navigation to /dashboard or authenticated route
- Responsibilities: Setup providers (ThemeProvider, TooltipProvider, Toaster), render layout shell with sidebar/header, render page content

**API Health Checks:**
- Location: `src/app/api/health/route.ts`, `src/app/api/live/route.ts`, `src/app/api/ready/route.ts`
- Triggers: External health check, readiness probe, liveness probe
- Responsibilities: Return HTTP 200 with status, check database connectivity if needed

**Mobile API Routes:**
- Location: `src/app/api/v1/mobile/*` (patients, alerts, schedule, sync, etc.)
- Triggers: Mobile app API requests with JWT bearer token
- Responsibilities: Authenticate via middleware, filter by tenant ID, return mobile-specific response format

**ABDM Compliance Routes:**
- Location: `src/app/api/v1/abdm/*` (consent, health-records, audit)
- Triggers: ABDM gateway requests, user consent workflows
- Responsibilities: Handle health record discovery, consent management, audit logging per ABDM spec

**Authentication Routes:**
- Location: `src/app/(auth)/login`, `src/app/(auth)/signup`, `src/app/auth/callback`
- Triggers: User login/signup form submission, Supabase redirect callback
- Responsibilities: Render auth UI, handle form submission, exchange auth code for tokens

## Error Handling

**Strategy:** Centralized error responses with correlation IDs for request tracing

**Patterns:**

1. **Middleware errors:** Return JSON with 401/403/500 status and correlation ID
   - Example: `{ error: { code: 'UNAUTHORIZED', message: 'Authentication required', correlation_id: '...' } }`

2. **API client errors:** AuthFetchError wraps status, response, cause with ApiResponse wrapper
   - Example: `{ data: null, error: { code: 'NOT_FOUND', message: '...' }, meta: { status: 404, ... } }`

3. **Route handler errors:** Try-catch blocks return NextResponse.json with error code/message
   - Example: `{ error: { code: 'INTERNAL_SERVER_ERROR', message: '...', correlation_id: '...' } }`

4. **Component-level errors:** Error boundaries (error.tsx) in layouts, fallback UI for failed states
   - Example: `src/app/(dashboard)/error.tsx` renders error fallback component

5. **Network errors:** Automatic retries with exponential backoff in API client (configurable per request)

## Cross-Cutting Concerns

**Logging:** Console logging in development, structured logs with correlation ID context in production; integrated with Sentry via @sentry/nextjs

**Validation:** Zod validators in shared package for type coercion and runtime validation; API requests validated before sending, responses validated after receive

**Authentication:** JWT tokens from Supabase with app_metadata claims; middleware validates structure and expiration; edge-level checks for performance

**Multi-tenancy:** Tenant ID stored in JWT app_metadata claim; middleware injects X-Tenant-ID header; RLS policies in Supabase filter data; API routes filter queries by tenant_id header

**Request tracing:** Correlation ID generated in middleware or read from header; injected into all API responses; enables request tracking across logs

**Token refresh:** 5-minute buffer before expiration; automatic refresh on 401 response; TokenManager handles lifecycle with event emissions

---

*Architecture analysis: 2026-02-28*
