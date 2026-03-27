# Plan 26-05 Summary: Facilities Routes

## Objective
Create facilities data-layer contracts, query options, hooks, server functions, and all 6 facilities leaf routes with ensureQueryData + useSuspenseQuery per D-08.

## Completed Tasks

### Task 1: Data-Layer Contracts
Created the following files in `@khanect/data-layer`:

| File | Description |
|------|-------------|
| `packages/data-layer/src/contracts/facilities.ts` | Valibot schemas for FacilitiesJob, FacilitiesAlert, and input types |
| `packages/data-layer/src/facilities/query-options.ts` | TanStack Query option builders for jobs, alerts, history |
| `packages/data-layer/src/facilities/hooks.ts` | useSuspenseQuery hooks for facilities data |
| `packages/data-layer/src/query/keys.ts` | Added `facilitiesKeys` for query key management |
| `packages/data-layer/src/runtime/types.ts` | Extended `DataLayerRuntime` with facilities methods |
| `packages/data-layer/src/index.ts` | Barrel exports for facilities modules |

### Task 2: Server Functions
Created tenant-safe server functions:

| File | Description |
|------|-------------|
| `apps/web-vite/app/lib/server-fns/facilities.ts` | Server functions with `tenantFunctionMiddleware` |
| `apps/web-vite/app/lib/server/facilities-data.ts` | Tenant-scoped Supabase queries |
| `apps/web-vite/app/lib/data-layer/runtime.ts` | Web runtime adapter for facilities |

### Task 3: Route Files (6 Routes + 6 Lazy)
All routes use `ensureQueryData` in loaders and `useSuspenseQuery` in lazy components per D-08:

| Route | Config File | Lazy File | Data Pattern |
|-------|-------------|-----------|--------------|
| /facilities | `facilities.tsx` | `facilities.lazy.tsx` | ensureQueryData + useSuspenseQuery |
| /facilities/alerts | `facilities.alerts.tsx` | `facilities.alerts.lazy.tsx` | ensureQueryData + useSuspenseQuery |
| /facilities/history | `facilities.history.tsx` | `facilities.history.lazy.tsx` | ensureQueryData + useSuspenseQuery |
| /facilities/map | `facilities.map.tsx` | `facilities.map.lazy.tsx` | Client-side only (no loader) |
| /facilities/schedule | `facilities.schedule.tsx` | `facilities.schedule.lazy.tsx` | Reuses Phase 25 scheduleWindowQueryOptions |
| /facilities/settings | `facilities.settings.tsx` | `facilities.settings.lazy.tsx` | Minimal loader (session only) |

### Task 4: Route Tree Updates
Updated `apps/web-vite/app/routeTree.gen.ts` to register all 6 facilities leaf routes under `/_authenticated/_facilities`.

## Technical Highlights

### Data-Layer Pattern (D-08 Compliance)
```typescript
// Loader pattern:
await context.queryClient.ensureQueryData(facilitiesJobsQueryOptions(webRuntime))

// Component pattern:
const { data } = useSuspenseQuery(facilitiesJobsQueryOptions(webRuntime))
```

### Tenant Isolation
All server functions use `tenantFunctionMiddleware` and explicit `.eq('tenant_id', tenantId)` filters in data layer.

### Type Safety
- Valibot schemas for runtime validation
- TypeScript interfaces for compile-time safety
- Consistent result types across runtime and hooks

## Commits

1. `e677bffcc` - feat(facilities): create facilities data-layer contracts, query options, and hooks
2. `70bfeacb8` - feat(facilities): create facilities server functions and data layer with tenant isolation
3. `fe01894c1` - feat(facilities): create all 6 facilities routes with ensureQueryData and lazy code splitting
4. `4eb6df94d` - feat(facilities): update route tree with all 6 facilities leaf routes
5. (amend) - fix(facilities): resolve type mismatches and icon imports

## Verification

- ✅ 12 facilities route files created (6 configs + 6 lazy)
- ✅ Data-layer contracts with Valibot schemas
- ✅ Query options with TanStack Query
- ✅ Hooks with useSuspenseQuery
- ✅ Server functions with tenantFunctionMiddleware
- ✅ Route tree updated with all routes

## Notes

- Pre-existing type errors in `runtime.test.ts` and other areas of codebase are not introduced by this plan
- The facilities schedule route reuses Phase 25 schedule query options
- Map route is client-side only as it's interactive
- Settings route has minimal data loading

## Next Steps

Plan 26-06 or next in sequence: Continue with additional route groups (provider, fulfillment) or begin integration verification.
