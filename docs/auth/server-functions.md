# Server Functions Authentication

## Overview

Web-vite uses TanStack Start server functions for data fetching. Since the web app runs on `localhost:3000` (or `omni.khanect.com`) while Supabase Auth is on `db.khanect.com`, cookies are not sent cross-origin. We solve this using a **JWT Interceptor** pattern.

## The Problem

1. **Cross-origin cookies**: Browser cookies are scoped to the domain that set them (`db.khanect.com`)
2. **Server functions**: TanStack Start server functions need authentication
3. **No cookies**: Requests from `localhost:3000` to the server don't include Supabase auth cookies

## The Solution: JWT Interceptor

We use two middlewares working together:

1. **`jwtInterceptorMiddleware`** (client-side): Injects the Supabase JWT into the `Authorization` header
2. **`tenantFunctionMiddleware`** (server-side): Validates the JWT and resolves tenant context

## Usage

### Basic Server Function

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

### With Authorization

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
  .inputValidator((input) => v.parse(CreatePatientSchema, input))
  .handler(async ({ context, data }) => {
    return insertPatient({ tenantId: context.tenantId, data });
  });
```

### With Audit Logging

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

## Important Rules

1. **Order matters**: `jwtInterceptorMiddleware` must be **first**
2. **All auth-required functions**: Every server function that needs auth MUST include both middlewares
3. **Optional auth**: For optional auth, use `optionalTenantFunctionMiddleware` (when available)

## How It Works

### Client Side (jwtInterceptorMiddleware)

```typescript
// Client-side middleware (runs in browser)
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

### Server Side (tenantFunctionMiddleware)

```typescript
// Server-side middleware (runs on server)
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

## SSR Considerations

During SSR (Server-Side Rendering), `jwtInterceptorMiddleware` doesn't run (it's client-only). For pages using auth-required data:

### Option 1: Skip SSR for auth data

```typescript
// Use useQuery with enabled flag instead of useSuspenseQuery
const { data } = useQuery({
  ...patientsListQueryOptions(runtime),
  enabled: typeof window !== 'undefined', // Only fetch on client
});
```

### Option 2: Use TanStack Start session

Login sets a same-domain session cookie that works during SSR:

```typescript
// In login handler
await session.update({
  userId: authData.user.id,
  tenantId: profile.tenant_id,
  role: profile.role,
});
```

## Troubleshooting

### "Unauthorized: No active session or valid token"

**Check:**
1. Is `jwtInterceptorMiddleware` included in the middleware chain?
2. Is the user logged in? (check browser console for `[jwt-interceptor]` logs)
3. For SSR pages: Are you using `useQuery` with `enabled: typeof window !== 'undefined'`?

### Debug logging

Enable debug logs in browser console:
- `[jwt-interceptor]` - Shows if JWT is being added
- `[tenant-context]` - Shows if JWT is being received and validated

## Files

- [`apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts`](../../apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.ts)
- [`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`](../../apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts)
- [`apps/web-vite/app/lib/server-fns/middleware/authorization.ts`](../../apps/web-vite/app/lib/server-fns/middleware/authorization.ts)
- [`apps/web-vite/app/lib/server-fns/middleware/audit.ts`](../../apps/web-vite/app/lib/server-fns/middleware/audit.ts)
- [`apps/web-vite/app/lib/server-fns/middleware/index.ts`](../../apps/web-vite/app/lib/server-fns/middleware/index.ts)
