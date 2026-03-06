# OpenFGA Enforce Staging Runbook

## Purpose

Use this runbook for the first staging attempt with `OPENFGA_ENFORCEMENT_MODE=enforce`.

This runbook assumes:

- the canonical model artifact in `config/openfga/authorization-model.fga` has already been published to the target store
- required tuples have already been synchronized outside the repo
- production remains in `shadow`

## Locked Rollout Surface

The current staging rollout surface includes only these active tRPC procedures:

- `mobile.patients.list`
- `mobile.patients.get`
- `mobile.patients.create`
- `mobile.scan.lookup`
- `mobile.upload.init`
- `mobile.schedule.events.create`
- `mobile.schedule.events.update`
- `mobile.schedule.events.setStatus`
- `schedule.events.create`
- `schedule.events.update`

## Explicit Exclusions And Waivers

These are not rollout blockers for the staging attempt because they are intentional scope decisions:

- patient self-read and self-edit are outside the active tRPC and shared mobile contract surface
- `mobile.upload.status` is not OpenFGA-backed
- `mobile.schedule.events.list` is not OpenFGA-backed
- `schedule.events.list` is not OpenFGA-backed
- `scan.lookup` remains tenant-scoped even when patient context is present

## Preconditions

1. Run `pnpm run preflight:release`.
2. Confirm these env vars are set for staging:
   - `OPENFGA_API_URL`
   - `OPENFGA_STORE_ID`
   - `OPENFGA_AUTHORIZATION_MODEL_ID`
   - `OPENFGA_ENFORCEMENT_MODE`
3. Keep the initial staging target in `shadow` while collecting a final baseline.
4. Re-run:
   - `pnpm --dir apps/web run test:run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts src/lib/schedule/authorization.test.ts`
   - `pnpm --dir apps/web run typecheck`
5. Review recent audit events for:
   - `openfga.shadow_deny`
   - `openfga.denied`
   - `openfga.fallback`

## Staging Flip Procedure

1. Confirm the active rollout surface above is still current in code and docs.
2. Set `OPENFGA_ENFORCEMENT_MODE=enforce` in staging only.
3. Redeploy the staging web app through the normal environment path.
4. Run the smoke checks below immediately after deploy.
5. Monitor audit events during the smoke window for unexpected denies or fallbacks.

## Smoke Checks

Run each check with a user and tenant context that is expected to allow the action:

- patient list with an admin-family or provider-family actor
- patient detail read with an admin-family or provider-family actor
- patient registration with a receptionist or provider actor
- patient self-booking through `mobile.schedule.events.create`
- patient self-cancel through `mobile.schedule.events.setStatus`
- schedule update with an assigned provider
- schedule update with an admin-family or receptionist actor
- scan lookup with an allowed tenant actor
- upload init with an allowed report-upload actor

Also verify one deny-by-design path:

- patient-role actor attempting `mobile.patients.get` for profile self-read should still be denied because that route is outside the active rollout surface

## Rollback Triggers

Immediately return staging to `shadow` if any of the following occur:

- intended-allow traffic is denied
- OpenFGA configuration becomes incomplete
- OpenFGA runtime failures increase
- `openfga.fallback` appears for paths that should be fully configured
- audit evidence does not explain an observed deny spike

## Rollback Procedure

1. Set `OPENFGA_ENFORCEMENT_MODE=shadow`.
2. Redeploy or reload staging through the normal config path.
3. Re-run the high-value smoke checks to confirm expected traffic resumes.
4. Preserve audit evidence for the failed attempt.
5. Record the incident and blocker in the current planning or verification artifact before retrying.

## Production Gate

Do not enable production `enforce` until:

- the staging run above passes without false denies
- the audit trail shows no unresolved fallback or deny anomalies
- rollback ownership is assigned
- the production config change can be reversed without a code deploy
