# Phase 04 Context: Clinical & Operations

**Phase:** 04 — Clinical & Operations  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Scope

Add core hospital operations views: bed management, lab results, task board, staff shifts, inventory alerts.

---

## Current State

- **Schedule**: Full calendar with day/week/month views, appointment detail sheets
- **Tasks**: No task management UI exists
- **Beds**: No bed board UI exists
- **Lab**: No lab results UI exists
- **Inventory**: No inventory UI exists
- **Shifts**: No shift calendar exists

---

## Key Decisions

1. **Bed board is a new route** (`/bed-board`) with grid layout
2. **Lab widget uses dashboard registry** — same pattern as WF-003
3. **Task board is Kanban** — 3 columns (todo, in-progress, done)
4. **Shift calendar reuses `Calendar` component** — week/month views
5. **Inventory widget uses dashboard registry** — alert-style widget
