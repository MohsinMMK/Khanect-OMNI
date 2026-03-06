# Plan 02-1 Summary

## Objective

Map the live OpenFGA caller surface to an explicit authorization matrix and identify parity gaps between route RBAC and fine-grained policy expectations.

## Outcome

Completed.

The Phase 2 matrix now lives in `02-1-AUTHORIZATION-MATRIX.md` and separates:
- active tRPC-backed OpenFGA surfaces
- secondary handler-only surfaces still present in code
- service-only policy paths that are not currently exposed through the active tRPC tree

## Key Findings

1. The largest rollout risk is the mobile schedule surface.
   - The route guard allows patient and fulfillment/facilities personas.
   - The current OpenFGA model for `appointment.book` and `appointment.update` does not.

2. Patient self-access is inconsistent.
   - The service and tuple model support self-context.
   - The active tRPC patient routes do not currently expose a patient-role read path.

3. Admin schedule updates are still coarse.
   - `schedule.events.update` supplies no patient or provider ownership context to OpenFGA.
   - That makes the update decision effectively tenant-role-based.

4. The security doc currently overstates OpenFGA coverage.
   - `mobile.upload.status` is documented as OpenFGA-backed.
   - The current tRPC router only calls OpenFGA for upload init.

5. Schedule handler modules remain a rollout unknown.
   - They still call `authorizeAccess(...)`.
   - Their active route bindings were not confirmed from the current server tree.

## Commands Run

- `Get-Content .planning\\phases\\02-openfga-enforce-rollout\\02-1-PLAN.md`
- `Get-Content .planning\\phases\\02-openfga-enforce-rollout\\02-CONTEXT.md`
- `Get-Content apps\\web\\src\\lib\\auth\\openfga.ts`
- `Get-Content apps\\web\\src\\lib\\mobile\\patients\\service.ts`
- `Get-Content apps\\web\\src\\lib\\mobile\\schedule\\service.ts`
- `Get-Content apps\\web\\src\\lib\\mobile\\scan\\service.ts`
- `Get-Content apps\\web\\src\\server\\trpc\\routers\\mobile.ts`
- `Get-Content apps\\web\\src\\server\\trpc\\routers\\schedule.ts`
- `Get-Content apps\\web\\src\\lib\\schedule\\handlers.ts`
- `Get-Content apps\\web\\src\\lib\\schedule\\mobile-handlers.ts`
- `Get-Content apps\\web\\src\\lib\\auth\\role-capabilities.ts`
- `Get-Content docs\\security\\openfga-rbac-abac-implementation.md`
- `rg -n "authorizeAccess\\(" apps/web/src -S`
- `rg -n "updatePatient\\(|createPatient\\(|getPatient\\(|listPatients\\(" apps/web/src -S`
- `rg -n "handleSchedule(Get|Post|Patch)|handleMobileSchedule(Get|Post|Patch|StatusUpdate)" apps/web/src -S`
- `rg -n "legacy-api|mobile/patients|mobile/scan|mobile/upload|schedule" apps/web/src/server -S`

## Files Changed

- `.planning/phases/02-openfga-enforce-rollout/02-1-AUTHORIZATION-MATRIX.md`
- `.planning/phases/02-openfga-enforce-rollout/02-1-SUMMARY.md`
