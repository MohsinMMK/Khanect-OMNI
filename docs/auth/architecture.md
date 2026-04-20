# Auth Architecture Documentation

This document describes the live authentication and authorization architecture for Khanect OMNI. The current web stack is `apps/web-vite` with TanStack Router and TanStack Start server functions, not the removed Next.js+tRPC surface.

## Overview

The current auth model is split across three runtimes:

- Web: Supabase browser/session handling, route-level guards, and TanStack Start server functions.
- Mobile: Supabase Auth with `expo-secure-store` persistence.
- Backend: Encore auth middleware, JWT verification, replay protection, and auth endpoints.

The common data model is still tenant-scoped. Web and backend both resolve tenant and role from `profiles`, and web also loads the matching `tenants` row to build a `TenantSession`.

## Web Auth Flow

The public web entrypoint is the landing route in [`apps/web-vite/app/routes/index.tsx`](../../apps/web-vite/app/routes/index.tsx). It stays public. The sign-in route is [`apps/web-vite/app/routes/_auth.login.lazy.tsx`](../../apps/web-vite/app/routes/_auth.login.lazy.tsx).

The browser auth flow is:

1. The user lands on `/` (landing page) and clicks Login to reach `/login`.
2. `/login` always renders the email/password form — it does not auto-redirect authenticated users.
3. Login calls `createSupabaseBrowserClient().auth.signInWithPassword()`.
4. After sign-in, the route reads `profiles.is_super_admin` to choose `/platform` (super admins) or `/dashboard` (regular users).
5. `getBrowserTenantSession()` calls `supabase.auth.getSession()`, then `supabase.auth.getUser()`, then queries `profiles` and `tenants`.
6. Protected route groups use TanStack Router `beforeLoad` guards in:
   - [`apps/web-vite/app/routes/_authenticated.tsx`](../../apps/web-vite/app/routes/_authenticated.tsx) — requires valid session (userId + tenantId)
   - [`apps/web-vite/app/routes/_platform.tsx`](../../apps/web-vite/app/routes/_platform.tsx) — requires super admin
   - Persona routes with role-based guards:
     - [`_authenticated._admin.tsx`](../../apps/web-vite/app/routes/_authenticated._admin.tsx) — admin, provider, staff
     - [`_authenticated._provider.tsx`](../../apps/web-vite/app/routes/_authenticated._provider.tsx) — provider, admin
     - [`_authenticated._facilities.tsx`](../../apps/web-vite/app/routes/_authenticated._facilities.tsx) — staff, admin
     - [`_authenticated._fulfillment.tsx`](../../apps/web-vite/app/routes/_authenticated._fulfillment.tsx) — staff, admin, provider
7. Logout calls `supabase.auth.signOut()` and navigates to `/login`.

Additional public auth routes:
- `/signup` — multi-step registration form (name, email, password, tenant selection)
- `/consent/:id` — OAuth 2.0 consent flow
- `/unauthorized` — access denied page (shows reason from query params)

There is no web request proxy like `apps/web-vite/app/proxy.ts`. Route protection is implemented inside the router tree.

## Web Server Functions

Web data access uses TanStack Start server functions plus cookie-aware Supabase server clients:

- [`apps/web-vite/app/lib/supabase/server.ts`](../../apps/web-vite/app/lib/supabase/server.ts) creates the server-side Supabase client from the incoming cookie header.
- [`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`](../../apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts) resolves `userId`, `tenantId`, `role`, and `isSuperAdmin` from the current session.
- [`apps/web-vite/app/lib/server-fns/middleware/authorization.ts`](../../apps/web-vite/app/lib/server-fns/middleware/authorization.ts) adds optional OpenFGA checks for route/server-function authorization.
- [`apps/web-vite/app/lib/data-layer/runtime.ts`](../../apps/web-vite/app/lib/data-layer/runtime.ts) adapts the shared `@khanect/data-layer` hooks to these server functions.

### Cross-Origin Auth (JWT Interceptor)

Since the web app runs on `localhost:3000` (or `omni.khanect.com`) while Supabase Auth is on `db.khanect.com`, cookies are not sent cross-origin. To solve this, we use a **JWT Interceptor** pattern:

1. **Client-side**: [`jwtInterceptorMiddleware`](../../apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts) runs before each server function call and injects the Supabase JWT into the `Authorization` header.
2. **Server-side**: [`tenantFunctionMiddleware`](../../apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts) validates the JWT and resolves tenant context.

**Usage in server functions:**
```typescript
import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from "./middleware";

export const myServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // context.userId, context.tenantId available
  });
```

**Important**: All server functions that require auth MUST include `jwtInterceptorMiddleware` as the **first** middleware.

This is the important distinction from the old web app: the live web surface does not use tRPC as its primary auth boundary.

## Mobile Auth Flow

Both mobile apps use `@supabase/supabase-js` with `expo-secure-store`:

- [`apps/mobile-patient/src/lib/supabase.ts`](../../apps/mobile-patient/src/lib/supabase.ts)
- [`apps/mobile-staff/src/lib/supabase.ts`](../../apps/mobile-staff/src/lib/supabase.ts)

Patient auth is a straightforward Supabase session store around `getSession`, `onAuthStateChange`, and `signInWithPassword`.

Staff auth adds gateway-oriented token storage so bearer auth and tenant context can be reused by client-side API helpers.

## Backend Auth Flow

The backend auth service lives in [`services/backend/auth`](../../services/backend/auth). Its core pieces are:

- [`middleware.go`](../../services/backend/auth/middleware.go) — bearer-token validation, `EncoreAuthHandler`, and request context injection.
- [`context.go`](../../services/backend/auth/context.go) — `UserContext` struct with `RequireUserContext`, `RequireTenant`, and `RequireRole`.
- [`verifier.go`](../../services/backend/auth/verifier.go) — JWT validation with JWKS caching and replay protection.
- [`validation.go`](../../services/backend/auth/validation.go) — token validation with JWKS caching layer.
- [`service.go`](../../services/backend/auth/service.go) — API service with verify, introspect, refresh, revoke, and me endpoints.
- [`errors.go`](../../services/backend/auth/errors.go) — auth-specific error types and safe HTTP error mapping.
- [`compat.go`](../../services/backend/auth/compat.go) — compatibility layer with Claims struct and context helpers.

The backend extracts `role` and `tenant_id` from top-level claims or `app_metadata`, then injects a `UserContext` into the request context. Protected handlers use `RequireUserContext`, `RequireTenant`, and `RequireRole`.

### Security and Observability

The [`services/backend/security/jwt`](../../services/backend/security/jwt) package provides:
- `SecurityConfig` — JWT validation configuration (audiences, issuer, clock skew, signing algorithms)
- `SecurityValidator` — comprehensive claim validation (type, algorithm, issuer, audience, replay)
- `ReplayCache` — interface with Redis, in-memory, and no-op implementations
- `JTIValidator` — JWT ID format validation

The [`services/backend/observability/auth`](../../services/backend/observability/auth) package provides:
- `AlertManager` — sliding-window alert detection (P1-P4 severity levels)
- `Logger` — privacy-compliant structured JSON logging with SHA-256 user masking
- Prometheus metrics — auth attempts, latency, token refresh, session tracking, security events

Important caveat: the token service is still partially implementation-limited. Refresh tokens are stored in-memory in the current service code, so do not document it as a durable session store.

## Authorization

OpenFGA is present in the web-vite codebase, but its behavior depends on configuration:

- `disabled` skips checks.
- `shadow` checks and logs but does not block.
- `enforce` blocks on denial.

The live checks are implemented in [`apps/web-vite/app/lib/auth/check.ts`](../../apps/web-vite/app/lib/auth/check.ts) and composed through route/server-function middleware, not tRPC procedure guards.

## What Is No Longer True

- There is no `apps/web` Next.js app in this repo.
- There is no `proxy.ts` request boundary in the live web stack.
- The live web auth boundary is not tRPC procedure guards.
- The public root route is a landing page, not an auto-redirect to `/dashboard`.
- `/login` does not auto-redirect authenticated users — it always shows the login form.
