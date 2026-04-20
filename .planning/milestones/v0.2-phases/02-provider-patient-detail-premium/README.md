# Phase 02 — Provider Patient Detail Premium

Upgrade the provider patient detail page at `/provider/patients/:id` from a read-only static view to a fully-functional, enterprise-grade clinical workspace.

## Files

| File | Purpose |
|---|---|
| `PHASE.md` | Full spec, architecture, tasks, seed data, verification — **single source of truth** |

## Quick Start (for a later session)

1. Read `PHASE.md` top-to-bottom.
2. Verify the target patient still exists: `select id from patients where email='connect@khanect.com'`.
3. Execute tasks in order (Track A first, then B–E can parallelize).
4. Run verification gate before claiming done.

## Target

- **Route:** `/provider/patients/:id` (lazy component at `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx`)
- **Main component:** `apps/web-vite/app/components/patient/PatientRecordPageContent.tsx` (replaced by a new workspace)
- **Data layer:** `packages/data-layer/src/patients/` + new mutation hooks
- **Backend:** new server functions in `apps/web-vite/app/lib/server-fns/patients.ts` + new `patient_medications` table
- **Seed data:** new migration for `connect@khanect.com` test patient

## Estimated effort

- Total: ~14–18 hours of focused execution (Sonnet-level fine)
- Splittable into 5 tracks that can run in parallel sessions after Track A
