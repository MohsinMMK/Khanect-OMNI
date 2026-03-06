# Phase 3 Research

## Summary

Phase 3 should focus on the mobile tRPC boundary, not generic TypeScript cleanup.

The central finding is simple:

- both mobile apps already share schemas and a generic tRPC client helper
- but both mobile client wrappers still use `createTRPCProxyClient<any>`
- the missing piece is a clean shared router contract that mobile code can consume without reaching into the web app runtime

## Key Findings

### 1. The Untyped Surface Is Small And Well-Defined

Current files:
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`

Current behavior:
- both wrappers duplicate the same base URL resolution and auth-header logic
- both export `any`
- both directly call `createTRPCProxyClient<any>`

Implication:
- this is a good boundary for incremental cleanup

### 2. The Shared Helper Already Exists

Current file:
- `packages/api-client/src/trpc.ts`

What it already solves:
- shared tRPC URL construction
- shared auth-token header hook
- generic typed client creation

Implication:
- mobile wrappers should likely move onto this helper instead of maintaining duplicated setup code

### 3. The Router Type Is Trapped In The Web App

Current file:
- `apps/web/src/server/trpc/router.ts`

Observation:
- `AppRouter` exists only in the web app
- `@khanect/api-client` currently exports schemas and the generic client helper, but not the router contract

Implication:
- the first implementation task is architectural, not syntactic
- Phase 3 needs a shared contract boundary before mobile can stop using `any`

### 4. Mobile Usage Is Concentrated In A Few High-Value Files

Patient app:
- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-patient/src/lib/push.ts`
- `apps/mobile-patient/src/lib/sync/worker.ts`

Staff app:
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-staff/src/lib/sync/worker.ts`

Observation:
- patient code is already defensive about payload shape because of offline-first behavior
- staff code assumes `result.data` more directly

Implication:
- once the client is typed, the patient app may need less cleanup than the staff app
- the sync workers are a priority because they sit on durable replay paths

### 5. Existing Tests Already Protect The Sync Paths

Relevant files:
- `apps/mobile-patient/src/lib/sync/__tests__/worker.replay.test.ts`
- `apps/mobile-staff/src/lib/sync/__tests__/worker.replay.test.ts`

Observation:
- both apps already mock the tRPC client shape in replay tests

Implication:
- these tests can be updated or extended to protect the typed client migration without designing a new verification layer

### 6. The Phase Must Avoid A Shortcut Dependency On Web Runtime Code

Risk:
- directly importing the web app router into mobile or into the shared package would create the wrong dependency shape

Implication:
- Plan 03-1 should explicitly decide a clean contract strategy before implementation starts

## Recommended Wave Structure

### Wave 1

- `03-1`: establish the shared router-type boundary
- `03-2`: migrate the mobile tRPC wrappers to the shared typed helper

Reason:
- these two tasks are tightly linked but can partially overlap once the contract strategy is chosen

### Wave 2

- `03-3`: fix high-value mobile usage sites and verify both mobile apps still typecheck

Reason:
- wrapper typing will likely expose the downstream mismatches that need bounded cleanup

## Verification Priorities

1. `pnpm --dir apps/mobile-patient run typecheck`
2. `pnpm --dir apps/mobile-staff run typecheck`
3. targeted sync/client tests in touched mobile areas
4. `pnpm --dir packages/api-client run typecheck` if the shared package contract changes

## Planning Recommendation

Proceed to `/gsd:execute-phase 3` with:
- `03-1-PLAN.md`
- `03-2-PLAN.md`
- `03-3-PLAN.md`
