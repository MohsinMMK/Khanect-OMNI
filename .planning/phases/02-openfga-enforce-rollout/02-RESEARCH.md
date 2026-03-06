# Phase 2 Research

## Summary

The OpenFGA integration is already active in the web BFF and mobile-facing service layer, but Phase 2 is blocked by rollout-confidence gaps rather than missing basic integration.

The most important findings are:

- The current adapter behavior is covered by focused unit tests.
- The caller layer discards most shadow-mode decision metadata.
- There is no direct caller-level test coverage for patient, schedule, or scan authorization flows.
- Route-level RBAC and OpenFGA still coexist, so parity validation matters before `enforce`.

## Validation Run During Planning

Commands run:
- `pnpm --dir apps/web run test:run src/lib/auth/openfga.test.ts`
- `pnpm --dir apps/web run typecheck`

Results:
- `openfga.test.ts` passed: 6 tests
- web `tsc --noEmit` passed

Implication:
- The adapter itself is stable enough to plan around, but current evidence is still too narrow for an `enforce` rollout decision.

## Key Findings

### 1. The Adapter Has The Right Mode Semantics

Relevant files:
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/openfga.test.ts`

What is already proven:
- `disabled` mode allows via fallback
- `shadow` mode fail-opens when unconfigured or denied
- `enforce` mode fails closed when unconfigured or denied
- facilities-family role mapping to `fulfillment` is encoded and tested

Implication:
- We should not spend early Phase 2 effort re-proving basic adapter mode behavior.

### 2. The Main Risk Is Caller-Layer Observability

Relevant files:
- `apps/web/src/lib/mobile/patients/service.ts`
- `apps/web/src/lib/mobile/schedule/service.ts`
- `apps/web/src/lib/mobile/scan/service.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`

Observation:
- Callers typically inspect only `decision.allowed`.
- In `shadow` mode, a deny can happen internally but callers still proceed without recording `reason`, `source`, or `mode`.

Implication:
- Observability is the first operational gap to close before `enforce` is credible.

### 3. Direct Caller Tests Are Missing

Observation:
- There is focused adapter coverage.
- There are no direct tests covering how live caller paths pass patient/provider/self context into OpenFGA.

High-risk gaps:
- patient self vs non-self reads
- assigned-provider access
- facilities-family compatibility flows
- appointment update flows where route RBAC and OpenFGA both participate

Implication:
- Phase 2 needs caller-level tests, not just more adapter tests.

### 4. Existing Audit And Correlation Utilities Can Be Reused

Relevant files:
- `apps/web/src/lib/errors/correlation.ts`
- `apps/web/src/lib/compliance/audit/audit-logger.ts`

Observation:
- The repo already has correlation-id helpers and an audit log writer.
- That makes it possible to add bounded authorization visibility without inventing a fresh logging subsystem.

Implication:
- Plan 02-2 should prefer existing audit/correlation primitives over ad hoc console-only logging.

### 5. Route RBAC Still Shapes Effective Policy

Relevant files:
- `apps/web/src/server/trpc/trpc.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `apps/web/src/lib/auth/role-capabilities.ts`

Observation:
- Procedure-level role guards still gate access before or alongside OpenFGA calls.

Implication:
- The rollout must validate parity between coarse RBAC and fine-grained OpenFGA behavior, or false confidence is likely.

## Recommended Wave Structure

### Wave 1

- `02-1`: authorization matrix and parity map
- `02-2`: shadow-mode observability

Reason:
- These can progress in parallel once the current caller surface is locked.

### Wave 2

- `02-3`: caller-level tests, rollout checklist, and final verification

Reason:
- This depends on the matrix and observability direction from Wave 1.

## Verification Priorities

1. targeted web auth tests
2. caller-layer unit or service tests for high-risk flows
3. web typecheck
4. documentation and rollout checklist review against the implemented behavior

## Planning Recommendation

Proceed to `/gsd:execute-phase 2` with:
- `02-1-PLAN.md`
- `02-2-PLAN.md`
- `02-3-PLAN.md`
