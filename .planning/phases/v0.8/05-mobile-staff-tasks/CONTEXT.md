# Phase 05: Mobile Staff Tasks — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Implement Kanban-style task board for `apps/mobile-staff` with:
- Three-column board (Pending, In Progress, Completed) with tap-to-move
- Swipe gestures for quick status changes
- Enhanced task cards with priority colors, due time, assignee
- Urgent tasks filter and sectioned list
- Backend race-condition fixes (completed_by, claimed_by, version)
- Sync conflict resolution for assignment drift

**Out of scope for this phase:** task creation UI, drag-and-drop, push notification escalation, full SBAR handoff, task reassignment UI, queue compaction cron.

---

## Current State

### Mobile Staff Tasks Screen
| Component | Status | Gap |
|-----------|--------|-----|
| Task list | ✅ FlatList with filters | No board view |
| Task cards | ✅ Basic cards | No priority border, no assignee |
| Status actions | ✅ Start/Complete buttons | No swipe gestures |
| Sync | ✅ Optimistic + sync queue | No assignment drift check |
| Filters | ✅ all/pending/in_progress | No urgent filter, no priority filter |

### Backend Task Endpoints
| Endpoint | Status | Gap |
|----------|--------|-----|
| POST /mobile/tasks/:id/update | ✅ Works | No SELECT FOR UPDATE, no version check |
| POST /mobile/tasks/:id/complete | ✅ Works | No completed_by field |
| Task struct | ✅ 4 statuses, 4 priorities | No completed_by, claimed_by, version |

### Sync Architecture
- Optimistic updates: local DB updated immediately, then remote call
- On failure: enqueue to sync_queue for background replay
- Conflict policy: remote terminal state wins, otherwise local wins
- **Gap**: Does not check assigned_to drift during conflict resolution

---

## Requirements (REQ-IDs)

### Backend
- **REQ-BE01**: Add `completed_by UUID`, `claimed_by UUID`, `claimed_at TIMESTAMPTZ`, `version INTEGER DEFAULT 1` to `tasks` table
- **REQ-BE02**: Update `CompleteTask` endpoint to set `completed_by = current_user`
- **REQ-BE03**: Update `UpdateTask` endpoint with `SELECT FOR UPDATE` and version check; reject if version mismatch (return 409 with current state)
- **REQ-BE04**: Increment `version` on every successful update
- **REQ-BE05**: Add `claimed_by` write when status changes from `pending` → `in_progress`
- **REQ-BE06**: Update Task struct and response schemas to include new fields
- **REQ-BE07**: Backend migration for new columns
- **REQ-BE08**: Backend tests for race condition prevention

### Mobile UI
- **REQ-UI01**: Kanban board view with 3 columns (Pending, In Progress, Completed)
- **REQ-UI02**: Tap task card to open detail bottom sheet; tap status button to move between columns
- **REQ-UI03**: Swipe right on card → "Start" (pending → in_progress); swipe left → "Complete" (in_progress → completed)
- **REQ-UI04**: Enhanced task card: left border colored by priority, title, description, due time, assignee badge
- **REQ-UI05**: Urgent filter tab; sectioned list with urgent tasks first
- **REQ-UI06**: Column header with task count badge
- **REQ-UI07**: Pull-to-refresh on board
- **REQ-UI08**: Empty states for each column

### Sync
- **REQ-SYNC01**: Update conflict resolution to check `assigned_to` drift; abort if assignment changed since task was fetched
- **REQ-SYNC02**: Include `version` in sync queue payload; server rejects stale versions
- **REQ-SYNC03**: Sync worker re-fetches full task before applying override

### Tests
- **REQ-TEST01**: Component tests for Kanban board
- **REQ-TEST02**: Component tests for swipe gestures
- **REQ-TEST03**: Backend tests for version-based race prevention
- **REQ-TEST04**: Sync conflict resolution tests for assignment drift

---

## Architecture Decisions

1. **Kanban board**: Horizontal ScrollView with 3 columns (each a FlatList). Tap-to-move instead of drag-and-drop (simpler, more reliable on mobile, works with gloves).
2. **Swipe gestures**: Use `react-native-gesture-handler` Swipeable (check if already installed; if not, use TouchableOpacity long-press menu as fallback).
3. **Priority colors**: Left border color — green (low), yellow (medium), orange (high), red (urgent). No blue/dark-grey for now (keep simple).
4. **Race prevention**: Optimistic locking with integer version. Client sends `version` with every update; server rejects if `version != current`.
5. **Assignment drift**: Sync worker includes `assigned_to` in conflict check. If remote `assigned_to` differs from local, local override is aborted and task is re-fetched.
6. **completed_by**: Populated by `CompleteTask` endpoint only. `UpdateTask` does not set it.

---

## External Research Highlights

- Mobile Kanban favors tap-to-move or swipe over drag-and-drop
- Clinical task completion must be recordable in <10 seconds at bedside
- Five-level priority: green/amber/red/blue/grey — adopt 4-level for simplicity
- SBAR handoff format standard but deferred to future phase
- Offline sync: SQLite outbox pattern, per-column client-wins for tasks
- Audit trail: who, when, what, where, device, outcome

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Task assignment race conditions | HIGH | Version-based optimistic locking (REQ-BE02-04) |
| 2 | Offline completion sync conflicts | HIGH | Assignment drift check in conflict resolution (REQ-SYNC01) |
| 3 | Audit trail gaps for completion | HIGH | completed_by field (REQ-BE01) |
| 4 | Missed task alerts/escalation | HIGH | Urgent filter + priority visibility (REQ-UI04-05); push deferred |
| 5 | Task priority misinterpretation | MEDIUM | Left border colors + urgent filter + warning icon (REQ-UI04-05) |
| 6 | Task list performance | MEDIUM | FlatList virtualization + 50-item page limit (REQ-UI01) |
| 7 | Tenant isolation gaps | MEDIUM | Filter by tenant_id in list queries (existing RLS) |
| 8 | Sync queue overflow | MEDIUM | Queue size guard + compaction deferred |

---

## Non-Goals

- Task creation UI
- Drag-and-drop Kanban
- Push notification escalation
- Full SBAR handoff workflow
- Task reassignment UI
- Queue compaction cron
- Task templates
- Voice input for task completion

---

## Verification Gate

Before marking complete:
1. Kanban board renders 3 columns with tasks in correct columns
2. Tap-to-move updates status optimistically and syncs
3. Swipe gestures trigger status changes
4. Urgent filter shows only urgent tasks
5. Backend rejects concurrent updates with version mismatch (409)
6. completed_by populated on task completion
7. Sync conflict resolution detects assignment drift
8. Mobile typecheck passes
9. Mobile lint passes (0 errors)
10. New tests pass
11. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
