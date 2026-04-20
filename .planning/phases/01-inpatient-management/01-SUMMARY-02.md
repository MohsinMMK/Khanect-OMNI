---
phase: "01"
plan: "02"
type: "summary"
wave: 2
status: "complete"
commit: "ca5af44d8"
---

# Phase 01 Plan 02 Summary: Inpatient Management — Frontend UI Slice

## Status

✅ **COMPLETE** — All frontend UI components, data-layer hooks, server function stubs, and route files for inpatient management have been implemented and verified.

## Completed Work

### 1. Navigation
- Added "Bed Board" link to both `facilities-sidebar-config.ts` and `admin-sidebar-config.ts`
- Route: `/facilities/beds`

### 2. Data-Layer Contracts & Hooks
- Created `packages/data-layer/src/contracts/inpatient.ts` with Valibot schemas:
  - `AdmitPatientInputSchema`, `DischargePatientInputSchema`, `UpdateBedStatusInputSchema`
  - `AdmitPatientResultSchema`, `DischargePatientResultSchema`
- Added `inpatientKeys` to `packages/data-layer/src/query/keys.ts`
- Created `packages/data-layer/src/inpatient/query-options.ts` with mutation option builders
- Created `packages/data-layer/src/inpatient/hooks.ts` with:
  - `useAdmitPatientMutation`
  - `useDischargePatientMutation`
  - `useUpdateBedStatusMutation`
- Extended `DataLayerRuntime` in `packages/data-layer/src/runtime/types.ts` with `inpatient` namespace
- Updated `packages/data-layer/src/index.ts` exports

### 3. Server Functions (Stubs)
- Created `apps/web-vite/app/lib/server-fns/inpatient.ts` with three `createServerFn` stubs:
  - `admitPatientServerFn`
  - `dischargePatientServerFn`
  - `updateBedStatusServerFn`
- Wired all three into `apps/web-vite/app/lib/data-layer/runtime.ts`

### 4. Route Files
- Created `apps/web-vite/app/routes/_authenticated._facilities.facilities_.beds.tsx`
- Created `apps/web-vite/app/routes/_authenticated._facilities.facilities_.beds.lazy.tsx`

### 5. Bed Board Components
- `BedBoardPage.tsx` — Ward-grouped responsive grid with stats header
- `BedCard.tsx` — Status-colored cards (available/occupied/cleaning/maintenance)
- `AdmissionDialog.tsx` — Dialog for admitting a patient to a selected bed
- `DischargeSheet.tsx` — Sheet for finalizing discharge with required summary

### 6. Patient Workspace Integration
- Created `AdmissionTab.tsx` for provider patient workspace admission flow
- Integrated into `PatientWorkspace.tsx` (new "admission" tab)
- Added "Admission" command to `PatientCommandPalette.tsx`

## Verification Results

| Command | Result |
|---------|--------|
| `pnpm --filter @khanect/data-layer run typecheck` | ✅ Pass |
| `pnpm --filter @khanect/web-vite run typecheck` | ✅ Pass |
| `pnpm --filter @khanect/web-vite run lint` | ✅ Pass |
| `pnpm --filter @khanect/web-vite run test:run` | ✅ 229 passed |
| `pnpm --filter @khanect/web-vite run build` | ✅ Pass |

## Notes

- The original PLAN-02 agent timed out after 900s but had already committed the core work (`8e1244b51`).
- Remaining uncommitted changes were committed as `ca5af44d8`.
- No regressions in existing tests. Build and typecheck both pass.
- Server functions are currently stubs; backend integration is the scope of PLAN-03.
