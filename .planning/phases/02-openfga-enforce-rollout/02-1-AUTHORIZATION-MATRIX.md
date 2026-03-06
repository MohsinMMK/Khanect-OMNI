# Phase 2 Authorization Matrix

## Scope

This artifact maps the current OpenFGA-backed caller surface to the actual route guards, tuples, and runtime assumptions in the repo as of 2026-03-06.

How this matrix was derived:
- searched every `authorizeAccess(...)` call under `apps/web/src`
- treated tRPC router entrypoints as the primary live surface
- treated `lib/schedule/*handlers.ts` as secondary handler surfaces because they exist in code but are not referenced from the current `apps/web/src/server/trpc/router.ts` tree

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
| `mobile.patients.get` via `apps/web/src/server/trpc/routers/mobile.ts` -> `getPatient()` | `roleProcedure(PATIENT_READ_ROLES)` -> admin-family, provider-family, receptionist/staff, fulfillment/facilities | `patient.read` -> patient `can_read` | `patientId`, `isPatientSelf`, `isAssignedProvider`, plus patient -> tenant tuple | admin-family, provider-family, receptionist/staff, fulfillment/facilities. OpenFGA would also allow patient self. | patient non-self, unauthenticated | Current route guard blocks patient actors entirely, so the self-access tuple exists in service/model but is not reachable through the active tRPC route. |
| `mobile.patients.create` via `apps/web/src/server/trpc/routers/mobile.ts` -> `createPatient()` | `roleProcedure(PATIENT_REGISTRATION_ROLES)` -> admin-family, provider-family, receptionist/staff | `patient.register` -> tenant `can_register_patient` | `tenantId`, normalized role | admin-family, provider-family, receptionist/staff | fulfillment/facilities, patient self, patient non-self, unauthenticated | `staff` maps to OpenFGA tenant relation `receptionist`, so the route and tuple model align here. |
| `mobile.scan.lookup` via `apps/web/src/server/trpc/routers/mobile.ts` -> `lookupScan()` | `roleProcedure(PATIENT_READ_ROLES)` -> admin-family, provider-family, receptionist/staff, fulfillment/facilities | `scan.lookup` -> tenant `can_scan_patient` | `tenantId`, scanned `patientId`, `isPatientSelf` is passed but the tuple key is tenant-scoped | admin-family, provider-family, receptionist/staff, fulfillment/facilities | patient self, patient non-self, unauthenticated | The scanned patient id is used later for DB reads, but the OpenFGA check itself is tenant-scoped. Patient-specific ABAC does not affect the authorization result today. |
| `mobile.upload.init` via `apps/web/src/server/trpc/routers/mobile.ts` | `roleProcedure(REPORT_AND_SCAN_UPLOAD_ROLES)` -> admin-family, provider-family, fulfillment roles only | `report.upload` -> tenant `can_upload_report` | `tenantId`, normalized role | admin-family, provider-family, fulfillment roles | facilities-family roles, receptionist/staff, patient self, patient non-self, unauthenticated | This surface matches the current role constants. Facilities-family roles are not in the upload route guard. |
| `mobile.schedule.events.create` via `apps/web/src/server/trpc/routers/mobile.ts` -> `createScheduleEvent()` | `roleProcedure(MOBILE_SCHEDULE_MUTATION_ROLES)` -> admin-family, provider-family, receptionist/staff, patient | `appointment.book` -> tenant `can_book_appointment`, or patient `can_book_appointment` for patient self-booking | `tenantId`, `patientId`, `isPatientSelf`, `isAssignedProvider` | admin-family, provider-family, receptionist/staff, patient self | patient non-self, fulfillment/facilities, unauthenticated | Phase 5 narrowed the mutation route to exclude fulfillment/facilities and added patient-scoped booking tuples for self-booking. |
| `mobile.schedule.events.update` via `apps/web/src/server/trpc/routers/mobile.ts` -> `updateScheduleEvent()` | `roleProcedure(MOBILE_SCHEDULE_MUTATION_ROLES)` plus service precheck: patient must own appointment, provider must match `provider_id` | `appointment.update` -> appointment `can_update` | `appointmentId`, appointment `patientId`, `isPatientSelf`, `isAssignedProvider`, appointment -> tenant, patient -> appointment | admin-family, receptionist/staff, assigned provider, patient self on own appointment | patient non-self, unassigned provider, fulfillment/facilities, unauthenticated | Phase 5 narrowed the mutation route to exclude fulfillment/facilities. Admin and receptionist/staff remain tenant-scoped via `tenant#can_book_appointment`, while provider and patient rely on the service precheck and tuple context. |
| `mobile.schedule.events.setStatus` via `apps/web/src/server/trpc/routers/mobile.ts` -> `setScheduleEventStatus()` | Same as mobile schedule update, plus local rule: patient may only set `cancelled` | `appointment.update` -> appointment `can_update` | Same as update path | admin-family, receptionist/staff, assigned provider, patient self only when cancelling own appointment | patient non-self, patient self for non-cancel statuses, unassigned provider, fulfillment/facilities, unauthenticated | OpenFGA does not encode the patient cancel-only rule; that constraint currently lives only in application logic. |
| `schedule.events.create` via `apps/web/src/server/trpc/routers/schedule.ts` | `roleProcedure(APPOINTMENT_BOOKING_ROLES)` -> admin-family, provider-family, receptionist/staff | `appointment.book` -> tenant `can_book_appointment` | `tenantId`, request `patientId`, `isPatientSelf` when patient context exists | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | Coarse but aligned. This path does not rely on provider assignment tuples. |
| `schedule.events.update` via `apps/web/src/server/trpc/routers/schedule.ts` | `roleProcedure(APPOINTMENT_BOOKING_ROLES)` -> admin-family, provider-family, receptionist/staff | `appointment.update` -> appointment `can_update` | `appointmentId`, `patientId`, `isPatientSelf`, `isAssignedProvider` | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | Phase 5 aligned the admin update path with the shared appointment authorization context used by the mobile service path. |

## Secondary Handler Surfaces Present In Code

These modules still call `authorizeAccess(...)`, but I did not find them referenced from the current `apps/web/src/server/trpc/router.ts` tree. Treat them as secondary surfaces that still need binding confirmation before rollout.

| Caller path | Current semantics | Rollout note |
| --- | --- | --- |
| `apps/web/src/lib/schedule/handlers.ts` `handleSchedulePost()` | Mirrors `schedule.events.create` with the same coarse route role set and tenant-scoped `appointment.book` check. | If these handlers are still mounted anywhere, they share the same coarse-grained update risk as the admin schedule tRPC route. |
| `apps/web/src/lib/schedule/handlers.ts` `handleSchedulePatch()` | Now mirrors `schedule.events.update` with the shared appointment authorization helper. | Binding still needs confirmation, but Phase 5 removed the old admin update context drift. |
| `apps/web/src/lib/schedule/mobile-handlers.ts` `handleMobileSchedulePost()` | Mirrors the mobile schedule create semantics with the shared mutation role set. | Binding still needs confirmation, but the route-to-policy mismatch with fulfillment/facilities is gone. |
| `apps/web/src/lib/schedule/mobile-handlers.ts` `assertAppointmentAccess()` + patch/status handlers | Mirrors the mobile appointment update semantics and now uses the shared appointment authorization helper. | If mounted, these handlers should now track the same ownership context as the tRPC mobile schedule service path. |

## Service-only OpenFGA Surface Not Currently Exposed Through Active tRPC Routes

| Service function | Current state | Rollout note |
| --- | --- | --- |
| `apps/web/src/lib/mobile/patients/service.ts` `updatePatient()` | Contains OpenFGA checks for `patient.edit_profile` and `patient.edit_clinical`, plus local capability checks. I did not find a current tRPC route that calls it. | This path should not be treated as production-validated until its active entry surface is confirmed. It also reveals a patient-self parity issue: OpenFGA would allow self profile edits, but the local `canRegisterPatients()` gate blocks patient actors before the policy check runs. |

## Explicit Exclusions From The OpenFGA-backed Matrix

These adjacent surfaces exist, but they are not currently OpenFGA-backed:
- `schedule.events.list`
- `mobile.schedule.events.list`
- `mobile.upload.status`

They still matter for rollout because the security doc currently implies broader OpenFGA coverage than the code actually provides.

## Highest-risk Parity Gaps

### 1. Patient self-access still exists in the service/model, but the current tRPC patient routes block patient actors

Observed in:
- `getPatient()`
- `updatePatient()`

Impact:
- the tuple strategy supports `self_user`, but the current primary patient read route does not expose a patient-role path
- rollout validation still needs an explicit decision on whether self-access is intended product behavior or an intentionally dormant service-level path

### 2. Scan lookup passes patient context that does not currently influence the OpenFGA relation

Observed in:
- `lookupScan()`

Current behavior:
- the action checks tenant `can_scan_patient`
- `patientId` and `isPatientSelf` are passed into contextual tuples but do not affect the tuple key

Impact:
- patient-scoped nuance is not yet part of scan authorization
- rollout reviewers could incorrectly assume patient-self logic is protecting this path when it is not

### 3. Secondary handler modules still need binding confirmation

Observed in:
- `apps/web/src/lib/schedule/handlers.ts`
- `apps/web/src/lib/schedule/mobile-handlers.ts`

Impact:
- if these handlers are still mounted through non-tRPC routes, they now share the same helper semantics as the active routers
- if they are not mounted, they remain cleanup candidates rather than active parity blockers

## Rollout Implications For Phase 2

Before `OPENFGA_ENFORCEMENT_MODE=enforce` is considered safe:
1. Decide whether patient self-read/self-edit should be reachable through a supported route, or remain intentionally outside the active patient tRPC surface.
2. Treat `mobile.upload.status` and schedule list endpoints as intentional non-OpenFGA surfaces until the code says otherwise.
3. Keep scan lookup documented as tenant-scoped unless the policy model is expanded intentionally.
4. Confirm whether the schedule handler modules are actually mounted anywhere in the active app.
