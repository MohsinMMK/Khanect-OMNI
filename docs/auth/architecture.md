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

1. The user lands on `/` or `/login`.
2. Login calls `createSupabaseBrowserClient().auth.signInWithPassword()`.
3. After sign-in, the route reads `profiles.is_super_admin` to choose `/platform` or `/dashboard`.
4. `getBrowserTenantSession()` calls `supabase.auth.getSession()`, then `supabase.auth.getUser()`, then queries `profiles` and `tenants`.
5. Protected route groups use TanStack Router `beforeLoad` guards in:
   - [`apps/web-vite/app/routes/_authenticated.tsx`](../../apps/web-vite/app/routes/_authenticated.tsx)
   - [`apps/web-vite/app/routes/_platform.tsx`](../../apps/web-vite/app/routes/_platform.tsx)
   - persona routes such as [`apps/web-vite/app/routes/_authenticated._admin.tsx`](../../apps/web-vite/app/routes/_authenticated._admin.tsx)

There is no web request proxy like `apps/web/src/proxy.ts`. Route protection is implemented inside the router tree.

## Web Server Functions

Web data access uses TanStack Start server functions plus cookie-aware Supabase server clients:

- [`apps/web-vite/app/lib/supabase/server.ts`](../../apps/web-vite/app/lib/supabase/server.ts) creates the server-side Supabase client from the incoming cookie header.
- [`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`](../../apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts) resolves `userId`, `tenantId`, `role`, and `isSuperAdmin` from the current session.
- [`apps/web-vite/app/lib/server-fns/middleware/authorization.ts`](../../apps/web-vite/app/lib/server-fns/middleware/authorization.ts) adds optional OpenFGA checks for route/server-function authorization.
- [`apps/web-vite/app/lib/data-layer/runtime.ts`](../../apps/web-vite/app/lib/data-layer/runtime.ts) adapts the shared `@khanect/data-layer` hooks to these server functions.

This is the important distinction from the old web app: the live web surface does not use tRPC as its primary auth boundary.

## Mobile Auth Flow

Both mobile apps use `@supabase/supabase-js` with `expo-secure-store`:

- [`apps/mobile-patient/src/lib/supabase.ts`](../../apps/mobile-patient/src/lib/supabase.ts)
- [`apps/mobile-staff/src/lib/supabase.ts`](../../apps/mobile-staff/src/lib/supabase.ts)

Patient auth is a straightforward Supabase session store around `getSession`, `onAuthStateChange`, and `signInWithPassword`.

Staff auth adds gateway-oriented token storage so bearer auth and tenant context can be reused by client-side API helpers.

## Backend Auth Flow

The backend auth service lives in [`services/backend/auth`](../../services/backend/auth). Its core pieces are:

- [`middleware.go`](../../services/backend/auth/middleware.go) for bearer-token validation and request context injection.
- [`context.go`](../../services/backend/auth/context.go) for `UserContext` helpers.
- [`verifier.go`](../../services/backend/auth/verifier.go) for JWT validation and replay protection.
- [`service.go`](../../services/backend/auth/service.go) for refresh/revoke/me helpers.
- [`api.go`](../../services/backend/auth/api.go) for the public auth endpoints.

The backend extracts `role` and `tenant_id` from top-level claims or `app_metadata`, then injects a `UserContext` into the request context. Protected handlers use `RequireUserContext`, `RequireTenant`, and `RequireRole`.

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
