---
plan_id: 07-2
phase: 7
phase_name: OpenFGA Enforce Readiness
gap_closure: false
objective: Finalize the scan and non-OpenFGA boundary decisions so docs and rollout artifacts match the live authorization surface.
req_ids: [AUTH-04, DOC-01]
---

<context>
Dependencies: 07-1
Blocks: 07-3
Autonomous: true
</context>

<execution>

- audit `scan.lookup`, `mobile.upload.status`, `mobile.schedule.events.list`, and `schedule.events.list` against their real route and authorization behavior
- decide whether each surface remains an intentional exclusion for the next rollout or gains policy coverage before staging `enforce`
- replace stale `legacy-api` endpoint and file references with the real tRPC-backed surface names, paths, and code references
- update or add focused tests only where the caller surface changes as part of the decision

</execution>

<verification>
- [ ] security docs and rollout docs describe only live route surfaces
- [ ] scan and intentional non-OpenFGA boundaries are explicit and consistent across docs, matrix, and checklist
</verification>
