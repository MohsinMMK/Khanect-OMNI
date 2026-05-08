# Plan Review — Phase 06: Mobile Staff Shifts

**Reviewer:** Review subagent  
**Date:** 2026-05-08  
**Scope:** `plan.md` completeness, feasibility, edge cases, risk coverage  
**Sources inspected:** `plan.md`, `CONTEXT.md`, `apps/mobile-staff/src/db/schema.ts`, `apps/mobile-staff/src/db/models.ts`, `apps/mobile-staff/src/db/repositories/tasksRepository.ts`, `apps/mobile-staff/src/lib/sync/worker.ts`, `apps/mobile-staff/src/app/(tabs)/schedule.tsx`, `packages/api-client/src/mobile-contract.ts`, `services/backend/mobile/types.go`

---

## Review

### Correct

- **All REQ-IDs covered.** Every requirement from `CONTEXT.md` (REQ-BE01–REQ-BE09, REQ-UI01–REQ-UI07, REQ-SYNC01–REQ-SYNC02, REQ-TEST01–REQ-TEST04) maps to at least one task in the plan.
- **HIGH severity risks in scope are addressed in Wave 1.**
  - Shift overlap → W1-T3 (`CreateShift` overlap check).
  - Overtime non-compliance → W1-T3 (weekly hours guard).
  - Coverage gaps / swap approvals → correctly deferred to Phase 07 per non-goals.
- **Monthly grid is feasible without a calendar library.** Custom `7×6` grid + `startOfMonth`/`addDays`/`isSameDay` helpers is a proven pattern; no external dependency needed.
- **Existing codebase patterns are followed.** tRPC `createTypeOnlyResolver`, WatermelonDB repository cache+write pattern, sync worker payload parser branches, and `ScreenHeader`/`EmptyState` usage all match prior phases.

---

### Blocker

#### 1. Overtime calculation misses multi-day shifts spanning week boundaries
**Location:** W1-T3 (overtime check SQL)  
**Issue:** The query filters by `starts_at >= $3 AND starts_at < $4` (week bounds). A shift starting Sunday 20:00 and ending Monday 08:00 has 8 hours in the new week, but because `starts_at` is in the *previous* week, those 8 hours are **not counted** toward the new week's total. This undercounts hours and allows overtime violations.  
**Fix:** Use an overlap predicate so any shift whose interval intersects the week is counted: `starts_at < $week_end AND ends_at > $week_start`. Sum `LEAST(ends_at, $week_end) - GREATEST(starts_at, $week_start)` per shift, or at minimum include shifts that overlap the week boundary.

#### 2. Hardcoded 48h limit contradicts REQ-BE06
**Location:** W1-T3  
**Issue:** `CONTEXT.md` REQ-BE06 states the limit must be "configurable per tenant." The plan hardcodes `> 48` with no tenant config table, env var, or column.  
**Fix:** Add `max_weekly_hours INTEGER DEFAULT 48` to `tenants` table (or a new `tenant_shift_settings` table) and read it in `CreateShift`. If out of scope for this phase, explicitly document the deviation in the plan notes.

#### 3. Clock-in/out endpoints are not idempotent
**Location:** W1-T5  
**Issue:** `clock-in` requires `status IN ('scheduled','confirmed')`. If a network retry or sync replay sends a second `clock-in` after the first succeeded, the shift is now `in_progress`, so the second request returns 422. The sync worker (`W2-T9`) will mark the item as failed after retries, leaving local state inconsistent.  
**Fix:** Make `clock-in` idempotent — if `status = 'in_progress'` and an attendance row already exists with `clock_in_at` set, return 200 with the existing record (no-op). Same for `clock-out` when `status = 'completed'`.

#### 4. WatermelonDB schema v4 bump lacks migration step
**Location:** W2-T1  
**Issue:** WatermelonDB requires explicit migration steps for schema version bumps. Bumping `version: 3 → 4` without a `addTable('shifts')` migration step will crash on existing installs with "migrations needed" error. The plan only says "bump version" and mentions testing on a physical device as mitigation — that is not a fix.  
**Fix:** Add a migration step object in `schema.ts` (WatermelonDB `schemaMigrations`) or use the `migrations` API. The plan's modified files must include `apps/mobile-staff/src/db/migrations.ts` (or equivalent).

---

### Note

#### 5. `schedule.tsx` rewrite drops existing today's appointments/tasks view without preserving it
**Location:** W2-T7 (Modified Files)  
**Issue:** The current `schedule.tsx` shows today's appointments and tasks from `schedule_events`. The plan says "Replace schedule_events view with weekly FlatList + monthly grid toggle" (`~-60 / +220`). This removes the existing schedule functionality entirely. If shifts are a *new* domain, staff still need to see appointments/tasks.  
**Recommendation:** Either (a) keep the existing today view as a sub-tab or section within the new schedule screen, or (b) explicitly confirm that appointments/tasks are being superseded by shifts. Add `schedule_events` preservation to the plan or document the intentional removal.

#### 6. No RBAC permission definition for `PermShiftCreate`
**Location:** W1-T3  
**Issue:** The plan references `RBAC PermShiftCreate` but does not list any file modification to create or register this permission. If it does not exist in the OpenFGA model or RBAC registry, the endpoint will fail authorization.  
**Recommendation:** Add a task to register `shift:create` in the RBAC/OpenFGA permission model, or confirm it already exists.

#### 7. No validation for `department_id` existence or staff-department membership
**Location:** W1-T3  
**Issue:** `shifts` table includes `department_id`, but `CreateShift` does not validate that the department exists or that the staff member belongs to it. This allows scheduling a nurse in a department they are not assigned to.  
**Recommendation:** Add a ` departmentExists ` check (or FK constraint) and optionally a staff-department membership check. If out of scope, note the gap.

#### 8. No time-bound validation on clock-in/out
**Location:** W1-T5  
**Issue:** A staff member can clock in for a shift that started yesterday or clock out 3 days later with no validation. This creates audit and payroll accuracy issues.  
**Recommendation:** Add a reasonable-time guard (e.g., clock-in allowed only within ±15 min of `starts_at`, clock-out within ±15 min of `ends_at`), or explicitly defer to a later phase.

#### 9. Risk table contains false risk about `OVERLAPS` operator
**Location:** Risks table  
**Issue:** "`OVERLAPS` operator not supported by PG 16 / CloudNativePG" is incorrect. PostgreSQL has supported `OVERLAPS` since at least PG 9; PG 16 definitely supports it. The mitigation (explicit range check) is harmless but the risk itself is unfounded and adds unnecessary concern.  
**Recommendation:** Remove or rephrase this risk.

#### 10. Multi-day shift dot indicator in monthly grid is unspecified
**Location:** W2-T6 (`MonthlyGrid`)  
**Issue:** The plan says "Dot indicator per shift day (max 3 colored dots by type)" but does not specify how a single shift spanning multiple days (e.g., night shift 19:00–07:00) is represented. Does it get one dot on the start day, or dots on both days?  
**Recommendation:** Specify the dot rule: dot placed on the calendar day that contains `starts_at`, or split dots across days if the shift crosses midnight.

#### 11. Missing model registration in `staffDbModels`
**Location:** Modified files list omits `apps/mobile-staff/src/db/models.ts`  
**Issue:** Adding a `shifts` table to WatermelonDB requires a corresponding `ShiftModel extends Model` and registration in `staffDbModels`. The plan does not list `models.ts` as modified.  
**Recommendation:** Add `apps/mobile-staff/src/db/models.ts` to Modified Files with `+10` lines.

#### 12. Test gaps
**Location:** Wave 3  
**Issue:** The following edge cases have no planned tests:
- Cancelled shift does not block overlap (only `scheduled`/`confirmed`/`in_progress` are checked — test needed to prove `cancelled` is excluded).
- Shift exactly spanning a week boundary (Sunday→Monday) and its overtime calculation.
- Clock-in idempotency / retry after success.
- Clock-out when attendance row is missing (data inconsistency handling).
- `startOfWeek` behavior with locale differences (India typically Monday-start, but `Date.getDay()` is Sunday-start).

**Recommendation:** Add at least one boundary-spanning overtime test and one cancelled-shift overlap test to `api_shifts_test.go`. Add a date-helper unit test for `startOfWeek` with Monday-start expectation.

---

## Summary

| # | Item | Severity | Status |
|---|------|----------|--------|
| 1 | Overtime week-boundary undercount | **Blocker** | Must fix before Wave 1 execution |
| 2 | Hardcoded 48h vs tenant-configurable | **Blocker** | Must fix or document explicit deviation |
| 3 | Clock-in/out not idempotent | **Blocker** | Must fix before Wave 2 sync worker works reliably |
| 4 | WatermelonDB v4 bump without migration | **Blocker** | Must add migration step before mobile release |
| 5 | `schedule.tsx` drops existing today view | Note | Clarify intent or preserve existing view |
| 6 | Missing RBAC permission definition | Note | Add registration task or confirm pre-exists |
| 7 | No department validation | Note | Add FK or membership check, or document gap |
| 8 | No clock time-bound validation | Note | Add guard or defer explicitly |
| 9 | False `OVERLAPS` risk | Note | Remove from risk table |
| 10 | Multi-day shift dot rule unspecified | Note | Add to `MonthlyGrid` spec |
| 11 | Missing `models.ts` modification | Note | Add `ShiftModel` + `staffDbModels` update |
| 12 | Boundary + idempotency test gaps | Note | Expand Wave 3 test list |
