# Priority 2 Release Notes

Date: 2026-03-02
Branch: `priority-2-batch1`
Status: published (strict gate green)

## Included Changes

1. Monorepo tooling migration from Bun workspace to pnpm + Nx.
2. tRPC BFF foundation in web app (`/api/trpc`) with domain routers:
   - `schedule`
   - `mobile`
   - `abdm`
3. Web/mobile caller migration to tRPC for active Priority 2 flows.
4. Legacy web cutover:
   - removed `apps/web/src/app/api/v1/**`
   - removed `apps/web/src/lib/api/**`
5. Legacy bridge hardening:
   - internal symbolic route keys in tRPC bridge and dispatcher
   - runtime `/api/v1` bridge path strings removed from router/dispatcher calls
6. Verification/tooling reliability fixes:
   - mobile staff Vitest setup fix
   - web bridge lint/build fixes
   - mobile Expo web export scripts + deps (`react-dom`, `react-native-web`)
   - resilient command wrappers for Go and pytest

## Verification Snapshot

1. PASS: `web:typecheck`, `web:test`, `web:lint`, `web:build`
2. PASS: `mobile-staff:test`, `mobile-staff:build`, `mobile-patient:build`
3. PASS: `ai:test`
4. PASS: backend stabilization complete (`backend:lint`, `backend:typecheck`, `backend:test`, `backend:build`)
5. PASS: strict full gate:
   - `npx pnpm@10.6.2 nx run-many -t lint,typecheck,test,build --all`
6. NOTE: non-blocking warnings remain in web/mobile/ai outputs; release gate unaffected

## Release Decision

Synchronized Priority 2 release can proceed.

Post-release follow-up:
1. Track and reduce lint/build warning volume in [`docs/plans/2026-03-02-priority-2-warning-cleanup-followup.md`](/D:/Khanect OMNI/docs/plans/2026-03-02-priority-2-warning-cleanup-followup.md).
2. Confirm mobile release binaries use `EXPO_PUBLIC_TRPC_URL` in production environments.
