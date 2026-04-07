# API Authentication Guide

## Overview

Khanect OMNI uses Supabase Auth as the identity provider. The current auth surfaces are:

1. Web, via `apps/web-vite` route-level auth and cookie-aware server functions.
2. Mobile, via Supabase Auth with secure token persistence.
3. Backend, via Encore bearer-token endpoints.

The old web+tRPC architecture is no longer the source of truth for the live app.

## Web Authentication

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

### Server Functions with JWT Auth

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

## Mobile Authentication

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

## Backend Authentication

The Encore auth service exposes real endpoints in [`services/backend/auth/service.go`](../../services/backend/auth/service.go):

- `/auth/health` — health check (public, raw)
- `/auth/verify` — verify token and return claims (public)
- `/auth/introspect` — RFC 7662 token introspection (public)
- `/auth/refresh` — refresh access token (public)
- `/auth/revoke` — revoke token (requires auth)
- `/auth/me` — get current user context (requires auth)

Bearer token validation is handled in [`services/backend/auth/middleware.go`](../../services/backend/auth/middleware.go). The middleware validates signatures, extracts claims, and injects a `UserContext` containing `UserID`, `TenantID`, `Role`, and `Email`.

The backend accepts tenant and role from either top-level claims or `app_metadata`. That matches the current code in [`services/backend/auth/middleware.go`](../../services/backend/auth/middleware.go) and [`services/backend/auth/context.go`](../../services/backend/auth/context.go).

## Token Lifecycle

- Access tokens are short-lived.
- Refresh tokens are single-use in the current auth service.
- Expired-token responses can include `X-Token-Expired: true`.

The backend token service currently uses in-memory refresh-token storage. Treat it as the live implementation, but do not document it as a durable database-backed session ledger.

## Making Authenticated Requests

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

## Error Handling

Current auth error handling comes from backend code in [`services/backend/auth/errors.go`](../../services/backend/auth/errors.go). Document these behaviors as real:

- Missing token -> `401 Unauthorized`
- Invalid format -> `401 Unauthorized`
- Expired token -> `401 Unauthorized` and `X-Token-Expired: true`
- Invalid signature -> `401 Unauthorized`
- Invalid claims -> `401 Unauthorized`
- Replay detected -> `401 Unauthorized`

If the backend returns an expired-token response, refresh the token and retry once. If refresh fails, force re-authentication.

## Multi-Tenant Rules

Web and backend both depend on tenant-aware profile data.

- Web resolves tenant and role from `profiles` and `tenants`.
- Backend resolves tenant and role from JWT claims or `app_metadata`.
- Super admins are identified by `profiles.is_super_admin` on the web side and can reach `/platform`.

Cross-tenant access is blocked for regular users.

## OpenFGA

OpenFGA is wired into the web-vite codebase, but its effect depends on runtime configuration. If it is unconfigured, checks fall back rather than enforcing.

## What To Stop Saying

- The web app is not a Next.js+tRPC app.
- The web app does not rely on SSR cookies in the old `apps/web` surface.
- Mobile does not use the web app's browser session flow.
- The live web auth boundary is not the old `proxy.ts` request middleware.
- `/login` does not auto-redirect authenticated users — it always shows the form.
