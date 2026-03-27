---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: TanStack Start Migration + Mobile v2
current_phase: 26
current_phase_name: file-based-routing
current_plan: 03a
status: complete
stopped_at: Plan 26-03a complete
last_updated: "2026-03-27T09:30:00.000Z"
last_activity: 2026-03-27 -- Plan 26-03a complete (admin data-layer + 7 CRUD routes)
progress:
  total_phases: 7
  completed_phases: 3
  total_plans: 16
  percent: 40
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-26)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 26 — file-based-routing

## Current Position

Phase: 26 (file-based-routing) — IN PROGRESS (Plan 03a of 9)

**Plan 26-03a Complete:** Admin data-layer contracts (patients, staff) + 7 admin CRUD routes with ensureQueryData loaders

| Deliverable | Status |
|-------------|--------|
| Patients contracts | ✅ Valibot schemas + types |
| Staff contracts | ✅ Valibot schemas + types |
| Patients query options/hooks | ✅ `patientsListQueryOptions`, `usePatientsListQuery` |
| Staff query options/hooks | ✅ `staffListQueryOptions`, `useStaffListQuery` |
| DataLayerRuntime extended | ✅ patients + staff interfaces |
| Patient server functions | ✅ `listPatientsServerFn`, `getPatientByIdServerFn` |
| Staff server functions | ✅ `listStaffServerFn` |
| Patient data helpers | ✅ `fetchTenantPatients`, `fetchTenantPatientById` |
| Staff data helpers | ✅ `fetchTenantStaff` |
| Dashboard route | ✅ `/dashboard` with patients + staff counts |
| Patients list route | ✅ `/patients` with table + links |
| Patient detail route | ✅ `/patients/:id` with Valibot UUID validation |
| Patient new route | ✅ `/patients/new` (creation form) |
| Schedule route | ✅ `/schedule` reusing Phase 25 contracts |
| Staff route | ✅ `/staff` with table |
| Settings route | ✅ `/settings` (form placeholder) |

**Commits:**
- `1028947c7` - feat(data-layer): add patients and staff domain contracts, query options, and hooks
- `f18953e2c` - feat(web-vite): add patients and staff server functions, data helpers, and runtime wiring
- `213c466e6` - feat(web-vite): add 7 admin CRUD routes with ensureQueryData loaders and useSuspenseQuery components
- `71eee4c4a` - fix(data-layer): add all missing exports to index.ts

**Next:** Plan 26-03b (Admin data-layer: billing, compliance, documents, statistics)

---

## Recent Progress

**Plan 26-03a: Admin Data-Layer + CRUD Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 9 files | Patients + staff contracts, query options, hooks |
| Task 2 | 18 files | Server functions, data helpers, 7 admin routes (14 route files) |

**Technical Highlights:**
- `PatientSchema` and `StaffMemberSchema` following schedule domain pattern exactly
- `patientKeys` and `staffKeys` key factories added to query/keys.ts
- `DataLayerRuntime` extended with patients and staff interfaces
- Server functions use `tenantFunctionMiddleware` for tenant isolation
- Data helpers apply explicit `.eq('tenant_id', tenantId)` filters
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

- Total plans completed (v3.0): 9 (1 Phase 24 + 4 Phase 25 + 4 Phase 26)
- Plan 26-03a duration: ~50 minutes
- Total execution time: Phase 26 in progress

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 24 | 1 | ✅ Complete |
| 25 | 4 | ✅ Complete |
| 26 | 4 of 9 | 🔄 In Progress |

---

## Session Continuity

Last session: 2026-03-27T09:30:00.000Z  
Stopped At: Plan 26-03a complete  
Resume file: .planning/phases/26-file-based-routing/26-03a-SUMMARY.md

---

## Accumulated Context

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

Platform routes now have:
- `_platform.tsx` layout with `is_super_admin` guard
- `PlatformShell` with `PlatformSidebar` (no TopNavBar, no right drawer)
- Cross-tenant server functions with `platformAdminMiddleware`
- 5 leaf routes with `ensureQueryData` loaders and `useSuspenseQuery` components
- Route tree with all platform routes registered

### Blockers/Concerns

- Pre-existing type errors in `runtime.test.ts` (not introduced by this plan)
- Platform UI uses basic Tailwind classes (no @khanect/ui components yet)

---

## Next Up

### Phase 26 Next Plans

- **Plan 26-03b:** Admin data-layer (billing, compliance, documents, statistics) + routes
- **Plan 26-04:** Provider routes
- **Plan 26-08:** Integration verification

### Phase 26 Completed Plans

- **Plan 26-01:** Shared shell infrastructure, role-gated layout routes
- **Plan 26-02:** Auth routes (login, signup, consent)
- **Plan 26-03a:** Admin data-layer (patients, staff) + 7 CRUD routes
- **Plan 26-07:** Platform routes with super admin guard

### Parallel Track

- **Phase 22:** Nurse Clinical Tools (vitals, MAR, shift handoffs) — independent of web-vite
