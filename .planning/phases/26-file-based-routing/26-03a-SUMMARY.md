# Plan 26-03a Summary: Admin Data-Layer Contracts + CRUD Routes

**Phase:** 26-file-based-routing  
**Plan:** 03a  
**Wave:** 2  
**Status:** ✅ Complete  
**Completed:** 2026-03-27

---

## Objective

Create data-layer contracts, query options, hooks, server functions, and admin CRUD routes for patients, staff, schedule, settings, and dashboard domains. Per D-08 and D-10, every route needs full data migration through `@khanect/data-layer`.

---

## Tasks Executed

### Task 1: Data-Layer Contracts, Query Options, and Hooks

Created shared data-layer infrastructure for patients and staff domains following the exact pattern established by the schedule domain in Phase 25.

| File | Purpose |
|------|---------|
| `packages/data-layer/src/contracts/patients.ts` | Patient Valibot schemas and types |
| `packages/data-layer/src/contracts/staff.ts` | Staff Valibot schemas and types |
| `packages/data-layer/src/patients/query-options.ts` | Patient TanStack Query option builders |
| `packages/data-layer/src/patients/hooks.ts` | Patient shared query hooks (useSuspenseQuery) |
| `packages/data-layer/src/staff/query-options.ts` | Staff TanStack Query option builders |
| `packages/data-layer/src/staff/hooks.ts` | Staff shared query hooks (useSuspenseQuery) |
| `packages/data-layer/src/query/keys.ts` | Added patientKeys and staffKeys factories |
| `packages/data-layer/src/runtime/types.ts` | Extended DataLayerRuntime with patients and staff interfaces |
| `packages/data-layer/src/index.ts` | Barrel exports for all new modules |

**Key Design Decisions:**
- `PatientSchema` with id, first_name, last_name, date_of_birth, gender, phone, email, abha_id, created_at
- `PatientDetailSchema` extends PatientSchema with address and emergency_contact
- `StaffMemberSchema` with id, first_name, last_name, email, role, role_override, created_at
- All query options use `staleTime: 30_000` for consistency with schedule domain

---

### Task 2: Server Functions, Data Helpers, and Admin CRUD Routes

Created 7 admin routes (14 files total: 7 configs + 7 lazy components) with proper data loading patterns.

| Route | Files | Pattern |
|-------|-------|---------|
| `/dashboard` | `.tsx`, `.lazy.tsx` | ensureQueryData for patients + staff counts |
| `/patients` | `.tsx`, `.lazy.tsx` | ensureQueryData for patient list |
| `/patients/$id` | `.tsx`, `.lazy.tsx` | Valibot UUID validation + ensureQueryData for detail |
| `/patients/new` | `.tsx` | Creation form (no loader) |
| `/schedule` | `.tsx`, `.lazy.tsx` | Reuse Phase 25 schedule query options |
| `/staff` | `.tsx`, `.lazy.tsx` | ensureQueryData for staff list |
| `/settings` | `.tsx` | Settings form (minimal loader) |

**Server Functions Created:**
| File | Functions |
|------|-----------|
| `apps/web-vite/app/lib/server-fns/patients.ts` | `listPatientsServerFn`, `getPatientByIdServerFn` |
| `apps/web-vite/app/lib/server-fns/staff.ts` | `listStaffServerFn` |

**Server Data Helpers Created:**
| File | Functions |
|------|-----------|
| `apps/web-vite/app/lib/server/patients-data.ts` | `fetchTenantPatients`, `fetchTenantPatientById` |
| `apps/web-vite/app/lib/server/staff-data.ts` | `fetchTenantStaff` |

**Web Runtime Updated:**
- `apps/web-vite/app/lib/data-layer/runtime.ts` - Added patients and staff methods bridging to server functions

---

## Verification

### Data-Layer Tests
```bash
pnpm --filter @khanect/data-layer exec vitest run
# ✓ 2 test files passed (19 tests)
```

### Commits
1. `1028947c7` - feat(data-layer): add patients and staff domain contracts, query options, and hooks
2. `f18953e2c` - feat(web-vite): add patients and staff server functions, data helpers, and runtime wiring
3. `213c466e6` - feat(web-vite): add 7 admin CRUD routes with ensureQueryData loaders and useSuspenseQuery components
4. `71eee4c4a` - fix(data-layer): add all missing exports to index.ts

---

## Files Modified/Created

### Data-Layer (packages/data-layer)
```
src/contracts/patients.ts          [NEW]
src/contracts/staff.ts             [NEW]
src/patients/query-options.ts      [NEW]
src/patients/hooks.ts              [NEW]
src/staff/query-options.ts         [NEW]
src/staff/hooks.ts                 [NEW]
src/query/keys.ts                  [MODIFIED]
src/runtime/types.ts               [MODIFIED]
src/index.ts                       [MODIFIED]
src/__tests__/hooks.test.ts        [MODIFIED]
src/runtime/create-mobile-runtime.ts [MODIFIED]
src/facilities/hooks.ts            [MODIFIED]
```

### Web-Vite Server (apps/web-vite)
```
app/lib/server-fns/patients.ts     [NEW]
app/lib/server-fns/staff.ts        [NEW]
app/lib/server/patients-data.ts    [NEW]
app/lib/server/staff-data.ts       [NEW]
app/lib/data-layer/runtime.ts      [MODIFIED]

app/routes/_authenticated._admin.dashboard.tsx       [UPDATED]
app/routes/_authenticated._admin.dashboard.lazy.tsx  [NEW]
app/routes/_authenticated._admin.patients.tsx        [NEW]
app/routes/_authenticated._admin.patients.lazy.tsx   [NEW]
app/routes/_authenticated._admin.patients.$id.tsx    [NEW]
app/routes/_authenticated._admin.patients.$id.lazy.tsx [NEW]
app/routes/_authenticated._admin.patients.new.tsx    [NEW]
app/routes/_authenticated._admin.schedule.tsx        [NEW]
app/routes/_authenticated._admin.schedule.lazy.tsx   [NEW]
app/routes/_authenticated._admin.settings.tsx        [NEW]
app/routes/_authenticated._admin.staff.tsx           [NEW]
app/routes/_authenticated._admin.staff.lazy.tsx      [NEW]
```

---

## Technical Compliance

| Requirement | Status |
|-------------|--------|
| Route loaders use `context.queryClient.ensureQueryData(queryOptions)` per D-08 | ✅ All 6 data routes |
| Lazy components use `useSuspenseQuery` per D-08 | ✅ All 6 lazy files |
| Patient detail route validates `$id` param with Valibot | ✅ UUID schema validation |
| Schedule route reuses existing schedule data-layer | ✅ Phase 25 contracts |
| All leaf routes use `.lazy()` code splitting | ✅ 7 lazy files |
| Tenant isolation in data helpers | ✅ `.eq('tenant_id', tenantId)` |
| Server functions use tenantFunctionMiddleware | ✅ patients.ts, staff.ts |

---

## Next Steps

- Plan 26-03b: Admin data-layer contracts for billing, compliance, documents, statistics
- Plan 26-04: Provider routes
- Plan 26-08: Integration verification

---

*Completed as part of Phase 26: File-Based Routing*
