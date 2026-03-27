---
phase: 26-file-based-routing
plan: "06"
subsystem: routing
tags: [tanstack-router, fulfillment, data-layer, valibot]

requires:
  - phase: 26-file-based-routing
    provides: Shell infrastructure, role-gated layout routes

provides:
  - Fulfillment data-layer contracts with Valibot schemas
  - Fulfillment TanStack Query hooks and query options
  - Fulfillment server functions with tenant middleware
  - 6 fulfillment leaf routes with ensureQueryData loaders
  - Fulfillment route registrations in route tree

affects:
  - Phase 27 (OpenFGA Integration)
  - Phase 28 (AI Agent Integration)
  - Mobile v2 data layer alignment

tech-stack:
  added: []
  patterns:
    - "ensureQueryData + useSuspenseQuery pattern per D-08"
    - "Tenant-scoped server functions with middleware"
    - "Valibot schemas for runtime validation"
    - "Colocated query options with server functions"

key-files:
  created:
    - packages/data-layer/src/contracts/fulfillment.ts
    - packages/data-layer/src/fulfillment/query-options.ts
    - packages/data-layer/src/fulfillment/hooks.ts
    - apps/web-vite/app/lib/server/fulfillment-data.ts
    - apps/web-vite/app/lib/server-fns/fulfillment.ts
    - apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.alerts.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.inventory.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx
    - apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx
  modified:
    - packages/data-layer/src/query/keys.ts
    - packages/data-layer/src/runtime/types.ts
    - packages/data-layer/src/index.ts
    - apps/web-vite/app/routeTree.gen.ts

key-decisions:
  - "Colocated query options in server-fns (not data-layer) — following platform pattern"
  - "Fulfillment routes at /queue, /inventory, /alerts (top-level under fulfillment layout)"
  - "Schedule route reuses Phase 25 scheduleWindowQueryOptions"

patterns-established:
  - "Route loader: ensureQueryData(queryOptions) per D-08"
  - "Lazy component: useSuspenseQuery(queryOptions) per D-08"
  - "Server functions: tenantFunctionMiddleware for tenant isolation"
  - "Query options colocated with server functions for web-only routes"

requirements-completed:
  - ROUTE-01

duration: 0min
completed: 2026-03-27
---

# Plan 26-06 Summary: Fulfillment Data-Layer + Routes

**Fulfillment domain with complete data-layer contracts, TanStack Query integration, and 6 file-based routes using ensureQueryData + useSuspenseQuery pattern**

## Performance

- **Duration:** N/A (work completed in previous commits)
- **Started:** 2026-03-27
- **Completed:** 2026-03-27
- **Tasks:** 1
- **Files created:** 19

## Accomplishments

- **Fulfillment Data-Layer Contracts**: Valibot schemas for queue items, inventory, alerts, and board stats with full type inference
- **Query Options + Hooks**: TanStack Query builders and suspense hooks for all fulfillment data fetching
- **Server Functions**: 4 tenant-safe server functions with `tenantFunctionMiddleware` for board, queue, inventory, and alerts
- **6 Leaf Routes**: Fulfillment board, schedule, settings, alerts, inventory, and queue routes with ensureQueryData loaders
- **Route Tree Registration**: All fulfillment routes registered with correct URL paths

## Task Commits

The fulfillment domain implementation was completed in previous commits:

1. **Task 1: Create fulfillment data-layer, server functions, and 6 leaf routes** - Pre-existing

## Files Created/Modified

### Data-Layer (@khanect/data-layer)
- `packages/data-layer/src/contracts/fulfillment.ts` - Valibot schemas and types
- `packages/data-layer/src/fulfillment/query-options.ts` - TanStack Query builders
- `packages/data-layer/src/fulfillment/hooks.ts` - useSuspenseQuery hooks
- `packages/data-layer/src/query/keys.ts` - fulfillmentKeys export added
- `packages/data-layer/src/runtime/types.ts` - Fulfillment runtime interface added
- `packages/data-layer/src/index.ts` - Barrel exports added

### Server Functions (web-vite)
- `apps/web-vite/app/lib/server/fulfillment-data.ts` - Tenant-scoped Supabase queries
- `apps/web-vite/app/lib/server-fns/fulfillment.ts` - Server functions + query options

### Routes (web-vite)
- `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx` - Board route (loader)
- `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` - Board component
- `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.tsx` - Schedule route
- `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` - Schedule component
- `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.tsx` - Settings route
- `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` - Settings component
- `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.tsx` - Alerts route (loader)
- `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` - Alerts component
- `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.tsx` - Inventory route (loader)
- `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` - Inventory component
- `apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx` - Queue route (loader)
- `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` - Queue component

### Route Tree
- `apps/web-vite/app/routeTree.gen.ts` - All 6 fulfillment routes registered

## URL Mapping

| URL | Route File | Description |
|-----|------------|-------------|
| `/fulfillment` | `_authenticated._fulfillment.fulfillment.tsx` | Fulfillment Board |
| `/fulfillment/schedule` | `_authenticated._fulfillment.fulfillment.schedule.tsx` | Schedule view |
| `/fulfillment/settings` | `_authenticated._fulfillment.fulfillment.settings.tsx` | Settings |
| `/alerts` | `_authenticated._fulfillment.alerts.tsx` | Operational alerts |
| `/inventory` | `_authenticated._fulfillment.inventory.tsx` | Inventory management |
| `/queue` | `_authenticated._fulfillment.queue.tsx` | Service queue |

## Data Layer Pattern

All data-driven routes follow the D-08 pattern:

```typescript
// Route loader (eager)
loader: async ({ context }) => {
  await context.queryClient.ensureQueryData(fulfillmentBoardQueryOptions)
}

// Lazy component
const { data: board } = useSuspenseQuery(fulfillmentBoardQueryOptions)
```

## Decisions Made

- **Query options colocated with server functions**: Following the platform routes pattern, query options are in `server-fns/fulfillment.ts` rather than `@khanect/data-layer` since fulfillment is web-only during migration
- **Top-level URLs for alerts/inventory/queue**: These routes are direct children of `_fulfillment` layout, giving them clean URLs at `/alerts`, `/inventory`, `/queue`
- **Schedule route reuses Phase 25 contracts**: The schedule route uses existing `scheduleWindowQueryOptions` from the data-layer rather than creating new ones

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all files were already in place from previous implementation.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Fulfillment domain is complete and ready for integration with:
  - OpenFGA fine-grained authorization (Phase 27)
  - AI agent integration (Phase 28)
  - Mobile v2 data layer alignment (Phase 32)

---
*Phase: 26-file-based-routing*
*Completed: 2026-03-27*
