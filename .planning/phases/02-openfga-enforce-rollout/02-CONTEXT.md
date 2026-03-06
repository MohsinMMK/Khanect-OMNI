# Phase 2 Context

## Phase

02 - OpenFGA Enforce Rollout

## Objective

Validate the current OpenFGA policy shape against real application flows and define the operational gates required to move from `shadow` to controlled `enforce`.

## Why This Phase Comes Next

- The authorization adapter already exists and is wired into production-facing routes.
- Phase 1 removed nearby workflow ambiguity and added verification capacity, so the next meaningful risk is policy correctness rather than toolchain drift.
- The remaining OpenFGA concern is not missing code integration; it is rollout safety.

## Current Implementation Snapshot

### Adapter And Modes

Core file:
- `apps/web/src/lib/auth/openfga.ts`

Current behavior:
- `OPENFGA_ENFORCEMENT_MODE=disabled` -> always allow via fallback
- `OPENFGA_ENFORCEMENT_MODE=shadow` -> allow on deny/error but preserve decision metadata
- `OPENFGA_ENFORCEMENT_MODE=enforce` -> deny on explicit OpenFGA deny or configuration/runtime failure

### Current Action Surface

Actions currently mapped in the adapter:
- `patient.read`
- `patient.register`
- `patient.edit_profile`
- `patient.edit_clinical`
- `appointment.book`
- `appointment.update`
- `report.upload`
- `scan.lookup`

### Current Role Mapping

Tenant relations emitted through contextual tuples:
- `admin`
- `provider`
- `receptionist`
- `fulfillment`
- `patient`

Compatibility mapping already in place:
- facilities-family roles map to `fulfillment`

### Current ABAC Inputs

Contextual tuple flags currently supported:
- `isPatientSelf`
- `isAssignedProvider`

Resource linkage currently encoded as contextual tuples:
- `patient -> tenant`
- `appointment -> tenant`
- `patient -> appointment`

## Real Caller Surface

OpenFGA is not theoretical in this repo; it is already called from current web/mobile service flows.

Primary call paths:
- `apps/web/src/lib/mobile/patients/service.ts`
- `apps/web/src/lib/mobile/schedule/service.ts`
- `apps/web/src/lib/mobile/scan/service.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`

Observed behavior from current callers:
- patient list and create use tenant-scoped decisions
- patient get/update use patient-scoped decisions with self/provider context
- schedule create/update use appointment and patient context
- scan lookup uses patient context derived from barcode
- upload init uses tenant-scoped report-upload checks

## Key Risk Findings

### 1. Shadow Decisions Are Not Operationally Visible Enough

The adapter returns structured decisions including:
- `mode`
- `source`
- `reason`

But current callers mostly only branch on `allowed` and discard the rest. In `shadow` mode, that means false denies can occur without a clear validation trail in normal app behavior.

Implication:
- This phase likely needs observability or audit output before an `enforce` cutover is credible.

### 2. Existing Tests Prove Mode Semantics, Not Real Policy Coverage

Current tests in `apps/web/src/lib/auth/openfga.test.ts` verify:
- disabled fallback
- shadow fallback
- enforce fail-closed behavior
- deny behavior by mode
- facilities-to-fulfillment mapping

What they do not yet prove:
- all live caller flows map to the intended relations
- patient-self scenarios match expected access
- assigned-provider scenarios match real appointment data expectations
- false denies stay at zero across the current route surface

### 3. Route-Level RBAC Still Coexists With OpenFGA

Current tRPC procedures still have role-based guards before fine-grained checks.

Implication:
- Phase 2 should validate parity, not assume OpenFGA is the only gate.
- The rollout plan must account for dual-layer authorization and identify where OpenFGA is supplemental versus decisive.

### 4. Model Lifecycle Is Still Manual

The repo documents model shape and environment variables, but the model/tuple lifecycle is not automated through deployment flows yet.

Implication:
- Phase 2 should not widen into lifecycle automation. That belongs later.
- This phase should focus on correctness, observability, rollout criteria, and rollback safety.

## In Scope

### 1. Authorization Matrix Validation

Define the expected allow/deny behavior for each current OpenFGA-backed action across the active personas:
- admin-family roles
- provider-family roles
- receptionist/staff roles
- fulfillment/facilities roles
- patient self
- patient non-self

### 2. Tuple Strategy Validation

Validate whether the current contextual tuple strategy correctly represents:
- tenant membership
- patient self-access
- assigned-provider access
- patient-to-appointment linkage
- facilities compatibility mapping

### 3. Shadow-Mode Observability Requirements

Decide how shadow denies and OpenFGA runtime failures are captured and reviewed before `enforce` is allowed.

Examples:
- structured logging
- audit events
- correlation-id-linked traces
- explicit metrics or counters

### 4. Enforce Rollout Gates

Define the criteria for:
- configuration readiness
- shadow validation completion
- staging validation
- production rollout
- rollback on false-deny or outage

## Explicitly Out Of Scope

- Full OpenFGA model/tuple lifecycle automation
- Broad authorization redesign unrelated to current action surface
- Self-hosted infrastructure work
- Mobile type-safety cleanup

## Relevant Files

### Core Auth

- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/openfga.test.ts`
- `apps/web/src/lib/auth/role-capabilities.ts`

### Current Callers

- `apps/web/src/lib/mobile/patients/service.ts`
- `apps/web/src/lib/mobile/schedule/service.ts`
- `apps/web/src/lib/mobile/scan/service.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`

### Docs And Environment

- `docs/security/openfga-rbac-abac-implementation.md`
- `.env.example`
- `apps/web/.env.example`
- `CLAUDE.md`
- `README.md`

## Constraints

- Default behavior must remain safe during the phase.
- No production cutover to `enforce` should happen without evidence from shadow-mode validation.
- Existing tenant isolation and route-level RBAC behavior must not regress.
- Rollout work should remain understandable by operators who need to debug denies quickly.

## Planning Assumptions

- The first implementation plan will probably need to build a real authorization matrix from existing caller flows.
- The second implementation plan will likely add or improve observability for shadow-mode denies and runtime failures.
- A final plan should define tests, rollout criteria, and documentation for enabling `enforce` safely.

## Risks To Watch

- A policy that is logically correct in the model may still false-deny because caller context is incomplete.
- Assigned-provider logic depends on current appointment data and may behave differently across routes.
- Patients and facilities-family roles are the most likely parity edge cases because they mix tenant RBAC with contextual ABAC.
- Missing observability would force rollout decisions from guesswork instead of evidence.

## Recommended Plan Split

### Plan 02-1

Objective:
- Map the live caller surface to an explicit authorization matrix and identify parity gaps between route RBAC and OpenFGA expectations.

### Plan 02-2

Objective:
- Add or improve observability for OpenFGA shadow-mode denies, fallback reasons, and runtime failures.

### Plan 02-3

Objective:
- Add focused verification coverage and write the enforce rollout and rollback checklist.

## Verification Expectations

- Every current OpenFGA-backed action has an explicit expected allow/deny matrix.
- Shadow-mode deny/error visibility is sufficient to evaluate false denies.
- Tests cover the highest-risk tuple and caller combinations.
- `enforce` enablement criteria are documented and specific.

## Next Step

`/gsd:plan-phase 2`
