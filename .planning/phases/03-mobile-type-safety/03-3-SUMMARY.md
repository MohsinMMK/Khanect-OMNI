# Plan 03-3 Summary

## Objective

Fix the highest-value mobile call sites exposed by the new typed client boundary, preserve sync/offline behavior, and verify both mobile apps still typecheck.

## Outcome

Completed.

The mobile call sites now normalize typed tRPC responses at the app boundary instead of relying on `any` or broad `unknown` probing.

## Key Findings

1. `apps/mobile-staff/src/lib/api.ts` was the main drift hotspot.
   - Task, patient detail, patient summary, ward, scan, and schedule responses now normalize nullable server fields into the app-local shapes used by screens and repositories.
   - The local models stayed stable where that reduced churn.

2. The sync workers needed different fixes in each app.
   - Patient sync now uses typed schedule payloads and schedule-status unions.
   - Staff sync now consumes a pure task normalizer helper instead of importing the runtime-heavy `api.ts` module.

3. The patient app no longer discards the typed contract.
   - Schedule list/create/set-status flows now consume typed schedule payloads from `@khanect/api-client`.
   - Push registration and unregister flows now use typed push inputs instead of `Record<string, unknown>` casts.

4. Verification exposed one real regression during execution.
   - Importing `normalizeTask` from `api.ts` into the staff worker pulled in the auth/mobile runtime chain and triggered a React/React DOM mismatch before test discovery.
   - Extracting `normalizeTask` into `src/lib/trpc/task-normalizer.ts` restored runtime isolation and testability.

## Commands Run

- `pnpm --dir packages/api-client run typecheck`
- `pnpm --dir apps/mobile-patient run typecheck`
- `pnpm --dir apps/mobile-staff run typecheck`
- `pnpm --dir apps/mobile-patient run test:run src/lib/sync/__tests__/worker.replay.test.ts`
- `pnpm --dir apps/mobile-staff run test:run src/lib/sync/__tests__/worker.test.ts src/lib/sync/__tests__/worker.replay.test.ts`
- `pnpm --dir packages/api-client run build`

## Files Changed

- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-patient/src/lib/push.ts`
- `apps/mobile-patient/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-staff/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/lib/trpc/task-normalizer.ts`
- `.planning/phases/03-mobile-type-safety/03-3-SUMMARY.md`
