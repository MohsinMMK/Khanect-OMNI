# Runtime Rerun Schedule

**Date Created:** 2026-02-28

## Cadence
1. Weekly rerun every Friday (operational check).
2. Mandatory rerun before each release candidate.
3. Mandatory rerun before production rollout approval.

## Command Set
1. `bun run --filter @khanect/web typecheck`
2. `bun run --filter @khanect/web test:run`
3. `bun run --filter @khanect/web build`
4. `bun run --filter @khanect/mobile-patient typecheck`
5. `bun run --filter @khanect/mobile-staff typecheck`

## Evidence Naming
Per phase evidence file:
- `EVID-PXX-runtime-verification-rerun-YYYYMMDD.md`

## Required Reporting Fields
- Date/time
- Command outcomes (PASS/FAIL/BLOCKED)
- Key summary lines
- Notable warnings/errors
- Disposition and follow-up owner

## Locations
- Phase evidence folders: `../evidence/phase-23` through `../evidence/phase-30`
- Consolidated status: `../04-verify/verification-matrix.md`
