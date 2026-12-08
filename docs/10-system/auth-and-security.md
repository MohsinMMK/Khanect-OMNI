# Authentication & Security

Authentication, authorization, security controls, compliance patterns, and operational guidance for Khanect Omni Health.

---

## Table of Contents

1. [Auth Architecture](#auth-architecture)
2. [API Authentication Guide](#api-authentication-guide)
3. [Server Functions Authentication](#server-functions-authentication)
4. [Route-Guard Patterns](#route-guard-patterns)
5. [Auth Troubleshooting](#auth-troubleshooting)
6. [Security Incident Response](#security-incident-response)
7. [Auth Configuration](#auth-configuration)
8. [OpenFGA](#openfga)
9. [Replay Protection](#replay-protection)
10. [Secret Management](#secret-management)
11. [Tenant Isolation](#tenant-isolation)

---

## Auth Architecture

The current auth model is split across three runtimes:

- **Web**: Supabase browser/session handling, route-level guards, and TanStack Start server functions.
- **Mobile**: Supabase Auth with `expo-secure-store` persistence.
- **Backend**: Encore auth middleware, JWT verification, replay protection, and auth endpoints.

The common data model is still tenant-scoped. Web and backend both resolve tenant and role from `profiles`, and web also loads the matching `tenants` row to build a `TenantSession`.

### Web Auth Flow

The public web entrypoint is the landing route in `apps/web-vite/app/routes/index.tsx`. It stays public. The sign-in route is `apps/web-vite/app/routes/_auth.login.lazy.tsx`.

The browser auth flow is:

1. The user lands on `/` (landing page) and clicks Login to reach `/login`.
2. `/login` always renders the email/password form — it does not auto-redirect authenticated users.
3. Login calls `createSupabaseBrowserClient().auth.signInWithPassword()`.
4. After sign-in, the route reads `profiles.is_super_admin` to choose `/platform` (super admins) or `/dashboard` (regular users).
5. `getBrowserTenantSession()` calls `supabase.auth.getSession()`, then `supabase.auth.getUser()`, then queries `profiles` and `tenants`.
6. Protected route groups use TanStack Router `beforeLoad` guards in:
   - `apps/web-vite/app/routes/_authenticated.tsx` — requires valid session (userId + tenantId)
   - `apps/web-vite/app/routes/_platform.tsx` — requires super admin
   - Persona routes with role-based guards:
     - `_authenticated._admin.tsx` — admin, provider, staff
     - `_authenticated._provider.tsx` — provider, admin
     - `_authenticated._facilities.tsx` — staff, admin
     - `_authenticated._fulfillment.tsx` — staff, admin, provider
7. Logout calls `supabase.auth.signOut()` and navigates to `/login`.

Additional public auth routes:
- `/signup` — multi-step registration form (name, email, password, tenant selection)
- `/consent/:id` — OAuth 2.0 consent flow
- `/unauthorized` — access denied page (shows reason from query params)

There is no web request proxy like `apps/web-vite/app/proxy.ts`. Route protection is implemented inside the router tree.

### Web Server Functions

Web data access uses TanStack Start server functions plus cookie-aware Supabase server clients:

- `apps/web-vite/app/lib/supabase/server.ts` creates the server-side Supabase client from the incoming cookie header.
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` resolves `userId`, `tenantId`, `role`, and `isSuperAdmin` from the current session.
- `apps/web-vite/app/lib/server-fns/middleware/authorization.ts` adds optional OpenFGA checks for route/server-function authorization.
- `apps/web-vite/app/lib/data-layer/runtime.ts` adapts the shared `@khanect/data-layer` hooks to these server functions.

#### Cross-Origin Auth (JWT Interceptor)

Since the web app runs on `localhost:3000` (or `omni.khanect.com`) while Supabase Auth is on `db.khanect.com`, cookies are not sent cross-origin. To solve this, we use a **JWT Interceptor** pattern:

1. **Client-side**: `jwtInterceptorMiddleware` runs before each server function call and injects the Supabase JWT into the `Authorization` header.
2. **Server-side**: `tenantFunctionMiddleware` validates the JWT and resolves tenant context.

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

### Mobile Auth Flow

Both mobile apps use `@supabase/supabase-js` with `expo-secure-store`:

- `apps/mobile-patient/src/lib/supabase.ts`
- `apps/mobile-staff/src/lib/supabase.ts`

Patient auth is a straightforward Supabase session store around `getSession`, `onAuthStateChange`, and `signInWithPassword`.

Staff auth adds gateway-oriented token storage so bearer auth and tenant context can be reused by client-side API helpers.

### Backend Auth Flow

The backend auth service lives in `services/backend/auth`. Its core pieces are:

- `middleware.go` — bearer-token validation, `EncoreAuthHandler`, and request context injection.
- `context.go` — `UserContext` struct with `RequireUserContext`, `RequireTenant`, and `RequireRole`.
- `verifier.go` — JWT validation with JWKS caching and replay protection.
- `validation.go` — token validation with JWKS caching layer.
- `service.go` — API service with verify, introspect, refresh, revoke, and me endpoints.
- `errors.go` — auth-specific error types and safe HTTP error mapping.
- `compat.go` — compatibility layer with Claims struct and context helpers.

The backend extracts `role` and `tenant_id` from top-level claims or `app_metadata`, then injects a `UserContext` into the request context. Protected handlers use `RequireUserContext`, `RequireTenant`, and `RequireRole`.

#### Security and Observability

The `services/backend/security/jwt` package provides:
- `SecurityConfig` — JWT validation configuration (audiences, issuer, clock skew, signing algorithms)
- `SecurityValidator` — comprehensive claim validation (type, algorithm, issuer, audience, replay)
- `ReplayCache` — interface with Redis, in-memory, and no-op implementations
- `JTIValidator` — JWT ID format validation

The `services/backend/observability/auth` package provides:
- `AlertManager` — sliding-window alert detection (P1-P4 severity levels)
- `Logger` — privacy-compliant structured JSON logging with SHA-256 user masking
- Prometheus metrics — auth attempts, latency, token refresh, session tracking, security events

Important caveat: the token service is still partially implementation-limited. Refresh tokens are stored in-memory in the current service code, so do not document it as a durable session store.

### Authorization

OpenFGA is present in the web-vite codebase, but its behavior depends on configuration:

- `disabled` skips checks.
- `shadow` checks and logs but does not block.
- `enforce` blocks on denial.

The live checks are implemented in `apps/web-vite/app/lib/auth/check.ts` and composed through route/server-function middleware, not tRPC procedure guards.

### What Is No Longer True

- There is no `apps/web` Next.js app in this repo.
- There is no `proxy.ts` request boundary in the live web stack.
- The live web auth boundary is not tRPC procedure guards.
- The public root route is a landing page, not an auto-redirect to `/dashboard`.
- `/login` does not auto-redirect authenticated users — it always shows the login form.

---

## API Authentication Guide

Khanect Omni Health uses Supabase Auth as the identity provider. The current auth surfaces are:

1. Web, via `apps/web-vite` route-level auth and cookie-aware server functions.
2. Mobile, via Supabase Auth with secure token persistence.
3. Backend, via Encore bearer-token endpoints.

The old web+tRPC architecture is no longer the source of truth for the live app.

### Web Authentication

The web app signs users in with `signInWithPassword` and stores the Supabase session in the browser. The browser session is then resolved from `profiles` and `tenants` by `getBrowserTenantSession()`.

```ts
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getBrowserTenantSession } from "@/lib/auth/browser-session";

const supabase = createSupabaseBrowserClient();

await supabase.auth.signInWithPassword({
  email: "user@example.com",
  password: "secret",
});

const session = await getBrowserTenantSession();
```

Important web rules:

- `/` is public and shows the landing page.
- `/login` always renders the login form — it does not auto-redirect authenticated users.
- After successful sign-in, the user is routed to `/platform` (super admins) or `/dashboard` (regular users).
- Protected route groups use TanStack Router `beforeLoad` guards.
- Server functions read the incoming `Authorization` header (JWT) and resolve tenant context server-side.
- Logout calls `supabase.auth.signOut()` and navigates back to `/login`.

The web app does not use the removed `apps/web` Next.js request proxy.

#### Server Functions with JWT Auth

Since the web app and Supabase Auth are on different origins (cross-origin), server functions use **JWT Interceptor** middleware to pass the auth token:

```typescript
import { createServerFn } from "@tanstack/react-start";
import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from "./middleware";

export const listPatientsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // context.userId and context.tenantId are available
    return fetchPatients(context.tenantId);
  });
```

**Key points:**
- `jwtInterceptorMiddleware` MUST be first - it injects the JWT from Supabase session into the request
- `tenantFunctionMiddleware` validates the JWT and resolves tenant context
- This pattern bypasses the cross-origin cookie limitation

### Mobile Authentication

Both mobile apps use Supabase Auth with `expo-secure-store` as the session storage adapter.

```ts
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: {
      getItem: SecureStore.getItemAsync,
      setItem: SecureStore.setItemAsync,
      removeItem: SecureStore.deleteItemAsync,
    },
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

Patient and staff apps both use `signInWithPassword`, `getSession`, `refreshSession`, and `signOut`. The staff app also persists token metadata so direct API clients can send bearer auth plus tenant context.

### Backend Authentication

The Encore auth service exposes real endpoints in `services/backend/auth/service.go`:

- `/auth/health` — health check (public, raw)
- `/auth/verify` — verify token and return claims (public)
- `/auth/introspect` — RFC 7662 token introspection (public)
- `/auth/refresh` — refresh access token (public)
- `/auth/revoke` — revoke token (requires auth)
- `/auth/me` — get current user context (requires auth)

Bearer token validation is handled in `services/backend/auth/middleware.go`. The middleware validates signatures, extracts claims, and injects a `UserContext` containing `UserID`, `TenantID`, `Role`, and `Email`.

The backend accepts tenant and role from either top-level claims or `app_metadata`. That matches the current code in `services/backend/auth/middleware.go` and `services/backend/auth/context.go`.

### Token Lifecycle

- Access tokens are short-lived.
- Refresh tokens are single-use in the current auth service.
- Expired-token responses can include `X-Token-Expired: true`.

The backend token service currently uses in-memory refresh-token storage. Treat it as the live implementation, but do not document it as a durable database-backed session ledger.

### Making Authenticated Requests

For backend and mobile clients, send the Supabase access token as a bearer token:

```http
Authorization: Bearer <access_token>
X-Correlation-ID: <optional-trace-id>
```

Examples:

```bash
curl -H "Authorization: Bearer $TOKEN" \
  https://api.khanect.health/v1/patients
```

```ts
const response = await fetch("https://api.khanect.health/v1/patients", {
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
});
```

### Error Handling

Current auth error handling comes from backend code in `services/backend/auth/errors.go`:

- Missing token -> `401 Unauthorized`
- Invalid format -> `401 Unauthorized`
- Expired token -> `401 Unauthorized` and `X-Token-Expired: true`
- Invalid signature -> `401 Unauthorized`
- Invalid claims -> `401 Unauthorized`
- Replay detected -> `401 Unauthorized`

If the backend returns an expired-token response, refresh the token and retry once. If refresh fails, force re-authentication.

### Multi-Tenant Rules

Web and backend both depend on tenant-aware profile data.

- Web resolves tenant and role from `profiles` and `tenants`.
- Backend resolves tenant and role from JWT claims or `app_metadata`.
- Super admins are identified by `profiles.is_super_admin` on the web side and can reach `/platform`.

Cross-tenant access is blocked for regular users.

### OpenFGA

OpenFGA is wired into the web-vite codebase, but its effect depends on runtime configuration. If it is unconfigured, checks fall back rather than enforcing.

### What To Stop Saying

- The web app is not a Next.js+tRPC app.
- The web app does not rely on SSR cookies in the old `apps/web` surface.
- Mobile does not use the web app's browser session flow.
- The live web auth boundary is not the old `proxy.ts` request middleware.
- `/login` does not auto-redirect authenticated users — it always shows the form.

---

## Server Functions Authentication

Web-vite uses TanStack Start server functions for data fetching. Since the web app runs on `localhost:3000` (or `omni.khanect.com`) while Supabase Auth is on `db.khanect.com`, cookies are not sent cross-origin. We solve this using a **JWT Interceptor** pattern.

### The Problem

1. **Cross-origin cookies**: Browser cookies are scoped to the domain that set them (`db.khanect.com`)
2. **Server functions**: TanStack Start server functions need authentication
3. **No cookies**: Requests from `localhost:3000` to the server don't include Supabase auth cookies

### The Solution: JWT Interceptor

We use two middlewares working together:

1. **`jwtInterceptorMiddleware`** (client-side): Injects the Supabase JWT into the `Authorization` header
2. **`tenantFunctionMiddleware`** (server-side): Validates the JWT and resolves tenant context

### Usage

#### Basic Server Function

```typescript
import { createServerFn } from "@tanstack/react-start";
import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from "./middleware";

export const listPatientsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // context.userId, context.tenantId, context.role, context.isSuperAdmin
    return fetchPatients({ tenantId: context.tenantId });
  });
```

#### With Authorization

```typescript
import { createAuthorizationMiddleware } from "./middleware/authorization";

export const createPatientServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "patient.register",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .validator((input) => v.parse(CreatePatientSchema, input))
  .handler(async ({ context, data }) => {
    return insertPatient({ tenantId: context.tenantId, data });
  });
```

#### With Audit Logging

```typescript
import { auditMutationMiddleware } from "./middleware/audit";

export const updatePatientServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({ action: "patient.write", ... }),
    auditMutationMiddleware, // Logs mutation for DPDP compliance
  ])
  .handler(async ({ context, data }) => {
    return updatePatient({ tenantId: context.tenantId, data });
  });
```

### Important Rules

1. **Order matters**: `jwtInterceptorMiddleware` must be **first**
2. **All auth-required functions**: Every server function that needs auth MUST include both middlewares
3. **Optional auth**: For optional auth, use `optionalTenantFunctionMiddleware` (when available)

### How It Works

**Client Side (jwtInterceptorMiddleware)**:
```typescript
const customFetch: typeof fetch = async (url, init) => {
  const headers = new Headers(init?.headers);
  const session = await supabase.auth.getSession();
  
  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }
  
  return fetch(url, { ...init, headers });
};

return next({ fetch: customFetch });
```

**Server Side (tenantFunctionMiddleware)**:
```typescript
async ({ next }) => {
  // Try 1: TanStack Start session (for SSR with cookies)
  const session = await useAppSession();
  if (session.data.userId) {
    return next({ context: session.data });
  }
  
  // Try 2: JWT from Authorization header (for client-side with cross-origin)
  const authHeader = getRequestHeader("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const user = await supabase.auth.getUser(jwtToken);
    // Resolve tenant from profiles table
    return next({ context: tenantContext });
  }
  
  throw new Error("Unauthorized: No active session or valid token");
}
```

### SSR Considerations

During SSR (Server-Side Rendering), `jwtInterceptorMiddleware` doesn't run (it's client-only). For pages using auth-required data:

**Option 1: Skip SSR for auth data**
```typescript
const { data } = useQuery({
  ...patientsListQueryOptions(runtime),
  enabled: typeof window !== 'undefined', // Only fetch on client
});
```

**Option 2: Use TanStack Start session**
```typescript
await session.update({
  userId: authData.user.id,
  tenantId: profile.tenant_id,
  role: profile.role,
});
```

### Troubleshooting

**"Unauthorized: No active session or valid token"**

1. Is `jwtInterceptorMiddleware` included in the middleware chain?
2. Is the user logged in? (check browser console for `[jwt-interceptor]` logs)
3. For SSR pages: Are you using `useQuery` with `enabled: typeof window !== 'undefined'`?

**Debug logging**:
- `[jwt-interceptor]` - Shows if JWT is being added
- `[tenant-context]` - Shows if JWT is being received and validated

### Files

- `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts`
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`
- `apps/web-vite/app/lib/server-fns/middleware/authorization.ts`
- `apps/web-vite/app/lib/server-fns/middleware/audit.ts`
- `apps/web-vite/app/lib/server-fns/middleware/index.ts`

---

## Route-Guard Patterns

Web-vite route guards in `_authenticated.tsx` and `_platform.tsx` follow two patterns that aren't covered by the server-function middleware above. Both are per the official TanStack Router docs.

### `isRedirect()` for error discrimination

When a `beforeLoad` body can throw a `redirect()` (intentional) or a real error (network, Supabase config, etc.), the catch block must distinguish them. The official `isRedirect(error)` helper does this without depending on TanStack's internal error shape.

**Pattern** (in both `_authenticated.tsx` and `_platform.tsx`):

```ts
import { createFileRoute, isRedirect, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    try {
      const session = await getBrowserTenantSession();
      if (!session?.userId) throw redirect({ to: "/login" });
      return { session };
    } catch (error) {
      if (isRedirect(error)) throw error;          // intentional — pass through
      console.error("[auth] Session fetch failed:", error);
      throw redirect({ to: "/login" });            // real error — bounce
    }
  },
});
```

**Before** (hand-rolled, fragile):

```ts
// _platform.tsx — old check that depended on undocumented _type/to props
if (error && typeof error === "object" && ("_type" in error || "to" in error)) {
  throw error;
}
```

The `isRedirect` helper is version-stable; the hand-rolled check would silently break if TanStack's internal redirect shape changes in a future version.

Official: <https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes#handling-auth-check-failures>.

### `pendingComponent` for async route guards

TanStack Router can render a route `pendingComponent` while loader/before-load work is still resolving. By default, pending UI appears only after the optimistic pending threshold (`pendingMs`, default 1s) and stays visible for at least the flash-prevention threshold (`pendingMinMs`, default 500ms).

`_authenticated.tsx` and `_platform.tsx` both use this for auth-session resolution so protected routes show branded loading states instead of blank shells during Supabase/session checks.

```ts
// apps/web-vite/app/routes/_authenticated.tsx
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => { /* auth guard */ },
  pendingComponent: AuthLoading,
  errorComponent: AuthErrorComponent,
  notFoundComponent: NotFoundComponent,
  component: AuthenticatedLayout,
});
```

Use `pendingComponent` for route-level async work that can take long enough to need visible feedback. Keep fast component-local fetch states inside TanStack Query hooks.

Official: <https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#showing-a-pending-component>.

### `notFoundComponent` on pathless layouts

`beforeLoad` typically throws `redirect()` for auth failures. For "the URL is valid but no child route matches", the router throws `notFound()` and looks for the nearest `notFoundComponent`.

Pathless layout routes (`_authenticated`, `_platform`) wire a single `notFoundComponent` to catch every unmatched child path in one place — no per-route boilerplate.

```ts
// apps/web-vite/app/routes/_authenticated.tsx
import { NotFoundComponent } from "../components/shell/error-components";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => { /* auth guard */ },
  errorComponent: AuthErrorComponent,
  notFoundComponent: NotFoundComponent,    // catches any unmatched child path
  component: AuthenticatedLayout,
});
```

`_platform.tsx` uses the same boundary explicitly for super-admin-only routes:

```ts
// apps/web-vite/app/routes/_platform.tsx
export const Route = createFileRoute("/_platform")({
  beforeLoad: async () => { /* super-admin guard */ },
  pendingComponent: PlatformAuthLoading,
  notFoundComponent: NotFoundComponent,
});
```

The shared `NotFoundComponent` lives in `apps/web-vite/app/components/shell/error-components.tsx` and renders the branded "Page not found" page with a "Go to dashboard" CTA.

| Path pattern | Component that renders |
|---|---|
| `/_authenticated/_provider/<known>` | Wildcard's own component |
| `/_authenticated/_provider/<unknown>` | Wildcard's `notFoundComponent` (the route itself throws `notFound()` from its loader) |
| `/_authenticated/_admin/typo` (no match) | `_authenticated`'s `notFoundComponent` |
| `/_platform/typo` (no match) | `_platform`'s `notFoundComponent` |

Official: <https://tanstack.com/router/latest/docs/framework/react/guide/not-found-errors>.

---

## Auth Troubleshooting

This runbook is for the live auth stack: Web (`apps/web-vite`), Mobile (`apps/mobile-patient` and `apps/mobile-staff`), Backend (`services/backend/auth`).

If a symptom mentions `apps/web`, `proxy.ts`, or the old tRPC request boundary, the documentation is stale.

### Quick Diagnostic Checklist

- Is the browser session present in Supabase?
- Does the user have a `profiles` row with `tenant_id`, `role`, and `is_super_admin`?
- Does the tenant row exist in `tenants`?
- Are `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set for web-vite?
- Are `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` set for mobile?
- Is the backend receiving a bearer token, and is it expired?
- Is the route being blocked by `beforeLoad` or by `tenantFunctionMiddleware`?
- Is OpenFGA configured, or is the code falling back to allow-all behavior?

### 1. `/` or `/login` behaves incorrectly

**Expected behavior**

- `/` is a public landing page with a Login button.
- `/login` always renders the email/password form — it does not auto-redirect.
- After successful sign-in, the user is routed to `/platform` (super admins) or `/dashboard` (regular users).

**If the login form does not appear**

- Check `apps/web-vite/app/routes/_auth.login.lazy.tsx` for any redirect logic that may have been re-introduced.
- Check the `_auth.tsx` layout renders the `<Outlet />` correctly.

**If sign-in succeeds but routes to the wrong place**

- Confirm `profiles.is_super_admin` is correct for the account.
- Check `getAuthenticatedHomePath()` in `apps/web-vite/app/lib/auth/login-flow.ts`.
- Confirm the user has a matching `tenants` row.

### 2. Web server functions return `Unauthorized: No active session or valid token`

This usually comes from `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`.

**Check**

- Does the request include the `Authorization` header with a valid JWT?
- Is `jwtInterceptorMiddleware` included as the **first** middleware in the server function?
- Are the web Supabase env vars present?
- Can `supabase.auth.getUser()` resolve the current user?
- Does the user have a `profiles` row with both `tenant_id` and `role`?
- For **SSR issues**: Are you using `useSuspenseQuery` without `enabled: typeof window !== 'undefined'`? This causes SSR auth failures because JWT interceptor only runs on client.

**Typical fix**

- Ensure all server functions use: `.middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])`
- For data fetching in components, use `useQuery` with `enabled: typeof window !== 'undefined'` instead of `useSuspenseQuery` to skip SSR
- Re-check the Supabase browser login state.
- Fix the `profiles` row.
- Fix the `tenants` row if the profile references a missing tenant.

### 3. Token expired

The backend emits expired-token responses through `services/backend/auth/errors.go`. Expired responses can include `X-Token-Expired: true`.

**Fix**

- Web: let the browser re-authenticate through Supabase session handling.
- Mobile: call `refreshSession()` and retry once.
- Backend/client integration: refresh the token and retry the original request once.

### 4. Invalid signature, issuer, or claims

These are backend JWT validation failures from `services/backend/auth/verifier.go` and `services/backend/auth/errors.go`.

**Fix**

- Re-authenticate the user.
- Verify the backend is pointed at the correct Supabase URL and JWT secret.

### 5. Replay detected

Replay protection exists in backend code and is keyed by `jti`.

**Fix**

- Force sign-out and re-authentication.
- Revoke the affected session if the backend path supports it.
- Treat repeated replay events as a security incident.

### 6. Super admin cannot reach `/platform`

The web platform route is gated in `apps/web-vite/app/routes/_platform.tsx`.

**Fix**

- Correct the profile row.
- Re-sign in so the browser session picks up the latest profile state.

### 7. OpenFGA or authorization behaves differently than expected

**Fix**

- If OpenFGA is unconfigured, expect fallback allow behavior.
- If you need blocking behavior, confirm the service is actually running with the right config.

### 8. Mobile auth or token storage looks broken

**Fix**

- Clear stale secure-store entries.
- Sign out and sign back in.
- Verify the mobile Supabase env vars.

### 9. Backend auth endpoint failures

The backend auth service exposes `/auth/verify`, `/auth/refresh`, `/auth/revoke`, `/auth/me`, and `/auth/health`.

**Fix**

- Verify the bearer token format.
- Verify the backend is using the right Supabase URL and JWT secret.
- Re-authenticate if the token or refresh token is stale.

### 10. CORS errors on login or API calls from local dev

**Symptoms**

- Browser console shows `Cross-Origin Request Blocked` for `https://db.khanect.com/auth/v1/token` or `https://db.khanect.com/rest/v1/...`.
- Error messages reference specific headers not allowed.
- Login form shows "NetworkError when attempting to fetch resource."

**Fix**

- The Kong CORS config lives in ConfigMap `kong-config` in the `supabase` namespace on DOKS. See `30-runbooks/deployment.md` for the full config and how to update it.
- After updating, restart Kong: `kubectl -n supabase rollout restart deployment kong`.

### 11. Supabase completely unreachable (connection timeout)

**Symptoms**

- `curl https://db.khanect.com/auth/v1/health` times out.
- All ingresses (`db.khanect.com`, `api.khanect.com`, `omni.khanect.com`) are down.
- Browser shows `Status code: (null)` in CORS errors (indicates network failure, not header mismatch).

**Fix**

1. If the ingress-nginx-controller service type is `NodePort` instead of `LoadBalancer`, the DigitalOcean Load Balancer was deleted:
   ```bash
   kubectl -n ingress-nginx annotate svc ingress-nginx-controller kubernetes.digitalocean.com/load-balancer-id-
   kubectl -n ingress-nginx patch svc ingress-nginx-controller -p '{"spec":{"type":"LoadBalancer"}}'
   ```
2. Wait for the new LB IP (1-3 minutes).
3. Update DNS A records at Hostinger for all domains to the new LB IP.
4. Wait for DNS propagation or use `/etc/hosts` (or Windows `hosts` file) as a temporary override.

---

## Security Incident Response

This runbook covers authentication-related security incidents for the live Khanect Omni Health auth stack.

### Incident Severity

- P1: active replay attack, confirmed credential compromise, or mass revocation requirement
- P2: invalid signature spikes, suspicious refresh patterns, or elevated auth failure rates
- P3: isolated account anomalies, clock skew, or repeated login failures
- P4: single failed login or a client-side auth error

### Incident 1: Token Replay

Replay protection is real in backend code and keyed by `jti`.

**Signals**

- `replay_detected` in backend logs or metrics
- The same token used more than once
- Unexpected repeated refresh attempts

**Immediate response**

1. Confirm the event is real and not a duplicate log line.
2. Identify the affected user, tenant, and correlation ID.
3. Force sign-out and re-authentication for the affected session.
4. If the token service is in play, revoke the current token family and reissue only after verification.

**Investigation**

- Review `services/backend/auth/verifier.go` and `services/backend/security/jwt/replay.go`.
- Check `services/backend/observability/auth/alerts.go` for `DetectReplayAttack()` alerts.
- Check whether the replay came from the same device, a second device, or a proxy.
- Verify whether the token service or replay cache restarted.

### Incident 2: Brute Force or Credential Stuffing

**Signals**

- Elevated failed-auth counts
- Many login attempts against the same account or IP range
- Suspicious refresh failures or repeated invalid-token responses

**Immediate response**

1. Confirm the spike in the auth metrics.
2. Identify the source IPs and target accounts.
3. Increase monitoring on the affected accounts and tenants.
4. If needed, temporarily block the source at the edge or platform layer.

**Recovery**

- Ask affected users to change passwords if compromise is suspected.
- Watch for follow-on replay or refresh abuse.

### Incident 3: Invalid Signature, Issuer, or Claims

These are backend JWT validation failures from `services/backend/auth/verifier.go` and `services/backend/auth/errors.go`.

**Signals**

- `Invalid token signature`
- `Invalid token issuer`
- `Invalid token claims`
- `Malformed authorization token`

**Immediate response**

1. Check whether the backend is pointed at the correct Supabase project.
2. Check whether the JWT secret or JWKS source has drifted.
3. Re-authenticate users if the token appears to come from the wrong project or an old signing key.

### Incident 4: Refresh Failures Or Expired Tokens

**Signals**

- Frequent `Token has expired`
- Refresh failures
- Users being bounced back to sign-in

**Recovery**

- Web users should re-authenticate through Supabase session handling.
- Mobile users should refresh their session or sign back in.

### Incident 5: Super Admin Access Regression

**Signals**

- A super admin cannot reach `/platform`
- A non-super admin reaches a platform route

**Immediate response**

1. Check `profiles.is_super_admin`.
2. Check the browser session resolution in `apps/web-vite/app/lib/auth/browser-session.ts`.
3. Check the route guard in `apps/web-vite/app/routes/_platform.tsx`.

### Response Workflow

1. Detect the anomaly from logs, metrics, or user report.
2. Confirm the impacted user, tenant, and route.
3. Contain by forcing sign-out, revoking access, or isolating the affected account.
4. Investigate the underlying auth source: web session, mobile token store, or backend JWT validation.
5. Recover by re-authenticating and validating the full path end to end.
6. Document the timeline and update any stale runbook assumptions.

### Communication

- Use safe, non-PHI language in user notifications.
- Include correlation IDs when you have them.
- Do not expose raw token contents in support chat or tickets.

---

## Auth Configuration

This document reflects the live auth configuration for the current codebase: web in `apps/web-vite`, mobile in Expo, and backend auth in `services/backend`.

Supabase Auth is the identity provider. The browser app uses Supabase client sessions, the mobile apps persist sessions in secure storage, and the Go backend validates JWTs and exposes auth gateway endpoints.

### Web Application

Canonical web env vars are `VITE_*`:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=https://api.khanect.health/v1
VITE_SITE_URL=https://khanect.health
```

The live config loader still accepts compatibility aliases for older deploys:
- `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `API_URL`, `NEXT_PUBLIC_API_URL`
- `SITE_URL`, `NEXT_PUBLIC_SITE_URL`

What the code actually uses:
- `apps/web-vite/app/lib/supabase/client.ts` and `apps/web-vite/app/lib/supabase/server.ts` read `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Protected web routes are guarded in TanStack Router `beforeLoad` hooks, not in a legacy Next.js middleware layer.
- Login and signup are public route-level screens that call Supabase directly.

#### Runtime Deployment

The web runtime consumes Kubernetes secrets, not ad hoc VPS files:

- `web-env` is the namespace-local runtime secret for the web deployment.
- The deploy workflow patches `web-env` before rollout so the runtime values match the build-time values.
- `supabase-jwt` remains the source of truth for the live public Supabase anon key used by deploy automation.

Do not treat `NEXT_PUBLIC_*` as the canonical public contract for this app. Those names are only compatibility aliases.

### Mobile Applications

The Expo apps use public Expo env vars:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_URL=https://api.khanect.health/v1
```

The mobile clients persist auth state with `expo-secure-store` and refresh sessions automatically.

### Backend Auth

The live auth middleware validates bearer JWTs with:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_JWT_SECRET=your-jwt-secret
```

The backend auth surface exposes: `/auth/health`, `/auth/verify`, `/auth/refresh`, `/auth/revoke`, `/auth/me`.

### Supabase Claim Shape

The live auth flow relies on standard Supabase claims plus app metadata:
- `sub`, `email`, `aud`, `iss`, `exp`, `iat`
- `jti` when present
- `app_metadata.role`, `app_metadata.tenant_id`, `app_metadata.is_super_admin`

### Supabase Auth Settings

Recommended settings in Supabase Auth:
- Site URL: `https://khanect.health`
- Redirect URLs: `https://khanect.health/auth/callback`, `khanect://auth/callback`
- Token expiry: 1 hour
- Email confirmations: enabled in production

---

## OpenFGA

> **DEPLOYED in `shadow` mode** (as of 2026-04-23)
> 
> OpenFGA server is running in `auth` namespace (2 replicas). Production store (`01KP6EDQ2TFVPJ70K81EB0EH0M`) has model v1.1 published (24 types). Runtime env vars are rolled out in `apps-production`. Enforcement mode is `shadow` — all decisions logged but not enforced. Blocked on operator review of shadow logs before flipping to `enforce`.

### Enforcement Modes

The web-vite app supports three enforcement modes via `OPENFGA_ENFORCEMENT_MODE`:

- `disabled` — skips all OpenFGA checks and always allows
- `shadow` (default) — calls OpenFGA, logs all decisions, always allows at runtime
- `enforce` — denies access when OpenFGA returns false

### Production Configuration

Production runs OpenFGA in **shadow mode**. The runtime reads these env vars from the `web-vite-env` secret in the `apps-production` namespace:

```bash
OPENFGA_API_URL=http://openfga.auth.svc.cluster.local:8080
OPENFGA_STORE_ID=01KP6EDQ2TFVPJ70K81EB0EH0M
OPENFGA_AUTHORIZATION_MODEL_ID=01KP6FG65C69GNAD8M4YW6KA58
OPENFGA_API_TOKEN=<token>
OPENFGA_ENFORCEMENT_MODE=shadow
OPENFGA_REQUEST_TIMEOUT_MS=2500
```

> **Note:** Staging environment has been fully decommissioned as of v0.6-op.

### Observability

In shadow mode every authorization check is logged with structured JSON:
- `allowed` decisions go to stdout at `info` level
- `denied` decisions (including `wouldDeny` shadow denials) go to stdout at `warn` level
- Each log entry includes `userId`, `tenantId`, `action`, `relation`, `object`, `decision`, `mode`, `source`, and `durationMs`

A lightweight in-memory counter tracks `totalChecks`, `allowed`, `denied`, `shadowDenied`, and `fallback` counts for runtime introspection.

### Pre-Rollout Checklist (Enforce Mode)

1. **Shadow mode burn-in complete** — staging has run shadow mode for at least 7 days with zero unexpected denials.
2. **Tuple sync verified** — `scripts/openfga/sync-tuples.mjs` reports 0 drift for all tenants.
3. **Model published** — `config/openfga/lifecycle.json` contains valid `storeId` and `authorizationModelId`.
4. **Transition readiness** — `scripts/openfga/transition-mode.mjs --verify-only` exits 0.
5. **Canary tenants configured** — `OPENFGA_ENFORCE_CANARY_TENANTS` set for gradual rollout.
6. **Observability ready** — Grafana dashboards for `shadowDenied` and `fallback` events.
7. **Rollback plan documented** — on-call knows `kubectl patch secret` command.

### Emergency Rollback

If enforce mode causes widespread access issues:

```bash
kubectl -n apps-production patch secret web-vite-env --type=json \
  -p='[{"op":"replace","path":"/data/OPENFGA_ENFORCEMENT_MODE","value":"c2hhZG93"}]'
kubectl -n apps-production rollout restart deployment/web-vite
```

The base64 value `c2hhZG93` decodes to `shadow`.

### OpenFGA Coverage Preflight

Phase 19 promotion checks must prove that the live OpenFGA graph covers every active tenant in the rollout surface before any later `enforce` work is considered.

**Commands**:

```bash
# Report mode
node scripts/preflight-release-readiness.mjs --surface=openfga --mode=report

# Strict blocking mode
node scripts/preflight-release-readiness.mjs --surface=openfga --mode=strict

# Tuple evidence source
node scripts/openfga/sync-tuples.mjs --dry-run
```

**Strict mode blocks promotion when**:
- required OpenFGA env vars are missing
- the repo model artifact is missing
- coverage evidence cannot be collected from the dry-run tuple sync
- any uncovered tenant is reported
- any tenant has zero admin-relation tuples

### OpenFGA Shadow Smoke Checklist

Use this checklist during the 24-hour Phase 19 shadow window. The goal is to prove that the live OpenFGA runtime stays reachable, shadow decisions are visible, and fallback conditions are escalated immediately.

**Checklist**:
- Confirm the OpenFGA deployment is healthy and reachable through the internal service only.
- Confirm the web runtime is reading `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, and `OPENFGA_AUTHORIZATION_MODEL_ID` from the live shadow environment.
- Confirm `openfga.shadow_deny` events are present for expected policy mismatches and are not treated as outages.
- Confirm `openfga.fallback` events are zero or explained; any non-zero spike requires immediate escalation.
- Confirm the audit payload includes `authorization_action`, resource type, rollout context, enforcement mode, and correlation ID.
- Confirm the first 24 hours after shadow cutover remain clean: no unexplained fallback bursts, no repeated timeout storms, and no tenant-scoped anomaly clusters.

**Escalation Triggers**:
- Page immediately on any `openfga.fallback` event caused by timeout, HTTP failure, missing configuration, or other runtime reachability issues.
- Escalate immediately if fallback events cluster by tenant or appear across more than one tenant.
- Escalate if the dashboard shows rising shadow denies paired with unexpected fallback noise.
- Escalate if the audit trail stops recording OpenFGA decisions or the correlation ID is missing from the metadata path.

---

## Replay Protection

Replay protection is implemented in the backend, but it is not a distributed, cluster-wide nonce service yet.

### What Exists Today

**1. Short token lifetime**: The live auth flow still relies on short-lived JWTs as the first line of defense.

**2. JWT `jti` tracking in the backend verifier**: `services/backend/auth/verifier.go` parses `jti` into `claims.TokenID` and checks it against an in-memory `seenTokens` cache:
- if the token has no `jti`, replay checking is skipped
- if the `jti` has already been seen, verification returns `ErrReplayDetected`
- if the `jti` is new, it is stored until token expiry
- expired entries are cleaned up by a background goroutine

That means replay protection is active, but it is process-local unless the verifier is wired to a shared cache.

**3. Shared replay-cache abstractions exist**: `services/backend/security/jwt/replay.go` defines reusable cache implementations:
- `RedisReplayCache`
- `InMemoryReplayCache`
- `NoOpReplayCache`

Those types are available for a distributed deployment, but the live verifier path still uses the in-memory `seenTokens` map by default.

### Current Deployment Reality

- Replays are detected by the backend auth verifier, not by the web app.
- The protection is strongest within a single running backend process.
- A backend restart clears the in-memory replay cache.
- Multiple backend instances do not share replay state unless the verifier is connected to a shared cache.

### What This Is Not

- It is not a Redis-backed distributed nonce service in production today.
- It is not request signing.
- It is not a client-side browser token binding mechanism.

### Operational Guidance

- Keep access tokens short-lived.
- Preserve `jti` if the issuer provides it.
- Treat missing `jti` as a reduced-security path.
- If the deployment needs cross-instance replay protection, wire the verifier to a shared `ReplayCache` implementation.

---

## Secret Management

We use a split secret model:

| Environment | Method | Location |
|-------------|--------|----------|
| **Local Development** | `.env.local` file | Developer machine (gitignored) |
| **CI/CD** | GitHub Secrets | Repository settings (ephemeral GitHub-hosted `ubuntu-latest` runners) |
| **Runtime (DOKS)** | Kubernetes Secrets | DOKS cluster namespaces |

CI runners are ephemeral GitHub-hosted VMs. They receive secrets only via GitHub Actions secrets/environments for the duration of a job; they are not a durable secret store. The web and backend runtimes consume Kubernetes secrets on DOKS.

### Quick Start

**Local Development**:
```bash
cp .env.example .env.local
# Fill in your secrets (get from team lead or 1Password)
pnpm dev
```

`.env.local` is gitignored and should never be committed.

### GitHub Secrets (for CI/CD)

Repository admins should add these in **Settings > Secrets and variables > Actions**.

#### Required Secrets

| Secret Name | Purpose | Used In |
|-------------|---------|---------|
| `SUPABASE_SERVICE_ROLE_KEY` | Backend database access | deploy-staging.yml |
| `MANAGED_PG_PASSWORD` | CloudNativePG password | deploy-staging.yml |
| `REDIS_PASSWORD` | Redis authentication | deploy-staging.yml |
| `DIGITALOCEAN_ACCESS_TOKEN` | DO API + DOCR access | deploy-staging.yml, deploy-production.yml |
| `DOKS_CLUSTER_ID` | DOKS cluster kubeconfig target | deploy-staging.yml, deploy-production.yml |
| `ENCORE_AUTH_KEY` | Encore build authentication | deploy-staging.yml |
| `ABDM_CLIENT_ID` | ABDM integration | deploy-staging.yml |
| `ABDM_CLIENT_SECRET` | ABDM integration | deploy-staging.yml |
| `ABDM_CALLBACK_KEY` | ABDM callback verification | deploy-staging.yml |

#### Derived Values, Not GitHub Secrets

These values are still required by the web app, but the deploy workflows do not treat them as the canonical GitHub secret source:

| Value | Source of Truth | Delivery Path |
|-------|-----------------|---------------|
| `VITE_SUPABASE_URL` | Supabase project URL | Exported in workflow, patched into `web-env`, passed as Docker build arg |
| `VITE_SUPABASE_ANON_KEY` | `supabase/supabase-jwt` secret (`ANON_KEY`) | Read by workflow from cluster, patched into `web-env`, passed as Docker build arg |
| `VITE_API_URL` | API base URL | Exported in workflow, patched into `web-env`, passed as Docker build arg |
| `VITE_SITE_URL` | Public site URL | Exported in workflow, patched into `web-env`, passed as Docker build arg |

### Runtime Secrets on DOKS

**Web Runtime**: The web deployment consumes the namespace-local `web-env` secret (`apps-production/web-vite-env`). The deploy workflows patch `web-env` before rollout so the runtime env and Docker build args stay aligned.

**Supabase JWT and Kong**: `supabase-jwt` is not stored in `infra/k8s/supabase/secrets.yaml`. It is managed by:
```bash
bash scripts/generate-supabase-jwt.sh
```

That script is the source of truth for:
- `supabase/supabase-jwt`
- live Kong key-auth credentials inside `kong-config`

This prevents `kubectl apply -k infra/k8s/supabase` from overwriting live JWT/Kong values with placeholders.

### Secret Rotation

**When to Rotate**:
- Team member leaves
- Suspected compromise
- Quarterly security review
- Any secret is pasted into chat, logs, or tickets

**How to Rotate**:
1. **Supabase JWT / anon / service role path**: Rotate or regenerate the underlying values. Re-run `bash scripts/generate-supabase-jwt.sh`. Re-run the affected deploy so `web-env` and web build args pick up the new values.
2. **DigitalOcean**: Regenerate `DIGITALOCEAN_ACCESS_TOKEN`. Update GitHub Secrets immediately.
3. **GitHub**: Update the secret in repository settings.
4. **Redis / DB**: Update the Kubernetes secret and restart the affected workloads.

### Security Checklist

- [ ] `.env.local` is in `.gitignore`
- [ ] No secrets in commit history
- [ ] GitHub Secrets are set
- [ ] Runtime secrets live in DOKS, not ad hoc VPS files
- [ ] `supabase-jwt`, `kong-config`, and `web-env` stay in sync after Supabase changes
- [ ] Production secrets rotated quarterly
- [ ] Team uses password manager for local secrets

---

## Tenant Isolation

Tenant isolation is enforced across the web app, backend, and database. The model is shared database plus tenant-scoped rows, with RLS as the final barrier.

### Web Tenant Context

`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` resolves tenant context from the request cookie and the Supabase session:

- creates a Supabase server client from the incoming cookie
- calls `auth.getUser()`
- queries the `profiles` table for `tenant_id`, `role`, and `is_super_admin`
- returns `{ userId, tenantId, role, isSuperAdmin }`

If the session is missing or incomplete, the middleware throws a structured unauthorized error or a `Tenant context is required` failure.

The same pattern is used by protected server functions, so the web app does not depend on caller-supplied tenant headers.

### Route Guards

Web routes that need authenticated access are guarded with TanStack Router `beforeLoad` hooks in the current route tree. Public auth screens stay public, but dashboard and platform routes require a resolved session.

### Backend Tenant Context

The Go backend validates bearer JWTs and injects user context from the token claims:

- `sub` for user ID
- `tenant_id` from the token or app metadata
- `role` from the token or app metadata
- `is_super_admin` from app metadata where needed

This is the source of truth for backend tenant-aware operations.

### Database Isolation

Row Level Security remains required, but current backend runtime isolation must not rely on RLS alone. PostgreSQL roles with `BYPASSRLS` bypass row security, and table owners bypass RLS unless `FORCE ROW LEVEL SECURITY` is enabled (PostgreSQL Row Security Policies). The current known gap is documented in `docs/security/security-findings.md`.

Practical rule:
- application and backend code must scope queries with explicit tenant predicates
- runtime DB roles must not use `BYPASSRLS` once worker roles/pools are split
- database RLS must still deny accidental cross-tenant access for non-bypass roles

### Security Layers

**Layer 1: Application**
- JWT validation
- session and tenant resolution
- role checks

**Layer 2: Backend Middleware**
- authenticated user context
- tenant-aware request handling
- safe unauthorized failures

**Layer 3: Database RLS**
- deny by default
- final isolation barrier

### Audit Logging

Backend audit logging is implemented across the Go domain services. Denied access and tenant-scoped actions are now expected to be logged through the shared audit logging package.

### Testing

Use real authenticated sessions when testing tenant isolation:
- verify access with two different user/tenant combinations
- confirm that cross-tenant reads and writes fail
- check that the failure path is `401` or `403` depending on where the request is rejected

Do not rely on a manually supplied `X-Tenant-ID` header as the isolation mechanism. The live app resolves tenant context from the authenticated session and profile lookup.

### Best Practices

1. Always resolve tenant context from auth state, not from untrusted client headers.
2. Keep tenant checks in the web layer, backend layer, and database layer.
3. Treat missing tenant context as a hard failure.
4. Preserve tenant IDs in logs only when needed for auditability.
5. Keep RLS enabled on tenant-scoped tables.

---

*Last Updated: 2026-04-28 — consolidated from `auth/*` and `security/*`*
