# @khanect/data-layer

Shared, tenant-safe data access layer for the Khanect Omni Health platform.

Provides runtime-agnostic hooks, query-option builders, Valibot contracts, and
a `DataLayerRuntime` interface that each app surface implements. Hooks and
contracts live here; transport (server functions, tRPC calls) lives in the
surface-local runtime adapters.

## Runtime Adapters

Each app surface provides a concrete adapter that implements the
`DataLayerRuntime` interface:

| Surface | Adapter location | Transport |
|---------|-----------------|-----------|
| `apps/web-vite` | `apps/web-vite/app/lib/data-layer/runtime.ts` | TanStack Start `createServerFn` |
| `apps/mobile-patient` | `apps/mobile-patient/src/lib/data-layer/runtime.ts` | `@khanect/api-client` tRPC proxy |
| `apps/mobile-staff` | `apps/mobile-staff/src/lib/data-layer/runtime.ts` | `@khanect/api-client` tRPC proxy |

The adapter pattern means shared hooks never import from Supabase, tRPC, or any
surface-specific library. Each surface wires transport in its own adapter.

### Web runtime adapter usage

```tsx
// apps/web-vite/app/routes/_authenticated.tsx
import { createWebRuntime } from '~/lib/data-layer/runtime'
import { useTenantSessionQuery } from '@khanect/data-layer'

const runtime = createWebRuntime()

export function DashboardPage() {
  const { data: session } = useTenantSessionQuery(runtime)
  // session is TenantSession | null
}
```

### Mobile runtime adapter usage

```tsx
// apps/mobile-patient/src/screens/ScheduleScreen.tsx
import { createMobilePatientRuntime } from '../lib/data-layer/runtime'
import { useScheduleWindowQuery } from '@khanect/data-layer'

const runtime = createMobilePatientRuntime()

export function ScheduleScreen() {
  const { data } = useScheduleWindowQuery(runtime, {
    from: '2026-03-26T00:00:00Z',
    to: '2026-03-26T23:59:59Z',
  })
  // data is ScheduleWindowResult | undefined
}
```

## Tenant Guarantees

Tenant isolation is enforced at two levels:

1. **Server-function middleware** (`tenantFunctionMiddleware`): Every protected
   `createServerFn` in `apps/web-vite/app/lib/server-fns/` resolves the tenant
   context from the authenticated session, not from client-supplied parameters.
   Tenant scope cannot be overridden by the caller.

2. **Database-level RLS**: The underlying Supabase queries use Row Level Security.
   All queries are scoped to the authenticated user's `tenant_id` from the session.

The `DataLayerRuntime` interface exposes only tenant-safe methods. Surface
adapters must never bypass tenant scope when implementing the interface.

### Tenant context in web adapter

The web adapter's `tenant.getSession()` calls `getTenantSessionServerFn` which
runs entirely server-side and resolves tenant/profile context from the current
Supabase Auth session. Unauthenticated calls are redirected to `/login`; the
adapter returns `null` for graceful handling in hooks.

## Validation Rules

All new validation in migrated-stack code must use **Valibot**, not Zod.

- Contracts live in `packages/data-layer/src/contracts/` as Valibot schemas.
- Server function inputs are validated via `inputValidator()` with Valibot.
- The anti-regression script `scripts/check-migrated-stack-validators.mjs`
  fails CI if `apps/web-vite` or `packages/data-layer` import `zod`.
- Run the check locally: `pnpm run verify:data-layer`

### Adding a new contract

```ts
// packages/data-layer/src/contracts/my-domain.ts
import * as v from 'valibot'

export const MyInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  value: v.string(),
})

export type MyInput = v.InferOutput<typeof MyInputSchema>
export function parseMyInput(raw: unknown): MyInput {
  return v.parse(MyInputSchema, raw)
}
```

Export from `src/index.ts` and add a corresponding `inputValidator` call in
the server function that accepts this input.

## Query Client Factory

Use `createDataLayerQueryClient()` to create a `QueryClient` with the
recommended default settings (30 s staleTime, 30 min gcTime,
`refetchOnWindowFocus: false`):

```ts
import { createDataLayerQueryClient } from '@khanect/data-layer'

const queryClient = createDataLayerQueryClient()
```

This is the factory used by `apps/web-vite` and the mobile apps when
bootstrapping their React Query providers.

## First Vertical Slice

The first migrated vertical slice covers tenant session and schedule window
queries plus a schedule status mutation. It proves the full stack from contract
definition through to runtime adapter and shared hooks.

| Layer | File(s) |
|-------|---------|
| Contracts (Valibot) | `src/contracts/tenant.ts`, `src/contracts/schedule.ts` |
| Query keys | `src/query/keys.ts` |
| Runtime interface | `src/runtime/types.ts` |
| Query-option builders | `src/tenant/query-options.ts`, `src/schedule/query-options.ts` |
| Shared hooks | `src/tenant/hooks.ts`, `src/schedule/hooks.ts` |
| Web server functions | `apps/web-vite/app/lib/server-fns/tenant.ts`, `schedule.ts` |
| Web runtime adapter | `apps/web-vite/app/lib/data-layer/runtime.ts` |
| Mobile patient adapter | `apps/mobile-patient/src/lib/data-layer/runtime.ts` |
| Mobile staff adapter | `apps/mobile-staff/src/lib/data-layer/runtime.ts` |

### Extending the slice

To add a new domain (e.g., `billing`):

1. Add a Valibot contract in `src/contracts/billing.ts`.
2. Add query keys in `src/query/keys.ts`.
3. Add methods to `DataLayerRuntime` in `src/runtime/types.ts`.
4. Add query-option builders in `src/billing/query-options.ts`.
5. Add hooks in `src/billing/hooks.ts`.
6. Export from `src/index.ts`.
7. Implement the new methods in all three runtime adapters.
8. Add server functions (web) or tRPC calls (mobile) behind the adapters.
9. Write contract tests and hook tests following the patterns in `src/__tests__/`.

## Running Tests

```bash
# Contracts and hooks tests
pnpm --filter @khanect/data-layer exec vp test --run

# Web runtime adapter tests
pnpm --dir apps/web-vite run test:run

# Anti-regression guardrail
pnpm run verify:data-layer
```
