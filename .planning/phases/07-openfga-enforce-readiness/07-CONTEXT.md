# Phase 7 Context

## Phase Name

OpenFGA Enforce Readiness

## Why This Phase Exists Now

Phase 5 removed the accidental route-to-policy drift that made any future `enforce` attempt unsafe by default.

What remains is smaller, but more important:

- patient self-read and self-edit are still a product-surface decision, not a settled rollout surface
- scan lookup, schedule list, and upload status still need an explicit "in scope vs intentionally excluded" decision
- secondary schedule handlers still need binding confirmation before they can be treated as active rollout surfaces
- staging `enforce` still needs an operator-ready checklist that reflects the real code and observability path

This is the highest-value non-blocked work after Phase 5 because it converts "we think we know the remaining blockers" into "we have an explicit, reviewable cutover surface."

## Current Inputs

Primary source artifacts:

- `.planning/phases/02-openfga-enforce-rollout/02-1-AUTHORIZATION-MATRIX.md`
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- `.planning/phases/05-openfga-parity-closure/05-VERIFICATION.md`
- `docs/security/openfga-rbac-abac-implementation.md`
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/openfga-observability.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/lib/mobile/patients/service.ts`
- `apps/web/src/lib/mobile/scan/service.ts`
- `apps/web/src/lib/schedule/handlers.ts`
- `apps/web/src/lib/schedule/mobile-handlers.ts`

## Remaining Readiness Questions

### 1. Patient Self-Access Intent

The tuple model and service layer still understand patient self-context, but the active tRPC patient read path does not expose that route to patient-role actors.

This phase must decide one of two explicit outcomes:

- patient self-read and self-edit are supported product behavior and should become reachable through active routes
- patient self-read and self-edit are intentionally outside the active rollout surface and should stop being implied as near-term `enforce` scope

### 2. Non-OpenFGA Surface Boundary

The current docs now state that these surfaces are not OpenFGA-backed:

- `mobile.upload.status`
- `mobile.schedule.events.list`
- `schedule.events.list`

This phase must decide whether they remain intentional exclusions for the next rollout or whether one of them needs policy coverage before staging `enforce`.

### 3. Scan Lookup Scope

`scan.lookup` still authorizes against tenant `can_scan_patient` even when patient/self context is present.

That may be correct, but it needs to be treated as an explicit policy choice instead of an assumed future enhancement.

### 4. Secondary Handler Binding

`apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` still exist and still call OpenFGA.

This phase must verify whether they are:

- active mounted surfaces that belong in the rollout checklist
- duplicate or legacy code paths that should be retired or clearly deprioritized

### 5. Staging Enforce Procedure

The repo already has:

- OpenFGA lifecycle artifacts under `config/openfga/`
- shadow-mode observability in the adapter
- a Phase 2 rollback checklist

What it does not yet have is a single, updated, staging-ready procedure that ties:

- the final supported auth surface
- the expected observability signals
- the smoke-test list
- the rollback trigger and owner expectations

## Desired Outcome

By the end of this phase:

- the remaining OpenFGA rollout surface is explicit and reviewable
- no staging `enforce` attempt depends on guessing whether a route or handler is in scope
- the repo has a current staging runbook that matches the real code and current docs

## Scope

In scope:

- patient self-access route intent and any required caller-surface cleanup
- explicit decisions for scan lookup and the known non-OpenFGA surfaces
- secondary handler binding confirmation or cleanup direction
- staging `enforce` runbook and verification criteria
- documentation and planning updates tied to the final decisions

Out of scope:

- production cutover to `OPENFGA_ENFORCEMENT_MODE=enforce`
- infrastructure work blocked on DigitalOcean
- unrelated feature expansion or auth model redesign
- broad policy automation beyond the current repo-owned lifecycle boundary

## Likely Execution Shape

This phase will probably split into three plans:

1. patient self-access and active-surface intent closure
2. scan and non-OpenFGA boundary decision closure
3. staging `enforce` runbook, verification, and rollback sync

## Success Criteria

- The remaining `enforce` blockers are explicit decisions with repo-backed documentation, not ambiguous route behavior.
- The staging rollout surface is narrower and clearer than the current shadow-only state.
- A future staging cutover can be evaluated on evidence, not interpretation.
