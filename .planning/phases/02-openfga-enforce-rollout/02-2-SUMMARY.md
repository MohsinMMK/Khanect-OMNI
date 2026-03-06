# Plan 02-2 Summary

## Objective

Add bounded observability for OpenFGA shadow-mode denies, fallback reasons, and runtime failures.

## Outcome

Completed.

The OpenFGA adapter now records non-happy-path authorization outcomes centrally, so current callers inherit visibility without duplicating logging logic.

## What Changed

- Added `apps/web/src/lib/auth/openfga-observability.ts` to classify and record:
  - `openfga.shadow_deny`
  - `openfga.denied`
  - `openfga.fallback`
- Wired `apps/web/src/lib/auth/openfga.ts` through a shared `finalizeDecision()` path.
- Reused existing repo primitives:
  - audit logging via `apps/web/src/lib/compliance/audit/audit-logger.ts`
  - correlation IDs via `apps/web/src/lib/errors/correlation.ts`
- Expanded `apps/web/src/lib/auth/openfga.test.ts` to verify observability behavior for disabled, fallback, deny, and runtime-failure paths.
- Updated the security doc to describe the new decision visibility path.

## Verification

- `pnpm --dir apps/web run test:run src/lib/auth/openfga.test.ts` passed.
- `pnpm --dir apps/web run typecheck` passed.

## Files

- `apps/web/src/lib/auth/openfga-observability.ts`
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/openfga.test.ts`
- `docs/security/openfga-rbac-abac-implementation.md`
