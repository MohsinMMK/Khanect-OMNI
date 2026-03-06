# Phase 2 Verification

## Status

`passed`

## Phase

02 - OpenFGA Enforce Rollout

## Requirement Check

- `AUTH-01` passed
- `DOC-01` passed

## Evidence

Artifacts produced:
- `02-1-AUTHORIZATION-MATRIX.md`
- `02-ENFORCE-ROLLBACK-CHECKLIST.md`
- adapter-level observability via `openfga-observability.ts`
- caller-level tests for patient/schedule/scan OpenFGA context

Automated checks:
- `pnpm --dir apps/web run test:run src/lib/auth/openfga.test.ts`
- `pnpm --dir apps/web run test:run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts`
- `pnpm --dir apps/web run typecheck`
- `git diff --check`

Observed results:
- OpenFGA adapter tests passed with the new observability assertions
- caller-context tests passed for the highest-risk mobile authorization paths
- web typecheck passed
- diff check passed with only non-failing LF/CRLF warnings from unrelated Go files

## Decision

Phase 2 is complete.

Operational rollout decision:
- do **not** switch production to `OPENFGA_ENFORCEMENT_MODE=enforce` yet
- keep production in `shadow`
- resolve or explicitly waive the parity blockers recorded in the Phase 2 matrix and checklist before any enforce cutover

## Residual Risks

- mobile schedule route guards are still broader than the current OpenFGA booking/update model
- patient self-access remains inconsistent between tuple strategy and active route exposure
- admin schedule update remains coarse-grained compared with the mobile ownership path
- some documented OpenFGA coverage remains intentionally out of scope until the code surface changes
