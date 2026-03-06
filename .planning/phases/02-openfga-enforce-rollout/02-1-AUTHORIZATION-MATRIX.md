# Phase 2 Authorization Matrix

## Scope

This artifact maps the current OpenFGA-backed caller surface to the actual route guards, tuples, and runtime assumptions in the repo as of 2026-03-06.

How this matrix was derived:
- searched every `authorizeAccess(...)` call under `apps/web/src`
- treated tRPC router entrypoints as the primary live surface
- retired duplicate schedule handlers are no longer part of the active rollout surface as of Phase 7

Personas used below:
- `admin-family`: `admin`, `tenant_admin`, `super_admin`, `accounts`, `it`, `supervisor`, `manager`
- `provider-family`: `provider`, `doctor`, `medical`, `nursing`, `emergency`, `dietician`, `clinician`
- `receptionist/staff`: `receptionist`, `front_desk`, `frontdesk`, `registration`, `staff`
- `fulfillment/facilities`: `fulfillment`, `service`, `pharmacy`, `diagnostic`, `lab`, `facilities`, `housekeeping`, `maintenance`, `security`, `ambulance`
- `patient self`: a patient actor operating on their own patient or appointment context
- `patient non-self`: a patient actor operating on another patient's data

## Live tRPC-backed Matrix

| Caller path | Route-level RBAC preconditions | OpenFGA action -> relation | Required resource context | Expected allow | Expected deny | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `mobile.patients.list` via `apps/web/src/server/trpc/routers/mobile.ts` -> `listPatients()` | `roleProcedure(PATIENT_READ_ROLES)` -> admin-family, provider-family, receptionist/staff, fulfillment/facilities | `patient.read` -> tenant `can_read_patient` | `tenantId`, normalized role. No `patientId`. | admin-family, provider-family, receptionist/staff, fulfillment/facilities | patient self, patient non-self, unauthenticated | This is tenant-wide read. Patient-self ABAC is not reachable here. |
| `mobile.patients.get` via `apps/web/src/server/trpc/routers/mobile.ts` -> `getPatient()` | `roleProcedure(PATIENT_READ_ROLES)` -> admin-family, provider-family, receptionist/staff, fulfillment/facilities | `patient.read` -> patient `can_read` | `patientId`, `isPatientSelf`, `isAssignedProvider`, plus patient -> tenant tuple | admin-family, provider-family, receptionist/staff, fulfillment/facilities | patient self, patient non-self, unauthenticated | Patient self-read is intentionally outside the active tRPC rollout surface. The tuple model still supports self context, but the supported route boundary does not expose it. |
| `mobile.patients.create` via `apps/web/src/server/trpc/routers/mobile.ts` -> `createPatient()` | `roleProcedure(PATIENT_REGISTRATION_ROLES)` -> admin-family, provider-family, receptionist/staff | `patient.register` -> tenant `can_register_patient` | `tenantId`, normalized role | admin-family, provider-family, receptionist/staff | fulfillment/facilities, patient self, patient non-self, unauthenticated | `staff` maps to OpenFGA tenant relation `receptionist`, so the route and tuple model align here. |
| `mobile.scan.lookup` via `apps/web/src/server/trpc/routers/mobile.ts` -> `lookupScan()` | `roleProcedure(PATIENT_READ_ROLES)` -> admin-family, provider-family, receptionist/staff, fulfillment/facilities | `scan.lookup` -> tenant `can_scan_patient` | `tenantId`, scanned `patientId`, `isPatientSelf` is passed but the tuple key is tenant-scoped | admin-family, provider-family, receptionist/staff, fulfillment/facilities | patient self, patient non-self, unauthenticated | The scanned patient id is used later for DB reads, but the OpenFGA check itself is tenant-scoped. Patient-specific ABAC does not affect the authorization result today. |
| `mobile.upload.init` via `apps/web/src/server/trpc/routers/mobile.ts` | `roleProcedure(REPORT_AND_SCAN_UPLOAD_ROLES)` -> admin-family, provider-family, fulfillment roles only | `report.upload` -> tenant `can_upload_report` | `tenantId`, normalized role | admin-family, provider-family, fulfillment roles | facilities-family roles, receptionist/staff, patient self, patient non-self, unauthenticated | This surface matches the current role constants. Facilities-family roles are not in the upload route guard. |
| `mobile.schedule.events.create` via `apps/web/src/server/trpc/routers/mobile.ts` -> `createScheduleEvent()` | `roleProcedure(MOBILE_SCHEDULE_MUTATION_ROLES)` -> admin-family, provider-family, receptionist/staff, patient | `appointment.book` -> tenant `can_book_appointment`, or patient `can_book_appointment` for patient self-booking | `tenantId`, `patientId`, `isPatientSelf`, `isAssignedProvider` | admin-family, provider-family, receptionist/staff, patient self | patient non-self, fulfillment/facilities, unauthenticated | Phase 5 narrowed the mutation route to exclude fulfillment/facilities and added patient-scoped booking tuples for self-booking. |
| `mobile.schedule.events.update` via `apps/web/src/server/trpc/routers/mobile.ts` -> `updateScheduleEvent()` | `roleProcedure(MOBILE_SCHEDULE_MUTATION_ROLES)` plus service precheck: patient must own appointment, provider must match `provider_id` | `appointment.update` -> appointment `can_update` | `appointmentId`, appointment `patientId`, `isPatientSelf`, `isAssignedProvider`, appointment -> tenant, patient -> appointment | admin-family, receptionist/staff, assigned provider, patient self on own appointment | patient non-self, unassigned provider, fulfillment/facilities, unauthenticated | Phase 5 narrowed the mutation route to exclude fulfillment/facilities. Admin and receptionist/staff remain tenant-scoped via `tenant#can_book_appointment`, while provider and patient rely on the service precheck and tuple context. |
| `mobile.schedule.events.setStatus` via `apps/web/src/server/trpc/routers/mobile.ts` -> `setScheduleEventStatus()` | Same as mobile schedule update, plus local rule: patient may only set `cancelled` | `appointment.update` -> appointment `can_update` | Same as update path | admin-family, receptionist/staff, assigned provider, patient self only when cancelling own appointment | patient non-self, patient self for non-cancel statuses, unassigned provider, fulfillment/facilities, unauthenticated | OpenFGA does not encode the patient cancel-only rule; that constraint currently lives only in application logic. |
| `schedule.events.create` via `apps/web/src/server/trpc/routers/schedule.ts` | `roleProcedure(APPOINTMENT_BOOKING_ROLES)` -> admin-family, provider-family, receptionist/staff | `appointment.book` -> tenant `can_book_appointment` | `tenantId`, request `patientId`, `isPatientSelf` when patient context exists | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | Coarse but aligned. This path does not rely on provider assignment tuples. |
| `schedule.events.update` via `apps/web/src/server/trpc/routers/schedule.ts` | `roleProcedure(APPOINTMENT_BOOKING_ROLES)` -> admin-family, provider-family, receptionist/staff | `appointment.update` -> appointment `can_update` | `appointmentId`, `patientId`, `isPatientSelf`, `isAssignedProvider` | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | Phase 5 aligned the admin update path with the shared appointment authorization context used by the mobile service path. |

## Retired Duplicate And Dormant Surfaces

- `apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` were retired in Phase 7 after confirming they were not referenced from the live router tree.
- `apps/web/src/lib/mobile/patients/service.ts` no longer exposes a dormant `updatePatient()` path, so patient profile edits are not part of the active rollout surface today.

## Explicit Exclusions From The OpenFGA-backed Matrix

These adjacent surfaces exist, but they are not currently OpenFGA-backed:
- `schedule.events.list`
- `mobile.schedule.events.list`
- `mobile.upload.status`

They still matter for rollout because the security doc currently implies broader OpenFGA coverage than the code actually provides.

## Explicit Scope Decisions For Staging Enforce

### 1. Patient self-read and self-edit are out of scope for the active rollout surface

Current decision:
- keep patient self-read and self-edit outside the active tRPC and shared mobile contract surface until a future product phase adds them deliberately

Impact:
- patient-role actors are denied on `mobile.patients.get` and there is no active patient edit procedure
- staging `enforce` should treat this as denied-by-design, not as missing parity work

### 2. Scan lookup passes patient context that does not currently influence the OpenFGA relation

Observed in:
- `lookupScan()`

Current behavior:
- the action checks tenant `can_scan_patient`
- `patientId` and `isPatientSelf` are passed into contextual tuples but do not affect the tuple key

Impact:
- patient-scoped nuance is not yet part of scan authorization
- rollout reviewers should treat scan authorization as intentionally tenant-scoped today

### 3. Non-OpenFGA surfaces remain intentional exclusions

Observed in:
- `schedule.events.list`
- `mobile.schedule.events.list`
- `mobile.upload.status`

Impact:
- these routes still rely on local RBAC or ownership rules rather than OpenFGA
- staging `enforce` should keep them explicitly outside the protected-policy surface until a later expansion phase changes that

## Rollout Implications For Phase 2

Before `OPENFGA_ENFORCEMENT_MODE=enforce` is considered safe:
1. Keep patient self-read and self-edit out of the staging rollout surface unless a future product phase adds active routes and coverage.
2. Treat `mobile.upload.status` and schedule list endpoints as intentional non-OpenFGA surfaces until the code says otherwise.
3. Keep scan lookup documented as tenant-scoped unless the policy model is expanded intentionally.
4. Use the Phase 7 staging runbook as the operator procedure for any staging `enforce` attempt.
