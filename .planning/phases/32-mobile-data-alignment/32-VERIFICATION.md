---
phase: 32-mobile-data-alignment
verified: 2026-03-28T12:00:00Z
status: passed
score: 5/5 must-haves verified
gaps: []
human_verification:
  - test: "Run patient billing screen on a real device or Expo dev build"
    expected: "Screen loads via useBillingSummaryQuery, shows balance, invoices, and disclaimer; pull-to-refresh triggers refetch()"
    why_human: "Expo Go does not support WebRTC; EAS submit credentials are blocked. Cannot render-test natively."
  - test: "Run patient compliance screen on a real device or Expo dev build"
    expected: "Screen loads via useComplianceSummaryQuery, shows consent/DPDP/ABDM cards; pull-to-refresh triggers refetch()"
    why_human: "Same EAS/Expo Go blocker as billing screen."
  - test: "Run staff rounds, tasks, alerts, and patient chart screens on a device"
    expected: "Each screen loads via the shared hook (useWardsListQuery, useTasksListQuery, useAlertsListQuery, usePatientDetailQuery); changing task status triggers refetch()"
    why_human: "No native render-test stack in the project; physical device or EAS dev build required."
---

# Phase 32: Mobile Data Alignment — Verification Report

**Phase Goal:** Align the mobile apps with `@khanect/data-layer` by wiring the real mobile-backed runtime domains, adding missing mobile contracts, and migrating legacy read paths domain-by-domain.

**Verified:** 2026-03-28
**Status:** PASSED
**Re-verification:** No — initial verification run.

---

## Goal Achievement

### Observable Truths (derived from ROADMAP.md Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | `@khanect/data-layer` covers mobile-backed domains: patients, tasks, wards, alerts, billing summary, compliance summary | VERIFIED | `contracts/tasks.ts`, `contracts/wards.ts`, `contracts/alerts.ts`, `contracts/billing.ts` (BillingSummarySchema), `contracts/compliance.ts` (ComplianceSummarySchema), `contracts/patients.ts` (PatientDetailSchema) all exist and are substantive |
| 2 | `createMobileRuntime()` and both Expo runtimes wire the real mobile transport surface while leaving unsupported namespaces explicit | VERIFIED | `create-mobile-runtime.ts` accepts optional Phase 32 deps; patient runtime wires billing/compliance; staff runtime wires patients/tasks/wards/alerts; no fake staff.list transport introduced |
| 3 | Patient billing/compliance and staff rounds/tasks/alerts/patient-chart reads use shared hooks instead of broad legacy read wrappers | VERIFIED | `billing.tsx` imports `useBillingSummaryQuery`; `compliance.tsx` imports `useComplianceSummaryQuery`; `tasks.tsx` imports `useTasksListQuery`; `alerts.tsx` imports `useAlertsListQuery`; `patient/[id].tsx` imports `usePatientDetailQuery`; `(tabs)/index.tsx` imports `useWardsListQuery`; legacy billing/compliance service wrappers removed (dirs are empty) |
| 4 | Offline sync layers coexist with TanStack Query read cache; sync completion invalidates affected query keys | VERIFIED | `apps/mobile-staff/src/lib/sync/worker.ts` imports `tasksKeys` from `@khanect/data-layer` and calls `qc.queryClient.invalidateQueries({ queryKey: tasksKeys.all })` after successful task reconciliation; 4 dedicated tests in `worker.invalidation.test.ts` cover success, failure, and opt-out cases |
| 5 | The staff patient-cache recursion bug in `apps/mobile-staff/src/lib/api.ts` is removed or fixed | VERIFIED | `api.ts` contains no `setCachedPatient`, `cachedPatient`, or recursive cache helper; migrated screens (rounds, tasks, alerts, patient chart) no longer read through api.ts; only mutation helpers (`updateTaskStatus`) remain |

**Score:** 5/5 truths verified

---

### Required Artifacts (from plan frontmatter must_haves)

#### Plan 32-01 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `packages/data-layer/src/contracts/tasks.ts` | TaskSchema and task list contracts | VERIFIED | Exports `TaskSchema`, `TaskListResponseSchema`, `TaskListInputSchema`, `TaskStatusSchema`, `TaskPrioritySchema`, and full TypeScript types |
| `packages/data-layer/src/contracts/alerts.ts` | Mobile alert contract with low/medium/high/urgent severity | VERIFIED | Exports `AlertSeveritySchema` with picklist `['low','medium','high','urgent']`, `MobileAlertSchema`, `AlertsListResponseSchema` |
| `packages/data-layer/src/contracts/patients.ts` | Extended patient detail schema for mobile chart consumers | VERIFIED | `PatientDetailSchema` intersects `PatientSchema` with `blood_group`, `allergies`, `emergency_contact_name`, `emergency_contact_phone`, `appointments`, `tasks`, `currentBed` |
| `packages/data-layer/src/billing/hooks.ts` | Billing summary query hook | VERIFIED | Exports `useBillingSummaryQuery(runtime, patientId)` using `useSuspenseQuery` |
| `packages/data-layer/src/runtime/types.ts` | Phase 32 runtime surface | VERIFIED | `DataLayerRuntime` interface has `billing: { list, summary }`, `tasks: { list }`, `wards: { list }`, `alerts: { list }` |

#### Plan 32-02 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `packages/data-layer/src/runtime/create-mobile-runtime.ts` | Optional mobile transport wiring for Phase 32 domains | VERIFIED | Contains `listPatients`, `getPatientById`, `getBillingSummary`, `getComplianceSummary`, `listTasks`, `listWards`, `listAlerts` as optional deps; factory implements all Phase 32 namespaces |
| `packages/data-layer/src/__tests__/create-mobile-runtime.test.ts` | Phase 32 runtime mapping coverage | VERIFIED | File exists, contains `createMobileRuntime` coverage (21 tests per existing VERIFICATION record) |
| `apps/mobile-staff/src/lib/query-client.ts` | Staff query client singleton | VERIFIED | Exports `queryClient = createDataLayerQueryClient()` using `@khanect/data-layer` factory |

#### Plan 32-03 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `apps/mobile-patient/src/app/billing.tsx` | Shared-hook patient billing screen | VERIFIED | Imports `useBillingSummaryQuery` from `@khanect/data-layer`; uses `Suspense` boundary; no import from `src/lib/billing/service` |
| `apps/mobile-patient/src/app/compliance.tsx` | Shared-hook patient compliance screen | VERIFIED | Imports `useComplianceSummaryQuery` from `@khanect/data-layer`; uses `Suspense` boundary; no import from `src/lib/compliance/service` |

#### Plan 32-04 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `apps/mobile-staff/src/app/(tabs)/tasks.tsx` | Shared-hook staff tasks screen | VERIFIED | Imports `useTasksListQuery` and `Task` type from `@khanect/data-layer`; uses `Suspense` boundary; filter state lifted to outer shell |
| `apps/mobile-staff/src/app/(tabs)/alerts.tsx` | Shared-hook staff alerts screen | VERIFIED | Imports `useAlertsListQuery` and `MobileAlert` type from `@khanect/data-layer`; uses `Suspense` boundary |
| `apps/mobile-staff/src/app/patient/[id].tsx` | Shared-hook staff patient chart | VERIFIED | Imports `usePatientDetailQuery` and `PatientDetail` type from `@khanect/data-layer`; renders `blood_group`, `allergies`, `currentBed`, `appointments`, `tasks` from contract |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `billing.tsx` | `@khanect/data-layer` | `useBillingSummaryQuery` import + hook call | WIRED | Hook called with `runtime` and `patientId`; result rendered directly (`summary.current_balance`, `summary.invoices`, etc.) |
| `compliance.tsx` | `@khanect/data-layer` | `useComplianceSummaryQuery` import + hook call | WIRED | Hook called with `runtime` and `patientId`; renders `summary.consent`, `summary.dpdp`, `summary.abdm` |
| `tasks.tsx` | `@khanect/data-layer` | `useTasksListQuery` import + hook call | WIRED | Hook called with `runtime` and optional filter input; `data.data` spread into FlatList |
| `alerts.tsx` | `@khanect/data-layer` | `useAlertsListQuery` import + hook call | WIRED | Hook called with `runtime`; `data.data` spread into FlatList |
| `patient/[id].tsx` | `@khanect/data-layer` | `usePatientDetailQuery` import + hook call | WIRED | Hook called with `runtime` and `patientId`; renders `patient.blood_group`, `patient.currentBed`, `patient.appointments`, `patient.tasks` |
| `(tabs)/index.tsx` | `@khanect/data-layer` | `useWardsListQuery` import + hook call | WIRED | Verified via grep: import present, hook called with `runtime` |
| `mobile-patient runtime.ts` | `createMobileRuntime` | `getBillingSummary`, `getComplianceSummary` deps injected | WIRED | Passes `mobilePatientTrpcClient.mobile.patients.billingSummary.query` and `mobilePatientTrpcClient.mobile.compliance.summary.query` |
| `mobile-staff runtime.ts` | `createMobileRuntime` | `listTasks`, `listWards`, `listAlerts`, `getPatientById` deps injected | WIRED | All four staff transport deps present and typed |
| `sync/worker.ts` | `tasksKeys` | `invalidateQueries({ queryKey: tasksKeys.all })` after task reconciliation | WIRED | Import at line 2 of worker.ts; call at line 121 after `markSyncItemCompleted` |
| `tasksRepository.ts` | `@khanect/data-layer` | `import type { Task }` | WIRED | Line 1 of tasksRepository.ts imports `Task` type from shared package |
| `alertsRepository.ts` | `@khanect/data-layer` | `import type { MobileAlert as Alert }` | WIRED | Line 1 of alertsRepository.ts imports `MobileAlert` as `Alert` from shared package |

---

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|-------------|--------|-------------------|--------|
| `billing.tsx` | `summary` from `useBillingSummaryQuery` | `createMobileRuntime.billing.summary()` → `getBillingSummary` dep → `mobilePatientTrpcClient.mobile.patients.billingSummary.query` | Yes — tRPC call wired; data flows from server through runtime into screen | FLOWING |
| `compliance.tsx` | `summary` from `useComplianceSummaryQuery` | `createMobileRuntime.compliance.summary()` → `getComplianceSummary` dep → `mobilePatientTrpcClient.mobile.compliance.summary.query` | Yes — tRPC call wired; data flows from server | FLOWING |
| `tasks.tsx` | `data` from `useTasksListQuery` | `createMobileRuntime.tasks.list()` → `listTasks` dep → `mobileStaffTrpcClient.mobile.tasks.list.query` | Yes — tRPC call wired | FLOWING |
| `alerts.tsx` | `data` from `useAlertsListQuery` | `createMobileRuntime.alerts.list()` → `listAlerts` dep → `mobileStaffTrpcClient.mobile.alerts.list.query` | Yes — tRPC call wired | FLOWING |
| `patient/[id].tsx` | `patient` from `usePatientDetailQuery` | `createMobileRuntime.patients.getById()` → `getPatientById` dep → `mobileStaffTrpcClient.mobile.patients.get.query` | Yes — tRPC call wired; `mapPatientDetail()` maps response to `PatientDetail` contract | FLOWING |

---

### Behavioral Spot-Checks

Step 7b: SKIPPED — screens are Expo/React Native components that cannot be exercised without a native runtime. No runnable server-side entry points apply to these artifacts.

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|------------|------------|-------------|--------|---------|
| ALIGN-01 | 32-01, 32-02, 32-03, 32-04, 32-05 | Shared data access aligns web and mobile clients | SATISFIED | `@khanect/data-layer` exports tasks/wards/alerts contracts, billing summary, compliance summary, and hooks; both Expo apps consume shared hooks via typed runtime adapters; WatermelonDB sync wired to `tasksKeys` query invalidation |

No orphaned requirements found. REQUIREMENTS.md maps ALIGN-01 to Phase 32 (status: Complete) and no additional Phase 32 IDs exist in the requirements table.

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `apps/mobile-staff/src/app/(tabs)/tasks.tsx` | 7 | `import { updateTaskStatus } from '../../lib/api'` — residual api.ts import for the mutation helper | Info | This is intentional and acceptable: `updateTaskStatus` is a narrow mutation helper (not a broad read surface) kept explicitly isolated, consistent with Plan 32-04 design. Not a stub or orphaned read path. |
| `apps/mobile-staff/src/lib/data-layer/runtime.ts` | 55–60 | `return result as import('@khanect/data-layer').AlertsListResponse` — type cast in listAlerts | Info | Cast is documented: tRPC infers `severity` as `string` but server returns enum values at runtime. Not a data-flow problem; contract shapes align. |

No blocker or warning anti-patterns found. Both flagged items are explicitly documented design decisions, not stubs or missing implementations.

---

### Human Verification Required

#### 1. Patient Billing Screen — Expo Device Render

**Test:** Open the patient mobile app on a physical device or EAS dev build. Navigate to the Billing & Payments screen.
**Expected:** Screen loads with the balance card, invoice list, and disclaimer text populated from the API. Pull-to-refresh re-fetches and updates the UI. Network failure shows an error shell with a retry button.
**Why human:** Expo Go does not support WebRTC (existing project blocker). EAS submit credentials are blocked (no Apple/Google accounts). Screen rendering can only be verified via typecheck + code review for now.

#### 2. Patient Compliance Screen — Expo Device Render

**Test:** Open the patient mobile app on a physical device or EAS dev build. Navigate to the Compliance & Data screen.
**Expected:** Three cards render: Primary Consent (consent status badge), DPDP Act Compliance (retention/access log flags), and ABDM Integration (health ID linked, FHIR compliance). Pull-to-refresh re-fetches.
**Why human:** Same EAS/Expo Go blocker.

#### 3. Staff Screens — Expo Device Render

**Test:** Open the staff mobile app on a physical device or EAS dev build. Navigate to: Rounds (tab index), Tasks, Alerts, and a patient chart via `/patient/[id]`.
**Expected:** Each screen renders via its shared hook. Marking a task status (Start / Complete) triggers `updateTaskStatus` and calls `refetch()`. Completing a sync cycle via WatermelonDB invalidates the tasks query and the Tasks screen updates without pull-to-refresh.
**Why human:** Same EAS/Expo Go blocker.

---

### Gaps Summary

No gaps found. All five observable truths are verified against the actual codebase:

1. All six Phase 32 contract files exist and are substantive (tasks, wards, alerts, patients detail, billing summary, compliance summary).
2. `createMobileRuntime` accepts all Phase 32 optional deps; both app runtimes inject the correct subset; the query-client singletons are exported.
3. Every migrated screen imports a shared hook from `@khanect/data-layer` and renders its result. Legacy billing/compliance service wrapper directories are empty.
4. `sync/worker.ts` invalidates `tasksKeys.all` after task reconciliation; 4 tests cover this behavior.
5. The `setCachedPatient` recursive cache helper is absent from `apps/mobile-staff/src/lib/api.ts`; the file contains only mutation helpers.

The only items deferred to human verification are native Expo device renders, which are blocked by existing infrastructure constraints (no Apple/Google credentials for EAS; Expo Go incompatibility with WebRTC). These are pre-existing project blockers, not new gaps introduced by Phase 32.

---

_Verified: 2026-03-28_
_Verifier: Claude (gsd-verifier)_
