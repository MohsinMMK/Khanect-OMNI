# Implementation Plan — Phase 06: Mobile Staff Shifts

## Goal
Implement backend shift scheduling with overlap/overtime guards, staff mobile calendar (weekly list + monthly grid), and clock-in/out with offline sync queue support.

---

## REQ-ID Traceability Table

| REQ-ID | Requirement | Wave | File(s) |
|--------|-------------|------|---------|
| REQ-BE01 | `shifts` table schema | 1 | `services/backend/mobile/migrations/006_shifts_and_attendance.up.sql` |
| REQ-BE02 | `POST /mobile/shifts` with overlap check | 1 | `services/backend/mobile/api_shifts.go` |
| REQ-BE03 | `GET /mobile/shifts` date-range list | 1 | `services/backend/mobile/api_shifts.go` |
| REQ-BE04 | `PATCH /mobile/shifts/:id/clock-in` | 1 | `services/backend/mobile/api_shifts.go` |
| REQ-BE05 | `PATCH /mobile/shifts/:id/clock-out` | 1 | `services/backend/mobile/api_shifts.go` |
| REQ-BE06 | Overtime guard (>48h/week) | 1 | `services/backend/mobile/api_shifts.go` |
| REQ-BE07 | `shift_attendance` table | 1 | `services/backend/mobile/migrations/006_shifts_and_attendance.up.sql` |
| REQ-BE08 | Backend migration | 1 | `services/backend/mobile/migrations/006_shifts_and_attendance.*.sql` |
| REQ-BE09 | Backend overlap/overtime tests | 3 | `services/backend/mobile/api_shifts_test.go` |
| REQ-UI01 | Weekly shift list (FlatList) | 2 | `apps/mobile-staff/src/app/(tabs)/schedule.tsx` |
| REQ-UI02 | Monthly calendar grid (custom View) | 2 | `apps/mobile-staff/src/app/(tabs)/schedule.tsx` |
| REQ-UI03 | Shift card with color-coded type | 2 | `apps/mobile-staff/src/components/shift/ShiftCard.tsx` |
| REQ-UI04 | Clock-in/out buttons | 2 | `apps/mobile-staff/src/components/shift/ShiftCard.tsx` |
| REQ-UI05 | Overtime warning badges | 2 | `apps/mobile-staff/src/components/shift/ShiftCard.tsx`, `apps/mobile-staff/src/lib/shift/overtime.ts` |
| REQ-UI06 | Empty state | 2 | `apps/mobile-staff/src/app/(tabs)/schedule.tsx` |
| REQ-UI07 | Pull-to-refresh | 2 | `apps/mobile-staff/src/app/(tabs)/schedule.tsx` |
| REQ-SYNC01 | WatermelonDB `shifts` table (schema v4) | 2 | `apps/mobile-staff/src/db/schema.ts` |
| REQ-SYNC02 | Offline clock-in/out sync queue | 2 | `apps/mobile-staff/src/lib/sync/worker.ts` |
| REQ-TEST01 | Backend overlap tests | 3 | `services/backend/mobile/api_shifts_test.go` |
| REQ-TEST02 | Backend overtime tests | 3 | `services/backend/mobile/api_shifts_test.go` |
| REQ-TEST03 | Mobile shift calendar tests | 3 | `apps/mobile-staff/src/components/shift/__tests__/ShiftCard.test.tsx` |
| REQ-TEST04 | Mobile clock-in/out tests | 3 | `apps/mobile-staff/src/components/shift/__tests__/ShiftCard.test.tsx` |

---

## File List

### New Files

| File | Est. Lines | Purpose |
|------|------------|---------|
| `services/backend/mobile/migrations/006_shifts_and_attendance.up.sql` | 45 | `shifts` + `shift_attendance` tables, indexes, RLS |
| `services/backend/mobile/migrations/006_shifts_and_attendance.down.sql` | 10 | Drop tables |
| `services/backend/mobile/api_shifts.go` | 220 | CreateShift, ListShifts, ClockIn, ClockOut + overlap/overtime guards |
| `services/backend/mobile/api_shifts_test.go` | 280 | Unit tests for overlap (409), overtime (422), clock-in/out |
| `packages/api-client/src/schemas/shift.ts` | 50 | Zod schemas: Shift, ShiftListResponse, CreateShiftInput, ClockInResponse, ClockOutResponse |
| `apps/mobile-staff/src/components/shift/ShiftCard.tsx` | 90 | Color-coded shift card with type, time, department, status badge, clock buttons |
| `apps/mobile-staff/src/components/shift/MonthlyGrid.tsx` | 100 | Custom 7×6 grid with dots per shift day, tap to select |
| `apps/mobile-staff/src/lib/shift/overtime.ts` | 25 | Weekly hours sum, badge threshold logic (yellow >40h, red >48h) |
| `apps/mobile-staff/src/lib/shift/date.ts` | 30 | `startOfWeek`, `startOfMonth`, `addDays`, `isSameDay`, `weekRange` helpers |
| `apps/mobile-staff/src/components/shift/__tests__/ShiftCard.test.tsx` | 80 | Clock-in/out button rendering, overtime badge logic |

### Modified Files

| File | Est. Lines Changed | Purpose |
|------|-------------------|---------|
| `services/backend/mobile/types.go` | +60 | `Shift`, `ShiftStatus`, `ShiftType`, `CreateShiftRequest`, `ShiftListResponse`, `ClockInResponse`, `ClockOutResponse` |
| `packages/api-client/src/mobile-contract.ts` | +80 | Add `shifts` router under `mobile` with list/create/clockIn/clockOut procedures |
| `packages/api-client/src/index.ts` | +5 | Export shift types |
| `apps/mobile-staff/src/db/schema.ts` | +25 | Add `shifts` table to schema v4 (bump version) |
| `apps/mobile-staff/src/lib/data-layer/runtime.ts` | +25 | Inject `listShifts`, `clockIn`, `clockOut` into runtime |
| `apps/mobile-staff/src/lib/sync/worker.ts` | +60 | Parse `shift` sync payloads, call `clockIn`/`clockOut` trpc, upsert local shift |
| `apps/mobile-staff/src/app/(tabs)/schedule.tsx` | ~-60 / +220 | Replace schedule_events view with weekly FlatList + monthly grid toggle |
| `apps/mobile-staff/src/db/index.ts` | +40 | `upsertShift`, `listShifts`, `getShiftById` WatermelonDB ops |

### Deleted Files

None.

---

## Wave Breakdown

### Wave 1: Backend Schema + Shifts Endpoints + Guards
**Goal**: All backend CRUD + business rule enforcement ready before any UI work.

#### Tasks

1. **W1-T1**: Create additive migration `006_shifts_and_attendance`
   - File: `services/backend/mobile/migrations/006_shifts_and_attendance.up.sql`
   - Changes: `shifts` table (`id`, `tenant_id`, `staff_id`, `department_id`, `shift_type`, `starts_at`, `ends_at`, `status`, `created_by`, `created_at`, `updated_at`); `shift_attendance` (`id`, `shift_id`, `staff_id`, `clock_in_at`, `clock_out_at`, `source`); indexes on `tenant_id + staff_id + starts_at`, `tenant_id + staff_id + status`; RLS policies using `app.current_tenant`
   - Acceptance: `encore run` applies migration without error; `\dt` shows new tables

2. **W1-T2**: Add shift types to `services/backend/mobile/types.go`
   - File: `services/backend/mobile/types.go`
   - Changes: `ShiftStatus` enum (`scheduled`, `confirmed`, `in_progress`, `completed`, `cancelled`); `ShiftType` enum (`day`, `night`, `on_call`); `Shift` struct; `CreateShiftRequest`; `ShiftListResponse`; `ClockInResponse`; `ClockOutResponse`
   - Acceptance: `go build ./services/backend/mobile` passes

3. **W1-T3**: Implement `api_shifts.go` — CreateShift with overlap + overtime guards
   - File: `services/backend/mobile/api_shifts.go`
   - Changes:
     - `POST /mobile/shifts` — validate `starts_at < ends_at`, `shift_type` in enum, `RBAC PermShiftCreate`
     - Overlap check: `SELECT 1 FROM shifts WHERE staff_id = $1 AND tenant_id = $2 AND status IN ('scheduled','confirmed','in_progress') AND (starts_at, ends_at) OVERLAPS ($3, $4) LIMIT 1`. Return 409 if row found.
     - Overtime check: `SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (ends_at - starts_at))/3600),0) FROM shifts WHERE staff_id = $1 AND tenant_id = $2 AND status IN ('scheduled','confirmed','in_progress') AND starts_at >= $3 AND starts_at < $4` where `$3/$4` = week bounds of new shift. Reject if `currentWeekHours + newShiftHours > 48` with 422.
     - Insert shift, return `ShiftResponse`
   - Acceptance: Encore compiles; fake DB tests can assert overlap query text contains `OVERLAPS`

4. **W1-T4**: Implement `api_shifts.go` — ListShifts
   - File: `services/backend/mobile/api_shifts.go`
   - Changes: `GET /mobile/shifts?from=ISO&to=ISO` — query `staff_id = auth user`, `tenant_id`, `starts_at` within range, order by `starts_at ASC`. Return `ShiftListResponse`.
   - Acceptance: Returns empty list when no shifts; filters by date range

5. **W1-T5**: Implement `api_shifts.go` — ClockIn / ClockOut
   - File: `services/backend/mobile/api_shifts.go`
   - Changes:
     - `PATCH /mobile/shifts/:id/clock-in` — verify shift belongs to staff+tenant, `status` must be `scheduled` or `confirmed`, update to `in_progress`, insert `shift_attendance` row with `clock_in_at = NOW()`, `source = 'mobile'`
     - `PATCH /mobile/shifts/:id/clock-out` — verify `status = in_progress`, update to `completed`, set `clock_out_at` on attendance row
   - Acceptance: Clock-in on wrong status returns 422; clock-out without clock-in returns 404/422

6. **W1-T6**: Wire tRPC contract schemas + router
   - File: `packages/api-client/src/schemas/shift.ts`, `packages/api-client/src/mobile-contract.ts`
   - Changes: Define Zod schemas for all shift request/response shapes; add `shifts` router with `list` (query), `create` (mutation), `clockIn` (mutation), `clockOut` (mutation) procedures using `createTypeOnlyResolver`
   - Acceptance: `pnpm --filter @khanect/api-client typecheck` passes

#### Wave 1 Success Criteria
- `encore check --tests` compiles
- `encore run` bootstraps with migration 006 applied
- Manual `curl` to `POST /mobile/shifts` with overlapping times returns 409
- Manual `curl` creating shift that exceeds 48h/week returns 422
- tRPC contract typechecks in `packages/api-client`

---

### Wave 2: Mobile Calendar UI + Shift Cards + Clock-In/Out
**Goal**: Staff can view weekly/monthly shift calendar, see color-coded cards, and clock in/out with offline queue support.

#### Dependencies
- Wave 1 complete (backend endpoints deployed or at least compilable)

#### Tasks

7. **W2-T1**: Bump WatermelonDB schema to v4 with `shifts` table
   - File: `apps/mobile-staff/src/db/schema.ts`
   - Changes: Add `shifts` table columns: `remote_id`, `tenant_id`, `staff_id`, `department_id`, `shift_type`, `starts_at`, `ends_at`, `status`, `created_by`, `created_at_iso`, `updated_at_iso`; bump `version: 3` → `version: 4`
   - Acceptance: App launches without migration crash; `db.get('shifts').query()` works

8. **W2-T2**: Add shift DB helpers
   - File: `apps/mobile-staff/src/db/index.ts`
   - Changes: `upsertShift(raw)`, `listShifts(staffId, from, to)`, `getShiftById(id)` — mirror existing task/patient helper patterns
   - Acceptance: Helpers return typed shift records from WatermelonDB

9. **W2-T3**: Add shift date helpers
   - File: `apps/mobile-staff/src/lib/shift/date.ts`
   - Changes: `startOfWeek(date)`, `startOfMonth(date)`, `addDays(date, n)`, `isSameDay(a, b)`, `weekRange(date): {from, to}` — pure functions, no deps
   - Acceptance: Unit-testable; `startOfWeek(new Date('2026-05-08'))` returns Monday

10. **W2-T4**: Add overtime badge logic
    - File: `apps/mobile-staff/src/lib/shift/overtime.ts`
    - Changes: `calculateWeeklyHours(shifts: Shift[], anchorDate): number`; `getOvertimeBadge(hours): 'none' | 'warning' | 'danger'` where warning >40h, danger >48h
    - Acceptance: Returns correct badge for edge cases (exactly 40h, 48h)

11. **W2-T5**: Implement `ShiftCard` component
    - File: `apps/mobile-staff/src/components/shift/ShiftCard.tsx`
    - Changes:
      - Props: `shift`, `onClockIn`, `onClockOut`, `weeklyHours`
      - Left border color: `day` → `border-blue-500`, `night` → `border-purple-500`, `on-call` → `border-green-500`
      - Show time range, department, status badge
      - Clock-in button when `status === 'scheduled' || status === 'confirmed'`
      - Clock-out button when `status === 'in_progress'`
      - Overtime badge if weeklyHours >40h
    - Acceptance: Renders in story/test; buttons call callbacks with shift ID

12. **W2-T6**: Implement `MonthlyGrid` component
    - File: `apps/mobile-staff/src/components/shift/MonthlyGrid.tsx`
    - Changes:
      - 7-column custom grid (42 cells = 6 weeks)
      - Fill leading/trailing days from prev/next month (greyed)
      - Dot indicator per shift day (max 3 colored dots by type)
      - Tap day → callback `onSelectDay(date)`
      - Today highlight circle
    - Acceptance: Renders May 2026 correctly; tap fires callback with correct date

13. **W2-T7**: Rewrite `schedule.tsx` with weekly list + monthly grid
    - File: `apps/mobile-staff/src/app/(tabs)/schedule.tsx`
    - Changes:
      - State: `view: 'week' | 'month'`, `anchor: Date`, `selectedDay: Date | null`
      - Weekly view: `FlatList` with `SectionList` or grouped `FlatList` by day header; render `ShiftCard` per shift
      - Monthly view: render `MonthlyGrid`; tapping day switches to weekly view filtered to that day
      - `useShiftsQuery` hook (or direct tRPC) to fetch shifts for current week/month range
      - Pull-to-refresh via `RefreshControl`
      - `EmptyState` when no shifts
      - `ScreenHeader` persona="staff" title="My Shifts"
      - Navigation arrows for prev/next week/month
    - Acceptance: FlatList scrolls; monthly grid shows dots; pull-to-refresh calls refetch

14. **W2-T8**: Wire runtime shift methods
    - File: `apps/mobile-staff/src/lib/data-layer/runtime.ts`
    - Changes: Add `listShifts`, `clockIn`, `clockOut` to `createMobileStaffRuntime` — call `mobileStaffTrpcClient.mobile.shifts.*`
    - Acceptance: `pnpm --filter @khanect/mobile-staff typecheck` passes

15. **W2-T9**: Extend sync worker for offline clock-in/out
    - File: `apps/mobile-staff/src/lib/sync/worker.ts`
    - Changes:
      - Add `parseShiftClockInPayload` and `parseShiftClockOutPayload` functions
      - In `processQueueItem`: branch on `entityType === 'shift' && operation === 'clock_in'` / `'clock_out'`
      - Call `deps.trpcClient.mobile.shifts.clockIn.mutate` / `clockOut.mutate`
      - On success, upsert returned shift into local DB via `deps.upsertShift`
      - Add `invalidateShiftQueries` callback (optional)
    - Acceptance: Worker compiles; queue item for shift clock-in reaches correct branch

#### Wave 2 Success Criteria
- Mobile app typechecks (`tsc --noEmit`)
- Mobile app lints clean (`eslint`)
- Schedule tab renders weekly list with shift cards
- Monthly grid shows shift dots
- Clock-in/out buttons visible at correct statuses
- WatermelonDB stores shifts locally

---

### Wave 3: Tests + Final Validation
**Goal**: All new backend and mobile code covered; verification gate passed.

#### Dependencies
- Wave 1 and Wave 2 complete

#### Tasks

16. **W3-T1**: Backend overlap tests
    - File: `services/backend/mobile/api_shifts_test.go`
    - Changes:
      - `TestCreateShift_Overlap_Returns409` — fakeDB returns 1 row on overlap SELECT → assert `errs.Conflict` (or custom 409)
      - `TestCreateShift_NoOverlap_Returns200` — fakeDB returns no rows → assert shift created
    - Acceptance: `go test ./services/backend/mobile -run TestCreateShift_Overlap` passes

17. **W3-T2**: Backend overtime tests
    - File: `services/backend/mobile/api_shifts_test.go`
    - Changes:
      - `TestCreateShift_Exceeds48h_Returns422` — fakeDB returns 45h existing + 4h new = 49h → assert `errs.InvalidArgument`
      - `TestCreateShift_Under48h_Returns200` — fakeDB returns 40h existing + 4h new = 44h → assert created
      - `TestCreateShift_Exactly48h_Returns200` — edge case
    - Acceptance: All overtime tests pass

18. **W3-T3**: Backend clock-in/out tests
    - File: `services/backend/mobile/api_shifts_test.go`
    - Changes:
      - `TestClockIn_Success` — status `scheduled` → `in_progress`, attendance row inserted
      - `TestClockIn_WrongStatus_Returns422` — status `completed` → 422
      - `TestClockOut_Success` — status `in_progress` → `completed`, attendance updated
      - `TestClockOut_NotClockedIn_Returns422`
    - Acceptance: All clock tests pass

19. **W3-T4**: Mobile `ShiftCard` tests
    - File: `apps/mobile-staff/src/components/shift/__tests__/ShiftCard.test.tsx`
    - Changes:
      - Render with `status = 'scheduled'` → clock-in button visible, clock-out absent
      - Render with `status = 'in_progress'` → clock-out button visible
      - Render with `weeklyHours = 42` → yellow warning badge present
      - Render with `weeklyHours = 50` → red danger badge present
      - Tap clock-in → `onClockIn` called with shift ID
    - Acceptance: `pnpm --filter @khanect/mobile-staff test` passes

20. **W3-T5**: Mobile schedule screen integration test (smoke)
    - File: `apps/mobile-staff/src/app/(tabs)/__tests__/schedule.test.tsx` (new or existing)
    - Changes: Mock tRPC returns 2 shifts; assert `FlatList` renders 2 items; toggle monthly view, assert grid has 42 cells
    - Acceptance: Test passes

21. **W3-T6**: Full verification gate
    - Run:
      ```bash
      cd services/backend && encore check --tests
      cd apps/mobile-staff && pnpm typecheck
      cd apps/mobile-staff && pnpm lint
      cd apps/mobile-staff && pnpm test
      ```
    - Acceptance: All commands exit 0

#### Wave 3 Success Criteria
- `encore test ./services/backend/mobile` passes (all shift tests)
- Mobile unit tests pass
- Mobile typecheck and lint pass
- `git diff --stat` shows only planned files

---

## Test Strategy

| Layer | Approach | Files |
|-------|----------|-------|
| Backend | Fake query executor (existing pattern) — inject `fakeQueryExecutor` into `Service`, assert SQL text and error codes | `services/backend/mobile/api_shifts_test.go` |
| Mobile components | React Native Testing Library — render cards, fire press events, assert button visibility and badge text | `apps/mobile-staff/src/components/shift/__tests__/*.test.tsx` |
| Mobile screen | Smoke render with mocked tRPC — assert list items, view toggle | `apps/mobile-staff/src/app/(tabs)/__tests__/schedule.test.tsx` |
| Mobile sync worker | Unit test payload parsers (`parseShiftClockInPayload`) | Add to existing worker test file or new `worker.shift.test.ts` |

---

## Rollback Plan

1. **Migration rollback**: `006_shifts_and_attendance.down.sql` drops both tables. If deployment fails, run `encore db reset mobile` in dev or apply down migration manually in production.
2. **Schema rollback**: WatermelonDB v4 → v3 requires app uninstall/reinstall (destructive). Mitigation: test schema migration on dev build before release.
3. **Code rollback**: Revert commits affecting:
   - `services/backend/mobile/api_shifts.go`
   - `services/backend/mobile/types.go`
   - `packages/api-client/src/mobile-contract.ts`
   - `apps/mobile-staff/src/app/(tabs)/schedule.tsx`
   - Mobile shift components can be left in tree (unused) if reverted to old schedule screen.
4. **Feature flag** (optional): Gate shift UI behind `ENABLE_SHIFTS` env var; if backend not ready, fall back to existing `schedule_events` list.

---

## DAG Dependency Graph (Text)

```
W1-T1 (migration)
   |
   v
W1-T2 (types) ---------> W1-T3 (api create + guards)
   |                          |
   |                          v
   |                     W1-T4 (api list)
   |                          |
   |                          v
   |                     W1-T5 (api clock)
   |                          |
   |                          v
   +--------------------> W1-T6 (trpc contract)
                              |
                              v
W2-T1 (schema v4) <----------+
   |                          |
   v                          |
W2-T2 (db helpers)           |
   |                          |
W2-T3 (date helpers)         |
   |                          |
W2-T4 (overtime logic)       |
   |                          |
W2-T5 (ShiftCard)            |
   |                          |
W2-T6 (MonthlyGrid)          |
   |                          |
W2-T7 (schedule.tsx) <-------+
   |                          |
W2-T8 (runtime wiring)       |
   |                          |
W2-T9 (sync worker) <--------+
   |
   v
W3-T1..T6 (tests + validation)
```

**Critical path**: W1-T1 → W1-T2 → W1-T3 → W1-T6 → W2-T7 → W3-T6

---

## Risks

| Risk | Mitigation |
|------|------------|
| WatermelonDB schema bump v3→v4 crashes on existing installs | Validate with `npm run ios --configuration Release` on physical device before merging; document destructive migration in release notes |
| `OVERLAPS` operator not supported by PG 16 / CloudNativePG | Use explicit `starts_at < $new_end AND ends_at > $new_start` instead of `OVERLAPS` if needed |
| Overtime calculation across DST boundary | Store UTC, compute week bounds in UTC, convert to local only for display |
| Mobile `FlatList` performance with >100 shifts | Use `getItemLayout` and `initialNumToRender={10}`; pagination not needed for weekly view |
| tRPC contract mismatch between backend and mobile | Regenerate `mobile-contract.ts` after each backend API change; typecheck both packages in CI |
| Clock-in/out race condition (double tap) | Disable button on press; sync worker dedup via `entity_id` + `operation` unique constraint on sync_queue |

---

## Notes for Executor

- Do NOT add swap requests, coverage gaps, payroll, or handoff notes.
- Use Phosphor icons only (`@phosphor-icons/react` on web, `@phosphor-icons/react-native` on mobile).
- Follow existing `ScreenHeader`, `EmptyState`, `Card` patterns from `apps/mobile-staff/src/components/`.
- All backend errors must use SafeMessage pattern (`errs.Error` with public message, no internal details).
- Tenant isolation: every shift query must include `tenant_id = $tenantID` and RLS policy.
- Clock-in/out offline: queue item payload = `{ shift_id }`; server re-validates state on replay.
