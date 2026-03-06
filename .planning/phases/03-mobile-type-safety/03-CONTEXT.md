# Phase 3 Context

## Phase

03 - Mobile Type Safety

## Objective

Replace untyped mobile tRPC proxy usage with a shared typed boundary and reduce API drift across the mobile apps without destabilizing offline, sync, or caching behavior.

## Why This Phase Comes Next

- Production hardening and OpenFGA rollout validation are complete enough to move back to developer-safety improvements.
- The largest remaining TypeScript gap called out in the repo is still the mobile tRPC client surface.
- Both mobile apps currently depend on a runtime-correct but compile-time-unsafe client shape.

## Current Implementation Snapshot

### Untyped Mobile Entry Points

Current files:
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`

Current behavior:
- both apps directly call `createTRPCProxyClient<any>`
- both exported clients are explicitly typed as `any`
- both wrappers duplicate base URL resolution and auth-header behavior

### Shared tRPC Helper Already Exists

Current file:
- `packages/api-client/src/trpc.ts`

What it already provides:
- generic `createApiTrpcProxyClient<TRouter>()`
- shared endpoint construction
- shared auth-header injection hook

Implication:
- the likely Phase 3 seam is not “invent a new client,” but “move the mobile wrappers onto the existing shared helper and give them a real router type.”

### Router Type Boundary Is The Core Design Constraint

Current file:
- `apps/web/src/server/trpc/router.ts`

Current reality:
- `AppRouter` exists only in the web app
- `@khanect/api-client` does not currently export the router contract
- mobile apps consume `@khanect/api-client` schemas, but not router types

Implication:
- Phase 3 must make an explicit decision about where the mobile-safe router type lives
- otherwise the apps will stay on `any` even if they share more client code

### Mobile Usage Surface

Primary usage files:
- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-patient/src/lib/push.ts`
- `apps/mobile-patient/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/lib/sync/worker.ts`

Observed pattern:
- mobile API wrappers consume tRPC responses directly
- patient app often normalizes `unknown`-ish payload shapes manually before caching
- staff app frequently assumes concrete response shapes from the untyped client
- sync workers depend on the same client surface for durable replay behavior

Implication:
- typing the client boundary alone will surface real downstream mismatches
- this phase should expect some wrapper cleanup, not just a one-line generic change

## Key Risk Findings

### 1. The Shared Helper Exists, But The Shared Router Contract Does Not

The repo already centralizes schema and client-builder logic in `packages/api-client`, but the inferred router type still lives under `apps/web`.

Risk:
- if Phase 3 tries to import the web app directly into mobile code, it creates the wrong dependency direction
- if Phase 3 leaves the router type where it is, the mobile clients remain effectively untyped

### 2. Response-Shape Assumptions Differ Between The Two Mobile Apps

Patient app:
- manually extracts and normalizes list/event payloads
- is already defensive because of offline-first behavior

Staff app:
- more often assumes a stable `result.data` shape
- has sync code depending on those assumptions

Risk:
- a typed client will expose inconsistent assumptions quickly
- the cleanup needs to stay bounded to the touched mobile API surface, not become a mobile refactor

### 3. Offline And Sync Paths Must Not Regress

Critical files:
- `apps/mobile-patient/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/lib/sync/worker.ts`

Risk:
- compile-time tightening can accidentally change runtime payload handling in the queue/replay paths
- Phase 3 must preserve optimistic updates, retry behavior, and local cache refresh flows

### 4. The Phase Should Avoid A Web-App Coupling Shortcut

It would be easy to reach into `apps/web/src/server/trpc/router.ts` from mobile code locally, but that is not a clean contract boundary.

Risk:
- app-to-app dependency leakage
- brittle build/type generation behavior
- harder future package boundaries

## In Scope

### 1. Shared Typed Mobile tRPC Boundary

Decide and implement where the router type should live so mobile code can consume it without using `any`.

### 2. Mobile Client Wrapper Cleanup

Update the mobile client entry points to use the shared helper and the shared typed router contract.

### 3. High-Value Wrapper Adjustments

Fix the most important downstream wrapper sites so they compile cleanly under the new typed client boundary.

### 4. Verification Coverage

Add or update targeted tests for touched mobile client or wrapper behavior where the new typing exposes risky assumptions.

## Explicitly Out Of Scope

- broad mobile feature refactors
- offline architecture redesign
- server API redesign
- OpenFGA or infrastructure work

## Relevant Files

### Shared Package

- `packages/api-client/src/index.ts`
- `packages/api-client/src/trpc.ts`
- `packages/api-client/src/schemas.ts`
- `packages/api-client/package.json`
- `packages/api-client/tsconfig.json`

### Router Source

- `apps/web/src/server/trpc/router.ts`

### Mobile Clients And Usage

- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`
- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-patient/src/lib/push.ts`
- `apps/mobile-patient/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/lib/sync/worker.ts`

### Config

- `apps/mobile-patient/tsconfig.json`
- `apps/mobile-staff/tsconfig.json`
- `tsconfig.base.json`

## Constraints

- Preserve existing offline-first and sync-worker behavior.
- Do not create a messy dependency from mobile apps directly into the web app runtime.
- Prefer the existing shared package and client helper over duplicating more tRPC setup logic.
- Keep the change incremental enough that both mobile apps can still typecheck within the current repo workflow.

## Planning Assumptions

- The first plan will likely establish the typed router contract in the shared package boundary.
- The second plan will likely migrate the two mobile tRPC wrappers to the shared helper and typed router.
- A final plan should clean up the highest-value call sites and verify both mobile apps still typecheck and keep their sync surfaces intact.

## Risks To Watch

- exporting the router contract from the wrong place can create circular or brittle dependencies
- tightening types may uncover response mismatches in staff and patient wrappers at once
- sync workers may require explicit type shaping to avoid subtle runtime changes
- mobile tsconfig path behavior may need a small adjustment if the shared type moves packages

## Recommended Plan Split

### Plan 03-1

Objective:
- establish a clean shared router-type boundary for mobile consumption

### Plan 03-2

Objective:
- migrate both mobile tRPC wrappers onto the shared typed client helper

### Plan 03-3

Objective:
- fix high-value mobile call sites, add targeted verification, and prove both apps still typecheck

## Verification Expectations

- mobile tRPC clients no longer use `any`
- the shared package exposes the contract needed by both mobile apps
- touched mobile wrappers and sync paths typecheck
- the change reduces API drift instead of hiding it under new casts

## Next Step

`/gsd:plan-phase 3`
