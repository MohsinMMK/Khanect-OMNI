# Phase 7 Verification

## Status

`passed`

## Phase

07 - OpenFGA Enforce Readiness

## Requirement Check

- `AUTH-04` passed
- `DOC-01` passed

## Evidence

Artifacts produced:
- `07-1-SUMMARY.md`
- `07-2-SUMMARY.md`
- `07-3-SUMMARY.md`
- `docs/security/openfga-enforce-staging-runbook.md`
- updated Phase 2 matrix and enforce checklist

Automated checks:
- `pnpm --dir apps/web run test:run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts src/lib/schedule/authorization.test.ts`
- `pnpm --dir apps/web run typecheck`
- `node scripts/preflight-release-readiness.mjs --surface=openfga --mode=report`
- `git diff --check`

Observed results:
- focused OpenFGA and caller-context tests passed
- web typecheck passed after retiring the duplicate handler exports and dormant patient update surface
- OpenFGA preflight reported the expected external blockers: missing runtime env vars plus external model publish or tuple sync steps
- diff check passed with only non-failing line-ending warnings

## Decision

Phase 7 is complete.

Operational rollout decision:
- keep production in `shadow`
- use `docs/security/openfga-enforce-staging-runbook.md` for the first staging `enforce` attempt
- treat patient self-read or self-edit, schedule list endpoints, and `mobile.upload.status` as intentional exclusions until a future phase changes the active route surface

## Residual Risks

- staging still requires real OpenFGA environment variables, published model state, and tuple synchronization outside the repo
- scan lookup remains tenant-scoped, so any future patient-scoped scan policy would require a deliberate follow-on phase
- production `enforce` still depends on a successful staging rehearsal and assigned rollback ownership
