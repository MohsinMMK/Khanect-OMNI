# Phase 2 Enforce Rollout Checklist

## Current Decision

Remain in `OPENFGA_ENFORCEMENT_MODE=shadow` (effectively disabled — no OpenFGA server deployed).

Reason:
- Production remains in `shadow` until staging `enforce` succeeds through the current runbook and external publish or tuple prerequisites are in place.

## Infrastructure Status (Verified 2026-03-18)

**OpenFGA is not deployed anywhere.** Confirmed:
- No OpenFGA pods on DOKS (`kubectl get pods --all-namespaces` — no FGA results)
- No OpenFGA container on Hostinger VPS (`docker ps` — no FGA results)
- No `OPENFGA_*` env vars in `khanect-web` container on VPS
- Web app's `authorizeAccess()` at `apps/web/src/lib/auth/openfga.ts:265-280` hits the `!isConfigured(config)` branch and allows all requests (shadow fallback)

**Prerequisites before any enforce attempt:**
1. Deploy OpenFGA server (recommended: DOKS `supabase` or new `openfga` namespace)
2. Create store and publish authorization model from `config/openfga/authorization-model.fga`
3. Write relationship tuples for tenant memberships (users → tenants → roles)
4. Configure web container env vars: `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`
5. Set `OPENFGA_ENFORCEMENT_MODE=shadow` and validate observability events
6. Then proceed with this checklist

## Preconditions Before Staging Enforce

- OpenFGA environment variables are fully configured:
  - `OPENFGA_API_URL`
  - `OPENFGA_STORE_ID`
  - `OPENFGA_AUTHORIZATION_MODEL_ID`
  - `OPENFGA_ENFORCEMENT_MODE`
- Shadow-mode observability is deployed and reviewable.
- The current authorization matrix and Phase 7 runbook are reviewed against intended product behavior.
- Caller-level OpenFGA tests pass in the web app.

## Locked Scope Decisions For Staging Enforce

### 1. Patient self-read and self-edit are intentionally out of scope

- The active tRPC surface does not expose patient-role profile reads or edits.
- Staging `enforce` should treat patient profile self-access as denied-by-design until a future phase adds active routes and tests.

### 2. Intentional non-OpenFGA surfaces remain excluded

`mobile.upload.status` and the schedule list routes are still not OpenFGA-backed.

Current decision:
- keep them explicitly out of scope for the staging rollout surface

### 3. Scan lookup remains tenant-scoped

`scan.lookup` remains tenant-scoped even though patient/self context is logged and forwarded.

Current decision:
- keep the current tenant-scoped semantics explicit and revisit only in a future policy-expansion phase

### 4. Duplicate schedule handlers are retired

- `apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` were removed after confirming they were not part of the live router tree.

## Staging Enforce Checklist

- Re-run `pnpm run preflight:release -- --surface=openfga` or the equivalent OpenFGA-only preflight validation path.
- Re-run focused OpenFGA tests and caller-context tests.
- Re-run web typecheck.
- Validate shadow-mode events for:
  - `openfga.shadow_deny`
  - `openfga.denied`
  - `openfga.fallback`
- Confirm the active rollout surface matches the docs:
  - `mobile.patients.list`, `mobile.patients.get`, `mobile.patients.create`
  - `mobile.scan.lookup`
  - `mobile.upload.init`
  - `mobile.schedule.events.create`, `mobile.schedule.events.update`, `mobile.schedule.events.setStatus`
  - `schedule.events.create`, `schedule.events.update`
- Enable `OPENFGA_ENFORCEMENT_MODE=enforce` in staging only.
- Execute manual smoke checks for:
  - patient detail read for admin-family or provider-family actors
  - patient registration
  - patient self-booking and patient self-cancel on mobile schedule
  - mobile schedule create or update for admin, receptionist, and assigned provider actors
  - scan lookup
  - upload init
- Follow the detailed operator sequence in `docs/security/openfga-enforce-staging-runbook.md`.

## Production Enforce Checklist

- Staging `enforce` passes without false-deny reports.
- Observability shows no unresolved fallback or deny anomalies for intended-allow flows.
- Rollback owner and rollback procedure are agreed before the flip.
- Production config change is reversible without code deploy.

## Rollback Triggers

Immediately return to `shadow` if any of the following occur:
- intended-allow traffic is denied
- OpenFGA configuration becomes incomplete
- OpenFGA service availability degrades
- shadow or enforce observability indicates unexplained deny spikes

## Rollback Procedure

1. Set `OPENFGA_ENFORCEMENT_MODE=shadow`.
2. Redeploy or reload config through the normal environment path.
3. Confirm intended traffic resumes.
4. Preserve audit/correlation evidence for the failed rollout window.
5. Add the incident details to the next planning or verification artifact before retrying.
