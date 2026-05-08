# Progress

## Status
In Progress

## Tasks
- [x] Wave 2A — Sentry Scaffolding
  - [x] Create `apps/mobile-patient/src/lib/error/sentry.config.ts`
  - [x] Create `apps/mobile-staff/src/lib/error/sentry.config.ts`
  - [x] Modify `apps/mobile-patient/src/lib/error/global-handler.ts`
  - [x] Modify `apps/mobile-staff/src/lib/error/global-handler.ts`
  - [x] Run `tsc --noEmit` for both apps (pass)
- [x] Wave 2B — Offline Error Queue
  - [x] Create `apps/mobile-patient/src/lib/error/offline-queue.ts`
  - [x] Create `apps/mobile-staff/src/lib/error/offline-queue.ts`
  - [x] Modify `apps/mobile-patient/src/lib/api/patient-self.ts`
  - [x] Modify `apps/mobile-staff/src/lib/api.ts`
  - [x] Run `tsc --noEmit` for both apps (pass)

## Files Changed
- `apps/mobile-patient/src/lib/error/sentry.config.ts` (new)
- `apps/mobile-staff/src/lib/error/sentry.config.ts` (new)
- `apps/mobile-patient/src/lib/error/global-handler.ts`
- `apps/mobile-staff/src/lib/error/global-handler.ts`
- `apps/mobile-patient/src/lib/error/offline-queue.ts` (new)
- `apps/mobile-staff/src/lib/error/offline-queue.ts` (new)
- `apps/mobile-patient/src/lib/api/patient-self.ts`
- `apps/mobile-staff/src/lib/api.ts`

## Notes
- Sentry config uses dynamic `require` with try/catch so tsc passes without `@sentry/react-native` installed.
- PHI/PII scrubbing implemented in `beforeSend`: stack frame vars, user identifiers, request body, extra context, xhr/fetch breadcrumbs.
- Both apps `tsc --noEmit` clean.
- Offline queue uses AsyncStorage (`@react-native-async-storage/async-storage`), caps at 50 entries, silently drops on storage failure.
- Patient app: `queueOfflineError` called inside `patientFetch` before throwing `MobileApiError`.
- Staff app: `queueOfflineError` called in all 6 tRPC mutation catch blocks (`updateTaskStatus`, `updateTaskPriority`, `recordPatientVital`, `addClinicalNote`, `updateClinicalNote`, `markMedicatedAdministered`). TODO comments added for query paths without catch blocks.
