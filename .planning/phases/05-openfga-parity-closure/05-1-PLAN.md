---
plan_id: 05-1
phase: 5
phase_name: OpenFGA Parity Closure
gap_closure: false
objective: Align schedule create and update authorization with the intended mobile and admin caller semantics.
req_ids: [AUTH-03, DOC-01]
---

<context>
Dependencies: None
Blocks: 05-2, 05-3
Autonomous: true
</context>

<execution>

- add shared schedule authorization helpers and tests
- narrow mobile schedule mutation roles to exclude fulfillment/facilities
- add patient self-booking tuple targeting
- align admin schedule update with the same appointment ownership context used by mobile updates

</execution>

<verification>
- [ ] focused schedule and OpenFGA tests pass
- [ ] web typecheck passes
</verification>
