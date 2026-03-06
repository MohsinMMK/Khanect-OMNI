---
plan_id: 05-2
phase: 5
phase_name: OpenFGA Parity Closure
gap_closure: false
objective: Reduce documented-versus-actual OpenFGA coverage drift so rollout docs match the live code.
req_ids: [AUTH-03, DOC-01]
---

<context>
Dependencies: 05-1
Blocks: 05-3
Autonomous: true
</context>

<execution>

- update the security doc for patient self-booking and admin update context
- explicitly document upload status and schedule list routes as non-OpenFGA surfaces
- keep scan lookup documented as tenant-scoped unless future policy changes expand it

</execution>

<verification>
- [ ] security and rollout docs match the live caller behavior
</verification>
