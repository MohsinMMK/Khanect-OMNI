# Phase 2 Enforce Rollout Checklist

## Current Decision

Remain in `OPENFGA_ENFORCEMENT_MODE=shadow`.

Reason:
- Phase 2 validation is complete, but the authorization matrix still shows parity gaps that make an immediate `enforce` cutover unsafe.

## Preconditions Before Staging Enforce

- OpenFGA environment variables are fully configured:
  - `OPENFGA_API_URL`
  - `OPENFGA_STORE_ID`
  - `OPENFGA_AUTHORIZATION_MODEL_ID`
  - `OPENFGA_ENFORCEMENT_MODE`
- Shadow-mode observability is deployed and reviewable.
- The current authorization matrix is reviewed against intended product behavior.
- Caller-level OpenFGA tests pass in the web app.

## Blockers That Must Be Resolved Before Enforce

### 1. Patient Self-Access Policy Decision

Current tuple strategy supports patient self-context, but active patient tRPC routes do not expose a patient-role read path.

Required decision:
- either support patient self-read/self-edit as a real product path
- or remove it from the expected rollout surface

### 2. Intentional Non-OpenFGA Surfaces

`mobile.upload.status` and the schedule list routes are still not OpenFGA-backed.

Required decision:
- either add policy coverage later
- or keep them explicitly out of scope in the security docs

### 3. Scan Lookup Scope

`scan.lookup` remains tenant-scoped even though patient/self context is logged and forwarded.

Required decision:
- either keep the current tenant-scoped semantics explicit
- or expand the policy model later

### 4. Secondary Schedule Handler Binding

`apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` still call OpenFGA.

Required decision:
- confirm whether they are mounted
- or treat them as dead duplicate surfaces and handle them in cleanup work

## Staging Enforce Checklist

- Resolve or explicitly waive each blocker above.
- Re-run focused OpenFGA tests and caller-context tests.
- Re-run web typecheck.
- Validate shadow-mode events for:
  - `openfga.shadow_deny`
  - `openfga.denied`
  - `openfga.fallback`
- Enable `OPENFGA_ENFORCEMENT_MODE=enforce` in staging only.
- Execute manual smoke checks for:
  - patient detail read
  - patient registration
  - mobile schedule create/update
  - scan lookup
  - upload init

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
