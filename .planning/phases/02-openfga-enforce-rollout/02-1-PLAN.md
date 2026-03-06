---
plan_id: 02-1
phase: 2
phase_name: OpenFGA Enforce Rollout
gap_closure: false
objective: Map the live OpenFGA caller surface to an explicit authorization matrix and identify parity gaps between route RBAC and fine-grained policy expectations.
req_ids: [AUTH-01, DOC-01]
---

<context>
Dependencies: None
Blocks: 02-3
Autonomous: true
</context>

<execution>

## Files To Read

- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/role-capabilities.ts`
- `apps/web/src/lib/mobile/patients/service.ts`
- `apps/web/src/lib/mobile/schedule/service.ts`
- `apps/web/src/lib/mobile/scan/service.ts`
- `apps/web/src/server/trpc/routers/mobile.ts`
- `apps/web/src/server/trpc/routers/schedule.ts`
- `docs/security/openfga-rbac-abac-implementation.md`

## Task 1: Enumerate The Real Caller Matrix

Prompt:
Build an explicit authorization matrix from the current caller layer rather than from the abstract model alone.

The matrix should cover:
- action
- caller path
- route-level RBAC preconditions
- OpenFGA action/relation
- required resource context
- personas expected to allow
- personas expected to deny

High-priority personas:
- admin-family
- provider-family
- receptionist/staff
- fulfillment/facilities
- patient self
- patient non-self

## Task 2: Identify Parity Gaps And Risky Assumptions

Prompt:
Compare the caller matrix with the current tuple strategy and note where rollout risk is highest.

Examples:
- patient list vs patient detail semantics
- provider assignment assumptions
- facilities compatibility mapping
- appointment update ownership

Output:
- a concise gap list that later plans can act on directly.

## Task 3: Commit The Matrix To Repo Docs

Prompt:
Write the matrix and parity findings into a focused Phase 2 artifact or security doc update so rollout decisions are anchored in a durable source of truth.

</execution>

<verification>
- [ ] Every current OpenFGA-backed caller path is represented in the matrix
- [ ] Route RBAC and OpenFGA expectations are documented together
- [ ] High-risk parity gaps are explicitly identified
- [ ] The matrix is written to a durable repo artifact
</verification>
