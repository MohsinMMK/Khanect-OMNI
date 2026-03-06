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
| `mobile.schedule.events.create` via `apps/web/src/server/trpc/routers/mobile.ts` -> `createScheduleEvent()` | `roleProcedure(mobileScheduleProcedure)` -> admin-family, provider-family, receptionist/staff, patient, fulfillment/facilities | `appointment.book` -> tenant `can_book_appointment` | `tenantId`, `patientId`, `isPatientSelf`, `isAssignedProvider` | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | Major parity gap: the route guard allows patient and fulfillment/facilities personas, but the OpenFGA model grants `can_book_appointment` only through admin/provider/receptionist. |
| `mobile.schedule.events.update` via `apps/web/src/server/trpc/routers/mobile.ts` -> `updateScheduleEvent()` | `roleProcedure(mobileScheduleProcedure)` plus service precheck: patient must own appointment, provider must match `provider_id` | `appointment.update` -> appointment `can_update` | `appointmentId`, appointment `patientId`, `isPatientSelf`, `isAssignedProvider`, appointment -> tenant, patient -> appointment | admin-family, receptionist/staff, assigned provider, patient self on own appointment | patient non-self, unassigned provider, fulfillment/facilities, unauthenticated | Route guard is wider than policy. Admin and receptionist/staff remain tenant-scoped via `tenant#can_book_appointment`, while provider and patient rely on the service precheck and tuple context. |
| `mobile.schedule.events.setStatus` via `apps/web/src/server/trpc/routers/mobile.ts` -> `setScheduleEventStatus()` | Same as mobile schedule update, plus local rule: patient may only set `cancelled` | `appointment.update` -> appointment `can_update` | Same as update path | admin-family, receptionist/staff, assigned provider, patient self only when cancelling own appointment | patient non-self, patient self for non-cancel statuses, unassigned provider, fulfillment/facilities, unauthenticated | OpenFGA does not encode the patient cancel-only rule; that constraint currently lives only in application logic. |
| `schedule.events.create` via `apps/web/src/server/trpc/routers/schedule.ts` | `roleProcedure(APPOINTMENT_BOOKING_ROLES)` -> admin-family, provider-family, receptionist/staff | `appointment.book` -> tenant `can_book_appointment` | `tenantId`, request `patientId`, `isPatientSelf` when patient context exists | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | Coarse but aligned. This path does not rely on provider assignment tuples. |
| `schedule.events.update` via `apps/web/src/server/trpc/routers/schedule.ts` | `roleProcedure(APPOINTMENT_BOOKING_ROLES)` -> admin-family, provider-family, receptionist/staff | `appointment.update` -> appointment `can_update` | `appointmentId` only. No patient tuple and no ownership context are supplied. | admin-family, provider-family, receptionist/staff | patient self, patient non-self, fulfillment/facilities, unauthenticated | This route is effectively tenant-role-based for updates. Unlike the mobile service path, it does not check patient ownership or provider assignment before calling OpenFGA. |

## Secondary Handler Surfaces Present In Code

These modules still call `authorizeAccess(...)`, but I did not find them referenced from the current `apps/web/src/server/trpc/router.ts` tree. Treat them as secondary surfaces that still need binding confirmation before rollout.

| Caller path | Current semantics | Rollout note |
| --- | --- | --- |
| `apps/web/src/lib/schedule/handlers.ts` `handleSchedulePost()` | Mirrors `schedule.events.create` with the same coarse route role set and tenant-scoped `appointment.book` check. | If these handlers are still mounted anywhere, they share the same coarse-grained update risk as the admin schedule tRPC route. |
| `apps/web/src/lib/schedule/handlers.ts` `handleSchedulePatch()` | Mirrors `schedule.events.update` and supplies no patient/provider ownership context to OpenFGA. | This should be validated or retired before enforce-mode to avoid dual-surface drift. |
| `apps/web/src/lib/schedule/mobile-handlers.ts` `handleMobileSchedulePost()` | Mirrors the mobile schedule create semantics, including the patient/fulfillment route-to-policy mismatch. | Same parity issue as the tRPC mobile create path. |
| `apps/web/src/lib/schedule/mobile-handlers.ts` `assertAppointmentAccess()` + patch/status handlers | Mirrors the mobile appointment update semantics, including provider ownership and patient-self prechecks before `appointment.update`. | If mounted, these handlers need the same verification and observability as the tRPC mobile schedule service path. |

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

### 1. Mobile schedule route guards are materially broader than the current OpenFGA model

Current route guard:
- admin-family
- provider-family
- receptionist/staff
- patient
- fulfillment/facilities

Current OpenFGA relation for `appointment.book`:
- `tenant#can_book_appointment`
- model currently resolves to admin/provider/receptionist only

Impact:
- patient and fulfillment/facilities actors can reach the route but will be denied by OpenFGA in `shadow` or `enforce`
- this is a likely false-deny source unless the product intent is to narrow those personas

### 2. Patient self-access exists in the service/model, but the current tRPC patient routes block patient actors

Observed in:
- `getPatient()`
- `updatePatient()`

Impact:
- the tuple strategy supports `self_user`, but the current primary patient read route does not expose a patient-role path
- rollout validation must decide whether self-access is intended product behavior or dead policy surface

### 3. Admin schedule update is still coarse-grained

Observed in:
- `schedule.events.update`
- `handleSchedulePatch()`

Current behavior:
- OpenFGA is called with `appointmentId` only
- no patient ownership or assigned-provider context is supplied

Impact:
- the update decision effectively collapses to tenant role membership for admin/provider/receptionist/staff
- this does not match the stricter mobile schedule update semantics

### 4. Scan lookup passes patient context that does not currently influence the OpenFGA relation

Observed in:
- `lookupScan()`

Current behavior:
- the action checks tenant `can_scan_patient`
- `patientId` and `isPatientSelf` are passed into contextual tuples but do not affect the tuple key

Impact:
- patient-scoped nuance is not yet part of scan authorization
- rollout reviewers could incorrectly assume patient-self logic is protecting this path when it is not

### 5. Upload status is documented as OpenFGA-backed, but the current router does not call OpenFGA there

Observed in:
- `docs/security/openfga-rbac-abac-implementation.md`
- `apps/web/src/server/trpc/routers/mobile.ts`

Impact:
- rollout documentation currently overstates coverage
- operators may assume both upload init and status are protected by the same policy path when only init is

### 6. Secondary handler modules need binding confirmation

Observed in:
- `apps/web/src/lib/schedule/handlers.ts`
- `apps/web/src/lib/schedule/mobile-handlers.ts`

Impact:
- if these handlers are still mounted through non-tRPC routes, rollout drift can exist between two entry surfaces
- if they are not mounted, they are dead-but-dangerous duplication that should be audited in a later phase

## Rollout Implications For Phase 2

Before `OPENFGA_ENFORCEMENT_MODE=enforce` is considered safe:
1. Decide whether mobile patient booking and fulfillment/facilities scheduling are intended product permissions or accidental route overreach.
2. Decide whether patient self-read/self-edit should be reachable through a supported route, or removed from the expected policy surface.
3. Align the admin schedule update path with the intended ownership model, or explicitly document that it is tenant-role-based by design.
4. Treat `mobile.upload.status` and schedule list endpoints as non-OpenFGA surfaces until the code says otherwise.
5. Confirm whether the schedule handler modules are actually mounted anywhere in the active app.
