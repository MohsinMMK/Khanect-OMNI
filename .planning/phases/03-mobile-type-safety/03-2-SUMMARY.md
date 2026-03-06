# Plan 03-2 Summary

## Objective

Migrate both mobile tRPC wrappers onto the shared typed helper and remove the `createTRPCProxyClient<any>` boundary.

## Outcome

Completed.

Both mobile apps now build their tRPC clients through `createApiTrpcProxyClient<MobileAppRouter>(...)`.

## Key Findings

1. The wrapper behavior did not need to change.
   - Base URL resolution stayed local to each app.
   - Auth token lookup stayed local to each app.
   - The only contract change was the client type.

2. Workspace wiring mattered for typecheck.
   - Both mobile apps now declare `@khanect/api-client` as a workspace dependency.
   - Both mobile TS configs now resolve `@khanect/api-client` to the live source tree for compile-time safety.

3. The wrapper migration exposed the real downstream drift immediately.
   - `apps/mobile-patient` surfaced a schedule status union mismatch in the sync worker.
   - `apps/mobile-staff` surfaced nullability and over-broad local model assumptions in `src/lib/api.ts`.

## Commands Run

- `pnpm --dir apps/mobile-patient run typecheck`
- `pnpm --dir apps/mobile-staff run typecheck`

## Files Changed

- `apps/mobile-patient/package.json`
- `apps/mobile-patient/tsconfig.json`
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/package.json`
- `apps/mobile-staff/tsconfig.json`
- `apps/mobile-staff/src/lib/trpc/client.ts`
- `.planning/phases/03-mobile-type-safety/03-2-SUMMARY.md`
