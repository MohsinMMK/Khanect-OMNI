# Roadmap

## Planning Horizon

This roadmap prioritizes production hardening first, then authorization rollout, then type-safety and infrastructure follow-through.

## Phase 1: Production Hardening

Status: `completed`

Objective:
Reduce avoidable production risk in the current live path before introducing new infrastructure or broad feature work.

Mapped requirements:
- `HARDEN-01`
- `HARDEN-02`
- `HARDEN-03`
- `DOC-01`

Expected deliverables:
- Automated tests for `services/backend/jobs/`
- Root script cleanup away from legacy Bun-only paths
- Reduced or explicitly documented CI warning noise
- Updated planning state after verification

Exit criteria:
- Relevant tests pass
- The repo-standard workflow is clearer than the legacy path
- Remaining warning debt is deliberately tracked, not accidental

## Phase 2: OpenFGA Enforce Rollout

Status: `completed`

Objective:
Validate tuple strategy and rollout gates so OpenFGA can move from `shadow` to a controlled `enforce` posture.

Mapped requirements:
- `AUTH-01`
- `DOC-01`

Expected deliverables:
- Real-flow authorization matrix
- Tuple strategy validation notes
- Enablement and rollback checklist for `OPENFGA_ENFORCEMENT_MODE=enforce`

## Phase 3: Mobile Type Safety

Status: `completed`

Objective:
Restore type safety at the mobile API boundary and reduce drift across clients.

Mapped requirements:
- `MOBILE-01`

Expected deliverables:
- Typed mobile tRPC clients
- Verification coverage for affected app calls

## Phase 4: Release Workflow Cleanup

Status: `completed`

Objective:
Finish non-blocking delivery gaps that affect operational readiness but do not block current production stabilization.

Mapped requirements:
- `AUTH-02`
- `RELEASE-01`

Expected deliverables:
- Repo-owned OpenFGA lifecycle artifact, manifest, and release preflight
- Mobile EAS submission readiness checks plus secret-handling guardrails
- Release-path docs and verification synced to the real workflow state

## Phase 5: OpenFGA Parity Closure

Status: `completed`

Objective:
Resolve or explicitly waive the real caller-to-policy mismatches that still keep OpenFGA in `shadow`.

Mapped requirements:
- `AUTH-03`
- `DOC-01`

Expected deliverables:
- Narrowed or intentionally expanded schedule and patient authorization surfaces
- Clean documentation of actual OpenFGA-backed routes
- Updated rollout criteria for a future staging `enforce` attempt

## Phase 6: Self-Hosted Supabase On BLR1

Status: `blocked`

Objective:
Move data platform hosting toward regional infrastructure requirements once access and budget exist.

Mapped requirements:
- `INFRA-01`

Current blocker:
- No DigitalOcean access is available in the current operating context.

Expected deliverables:
- Infra prerequisites checklist
- Terraform and operational rollout plan
- Migration and cutover strategy

## Phase 7: OpenFGA Enforce Readiness

Status: `completed`

Objective:
Turn the remaining OpenFGA rollout decisions into explicit route intent, documented scope, and a staging-ready `enforce` procedure.

Mapped requirements:
- `AUTH-04`
- `DOC-01`

Expected deliverables:
- Explicit decision or implementation for patient self-read and self-edit route intent
- Confirmed status for secondary schedule handler surfaces
- Final documented scope for scan lookup, schedule lists, and upload status
- Staging `enforce` runbook, smoke checks, and rollback ownership notes

Exit criteria:
- No remaining `enforce` blocker depends on ambiguous route ownership or undocumented scope
- Staging `enforce` can be attempted from a clear checklist rather than interpretation
- Phase 6 remains isolated as infra-only blocked work
