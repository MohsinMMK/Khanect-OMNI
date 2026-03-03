# OpenFGA RBAC + ABAC Integration

## Scope

This document captures:

1. What was implemented in the role/capability authorization refactor.
2. How OpenFGA is integrated for fine-grained RBAC + ABAC checks.

## What Was Implemented

### 1) Single source of truth for roles and capabilities

Added [`apps/web/src/lib/auth/role-capabilities.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/auth/role-capabilities.ts) with:

- Role normalization (`normalizeAccessRole`) and effective role resolution (`resolveEffectiveRole`) with `role_override` fallback.
- Shared capability guards:
  - `canReadPatientProfiles`
  - `canRegisterPatients`
  - `canEditClinicalPatientProfile`
  - `canBookAppointments`
  - `canUploadReportsAndScans`
  - `canActAsProvider`
  - `isProviderRole`
  - `isPatientRole`
- Exported role arrays used as shared policy constants:
  - `PATIENT_READ_ROLES`
  - `PATIENT_REGISTRATION_ROLES`
  - `PATIENT_CLINICAL_EDIT_ROLES`
  - `APPOINTMENT_BOOKING_ROLES`
  - `REPORT_AND_SCAN_UPLOAD_ROLES`

### 2) Effective-role propagation across access boundaries

- [`apps/web/src/lib/auth/require-tenant-access.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/auth/require-tenant-access.ts)
- [`apps/web/src/server/trpc/context.ts`](/D:/Khanect%20OMNI/apps/web/src/server/trpc/context.ts)
- [`apps/web/src/server/trpc/trpc.ts`](/D:/Khanect%20OMNI/apps/web/src/server/trpc/trpc.ts)

All now use resolved effective role (`role_override` -> `role`) and shared role checks.

### 3) Role policy wired into mobile/admin routes

Updated mobile and schedule routing/handlers to use shared role constants and consistent role behavior:

- [`apps/web/src/server/trpc/routers/mobile.ts`](/D:/Khanect%20OMNI/apps/web/src/server/trpc/routers/mobile.ts)
- [`apps/web/src/server/trpc/routers/schedule.ts`](/D:/Khanect%20OMNI/apps/web/src/server/trpc/routers/schedule.ts)
- [`apps/web/src/lib/schedule/handlers.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/schedule/handlers.ts)
- [`apps/web/src/lib/schedule/mobile-handlers.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/schedule/mobile-handlers.ts)
- [`apps/web/src/lib/schedule/service.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/schedule/service.ts)

### 4) Patient lifecycle split by persona responsibility

Implemented role-separated patient operations:

- Registration (reception/front-desk/provider/admin): `POST /api/v1/mobile/patients`
- Read profile (role-gated): `GET /api/v1/mobile/patients`, `GET /api/v1/mobile/patients/:id`
- Clinical edits (provider/admin only): `PATCH /api/v1/mobile/patients/:id` clinical fields
- Non-clinical profile edits (registration-capable roles): `PATCH /api/v1/mobile/patients/:id`

Files:

- [`apps/web/src/server/legacy-api/v1/mobile/patients/route.ts`](/D:/Khanect%20OMNI/apps/web/src/server/legacy-api/v1/mobile/patients/route.ts)
- [`apps/web/src/server/legacy-api/v1/mobile/patients/[id]/route.ts`](/D:/Khanect%20OMNI/apps/web/src/server/legacy-api/v1/mobile/patients/[id]/route.ts)

### 5) Reports/scans and scan lookup role gating

- [`apps/web/src/server/legacy-api/v1/mobile/scan/route.ts`](/D:/Khanect%20OMNI/apps/web/src/server/legacy-api/v1/mobile/scan/route.ts)
- [`apps/web/src/server/legacy-api/v1/mobile/upload/route.ts`](/D:/Khanect%20OMNI/apps/web/src/server/legacy-api/v1/mobile/upload/route.ts)
- [`apps/web/src/server/legacy-api/v1/mobile/upload/[id]/status/route.ts`](/D:/Khanect%20OMNI/apps/web/src/server/legacy-api/v1/mobile/upload/[id]/status/route.ts)

## OpenFGA Integration

### Core adapter

OpenFGA adapter added in [`apps/web/src/lib/auth/openfga.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga.ts).

It provides:

- `authorizeAccess(input)` for per-action policy checks.
- Enforcement modes:
  - `disabled`
  - `shadow`
  - `enforce`
- Fail-closed behavior for `enforce` mode when OpenFGA is not configured.
- Contextual tuple support for ABAC flags:
  - `isPatientSelf`
  - `isAssignedProvider`

### Action to relation mapping

Current action mapping:

- `patient.read` -> `can_read_patient` (tenant) or `can_read` (patient)
- `patient.register` -> `can_register_patient`
- `patient.edit_profile` -> `can_update_profile`
- `patient.edit_clinical` -> `can_edit_clinical`
- `appointment.book` -> `can_book_appointment`
- `appointment.update` -> `can_update`
- `report.upload` -> `can_upload_report`
- `scan.lookup` -> `can_scan_patient`

### RBAC and ABAC behavior

RBAC:

- Roles are mapped to OpenFGA tenant relations (`admin`, `provider`, `receptionist`, `fulfillment`, `patient`) via contextual tuples.
- Facilities-family roles (`facilities`, `housekeeping`, `maintenance`, `security`, `ambulance`) are mapped to `fulfillment` relation for compatibility with existing patient-read pathways.

ABAC:

- Patient-self access is represented through contextual tuple `self_user`.
- Provider assignment is represented through contextual tuple `assigned_provider`.
- Resource-to-tenant linkage is represented via contextual tuples (`patient -> tenant`, `appointment -> tenant`).

### Endpoints now calling OpenFGA

- Patient:
  - `GET /api/v1/mobile/patients` -> `patient.read`
  - `POST /api/v1/mobile/patients` -> `patient.register`
  - `GET /api/v1/mobile/patients/:id` -> `patient.read` (+ ABAC context)
  - `PATCH /api/v1/mobile/patients/:id` -> `patient.edit_profile` and/or `patient.edit_clinical` (+ ABAC context)
- Scan:
  - `POST /api/v1/mobile/scan` -> `scan.lookup`
- Upload:
  - `POST /api/v1/mobile/upload` -> `report.upload`
  - `GET /api/v1/mobile/upload/:id/status` -> `report.upload`
- Schedule:
  - Admin schedule create -> `appointment.book`
  - Admin schedule patch -> `appointment.update`
  - Mobile schedule create -> `appointment.book`
  - Mobile schedule patch/status -> `appointment.update` (+ ABAC context from appointment ownership/assignment)

## Environment Variables

Added to root and web env examples:

- [`/.env.example`](/D:/Khanect%20OMNI/.env.example)
- [`apps/web/.env.example`](/D:/Khanect%20OMNI/apps/web/.env.example)

Variables:

- `OPENFGA_ENFORCEMENT_MODE` (`disabled` | `shadow` | `enforce`)
- `OPENFGA_API_URL`
- `OPENFGA_STORE_ID`
- `OPENFGA_AUTHORIZATION_MODEL_ID`
- `OPENFGA_API_TOKEN` (optional bearer token)

## Recommended Rollout

1. Start with `OPENFGA_ENFORCEMENT_MODE=shadow`.
2. Mirror existing RBAC rules in your OpenFGA authorization model.
3. Validate deny decisions against expected behavior in logs.
4. Move to `OPENFGA_ENFORCEMENT_MODE=enforce` once false-deny rate is zero.

## Minimal OpenFGA Model Skeleton (illustrative)

```fga
model
  schema 1.1

type user
type tenant
  relations
    define member: [user]
    define admin: [user]
    define provider: [user]
    define receptionist: [user]
    define fulfillment: [user]
    define patient: [user]
    define can_read_patient: admin or provider or receptionist or fulfillment
    define can_register_patient: admin or provider or receptionist
    define can_book_appointment: admin or provider or receptionist
    define can_upload_report: admin or provider or fulfillment
    define can_scan_patient: can_read_patient

type patient
  relations
    define tenant: [tenant]
    define self_user: [user]
    define assigned_provider: [user]
    define can_read: self_user or assigned_provider or tenant#can_read_patient
    define can_update_profile: tenant#can_register_patient or self_user
    define can_edit_clinical: assigned_provider or tenant#provider or tenant#admin

type appointment
  relations
    define tenant: [tenant]
    define patient: [patient]
    define assigned_provider: [user]
    define can_update: assigned_provider or patient#self_user or tenant#can_book_appointment
```

Use this skeleton as a starting point and align it to your final policy semantics.
