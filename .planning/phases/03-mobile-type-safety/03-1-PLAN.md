---
plan_id: 03-1
phase: 3
phase_name: Mobile Type Safety
gap_closure: false
objective: Establish a clean shared router-type boundary so mobile code can consume the tRPC contract without using any or depending directly on web runtime code.
req_ids: [MOBILE-01, DOC-01]
---

<context>
Dependencies: None
Blocks: 03-2, 03-3
Autonomous: true
</context>

<execution>

## Files To Read

- `apps/web/src/server/trpc/router.ts`
- `packages/api-client/src/index.ts`
- `packages/api-client/src/trpc.ts`
- `packages/api-client/package.json`
- `packages/api-client/tsconfig.json`
- `tsconfig.base.json`

## Task 1: Choose The Contract Strategy

Prompt:
Decide how the mobile apps should consume the router type without creating an app-to-app runtime dependency.

Options to evaluate:
- extracting the router contract into the shared package
- adding a generated or type-only contract artifact
- another equally clean shared-boundary approach

Guardrails:
- do not leave the contract trapped in the web app
- do not solve this with more `any` or broad casts
- keep the solution incremental enough for the current repo

## Task 2: Implement The Shared Contract Boundary

Prompt:
Add the chosen shared router-type boundary in the package that mobile clients are already expected to consume.

Output:
- mobile-safe exported type surface
- updated package exports and typecheck path if needed

## Task 3: Verify The Shared Package Surface

Prompt:
Run the relevant typecheck commands to confirm the new shared contract compiles cleanly.

</execution>

<verification>
- [ ] The router contract is exposed from a clean shared boundary
- [ ] Mobile code no longer needs to import router types from the web app directly
- [ ] No new `any`-based escape hatch is introduced
- [ ] Shared-package typecheck passes
</verification>
