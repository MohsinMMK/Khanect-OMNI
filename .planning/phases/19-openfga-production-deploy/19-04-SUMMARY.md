# 19-04 Summary

## Outcome

Turned OpenFGA release readiness into a real coverage gate backed by the repo-owned dry-run tuple sync output.

- extended the readiness library in [release-readiness.mjs](/D:/Khanect%20OMNI/scripts/lib/release-readiness.mjs)
- upgraded the CLI entrypoint in [preflight-release-readiness.mjs](/D:/Khanect%20OMNI/scripts/preflight-release-readiness.mjs)
- expanded regression tests in [release-readiness.test.ts](/D:/Khanect%20OMNI/packages/shared/src/release-readiness.test.ts)
- updated the lifecycle contract in [lifecycle.json](/D:/Khanect%20OMNI/config/openfga/lifecycle.json)
- added the operator runbook in [openfga-coverage-preflight.md](/D:/Khanect%20OMNI/docs/security/openfga-coverage-preflight.md)

## What Changed

The readiness library now distinguishes:

- missing OpenFGA configuration
- failed coverage evidence collection
- uncovered tenant coverage
- zero-admin tuple coverage
- tuple drift detected from dry-run deletes

The CLI now:

- invokes `scripts/openfga/sync-tuples.mjs --dry-run` when the core OpenFGA env is present
- surfaces tenant count, uncovered tenants, and drift indicators in report mode
- keeps report mode non-failing
- leaves strict mode as the blocking path for promotion checks

The lifecycle contract now states:

- no tenant waivers are allowed
- the active coverage surface is tenant-patient-appointment
- drift blocks later promotion work

## Verification

- `pnpm exec vitest run packages/shared/src/release-readiness.test.ts`
- `node scripts/preflight-release-readiness.mjs --surface=openfga --mode=report`
- `rg -n "uncovered tenant|strict|drift|promotion" docs/security/openfga-coverage-preflight.md`

## Notes

- In the current local environment, report mode still blocks on missing OpenFGA env vars before live coverage can be collected, which is expected.
- Strict mode will become the real promotion gate once OpenFGA and Supabase admin env are present in the target environment.
