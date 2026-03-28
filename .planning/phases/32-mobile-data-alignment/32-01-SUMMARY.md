---
phase: 32-mobile-data-alignment
plan: 01
subsystem: data-layer
tags: [valibot, tanstack-query, mobile, contracts, tasks, wards, alerts, billing, compliance, patients]

requires:
  - phase: 25-data-layer
    provides: "@khanect/data-layer base structure: DataLayerRuntime, query keys, hooks, createMobileRuntime"
  - phase: 31-forms-valibot
    provides: "Valibot contract patterns and compiled .js convention for data-layer contracts"

provides:
  - "tasks, wards, alerts as first-class shared data-layer domains with Valibot contracts, query keys, query options, and hooks"
  - "Extended PatientDetailSchema covering mobile staff chart fields (blood_group, allergies, appointments, tasks, currentBed)"
  - "BillingSummarySchema and ComplianceSummarySchema for mobile patient app summary screens"
  - "DataLayerRuntime extended with tasks.list, wards.list, alerts.list, billing.summary, compliance.summary"
  - "createMobileRuntime() with explicit compile-safe stubs for all new Phase 32 namespaces"
  - "60 tests covering all new and extended contracts and hook export shapes"

affects:
  - 32-02-runtime-wiring
  - 32-03-patient-app-migration
  - 32-04-staff-app-migration
  - mobile-patient
  - mobile-staff

tech-stack:
  added: []
  patterns:
    - "New domain modules follow tasks/wards/alerts pattern: contracts.ts + contracts.js + query-options.ts + query-options.js + hooks.ts + hooks.js"
    - "Compiled .js files are checked-in and kept in sync with .ts sources (Plan 31-01 convention)"
    - "Mobile alert severity vocabulary (low/medium/high/urgent) is distinct from facilities alert vocabulary"
    - "Summary variants (BillingSummarySchema, ComplianceSummarySchema) added alongside existing list contracts"

key-files:
  created:
    - packages/data-layer/src/contracts/tasks.ts
    - packages/data-layer/src/contracts/tasks.js
    - packages/data-layer/src/contracts/wards.ts
    - packages/data-layer/src/contracts/wards.js
    - packages/data-layer/src/contracts/alerts.ts
    - packages/data-layer/src/contracts/alerts.js
    - packages/data-layer/src/tasks/query-options.ts
    - packages/data-layer/src/tasks/query-options.js
    - packages/data-layer/src/tasks/hooks.ts
    - packages/data-layer/src/tasks/hooks.js
    - packages/data-layer/src/wards/query-options.ts
    - packages/data-layer/src/wards/query-options.js
    - packages/data-layer/src/wards/hooks.ts
    - packages/data-layer/src/wards/hooks.js
    - packages/data-layer/src/alerts/query-options.ts
    - packages/data-layer/src/alerts/query-options.js
    - packages/data-layer/src/alerts/hooks.ts
    - packages/data-layer/src/alerts/hooks.js
  modified:
    - packages/data-layer/src/contracts/patients.ts
    - packages/data-layer/src/contracts/patients.js
    - packages/data-layer/src/contracts/billing.ts
    - packages/data-layer/src/contracts/billing.js
    - packages/data-layer/src/contracts/compliance.ts
    - packages/data-layer/src/contracts/compliance.js
    - packages/data-layer/src/billing/query-options.ts
    - packages/data-layer/src/billing/query-options.js
    - packages/data-layer/src/billing/hooks.ts
    - packages/data-layer/src/billing/hooks.js
    - packages/data-layer/src/compliance/query-options.ts
    - packages/data-layer/src/compliance/query-options.js
    - packages/data-layer/src/compliance/hooks.ts
    - packages/data-layer/src/compliance/hooks.js
    - packages/data-layer/src/query/keys.ts
    - packages/data-layer/src/query/keys.js
    - packages/data-layer/src/runtime/types.ts
    - packages/data-layer/src/runtime/create-mobile-runtime.ts
    - packages/data-layer/src/index.ts
    - packages/data-layer/src/__tests__/contracts.test.ts
    - packages/data-layer/src/__tests__/hooks.test.ts
    - packages/data-layer/package.json

key-decisions:
  - "Alert severity for mobile uses low/medium/high/urgent vocabulary — distinct from facilities domain which uses info/warning/critical"
  - "BillingSummarySchema and ComplianceSummarySchema added as parallel variants alongside existing list contracts (not replacing them)"
  - "PatientDetailSchema extended with optional nullable fields so existing web consumers are unaffected"
  - "createMobileRuntime() stubs return empty/zero responses for tasks/wards/alerts and throw for compliance.summary — actual transport wired in Plan 32-02"
  - "Compiled .js files maintained in sync with .ts sources per Plan 31-01 established convention"
  - "billing.summary stub returns empty BillingSummary shape (safe); compliance.summary stub throws (safe — not yet usable)"

patterns-established:
  - "New mobile-backed domain modules follow existing domain pattern: contracts + query-options + hooks, all with .js compiled counterparts"
  - "Summary query options take patientId as explicit param and use domain key factory summary(patientId) for stable cache keys"
  - "DataLayerRuntime extensions stay backward compatible — existing callers unaffected by new optional namespaces"

requirements-completed:
  - ALIGN-01

duration: 17min
completed: 2026-03-28
---

# Phase 32 Plan 01: Shared Mobile Contract Foundation Summary

**Valibot contracts, TanStack Query hooks, and compile-safe runtime stubs for tasks, wards, alerts, billing summary, and compliance summary — the shared foundation Phase 32 mobile wiring needs**

## Performance

- **Duration:** 17 min
- **Started:** 2026-03-28T18:18:26Z
- **Completed:** 2026-03-28T18:35:15Z
- **Tasks:** 2
- **Files modified:** 40 (18 created, 22 modified)

## Accomplishments

- Added three new first-class data-layer domains: tasks, wards, and alerts — each with Valibot contracts, query keys, query-option builders, and hooks
- Extended PatientDetailSchema to cover the full mobile staff chart shape (blood_group, allergies, appointments, tasks, currentBed)
- Added BillingSummarySchema and ComplianceSummarySchema as mobile-first summary variants alongside the existing web-list contracts
- Extended DataLayerRuntime with five new methods and updated createMobileRuntime() with explicit compile-safe stubs for all new namespaces
- 60 tests cover all new and extended contract schemas and hook export shapes

## Task Commits

1. **Task 1: Add new mobile domains and extend shared contract shapes** - `aa7cd14c7` (feat)
2. **Task 2: Extend shared query surface, runtime types, and compile-safe stubs** - `4115da402` (feat)

## Files Created/Modified

**New contract files:**
- `packages/data-layer/src/contracts/tasks.ts` + `.js` — TaskSchema, TaskListResponseSchema with pending/in_progress/completed/cancelled status and low/medium/high/urgent priority
- `packages/data-layer/src/contracts/wards.ts` + `.js` — WardSummarySchema, WardsListResponseSchema with bed occupancy
- `packages/data-layer/src/contracts/alerts.ts` + `.js` — MobileAlertSchema, AlertsListResponseSchema with low/medium/high/urgent severity

**Extended contracts:**
- `packages/data-layer/src/contracts/patients.ts` + `.js` — PatientDetailSchema extended with blood_group, allergies, emergency_contact_name/phone, appointments[], tasks[], currentBed
- `packages/data-layer/src/contracts/billing.ts` + `.js` — Added BillingSummarySchema, BillingInvoiceSchema, BillingPaymentSchema
- `packages/data-layer/src/contracts/compliance.ts` + `.js` — Added ComplianceSummarySchema, ConsentSummarySchema, DpdpComplianceSchema, AbdmStatusSchema

**New domain modules:**
- `packages/data-layer/src/tasks/query-options.ts` + `.js`, `hooks.ts` + `.js`
- `packages/data-layer/src/wards/query-options.ts` + `.js`, `hooks.ts` + `.js`
- `packages/data-layer/src/alerts/query-options.ts` + `.js`, `hooks.ts` + `.js`

**Extended domain modules:**
- `packages/data-layer/src/billing/query-options.ts` + `.js` — Added billingSummaryQueryOptions
- `packages/data-layer/src/billing/hooks.ts` + `.js` — Added useBillingSummaryQuery
- `packages/data-layer/src/compliance/query-options.ts` + `.js` — Added complianceSummaryQueryOptions
- `packages/data-layer/src/compliance/hooks.ts` + `.js` — Added useComplianceSummaryQuery

**Runtime/infra:**
- `packages/data-layer/src/query/keys.ts` + `.js` — Added tasksKeys, wardsKeys, alertsKeys, billingKeys.summary, complianceKeys.summary
- `packages/data-layer/src/runtime/types.ts` — DataLayerRuntime extended with new namespaces
- `packages/data-layer/src/runtime/create-mobile-runtime.ts` — Explicit stubs for all new namespaces
- `packages/data-layer/src/index.ts` — Re-exports all new modules
- `packages/data-layer/src/__tests__/contracts.test.ts` — 25 new tests for new/extended contracts
- `packages/data-layer/src/__tests__/hooks.test.ts` — 11 new tests for new hook exports and query-option builders
- `packages/data-layer/package.json` — Updated test script to run both test files

## Decisions Made

- Alert severity for mobile uses `low | medium | high | urgent` vocabulary — distinct from facilities domain `info | warning | critical`
- BillingSummarySchema and ComplianceSummarySchema added as parallel variants, not replacements for existing list contracts
- PatientDetailSchema extended with optional nullable fields so existing web consumers see no breaking change
- `createMobileRuntime()` billing.summary stub returns empty-but-typed BillingSummary shape (safe no-op); compliance.summary stub throws since actual data is not available until Plan 32-02 wires transport
- Compiled .js files maintained in sync with .ts sources per established Plan 31-01 convention

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] pnpm install required before tests could run**
- **Found during:** Task 1 verification
- **Issue:** vitest node_modules directory was empty (zero-byte package directory), tests could not execute
- **Fix:** Ran `pnpm install --prefer-offline` to populate installed packages
- **Files modified:** None (dependency installation only)
- **Verification:** Tests ran successfully after install
- **Committed in:** Not a code change — installation only

---

**Total deviations:** 1 auto-fixed (1 blocking — missing dependency installation)
**Impact on plan:** No scope creep. Install was a one-time environment setup step.

## Known Stubs

- `createMobileRuntime().billing.summary(patientId)` — returns empty BillingSummary shape. Actual tRPC transport wired in Plan 32-02.
- `createMobileRuntime().compliance.summary(patientId)` — throws `Error('compliance.summary not yet wired on mobile')`. Transport wired in Plan 32-02.
- `createMobileRuntime().tasks.list()` — returns `{ data: [], total: 0, offset: 0, limit: 20 }`. Transport wired in Plan 32-02.
- `createMobileRuntime().wards.list()` — returns `{ data: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 }`. Transport wired in Plan 32-02.
- `createMobileRuntime().alerts.list()` — returns `{ data: [], total: 0 }`. Transport wired in Plan 32-02.

These stubs are intentional — they satisfy TypeScript compilation and are replaced in Plan 32-02 when actual mobile tRPC transport is wired.

## Issues Encountered

- vitest package directory was empty in the worktree environment, requiring explicit pnpm install before tests could run. This was a one-time environment issue, not a code problem.

## Next Phase Readiness

- Plan 32-02 (mobile runtime wiring) can proceed — all contracts, hooks, and runtime interfaces are in place
- Patient app can adopt `useBillingSummaryQuery` and `useComplianceSummaryQuery` once Plan 32-02 wires the transport
- Staff app can adopt `useTasksListQuery`, `useWardsListQuery`, `useAlertsListQuery`, and the extended `PatientDetailSchema` once Plan 32-02 wires transport

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| `packages/data-layer/src/contracts/tasks.ts` | FOUND |
| `packages/data-layer/src/contracts/wards.ts` | FOUND |
| `packages/data-layer/src/contracts/alerts.ts` | FOUND |
| `packages/data-layer/src/tasks/hooks.ts` | FOUND |
| `packages/data-layer/src/billing/hooks.ts` (useBillingSummaryQuery) | FOUND |
| Task 1 commit `aa7cd14c7` | FOUND |
| Task 2 commit `4115da402` | FOUND |
| `AlertSeveritySchema` exported from alerts.ts | FOUND |
| `PatientDetailSchema` has `blood_group` field | FOUND |
| `DataLayerRuntime.billing.summary` method | FOUND |
| 60 tests pass, typecheck clean | VERIFIED |

---
*Phase: 32-mobile-data-alignment*
*Completed: 2026-03-28*
