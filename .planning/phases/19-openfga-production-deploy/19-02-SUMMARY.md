# 19-02 Summary

## Outcome

Implemented the durable tuple lifecycle foundation for Phase 19:

- added the admin client at [openfga-admin-client.ts](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga-admin-client.ts)
- added tuple graph builders and replace semantics at [openfga-tuple-sync.ts](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga-tuple-sync.ts)
- added focused tuple-sync tests at [openfga-tuple-sync.test.ts](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga-tuple-sync.test.ts)
- hooked patient creation into tuple sync in [service.ts](/D:/Khanect%20OMNI/apps/web/src/lib/mobile/patients/service.ts)
- hooked appointment create/update flows into tuple sync in [service.ts](/D:/Khanect%20OMNI/apps/web/src/lib/schedule/service.ts)
- added the repo-owned backfill/drift entrypoint at [sync-tuples.mjs](/D:/Khanect%20OMNI/scripts/openfga/sync-tuples.mjs)

## What Changed

The new tuple sync layer now supports:

- reading current tuples for an object from the live OpenFGA store
- diffing current versus desired tuple graphs
- writing only missing tuples and deleting stale ones
- generating durable tuples for tenant memberships, patient resources, and appointment resources

Live mutation hooks now keep the rollout surface synchronized on:

- patient creation
- appointment creation
- appointment update

The CLI entrypoint now supports:

- `--dry-run`
- `--apply`
- `--tenant=<tenant-id>`
- `--strict`

and reports uncovered tenants plus planned tuple writes/deletes deterministically.

## Verification

- `pnpm --filter @khanect/web exec tsc --noEmit --pretty false`
- `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/auth/openfga-tuple-sync.test.ts src/lib/mobile/openfga-caller-context.test.ts`
- `node --check scripts/openfga/sync-tuples.mjs`

## Notes

- Patient self-user durable tuples remain out of this pass because the current data model does not expose a trustworthy patient-user mapping in the rollout surface.
- Sync failures are non-blocking in mutation paths and are logged so shadow-mode rollout can continue without widening user-facing failures.
