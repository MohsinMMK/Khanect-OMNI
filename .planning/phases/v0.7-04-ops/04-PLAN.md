# Phase 04 Plan: Clinical & Operations

**Phase:** 04 — Clinical & Operations  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Requirements

| ID | Requirement | Priority | Review Level |
|----|-------------|----------|--------------|
| WC-001 | Bed Board View — grid of wards/rooms/beds with occupancy status | Medium | L1 |
| WC-002 | Lab Results Dashboard Widget — pending/recent lab orders | Medium | L0 |
| WC-003 | Task Management Board — Kanban (todo/in-progress/done) | Medium | L1 |
| WC-004 | Staff Shift Calendar — weekly/monthly with coverage gaps | Medium | L1 |
| WC-005 | Inventory Alert Widget — low-stock, expiring, reorder alerts | Medium | L0 |

---

## Task Breakdown

### WC-001: Bed Board View
**What:** Grid view of hospital beds with color-coded status.

**Steps:**
1. Create new route `/bed-board` (or add to existing)
2. Create `BedBoardView.tsx` with ward/room/bed grid
3. Status colors: occupied (primary), available (success), cleaning (warning), maintenance (destructive)
4. Mock data with 3 wards, 4 rooms each, 4 beds each
5. Add tests

### WC-002: Lab Results Dashboard Widget
**What:** Widget showing pending and recent lab orders.

**Steps:**
1. Create `LabResultsWidget.tsx`
2. Show order type, patient, status, priority
3. Register in widget registry
4. Mock data with 6-8 lab orders
5. Add tests

### WC-003: Task Management Board
**What:** Kanban board for staff tasks with drag-and-drop.

**Steps:**
1. Create `TaskBoard.tsx` with 3 columns
2. Task cards with title, assignee, priority, due date
3. Move tasks between columns (state update)
4. Create new task form
5. Mock data with 8-12 tasks
6. Add tests

### WC-004: Staff Shift Calendar
**What:** Calendar showing staff shifts with conflict detection.

**Steps:**
1. Create `ShiftCalendar.tsx` using existing `Calendar` component
2. Week and month views
3. Show shifts per staff member with color coding
4. Highlight coverage gaps (no staff assigned)
5. Mock data with 5-8 staff members
6. Add tests

### WC-005: Inventory Alert Widget
**What:** Dashboard widget for inventory alerts.

**Steps:**
1. Create `InventoryAlertWidget.tsx`
2. Show low-stock items, expiring medications, reorder alerts
3. Use semantic warning/destructive tokens
4. Register in widget registry
5. Mock data with 5-8 alerts
6. Add tests

---

## Dependency Graph

```
WC-001 ──┐
WC-002 ──┤ (independent)
WC-003 ──┤
WC-004 ──┤
WC-005 ──┘
```

**All 5 tasks are independent** → can run in parallel.

---

## Verification Checklist

- [ ] WC-001: Bed board shows grid, color codes work
- [ ] WC-002: Lab widget shows orders with priority badges
- [ ] WC-003: Kanban board allows move, create, complete
- [ ] WC-004: Shift calendar shows gaps highlighted
- [ ] WC-005: Inventory widget shows alerts with semantic colors
- [ ] Lint, typecheck, tests, build all pass
