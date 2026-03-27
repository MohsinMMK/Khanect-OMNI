---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: TanStack Start Migration + Mobile v2
current_phase: 26
current_phase_name: file-based-routing
current_plan: 06
status: complete
stopped_at: Plan 26-06 complete
last_updated: "2026-03-27T09:00:00.000Z"
last_activity: 2026-03-27 -- Plan 26-06 complete (fulfillment data-layer + 6 routes)
progress:
  total_phases: 7
  completed_phases: 3
  total_plans: 21
  completed_plans: 16
  percent: 46
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-26)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 26 — file-based-routing

## Current Position

Phase: 26 (file-based-routing) — COMPLETE (Plan 06 of 09)

**Plan 26-06 Complete:** Fulfillment data-layer contracts + 6 leaf routes with ensureQueryData loaders

| Deliverable | Status |
|-------------|--------|
| Fulfillment contracts | ✅ Valibot schemas for QueueItem, InventoryItem, Alert, BoardStats |
| Fulfillment query options | ✅ `fulfillmentBoardQueryOptions`, `fulfillmentQueueQueryOptions`, etc. |
| Fulfillment hooks | ✅ `useFulfillmentBoardQuery`, `useFulfillmentQueueQuery`, etc. |
| DataLayerRuntime extended | ✅ fulfillment.getBoard, listQueue, listInventory, listAlerts |
| Fulfillment server functions | ✅ `listFulfillmentBoardServerFn`, etc. with tenant middleware |
| Fulfillment data helpers | ✅ `fetchFulfillmentBoard`, `fetchFulfillmentQueue`, etc. |
| Board route | ✅ `/fulfillment` with stats cards and recent items |
| Schedule route | ✅ `/fulfillment/schedule` reusing Phase 25 |
| Settings route | ✅ `/fulfillment/settings` (minimal data) |
| Alerts route | ✅ `/alerts` with severity badges |
| Inventory route | ✅ `/inventory` with stock tracking |
| Queue route | ✅ `/queue` with status filtering |

**Commits:**
- Pre-existing commits for fulfillment implementation

**Next:** Plan 26-08 (Integration verification)

---

## Recent Progress

**Plan 26-06: Fulfillment Data-Layer + 6 Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 19 files | Data-layer contracts, query options, hooks, server functions, 6 route pairs |

**Technical Highlights:**
- `FulfillmentQueueItemSchema`, `InventoryItemSchema`, `FulfillmentAlertSchema` with Valibot validation
- `fulfillmentKeys` key factory added to query/keys.ts
- `DataLayerRuntime` extended with fulfillment interfaces
- Server functions use `tenantFunctionMiddleware` for tenant isolation
- Data helpers apply explicit `.eq('tenant_id', tenantId)` filters
- All 4 data-driven routes use `ensureQueryData` pattern per D-08
- All 6 lazy components use `useSuspenseQuery` per D-08
- Alerts, inventory, queue at top-level URLs (`/alerts`, `/inventory`, `/queue`)
- Schedule route reuses Phase 25 scheduleWindowQueryOptions
- Route tree manually updated to include all 6 fulfillment leaf routes

---

**Plan 26-05: Facilities Data-Layer + 6 Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 18 files | Data-layer contracts, query options, hooks, server functions, 6 route pairs |

**Technical Highlights:**
- `FacilitiesJobSchema`, `FacilitiesAlertSchema` with Valibot validation
- `facilitiesKeys` key factory added to query/keys.ts
- `DataLayerRuntime` extended with facilities interfaces
- Server functions use `tenantFunctionMiddleware` for tenant isolation
- Data helpers apply explicit `.eq('tenant_id', tenantId)` filters
- All 4 data-driven routes use `ensureQueryData` pattern per D-08
- All 6 lazy components use `useSuspenseQuery` per D-08
- Map route is client-side only (interactive)
- Schedule route reuses Phase 25 scheduleWindowQueryOptions
- Route tree manually updated to include all 6 facilities leaf routes

---

**Plan 26-03a: Admin Data-Layer + CRUD Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 9 files | Patients + staff contracts, query options, hooks |
| Task 2 | 18 files | Server functions, data helpers, 7 admin routes (14 route files) |

**Technical Highlights:**
- `PatientSchema` and `StaffMemberSchema` following schedule domain pattern exactly
- `patientKeys` and `staffKeys` key factories added to query/keys.ts
- `DataLayerRuntime` extended with patients and staff interfaces
- Server functions use `tenantFunctionMiddleware` for tenant context injection
- Data helpers explicitly apply `.eq('tenant_id', tenantId)` for defense-in-depth tenant isolation
- All 6 data routes use `ensureQueryData` pattern per D-08
- All 6 lazy components use `useSuspenseQuery` per D-08
- Patient detail validates `$id` param with Valibot UUID schema
- Dashboard shows counts from patients and staff queries
- Web runtime bridges shared hooks to TanStack Start server functions

---

**Plan 26-07: Platform Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 1 file | Platform layout with super admin guard |
| Task 2 | 12 files | Server functions, data layer, 5 route pairs |

**Technical Highlights:**
- `_platform.tsx` is a top-level sibling to `_authenticated` (not nested)
- `platformAdminMiddleware` verifies `is_super_admin` directly (cross-tenant)
- `ensureQueryData` pattern used in all data-driven routes per D-08
- `useSuspenseQuery` used in all lazy components per D-08
- Hospital detail validates `$id` param with Valibot UUID schema
- Custom `errorComponent` on hospital detail for not-found handling
- Route tree manually updated to include all platform routes
- `queryClient` exposed in root route context for route loaders

---

## Performance Metrics

**Velocity:**

- Total plans completed (v3.0): 11 (1 Phase 24 + 4 Phase 25 + 6 Phase 26)
- Plan 26-06 duration: N/A (pre-existing)
- Total execution time: Phase 26 in progress

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 24 | 1 | ✅ Complete |
| 25 | 4 | ✅ Complete |
| 26 | 6 of 9 | 🔄 In Progress |

---

## Session Continuity

Last session: 2026-03-27T09:00:00.000Z  
Stopped At: Plan 26-06 complete  
Resume file: .planning/phases/26-file-based-routing/26-06-SUMMARY.md

---

## Accumulated Context

### Decisions (Plan 26-06)

- Fulfillment domain follows the exact pattern established by schedule domain in Phase 25
- Queue item type: 'pharmacy' | 'lab' | 'diagnostic' | 'service'
- Queue status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
- Queue priority: 'routine' | 'urgent' | 'stat'
- Alert type: 'low_stock' | 'urgent_order' | 'overdue'
- Alerts, inventory, queue routes at top-level URLs for cleaner navigation
- Query options colocated with server functions (following platform pattern)
- Schedule route reuses Phase 25 scheduleWindowQueryOptions

### Decisions (Plan 26-05)

- Facilities domain follows the exact pattern established by schedule domain in Phase 25
- Job status: 'pending' | 'in_progress' | 'completed' | 'overdue'
- Job priority: 'low' | 'medium' | 'high' | 'urgent'
- Alert severity: 'info' | 'warning' | 'critical'
- History returns completed jobs (FacilitiesJob[]), not generic audit log items
- Map route is client-side only (no data loading) as it's interactive
- Schedule route reuses Phase 25 scheduleWindowQueryOptions
- Settings route has minimal data loading (session only)

### Decisions (Plan 26-03a)

- Patient and staff domains follow the exact pattern established by schedule domain in Phase 25
- Valibot schemas in `contracts/` with corresponding types exported from `runtime/types.ts`
- Query option builders use `staleTime: 30_000` consistent with existing domains
- `useSuspenseQuery` used in all lazy components per D-08 (not `useQuery`)
- Patient detail route validates `$id` param with Valibot UUID schema in `parseParams`
- Server functions use `tenantFunctionMiddleware` for automatic tenant context injection
- Data helpers explicitly apply `.eq('tenant_id', tenantId)` for defense-in-depth tenant isolation
- Web runtime (`createWebRuntime()`) bridges shared data-layer hooks to TanStack Start server functions

### Decisions (Plan 26-07)

- Platform routes are cross-tenant: no `tenantFunctionMiddleware`, no `.eq('tenant_id', ...)`
- Query options colocated in `platform.ts` (not in `@khanect/data-layer` — platform is web-only)
- Tailwind CSS classes used directly in lazy components (avoiding @khanect/ui dependency during migration)
- Route tree manually updated (TanStack Router CLI looks for routes in `src/routes` not `app/routes`)
- `__root.tsx` exposes `queryClient` in route context for use in route loaders

### Phase 26 Foundation Complete

Fulfillment routes now have:
- `_fulfillment.tsx` layout with role-based guard (fulfillment, staff, admin, provider)
- `AppShell` with fulfillment persona
- 6 leaf routes with `ensureQueryData` loaders and `useSuspenseQuery` components
- Route tree with all fulfillment routes registered

### Blockers/Concerns

- Pre-existing type errors in `runtime.test.ts` (not introduced by this plan)
- Pre-existing route tree type errors for other route groups (not introduced by this plan)
- Platform UI uses basic Tailwind classes (no @khanect/ui components yet)

---

## Next Up

### Phase 26 Next Plans

- **Plan 26-08:** Integration verification

### Phase 26 Completed Plans

- **Plan 26-01:** Shared shell infrastructure, role-gated layout routes
- **Plan 26-02:** Auth routes (login, signup, consent)
- **Plan 26-03a:** Admin data-layer (patients, staff) + 7 CRUD routes
- **Plan 26-05:** Facilities data-layer + 6 routes
- **Plan 26-06:** Fulfillment data-layer + 6 routes
- **Plan 26-07:** Platform routes with super admin guard

### Parallel Track

- **Phase 22:** Nurse Clinical Tools (vitals, MAR, shift handoffs) — independent of web-vite
