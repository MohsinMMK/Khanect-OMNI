---
plan_id: 03-3
phase: 3
phase_name: Mobile Type Safety
gap_closure: false
objective: Fix the highest-value mobile call sites exposed by the new typed client boundary, preserve sync/offline behavior, and verify both mobile apps still typecheck.
req_ids: [MOBILE-01, DOC-01]
---

<context>
Dependencies: 03-1, 03-2
Blocks: None
Autonomous: true
</context>

<execution>

## Files To Read

- `apps/mobile-patient/src/lib/api.ts`
- `apps/mobile-patient/src/lib/push.ts`
- `apps/mobile-patient/src/lib/sync/worker.ts`
- `apps/mobile-staff/src/lib/api.ts`
- `apps/mobile-staff/src/lib/sync/worker.ts`
- mobile sync/client tests under both apps

## Task 1: Fix The Highest-Value Typed Call Sites

Prompt:
Update the most important mobile usage sites so they compile cleanly under the new typed client boundary.

Priority areas:
- patient schedule API wrapper
- patient push registration/unregistration wrapper
- patient sync worker
- staff API wrapper
- staff sync worker

Guardrails:
- preserve runtime behavior
- avoid broad type assertions unless they are genuinely required at an external boundary

## Task 2: Update Or Add Targeted Tests

Prompt:
Where the typed migration changes assumptions in sync or client code, update or add focused tests to lock in the expected behavior.

Prefer:
- existing replay tests
- narrow API wrapper tests if needed

## Task 3: Verify Mobile Type Safety End-to-End

Prompt:
Run the relevant mobile and shared-package verification commands, then write the phase summaries and verification record.

</execution>

<verification>
- [ ] High-value mobile call sites compile cleanly under the typed client boundary
- [ ] Sync/offline paths keep their expected behavior
- [ ] Both mobile apps typecheck successfully
- [ ] Planning artifacts reflect the actual outcome of the phase
</verification>
