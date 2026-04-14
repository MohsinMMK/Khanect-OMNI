# Roadmap - v0.1

## Overview

Fresh roadmap starting from v0.1. Building Khanect Omni Health from the ground up.

## Version History

| Version | Status | Notes |
|---------|--------|-------|
| v0.1 | In Progress | Fresh start - Phase 1 |

## Current Milestone

### v0.1 Foundation

**Goal:** Establish the foundation for Khanect Omni Health v0.1

**Phases:**

- [x] **Phase 1: Project Initialization** — Define scope, requirements, and initial structure
- [x] **Phase 2: Provider Patient Detail Premium** — Full clinical workspace for doctors at `/provider/patients/:id` (awaiting human verification)

## Future Milestones

To be defined as v0.1 progresses.

## Phase Details

### Phase 1: Project Initialization

**Goal:** Define what v0.1 will be and create the initial plan
**Depends on:** Nothing
**Requirements:** TBD
**Success Criteria:**
1. Clear v0.1 scope documented
2. Requirements defined and approved
3. First implementation plan created

### Phase 2: Provider Patient Detail Premium

**Goal:** Ship a premium, fully-functional clinical workspace for doctors at `/provider/patients/:id`
**Depends on:** Phase 1
**Status:** In Progress — Plan 02-04 complete (motion polish + ? help dialog + optimistic vital pulse)
**Requirements:** Full clinical read + write (vitals, notes, diagnoses, medications, documents), command palette, motion, accessibility, audit logging
**Success Criteria:
1. Doctor can record vitals, add SOAP note, add diagnosis, prescribe medication — all persisted to Supabase with audit log
2. `patient_medications` migration runs without error; RLS policy enforced
3. All 5 tabs (Summary, Clinical, Vitals, Notes, Visits & Orders) render with real seeded data — no empty states on test patient
4. Cmd+K command palette opens and executes all actions
5. Motion spec respected (stagger entrance, tab crossfade, modal slide) with `prefers-reduced-motion` gate
6. TypeScript strict: 0 errors; lint: 0 warnings; all new tests pass

---

*Roadmap started: 2026-04-08*
