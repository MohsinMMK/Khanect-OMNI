# 04 Verification

## Commands

```bash
pnpm exec vitest run packages/shared/src/release-readiness.test.ts
node scripts/preflight-release-readiness.mjs --surface=all --mode=report
pnpm run preflight:release:strict
git diff --check
```

## Results

- `pnpm exec vitest run packages/shared/src/release-readiness.test.ts` passed
- `node scripts/preflight-release-readiness.mjs --surface=all --mode=report` completed and reported the expected blocked external prerequisites:
  - missing OpenFGA runtime env vars
  - missing mobile Google Play service-account files
  - missing iOS submit credentials for both mobile apps
- `pnpm run preflight:release:strict` failed with exit code `1` against the same blocked prerequisites, which is the expected strict-mode behavior
- `git diff --check` passed

## Phase Status

`passed`

Phase 4 is complete. The repo now has a small release-readiness surface, but the remaining blockers still require external credentials or infrastructure access.
