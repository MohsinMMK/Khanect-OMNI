---
phase: 32-mobile-data-alignment
plan: 03
subsystem: mobile
tags: [react-native, expo, tanstack-query, data-layer, billing, compliance, suspense]

requires:
  - phase: 32-01
    provides: BillingSummarySchema, ComplianceSummarySchema, useBillingSummaryQuery, useComplianceSummaryQuery hooks
  - phase: 32-02
    provides: createMobilePatientRuntime() wired with real billing/compliance tRPC transport

provides:
  - Patient billing screen reads billing summary via useBillingSummaryQuery + shared runtime
  - Patient compliance screen reads compliance summary via useComplianceSummaryQuery + shared runtime
  - Legacy billing and compliance service wrappers removed from mobile-patient

affects:
  - 32-04 (staff mobile alignment — follows same screen-migration pattern)
  - 32-05 (validation — patient screens now on shared hook path)

tech-stack:
  added: []
  patterns:
    - Suspense boundary wraps data-fetching content component; header stays outside fallback so it renders immediately
    - module-level runtime singleton (createMobilePatientRuntime() called once at module scope, not per-render)
    - Pull-to-refresh delegates to useSuspenseQuery refetch alongside local refreshing state flag
    - patientId guard at screen boundary returns early error UI before Suspense is entered

key-files:
  created: []
  modified:
    - apps/mobile-patient/src/app/billing.tsx
    - apps/mobile-patient/src/app/compliance.tsx
  deleted:
    - apps/mobile-patient/src/lib/billing/service.ts
    - apps/mobile-patient/src/lib/billing/service.test.ts
    - apps/mobile-patient/src/lib/compliance/service.ts
    - apps/mobile-patient/src/lib/compliance/service.test.ts

key-decisions:
  - "Runtime singleton created at module scope (not inside component) to avoid re-creating per render"
  - "Suspense fallback is an inline loading view rather than a separate route because Expo Router does not surface route-level suspense boundaries the same way TanStack Start does"
  - "api.ts required no changes — it never owned billing/compliance helpers directly"
  - "refreshing state flag kept local to the screen component; actual cache refresh handled by refetch() from the hook"

patterns-established:
  - "Suspense-wrapped data content pattern: <SafeAreaView><Header /><Suspense fallback={loading}><Content /></Suspense></SafeAreaView>"
  - "Pull-to-refresh in suspense screens: RefreshControl onRefresh calls both local state setter and void refetch()"

requirements-completed:
  - ALIGN-01

duration: 9min
completed: 2026-03-28
---

# Phase 32 Plan 03: Patient Mobile Alignment Summary

**Patient billing and compliance screens migrated from dedicated tRPC service wrappers to useBillingSummaryQuery and useComplianceSummaryQuery shared hooks via createMobilePatientRuntime()**

## Performance

- **Duration:** 9 min
- **Started:** 2026-03-28T19:00:36Z
- **Completed:** 2026-03-28T19:09:39Z
- **Tasks:** 2
- **Files modified:** 2 modified, 4 deleted

## Accomplishments

- `billing.tsx` now reads data exclusively via `useBillingSummaryQuery(runtime, patientId)` with a Suspense boundary handling loading state
- `compliance.tsx` now reads data exclusively via `useComplianceSummaryQuery(runtime, patientId)` with the same Suspense pattern
- All legacy service wrapper files removed: `src/lib/billing/service.ts`, `service.test.ts`, `src/lib/compliance/service.ts`, `service.test.ts`
- `api.ts` confirmed clean — no billing/compliance helpers existed there

## Task Commits

1. **Task 1: Migrate billing screen to shared summary hook** - `df45e5ab8` (feat)
2. **Task 2: Migrate compliance screen and clean legacy patient read surface** - `4152a50cf` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified

- `apps/mobile-patient/src/app/billing.tsx` - Migrated to `useBillingSummaryQuery`; Suspense boundary with inline loading fallback; pull-to-refresh via `refetch()`
- `apps/mobile-patient/src/app/compliance.tsx` - Migrated to `useComplianceSummaryQuery`; same Suspense pattern; DPDP/ABDM/consent card rendering preserved
- `apps/mobile-patient/src/lib/billing/service.ts` - Deleted (legacy tRPC wrapper)
- `apps/mobile-patient/src/lib/billing/service.test.ts` - Deleted (service no longer exists)
- `apps/mobile-patient/src/lib/compliance/service.ts` - Deleted (legacy tRPC wrapper)
- `apps/mobile-patient/src/lib/compliance/service.test.ts` - Deleted (service no longer exists)

## Decisions Made

- Runtime singleton is created at module scope (`const runtime = createMobilePatientRuntime()`) rather than inside the component or a `useMemo`, because `createMobilePatientRuntime()` is referentially stable and re-creating it per render would create new query key contexts.
- Suspense fallback is an inline `<View>` with `ActivityIndicator` rather than a separate screen file — Expo Router does not expose route-level Suspense boundaries the same way TanStack Start does, and keeping it inline avoids an unnecessary file.
- `api.ts` was inspected and required no changes — billing and compliance helpers were always in their own `/lib/billing/` and `/lib/compliance/` directories, never in `api.ts` itself.
- The test count reduction (29 → 26) is intentional and correct: the 3 deleted service tests are replaced by the runtime-level tests in `@khanect/data-layer` (Plan 32-02).

## Deviations from Plan

None — plan executed exactly as written. `api.ts` was confirmed clean without modification.

## Issues Encountered

None.

## Known Stubs

None — both screens are fully wired to the real runtime transport injected in Plan 32-02.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Patient mobile billing and compliance reads are now on the shared hook path
- Plan 32-04 (staff mobile alignment) follows the same screen-migration pattern established here
- Plan 32-05 (validation) can now verify the patient screens against the shared contract shapes

---
*Phase: 32-mobile-data-alignment*
*Completed: 2026-03-28*

## Self-Check: PASSED

- FOUND: apps/mobile-patient/src/app/billing.tsx
- FOUND: apps/mobile-patient/src/app/compliance.tsx
- CONFIRMED DELETED: src/lib/billing/service.ts
- CONFIRMED DELETED: src/lib/compliance/service.ts
- FOUND commit: df45e5ab8 (Task 1)
- FOUND commit: 4152a50cf (Task 2)
