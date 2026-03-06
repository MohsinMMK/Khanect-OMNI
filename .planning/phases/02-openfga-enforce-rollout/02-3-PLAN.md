---
plan_id: 02-3
phase: 2
phase_name: OpenFGA Enforce Rollout
gap_closure: false
objective: Add focused caller-level verification and write the enforce rollout and rollback checklist based on the implemented matrix and observability path.
req_ids: [AUTH-01, DOC-01]
---

<context>
Dependencies: 02-1, 02-2
Blocks: None
Autonomous: true
</context>

<execution>

## Files To Read

- outputs from `02-1` and `02-2`
- `apps/web/src/lib/auth/openfga.test.ts`
- relevant service files under `apps/web/src/lib/mobile/`
- `docs/security/openfga-rbac-abac-implementation.md`
- `.planning/STATE.md`
- `.planning/ROADMAP.md`

## Task 1: Add Focused Caller-Level Tests

Prompt:
Expand coverage beyond the adapter to the highest-risk caller scenarios identified in the matrix.

Priority targets:
- patient self vs non-self reads
- assigned-provider decisions
- facilities compatibility behavior
- appointment update ownership paths

Guardrails:
- keep tests focused on authorization behavior, not large unrelated service behavior
- reuse existing Vitest patterns

## Task 2: Write The Enforce Rollout And Rollback Checklist

Prompt:
Document the exact criteria for:
- staying in `shadow`
- enabling `enforce` in staging
- enabling `enforce` in production
- rolling back on false denies, configuration failures, or OpenFGA outage

The checklist should be operational, not aspirational.

## Task 3: Verify The Phase And Update Planning State

Prompt:
Run the relevant targeted tests and typechecks, then write the plan summaries and Phase 2 verification outcome needed for the next GSD step.

</execution>

<verification>
- [ ] Caller-level OpenFGA behavior has direct automated coverage
- [ ] Rollout and rollback criteria are explicit and testable
- [ ] Relevant web tests and typecheck pass
- [ ] Planning artifacts reflect the real Phase 2 outcome
</verification>
