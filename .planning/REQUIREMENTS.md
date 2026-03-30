# Requirements: Khanect Omni Health

**Defined:** 2026-03-30
**Core Value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows

## v3.1 Requirements

Requirements for the codebase simplification milestone. These define what "done" means for dead-code removal and section-by-section optimization.

### Audit & Safety

- [ ] **AUDIT-01**: Developers can review a dead-code inventory grouped by repository section with evidence, confidence, and required verification before deletion
- [ ] **AUDIT-02**: Developers can identify the supported execution path and the stale or duplicate path for each cleaned section before removal starts

### Shared & Tooling

- [ ] **SIMP-01**: Developers can remove unused shared exports, contracts, and utilities without breaking web or mobile consumers
- [ ] **SIMP-02**: Developers can remove stale scripts, configs, and duplicate task entrypoints so each repeated workflow has one supported path

### Section Cleanup

- [ ] **WEB-01**: Users can use the shipped web surface with the same behavior after dead legacy web code and migration leftovers are removed
- [ ] **MOB-01**: Users can use the patient and staff mobile apps with the same behavior after dead screens, wrappers, and services are removed
- [ ] **API-01**: Operators can run backend and AI services with the same behavior after dead handlers, adapters, and stale integration scaffolding are removed

### Optimization & Verification

- [ ] **PERF-01**: Developers can measure smaller codepaths or faster verification/build behavior in each cleaned section
- [ ] **VERIFY-01**: Every cleanup section ships with passing scoped verification and an explicit summary of what was removed

## vNext Requirements

Deferred beyond this milestone.

### Carryover Closeout

- **CARRY-01**: Complete the remaining `v2.17` manual and external verification work
- **CARRY-02**: Decide whether carryover implementation gaps should become a dedicated milestone after cleanup

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Large-scale product redesign | This milestone is cleanup-first, not a redesign |
| New user-facing features unrelated to simplification | Keep scope on deletion, consolidation, and optimization |
| Replacing the shipped web or mobile architecture again | v3.0 established the supported runtime paths |
| Clearing `v2.17` carryover inside the same milestone | External/manual dependencies make it a separate lane |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUDIT-01 | Phase 37 | Pending |
| AUDIT-02 | Phase 37 | Pending |
| SIMP-01 | Phase 38 | ✅ Completed |
| SIMP-02 | Phase 38 | ✅ Completed |
| WEB-01 | Phase 39 | Pending |
| MOB-01 | Phase 40 | Pending |
| API-01 | Phase 41 | Pending |
| PERF-01 | Phase 42 | Pending |
| VERIFY-01 | Phase 42 | Pending |

**Coverage:**
- v3.1 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-30*
*Last updated: 2026-03-30 after initial definition*
