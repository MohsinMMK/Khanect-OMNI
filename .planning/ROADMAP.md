# Roadmap: Khanect Omni Health

## Overview

`v3.0` is shipped and archived. `v3.1` is the active milestone and focuses on dead-code removal, simplification, and section-by-section optimization. Carryover from `v2.17` remains visible, but it is tracked separately from the cleanup milestone.

## Milestones

- ✅ **v1.0 Production Hardening** — phases 1-7 (shipped 2026-03-12)
- ✅ **v2.16 Mobile & Compliance Enhancement** — phases 8-18 (shipped 2026-03-20)
- ⏸ **v2.17 Production Auth, Voice & ABDM** — carryover closeout only; phases 22-23 remain open
- ✅ **v3.0 TanStack Start Migration + Mobile v2** — phases 24-36 (shipped 2026-03-30)
- 🚧 **v3.1 Codebase Simplification** — phases 37-42 (in progress)

## Carryover

### v2.17 Production Auth, Voice & ABDM

- [x] Phase 19: OpenFGA Production Deploy (4/4 plans)
- [x] Phase 20: LiveKit Cloud Production (4/4 plans, manual verification pending)
- [x] Phase 21: ABDM Clinical Agent Integration (4/4 plans, external verification pending)
- [ ] Phase 22: Nurse Clinical Tools
- [ ] Phase 23: OpenFGA Enforce Cutover

## Current Milestone

### v3.1 Codebase Simplification

**Goal:** Remove dead code, duplicate pathways, and stale tooling section by section without regressing shipped behavior.

- [x] **Phase 37: Dead Code Inventory & Safety Rails** — identify dead/stale code, supported paths, and deletion rules
- [x] **Phase 38: Shared Packages & Tooling Cleanup** — simplify shared packages, scripts, configs, and duplicate task entrypoints (completed 2026-03-30)
- [x] **Phase 39: Web Surface Cleanup** — remove dead legacy web code and migration leftovers while preserving the shipped TanStack Start path (completed 2026-03-30)
- [x] **Phase 40: Mobile Surface Cleanup** — remove dead mobile wrappers, screens, and services while preserving patient and staff behavior (completed 2026-03-30)
- [x] **Phase 41: Backend & Agent Cleanup** — remove stale backend/AI handlers, adapters, and integration scaffolding without regressing runtime behavior (completed 2026-03-30)
- [ ] **Phase 42: Final Simplification Pass & Closeout** — measure reductions, run final verification, and document what was removed

## Phase Details

### Phase 37: Dead Code Inventory & Safety Rails

**Goal:** Establish an evidence-based deletion inventory and define safe removal criteria before any broad cleanup starts.
**Depends on:** Nothing
**Requirements:** AUDIT-01, AUDIT-02
**Success Criteria:**
1. Each major repository section has a dead/stale candidate list with evidence and confidence level
2. Supported execution paths are distinguished from legacy or duplicate paths before deletion begins
3. Cleanup verification expectations are documented so later phases can delete code safely
**Plans:** 3 plans

Plans:
- [x] 37-01-PLAN.md — audit baseline and supported path classification
- [x] 37-02-PLAN.md — per-section inventories for shared/tooling, web, mobile, and backend/AI
- [x] 37-03-PLAN.md — verification matrix, safety rails, and phase closeout handoff

### Phase 38: Shared Packages & Tooling Cleanup

**Goal:** Remove unused shared exports, duplicate task entrypoints, and stale configs from the workspace foundation.
**Depends on:** Phase 37
**Requirements:** SIMP-01, SIMP-02
**Success Criteria:**
1. Shared packages expose only the supported contracts and utilities still consumed by shipped surfaces
2. Duplicate scripts or config paths are consolidated to one supported workflow per repeated task
3. Cleanup summaries record what was removed and what remains intentionally retained
**Plans:** 4 plans
**Completed:** 2026-03-30

Plans:
- [x] 38-01-PLAN.md — root tooling duplicate cleanup (removed `dev:web` duplicate)
- [x] 38-02-PLAN.md — protected shared package surface cleanup (trimmed @khanect/shared and @khanect/data-layer exports)
- [x] 38-03-PLAN.md — `@khanect/ui` consumer normalization and review-only cleanup (normalized to root export)
- [x] 38-04-PLAN.md — closeout, audit alignment, and handoff

### Phase 39: Web Surface Cleanup

**Goal:** Eliminate dead web code and migration leftovers while preserving the shipped TanStack Start web surface.
**Depends on:** Phase 37, Phase 38
**Requirements:** WEB-01
**Success Criteria:**
1. Dead or duplicate web modules tied to legacy paths are removed or isolated from the shipped web surface
2. The supported web runtime path remains clear and testable after cleanup
3. Web verification proves no regression in shipped behavior
**Plans:** 4 plans
**Completed:** 2026-03-30

Plans:
- [x] 39-01-PLAN.md — Remove legacy apps/web (~22,133 files, ~4.2 GB removed)
- [x] 39-02-PLAN.md — Remove blocked root scripts (6 commands, 3 scripts removed)
- [x] 39-03-PLAN.md — Clean up migration and Hostinger scripts (5 scripts removed)
- [x] 39-04-PLAN.md — Closeout and audit update

### Phase 40: Mobile Surface Cleanup

**Goal:** Simplify patient and staff apps by removing dead wrappers, screens, and services while preserving shipped flows.
**Depends on:** Phase 37, Phase 38
**Requirements:** MOB-01
**Success Criteria:**
1. Dead mobile read paths, wrappers, or screens are removed only after supported flows are confirmed
2. Patient and staff apps still use the shared mobile contracts as the supported source of truth
3. Mobile verification proves no regression in shipped behavior
**Plans:** 2-4 plans expected

### Phase 41: Backend & Agent Cleanup

**Goal:** Simplify backend and AI service code by removing stale handlers, adapters, and scaffolding that are no longer part of the supported runtime path.
**Depends on:** Phase 37, Phase 38
**Requirements:** API-01
**Success Criteria:**
1. Dead backend and AI integration scaffolding is removed with evidence that the supported runtime path remains intact
2. Deployment and operational documentation still point to the correct supported services
3. Backend verification proves no regression in shipped behavior
**Plans:** 4 plans

Plans:
- [x] 41-01-PLAN.md — CGO audio fallback stub cleanup (harden to explicit error) — completed 2026-03-30
- [x] 41-02-PLAN.md — Patient adapter placeholder documentation (mark as Phase 22 scaffolding) — completed 2026-03-30
- [x] 41-03-PLAN.md — Billing and reports stub documentation (TODO markers) — completed 2026-03-30
- [x] 41-04-PLAN.md — Phase closeout and audit update — completed 2026-03-30

### Phase 42: Final Simplification Pass & Closeout

**Goal:** Consolidate cleanup outcomes, capture measurable simplification wins, and verify the milestone end to end.
**Depends on:** Phase 38, Phase 39, Phase 40, Phase 41
**Requirements:** PERF-01, VERIFY-01
**Success Criteria:**
1. The milestone records measurable reductions in dead code, duplicate paths, or verification/build overhead
2. Scoped verification passes for every cleaned section and for the final integrated state
3. Final documentation clearly states what was removed, what remains, and why
**Plans:** 2-3 plans expected

## Progress

| Milestone | Status | Notes |
|-----------|--------|-------|
| v1.0 | Shipped | Archived |
| v2.16 | Shipped | Archived |
| v2.17 | Carryover | Closeout still pending |
| v3.0 | Shipped | Archived |
| v3.1 | In progress | Phase 37 complete; Phase 38 complete (2026-03-30); Phase 39 complete (2026-03-30); Phase 40 complete (2026-03-30); Phase 41 complete (2026-03-30) |

## Next

Next strict GSD step: `/gsd:discuss-phase 42`
