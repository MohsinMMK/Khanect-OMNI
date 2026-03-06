---
plan_id: 03-2
phase: 3
phase_name: Mobile Type Safety
gap_closure: false
objective: Migrate both mobile tRPC wrappers onto the shared typed client helper and remove the current any-based client boundary.
req_ids: [MOBILE-01]
---

<context>
Dependencies: 03-1
Blocks: 03-3
Autonomous: true
</context>

<execution>

## Files To Read

- `packages/api-client/src/trpc.ts`
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`
- any new shared router contract file from `03-1`

## Task 1: Align The Mobile Wrappers To The Shared Helper

Prompt:
Replace the duplicated `createTRPCProxyClient<any>` setup in both apps with the shared typed helper.

Requirements:
- preserve current base URL fallback behavior
- preserve current auth token header behavior
- remove exported `any` client types

## Task 2: Keep The Wrapper Surface Stable For Callers

Prompt:
Preserve the existing exported client names so downstream mobile code does not need unnecessary churn.

Examples:
- `mobilePatientTrpcClient`
- `mobileStaffTrpcClient`

## Task 3: Smoke-Test The Typed Wrapper Boundary

Prompt:
Run the smallest useful typecheck or test commands to confirm the wrapper migration itself is sound before touching more call sites.

</execution>

<verification>
- [ ] Both mobile client wrappers stop using `createTRPCProxyClient<any>`
- [ ] Both exported clients have real router types
- [ ] Shared helper behavior is preserved
- [ ] Wrapper migration passes targeted verification
</verification>
