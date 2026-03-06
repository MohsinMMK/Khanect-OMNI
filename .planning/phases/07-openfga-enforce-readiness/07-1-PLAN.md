---
plan_id: 07-1
phase: 7
phase_name: OpenFGA Enforce Readiness
gap_closure: false
objective: Resolve patient self-access intent and active-surface ownership so the supported OpenFGA rollout surface is explicit.
req_ids: [AUTH-04, DOC-01]
---

<context>
Dependencies: None
Blocks: 07-2, 07-3
Autonomous: true
</context>

<execution>

- inspect the active patient route and shared mobile contract surface to decide whether patient self-read and self-edit should become supported behavior or remain explicitly outside the rollout surface
- if self-access is supported, add the required router, contract, and focused authorization coverage; otherwise remove or tighten stale documentation and rollout assumptions around dormant self-access
- confirm whether `apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` are actually mounted anywhere; retire, quarantine, or explicitly mark them as non-rollout duplicate surfaces based on that result
- record the final route-intent decision in the Phase 7 docs so later `enforce` work does not have to infer product scope

</execution>

<verification>
- [ ] patient self-access behavior is either tested on an active route or explicitly documented as out of scope
- [ ] no active rollout artifact assumes a mounted handler or patient edit route that the code does not actually expose
</verification>
