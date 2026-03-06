# Phase 5 Context

## Phase Name

OpenFGA Parity Closure

## Why This Phase Exists Now

Phase 2 proved that the current OpenFGA tuple strategy is understandable and observable, but it also documented the exact places where the live caller layer and the policy surface do not actually agree.

Those mismatches are now the highest-value unblocked work:

- they directly affect the eventual `OPENFGA_ENFORCEMENT_MODE=enforce` path
- they are repo-owned and do not depend on DigitalOcean access
- the repo now has lifecycle artifacts and release preflight coverage, so the next bottleneck is policy parity rather than release plumbing

## Current Inputs

Primary source artifacts:

- `.planning/phases/02-openfga-enforce-rollout/02-1-AUTHORIZATION-MATRIX.md`
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- `docs/security/openfga-rbac-abac-implementation.md`
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/lib/mobile/patients/service.ts`
- `apps/web/src/lib/schedule/handlers.ts`
- `apps/web/src/lib/schedule/mobile-handlers.ts`

## Confirmed Parity Gaps

### 1. Mobile Schedule Persona Mismatch

Current mobile schedule route guards allow:

- admin-family
- provider-family
- receptionist/staff
- patient
- fulfillment/facilities

Current OpenFGA booking/update policy allows only:

- admin-family
- provider-family
- receptionist/staff

This is the largest known false-deny source for any future `enforce` rollout.

### 2. Patient Self-Access Drift

The tuple strategy and service layer support patient self-context, but the live patient read path blocks patient-role actors before that policy can matter.

This is a product-boundary question, not just a code mismatch:

- either patient self-read and self-edit are intended and the route surface should support them
- or the self-context should stop being treated as part of the expected rollout surface

### 3. Admin Schedule Update Is Still Coarse

The admin schedule update path authorizes with `appointmentId` only and does not pass the richer ownership or assignment context used by the mobile schedule update path.

That means the admin route is effectively tenant-role-based by design today, whether or not that was the original intent.

### 4. Documented Versus Actual Coverage Drift

The security documentation has historically implied broader OpenFGA coverage than the live router surface actually enforces.

Known example:

- `mobile.upload.status` is not OpenFGA-backed today

This must be cleaned up so operator expectations match reality.

### 5. Secondary Handler Binding Ambiguity

`apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` still call OpenFGA, but they need explicit confirmation as either:

- active mounted surfaces that must match the tRPC route behavior
- or dead duplicate code that should be retired or clearly deprioritized

## Desired Outcome

By the end of this phase:

- the highest-risk live route-to-policy mismatches are either fixed or explicitly waived
- OpenFGA docs describe only the routes that are actually protected
- the next staging `enforce` attempt is blocked by deliberate business decisions, not accidental drift

## Scope

In scope:

- live web caller and route parity for patient, schedule, scan, and upload surfaces
- test coverage for the adjusted caller behavior
- documentation updates tied directly to the final behavior
- updated rollout gates for future staging `enforce`

Out of scope:

- switching production to `enforce`
- full OpenFGA tuple automation beyond the Phase 4 lifecycle boundary
- infra or hosting work blocked on DigitalOcean
- unrelated auth or product feature expansion

## Likely Execution Shape

This phase will probably split into three plans:

1. schedule parity closure
2. patient and upload/coverage drift closure
3. docs, rollout checklist, and verification sync

## Success Criteria

- There is no unresolved accidental mismatch between live route guards and the intended OpenFGA policy surface for the highest-risk callers.
- The repo docs stop overstating OpenFGA coverage.
- A future `enforce` rollout discussion can focus on business intent and staging evidence instead of code drift.
