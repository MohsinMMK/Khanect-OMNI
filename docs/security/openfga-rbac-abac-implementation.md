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

### 3) Role policy wired into the live tRPC routes

The live authorization surface is the tRPC router tree, not the deleted legacy REST bridge.

Key files:

- [`apps/web/src/server/trpc/routers/mobile.ts`](/D:/Khanect%20OMNI/apps/web/src/server/trpc/routers/mobile.ts)
- [`apps/web/src/server/trpc/routers/schedule.ts`](/D:/Khanect%20OMNI/apps/web/src/server/trpc/routers/schedule.ts)
- [`apps/web/src/lib/mobile/patients/service.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/mobile/patients/service.ts)
- [`apps/web/src/lib/mobile/scan/service.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/mobile/scan/service.ts)
- [`apps/web/src/lib/mobile/schedule/service.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/mobile/schedule/service.ts)
- [`apps/web/src/lib/schedule/authorization.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/schedule/authorization.ts)

### 4) Active patient surface

The current active tRPC patient surface is intentionally narrower than the full OpenFGA model:

- `mobile.patients.list` -> tenant-scoped patient read
- `mobile.patients.get` -> patient read with patient and provider context
- `mobile.patients.create` -> patient registration

Not currently active:

- patient profile edit routes
- patient self-read routes for patient-role actors
- patient self-edit routes

Those edit and self-service surfaces are not part of the current rollout boundary and should not be treated as staging `enforce` prerequisites.

### 5) Scan and upload surface

Current live behavior:

- `mobile.scan.lookup` is OpenFGA-backed and intentionally tenant-scoped
- `mobile.upload.init` is OpenFGA-backed
- `mobile.upload.status` remains application-owned and intentionally outside the OpenFGA surface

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
- Decision observability through [`apps/web/src/lib/auth/openfga-observability.ts`](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga-observability.ts) for:
  - `shadow` denies
  - fallback reasons
  - runtime failures

### Decision observability

The adapter now records bounded authorization signals through the existing audit log path.

Current signal categories:

- `openfga.shadow_deny`
- `openfga.denied`
- `openfga.fallback`

Recorded metadata includes:

- OpenFGA action
- enforcement mode
- decision source
- reason
- role
- patient/self and assigned-provider flags
- correlation ID

This keeps rollout validation anchored in reusable server-side primitives rather than ad hoc caller logging.

### Action to relation mapping

Current action mapping:

- `patient.read` -> `can_read_patient` (tenant) or `can_read` (patient)
- `patient.register` -> `can_register_patient`
- `patient.edit_profile` -> `can_update_profile`
- `patient.edit_clinical` -> `can_edit_clinical`
- `appointment.book` -> `can_book_appointment` on `patient` for patient self-booking, otherwise `tenant`
- `appointment.update` -> `can_update`
- `report.upload` -> `can_upload_report`
- `scan.lookup` -> `can_scan_patient`

### RBAC and ABAC behavior

RBAC:

- Roles are mapped to OpenFGA tenant relations (`admin`, `provider`, `receptionist`, `fulfillment`, `patient`) via contextual tuples.
- Facilities-family roles (`facilities`, `housekeeping`, `maintenance`, `security`, `ambulance`) are mapped to `fulfillment` relation for compatibility with existing patient-read pathways.

ABAC:

- Patient-self access is represented through contextual tuple `self_user`.
- Patient-self booking is represented by targeting patient `can_book_appointment` during booking checks when the caller is booking for their own linked patient record.
- Provider assignment is represented through contextual tuple `assigned_provider`.
- Resource-to-tenant linkage is represented via contextual tuples (`patient -> tenant`, `appointment -> tenant`).

### Active tRPC procedures now calling OpenFGA

- Patient:
  - `mobile.patients.list` -> `patient.read`
  - `mobile.patients.get` -> `patient.read` (+ ABAC context)
  - `mobile.patients.create` -> `patient.register`
- Scan:
  - `mobile.scan.lookup` -> `scan.lookup` (tenant-scoped relation with patient/self context kept for observability and future policy evolution)
- Upload:
  - `mobile.upload.init` -> `report.upload`
  - `mobile.upload.status` is still ownership-checked in application code and is intentionally not OpenFGA-backed
- Schedule:
  - `schedule.events.create` -> `appointment.book`
  - `schedule.events.update` -> `appointment.update` with appointment ownership or assignment context
  - `mobile.schedule.events.create` -> `appointment.book`
  - `mobile.schedule.events.update` -> `appointment.update`
  - `mobile.schedule.events.setStatus` -> `appointment.update`

Additional active-surface notes:

- Mobile schedule list still has a broader view surface than the mutation surface by design; fulfillment/facilities roles remain view-only.
- Patient self-read and self-edit are intentionally outside the active tRPC rollout surface.
- `patient.edit_profile` and `patient.edit_clinical` still exist in the model vocabulary, but no active route currently calls them.
- Duplicate schedule handler modules were retired once the repo confirmed the live router tree does not import them.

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

## Repo-Owned Lifecycle Boundary

The repo now owns the following OpenFGA lifecycle artifacts:

- `config/openfga/authorization-model.fga` - canonical model artifact tracked in git
- `config/openfga/lifecycle.json` - required env vars, recommended mode, and manual handoff steps
- `scripts/preflight-release-readiness.mjs` - release-path validator exposed as `pnpm run preflight:release`

What this does:

- validates that the canonical model artifact exists
- validates the required runtime env vars are present
- surfaces manual operator steps explicitly

What this does not do:

- publish the model to the target store
- sync tuples into OpenFGA
- switch production from `shadow` to `enforce`

Those steps still require external OpenFGA admin credentials and a successful staging rollout rehearsal.

## Recommended Rollout

1. Start with `OPENFGA_ENFORCEMENT_MODE=shadow`.
2. Mirror existing RBAC rules in your OpenFGA authorization model.
3. Run `pnpm run preflight:release` to validate the repo-owned lifecycle boundary before deploy or release handoff.
4. Review shadow-mode audit events for intended-allow traffic before any mode change.
5. Follow the staging procedure in [`openfga-enforce-staging-runbook.md`](/D:/Khanect%20OMNI/docs/security/openfga-enforce-staging-runbook.md).
6. Move production to `OPENFGA_ENFORCEMENT_MODE=enforce` only after staging passes and rollback ownership is agreed.

Phase 2 rollout artifacts now live under:

- [02-1-AUTHORIZATION-MATRIX.md](/D:/Khanect%20OMNI/.planning/phases/02-openfga-enforce-rollout/02-1-AUTHORIZATION-MATRIX.md)
- [02-ENFORCE-ROLLBACK-CHECKLIST.md](/D:/Khanect%20OMNI/.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md)
- [openfga-enforce-staging-runbook.md](/D:/Khanect%20OMNI/docs/security/openfga-enforce-staging-runbook.md)

Current recommendation:
- keep production in `shadow` until the staging runbook passes with the current explicit surface waivers

## Canonical Model Artifact

The canonical model now lives at `config/openfga/authorization-model.fga`.

It is intentionally a repo-owned starting point, not proof that the live store has already been published or synchronized. Treat `config/openfga/lifecycle.json`, the Phase 2 checklist, and the staging runbook as the operator handoff boundary for publish, tuple sync, and eventual `enforce` cutover.
