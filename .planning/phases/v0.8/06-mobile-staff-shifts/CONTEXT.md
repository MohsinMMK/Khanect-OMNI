# Phase 06: Mobile Staff Shifts — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Implement basic shift scheduling for `apps/mobile-staff` with:
- Backend `shifts` table with overlap prevention and overtime guards
- Staff shift calendar view (weekly list + monthly grid)
- Color-coded shift cards (day/night/on-call)
- Clock-in / clock-out for shifts
- Overtime warning badges

**Out of scope for this phase:** shift swap requests, coverage gap detection, payroll integration, shift handoff notes, push notifications, department staffing rules.

---

## Current State

### Backend
| Component | Status | Gap |
|-----------|--------|-----|
| shifts table | ❌ Missing | No shift domain exists |
| Shift endpoints | ❌ Missing | No CRUD for shifts |
| Overlap constraint | ❌ Missing | No shift overlap prevention |
| Overtime validation | ❌ Missing | No hours tracking |

### Mobile Staff Schedule Screen
| Component | Status | Gap |
|-----------|--------|-----|
| Schedule tab | ✅ Appointments/tasks list | No shift view |
| Calendar views | ❌ Missing | No weekly/monthly |
| Shift cards | ❌ Missing | No shift display |
| Clock-in/out | ❌ Missing | No attendance tracking |

### Web Reference
| Component | Status |
|-----------|--------|
| ShiftCalendar.tsx | ✅ Mock-only; can reuse UI patterns |

---

## Requirements (REQ-IDs)

### Backend
- **REQ-BE01**: Create `shifts` table: `id`, `tenant_id`, `staff_id`, `department_id`, `shift_type` (day/night/on-call), `starts_at`, `ends_at`, `status` (scheduled/confirmed/in_progress/completed/cancelled), `created_by`, `created_at`, `updated_at`
- **REQ-BE02**: `POST /mobile/shifts` — create shift with overlap check (409 if overlapping shift exists for same staff)
- **REQ-BE03**: `GET /mobile/shifts` — list shifts for authenticated staff, filtered by date range
- **REQ-BE04**: `PATCH /mobile/shifts/:id/clock-in` — set status to in_progress, record clock_in_at
- **REQ-BE05**: `PATCH /mobile/shifts/:id/clock-out` — set status to completed, record clock_out_at
- **REQ-BE06**: Overtime guard: reject create/update if resulting week > 48 hours (configurable per tenant)
- **REQ-BE07**: Add `shift_attendance` table: `id`, `shift_id`, `staff_id`, `clock_in_at`, `clock_out_at`, `source` (mobile/manual)
- **REQ-BE08**: Backend migration for shifts + attendance
- **REQ-BE09**: Backend tests for overlap and overtime

### Mobile UI
- **REQ-UI01**: Weekly shift list view: grouped by day, shift cards with type, time, department
- **REQ-UI02**: Monthly calendar grid: dots indicating shifts per day, tap day to see list
- **REQ-UI03**: Shift card: color by type (day=blue, night=purple, on-call=green), show time range, department, status badge
- **REQ-UI04**: Clock-in button on upcoming shift card; Clock-out button on in-progress shift
- **REQ-UI05**: Overtime warning: yellow badge when week > 40h, red badge when > 48h
- **REQ-UI06**: Empty state when no shifts scheduled
- **REQ-UI07**: Pull-to-refresh

### Sync
- **REQ-SYNC01**: Cache shifts in WatermelonDB `shifts` table (schema v4)
- **REQ-SYNC02**: Offline clock-in/out queued via sync worker

### Tests
- **REQ-TEST01**: Backend overlap tests
- **REQ-TEST02**: Backend overtime tests
- **REQ-TEST03**: Mobile shift calendar tests
- **REQ-TEST04**: Mobile clock-in/out tests

---

## Architecture Decisions

1. **Shifts as new backend domain**: Create `shifts` table in mobile service migrations; add endpoints under `/mobile/shifts/*`.
2. **Overlap prevention**: Application-level check in `CreateShift` — `SELECT 1 FROM shifts WHERE staff_id = $1 AND status IN ('scheduled','confirmed','in_progress') AND (starts_at, ends_at) OVERLAPS ($2, $3)`. Return 409 if found.
3. **Overtime guard**: Calculate week total before creating shift; reject if exceeds tenant limit (default 48h).
4. **Clock-in/out**: Simple PATCH endpoints that update status and write to `shift_attendance`.
5. **Mobile calendar**: Weekly list as primary view (FlatList with day section headers). Monthly grid as secondary (custom grid using View).
6. **Color coding**: day=blue-500, night=purple-500, on-call=green-500. Use left border or dot.
7. **Offline clock**: Queue in sync worker; server validates overlap/overtime on replay.

---

## External Research Highlights

- 12-hour shifts dominate acute-care nursing (07:00–19:00, 19:00–07:00)
- Forward rotation recommended (day → evening → night)
- Minimum 12-hour rest between shifts
- India Telangana Shops Act: max 48h/week, overtime 2x rate
- Mobile calendar: monthly + weekly views, color-coded shift types
- Clock-in/out is core attendance feature

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Coverage gaps (unfilled shifts) | HIGH | Out of scope — deferred to Phase 07 |
| 2 | Shift overlap (double-booked staff) | HIGH | Application overlap check in CreateShift |
| 3 | Overtime non-compliance | HIGH | Weekly hours guard in CreateShift |
| 4 | Unauthorized swap approvals | HIGH | Out of scope — deferred to Phase 07 |
| 5 | Schedule data staleness offline | MEDIUM | Version-based sync (server wins if newer) |
| 6 | Payroll integration accuracy | MEDIUM | Out of scope — attendance table only, no payroll export |
| 7 | Timezone misalignment | MEDIUM | Store UTC, render in tenant timezone |
| 8 | Shift handoff gaps | MEDIUM | Out of scope — deferred to Phase 07 |

---

## Non-Goals

- Shift swap requests / approvals
- Coverage gap detection
- Department staffing rules
- Payroll integration / export
- Shift handoff notes (SBAR)
- Push notifications for shift changes
- Recurring shift templates
- Float pool management
- Agency staff integration

---

## Verification Gate

Before marking complete:
1. Staff can view shift calendar (weekly list + monthly grid)
2. Staff can clock in and out of shifts
3. Backend prevents overlapping shifts (409)
4. Backend prevents overtime > 48h/week (422)
5. Shifts cached offline in WatermelonDB
6. Mobile typecheck passes
7. Mobile lint passes (0 errors)
8. New tests pass
9. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
