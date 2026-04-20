# Data Fetching

## Verified Against

- `apps/web-vite/app/lib/server-fns/` (TanStack Start server functions)
- `apps/web-vite/app/lib/data-layer/` (TanStack Query hooks and runtime)
- `apps/web-vite/app/lib/server-fns/middleware/` (JWT, tenant context, audit)

## Current Default Path

The live web app primarily uses **TanStack Start server functions + TanStack Query**.

| Use case | Current path |
| --- | --- |
| server function | `createServerFn()` in `app/lib/server-fns/*.ts` |
| query hook | `useQuery()` from `@tanstack/react-query` |
| mutation hook | `useMutation()` from `@tanstack/react-query` |
| data layer hooks | `@khanect/data-layer` package |
| query client defaults | `src/lib/data-layer/runtime.ts` |

## TanStack Start Server Functions

Server functions are defined using `createServerFn()` and located in `app/lib/server-fns/`:

```ts
import { createServerFn } from '@tanstack/react-start';

export const getPatients = createServerFn({ method: 'GET' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // Server-side logic with tenant isolation
    return fetchPatients(context.tenantId);
  });
```

Features:
- Type-safe server-side code with automatic client-side calling
- Middleware chain for auth, tenant context, and audit logging
- Multi-tenant isolation enforced at the server function level

## Practical Rules

- Use TanStack Start server functions for all new data fetching needs
- Import server functions directly from `~/lib/server-fns/*`
- Use `@khanect/data-layer` for shared query hooks and query options
- Always include the middleware chain for protected routes

## Related Docs

- [`./configuration.md`](./configuration.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../screen-specs/admin/compliance.md`](../screen-specs/admin/compliance.md)
