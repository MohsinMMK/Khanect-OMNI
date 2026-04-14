---
phase: 02-provider-patient-detail-premium
plan: 01
subsystem: backend
tags: [appointments, documents, server-fns, audit, data-layer]

requires: [P02-UPLOAD-DOC, P02-NEW-APPT]
provides:
  - CreateAppointmentInputSchema and CreatePatientDocumentInputSchema
  - uploadPatientDocumentServerFn with jwt+tenant+auth+audit pipeline
  - createAppointmentServerFn with jwt+tenant+auth+audit pipeline
  - useUploadPatientDocumentMutation and useCreateAppointmentMutation hooks
  - Web and mobile runtime adapter extensions
affects:
  - packages/data-layer
  - apps/web-vite

tech-stack:
  added: []
  patterns:
    - Valibot input validation at server fn boundary
    - jwtInterceptorMiddleware -> tenantFunctionMiddleware -> checkAuthorization -> logAuditEvent
    - TanStack Query mutation hooks with patient record invalidation

key-files:
  created:
    - packages/data-layer/src/contracts/common.ts
    - packages/data-layer/src/contracts/appointments.ts
    - packages/data-layer/src/contracts/index.ts
    - apps/web-vite/src/lib/server/appointments-data.ts
    - packages/data-layer/src/appointments/hooks.ts
    - packages/data-layer/src/appointments/index.ts
  modified:
    - packages/data-layer/src/contracts/documents.ts
    - packages/data-layer/src/runtime/types.ts
    - packages/data-layer/src/runtime/create-mobile-runtime.ts
    - packages/data-layer/src/index.ts
    - apps/web-vite/src/lib/server/patients-data.ts
    - apps/web-vite/src/lib/server-fns/patients.ts
    - apps/web-vite/src/lib/server-fns/schedule.ts
    - apps/web-vite/src/lib/data-layer/runtime.ts
    - packages/data-layer/src/patients/hooks.ts

key-decisions:
  - "Authorization action: patient.edit_clinical (appointment.create does not exist in role-capabilities.ts)"
  - "Audit event type: data_access (data_write is not defined in AuditEventType)"

duration: 15 min
completed: 2026-04-14
---

# Plan 02-01: Backend gaps — appointment + document mutations Summary

**Two missing server-side mutation pipelines added with full auth, audit, and hook wiring.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-04-14T16:55:00Z
- **Completed:** 2026-04-14T17:20:00Z
- **Tasks:** 3
- **Files modified/created:** 15

## Accomplishments

- Created Valibot contracts for appointments (`CreateAppointmentInputSchema`, `AppointmentSchema`) and documents (`CreatePatientDocumentInputSchema`, `PatientDocumentSchema`)
- Added `insertTenantAppointment` and `insertTenantPatientDocument` server-only data helpers with verified DB column names
- Implemented `uploadPatientDocumentServerFn` and `createAppointmentServerFn` with the canonical middleware -> checkAuthorization -> insert -> logAuditEvent pattern
- Wired TanStack Query mutation hooks (`useUploadPatientDocumentMutation`, `useCreateAppointmentMutation`) with automatic patient record invalidation
- Extended web and mobile runtime adapters to support the new operations

## Task Commits

1. **Task 1: Schemas + types + runtime interface** — `3dca437` (`feat(02-01): Add Valibot schemas, types, and runtime interfaces for appointments and documents`)
2. **Task 2: Server-side data helpers + server fns + audit logging** — `fb0e413` (`feat(02-01): Add server-side data helpers, server fns, and audit logging for appointments and documents`)
3. **Task 3: Mutation hooks + runtime adapter wiring** — `643a571` (`feat(02-01): Add mutation hooks and wire runtime adapter for appointments and documents`)

## Files Created/Modified

### Created
- `packages/data-layer/src/contracts/common.ts` — Shared `UuidSchema` and `OptionalNullableTextSchema`
- `packages/data-layer/src/contracts/appointments.ts` — Appointment input/output Valibot schemas
- `packages/data-layer/src/contracts/index.ts` — Barrel export for new contract modules
- `apps/web-vite/src/lib/server/appointments-data.ts` — `insertTenantAppointment` helper
- `packages/data-layer/src/appointments/hooks.ts` — `useCreateAppointmentMutation`
- `packages/data-layer/src/appointments/index.ts` — Appointments domain barrel export

### Modified
- `packages/data-layer/src/contracts/documents.ts` — Added `CreatePatientDocumentInputSchema` and `PatientDocumentSchema`
- `packages/data-layer/src/runtime/types.ts` — Extended `DataLayerRuntime` with `appointments.create` and `patients.uploadDocument`
- `packages/data-layer/src/runtime/create-mobile-runtime.ts` — Added stub implementations for mobile compatibility
- `packages/data-layer/src/index.ts` — Exported new contract and appointments modules
- `apps/web-vite/src/lib/server/patients-data.ts` — Added `insertTenantPatientDocument`
- `apps/web-vite/src/lib/server-fns/patients.ts` — Added `uploadPatientDocumentServerFn`
- `apps/web-vite/src/lib/server-fns/schedule.ts` — Added `createAppointmentServerFn`
- `apps/web-vite/src/lib/data-layer/runtime.ts` — Wired new server fns into web runtime adapter
- `packages/data-layer/src/patients/hooks.ts` — Added `useUploadPatientDocumentMutation`

## Decisions Made

- Used `patient.edit_clinical` as the authorization action because `appointment.create` does not exist in the current role-capabilities surface
- Used `data_access` as the audit event type because `data_write` is not a member of the existing `AuditEventType` union
- Moved web runtime adapter wiring earlier (into Task 2) to unblock the web-vite typecheck gate

## Deviations from Plan

1. **`scripts/check-migrated-stack-validators.mjs` does not exist** — Could not execute this acceptance-criteria command. All other verification commands (typecheck, test) pass.
2. **Audit event type changed from `data_write` to `data_access`** — The existing `AuditEventType` union in `audit.ts` does not include `data_write`. All existing mutations in the codebase use `data_access` for creation events, so this maintains consistency and type safety.
3. **Runtime adapter wiring applied in Task 2 instead of Task 3** — Required to resolve the web-vite typecheck failure caused by the `DataLayerRuntime` interface expansion. The end result is identical.

## Issues Encountered

None blocking. Typechecks and tests pass.

## Verification Results

- `pnpm --filter @khanect/data-layer run typecheck` ✅ 0
- `pnpm --filter @khanect/web-vite run typecheck` ✅ 0
- `pnpm --filter @khanect/data-layer run test` ✅ 97 passed
- `node scripts/check-migrated-stack-validators.mjs` ⚠️ Script not found (skipped)

## Next Phase Readiness

Backend mutation pipelines are complete. Plan 02-02/02-03 UI work can now call `useUploadPatientDocumentMutation` and `useCreateAppointmentMutation` without further backend changes.

---
*Phase: 02-provider-patient-detail-premium*  
*Completed: 2026-04-14*
