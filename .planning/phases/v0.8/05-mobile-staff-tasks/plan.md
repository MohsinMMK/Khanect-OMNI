# Implementation Plan — Phase 05: Mobile Staff Tasks

## Goal
Implement Kanban-style task board for `apps/mobile-staff` with tap-to-move, swipe/long-press quick actions, priority-colored cards, urgent filtering, backend optimistic locking (`version`, `completed_by`, `claimed_by`), and sync assignment-drift conflict resolution.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Wave | Files |
|--------|-------------|------|-------|
| REQ-BE01 | Add `completed_by`, `claimed_by`, `claimed_at`, `version` to `tasks` table | 1 | `services/backend/mobile/migrations/005_task_race_columns.{up,down}.sql` |
| REQ-BE02 | `CompleteTask` sets `completed_by = current_user` | 1 | `services/backend/mobile/api.go` |
| REQ-BE03 | `UpdateTask` uses `SELECT FOR UPDATE` + version check; returns 409 on mismatch | 1 | `services/backend/mobile/api.go` |
| REQ-BE04 | Increment `version` on every successful update | 1 | `services/backend/mobile/api.go` |
| REQ-BE05 | Set `claimed_by` when status transitions `pending` → `in_progress` | 1 | `services/backend/mobile/api.go` |
| REQ-BE06 | Task struct + response schemas include new fields | 1 | `services/backend/mobile/types.go`, `packages/api-client/src/schemas.ts`, `packages/data-layer/src/contracts/tasks.ts` |
| REQ-BE07 | Backend migration for new columns | 1 | `services/backend/mobile/migrations/005_task_race_columns.up.sql` |
| REQ-BE08 | Backend tests for race condition prevention | 3 | `services/backend/mobile/api_test.go` |
| REQ-UI01 | Kanban board with 3 columns (Pending, In Progress, Completed) | 2 | `apps/mobile-staff/src/components/tasks/KanbanBoard.tsx` |
| REQ-UI02 | Tap card → detail bottom sheet; tap status button → move column | 2 | `apps/mobile-staff/src/components/tasks/TaskDetailSheet.tsx`, `apps/mobile-staff/src/app/(tabs)/tasks.tsx` |
| REQ-UI03 | Long-press menu for quick status changes (Start/Complete) | 2 | `apps/mobile-staff/src/components/tasks/TaskCard.tsx` |
| REQ-UI04 | Enhanced task card: left priority border, title, description, due time, assignee badge | 2 | `apps/mobile-staff/src/components/tasks/TaskCard.tsx` |
| REQ-UI05 | Urgent filter tab; sectioned list with urgent first | 2 | `apps/mobile-staff/src/app/(tabs)/tasks.tsx` |
| REQ-UI06 | Column header with task count badge | 2 | `apps/mobile-staff/src/components/tasks/KanbanBoard.tsx` |
| REQ-UI07 | Pull-to-refresh on board | 2 | `apps/mobile-staff/src/app/(tabs)/tasks.tsx` |
| REQ-UI08 | Empty states for each column | 2 | `apps/mobile-staff/src/components/tasks/KanbanBoard.tsx` |
| REQ-SYNC01 | Conflict resolution checks `assigned_to` drift; aborts if changed | 1 | `apps/mobile-staff/src/lib/sync/conflictPolicy.ts` |
| REQ-SYNC02 | Sync queue payload includes `version`; server rejects stale | 1 | `apps/mobile-staff/src/lib/api.ts`, `apps/mobile-staff/src/lib/sync/worker.ts` |
| REQ-SYNC03 | Sync worker re-fetches full task before applying override | 1 | `apps/mobile-staff/src/lib/sync/worker.ts` |
| REQ-TEST01 | Component tests for Kanban board | 3 | `apps/mobile-staff/src/components/tasks/__tests__/KanbanBoard.test.tsx` |
| REQ-TEST02 | Component tests for swipe/long-press gestures | 3 | `apps/mobile-staff/src/components/tasks/__tests__/TaskCard.test.tsx` |
| REQ-TEST03 | Backend tests for version-based race prevention | 3 | `services/backend/mobile/api_test.go` |
| REQ-TEST04 | Sync conflict resolution tests for assignment drift | 3 | `apps/mobile-staff/src/lib/sync/__tests__/conflictPolicy.drift.test.ts` |

---

## Files to Modify

| File | Changes | Est. Lines |
|------|---------|------------|
| `services/backend/mobile/migrations/005_task_race_columns.up.sql` | New: add `completed_by`, `claimed_by`, `claimed_at`, `version` columns with defaults | 15 |
| `services/backend/mobile/migrations/005_task_race_columns.down.sql` | New: drop columns | 6 |
| `services/backend/mobile/types.go` | Add `CompletedBy`, `ClaimedBy`, `ClaimedAt`, `Version` to `Task`; add `Version` to `UpdateTaskRequest` | 18 |
| `services/backend/mobile/api.go` | `getTaskByID`: select new cols; `UpdateTask`: SELECT FOR UPDATE + version check + claimed_by write + version increment; `CompleteTask`: set completed_by + version increment | 55 |
| `packages/data-layer/src/contracts/tasks.ts` | Add `completed_by`, `claimed_by`, `claimed_at`, `version` to `TaskSchema` | 8 |
| `packages/api-client/src/schemas.ts` | Add new fields to `mobileTaskSchema`; add `version` to `mobileTaskUpdateInputSchema` | 12 |
| `apps/mobile-staff/src/lib/trpc/task-normalizer.ts` | Pass through new fields with null defaults | 8 |
| `apps/mobile-staff/src/db/schema.ts` | Bump schema version 2→3; add `completed_by`, `claimed_by`, `claimed_at`, `version` columns to tasks table | 12 |
| `apps/mobile-staff/src/db/repositories/tasksRepository.ts` | Update `parseTask` and `writeTaskRaw` for new fields; update `updateTaskStatusOptimistic` to set `claimed_by` on `pending→in_progress` | 25 |
| `apps/mobile-staff/src/lib/sync/conflictPolicy.ts` | Add `resolveAssignmentDrift` function; export `AssignmentDriftResult` | 22 |
| `apps/mobile-staff/src/lib/sync/worker.ts` | Include `version` and `assigned_to` in sync payload; call drift check before override; re-fetch full task on drift abort | 35 |
| `apps/mobile-staff/src/lib/api.ts` | Pass `version` in `updateTaskStatus` and `updateTaskPriority` calls; include `assigned_to` in sync queue payload | 12 |
| `apps/mobile-staff/src/app/(tabs)/tasks.tsx` | Replace flat list with Kanban board orchestration; add urgent filter; pull-to-refresh | 80 |

## New Files

| File | Purpose | Est. Lines |
|------|---------|------------|
| `apps/mobile-staff/src/components/tasks/KanbanBoard.tsx` | Horizontal ScrollView with 3 column FlatLists, headers with count badges, empty states | 120 |
| `apps/mobile-staff/src/components/tasks/TaskCard.tsx` | Card with left priority border (green/yellow/orange/red), title, description, due time, assignee badge, long-press action menu | 80 |
| `apps/mobile-staff/src/components/tasks/TaskDetailSheet.tsx` | Bottom sheet modal showing task details + status action buttons | 60 |
| `apps/mobile-staff/src/components/tasks/__tests__/KanbanBoard.test.tsx` | Test: renders 3 columns, tasks in correct column, count badges, empty states | 90 |
| `apps/mobile-staff/src/components/tasks/__tests__/TaskCard.test.tsx` | Test: priority border colors render, long-press menu opens, status buttons fire | 75 |
| `apps/mobile-staff/src/lib/sync/__tests__/conflictPolicy.drift.test.ts` | Test: assignment drift detection, abort vs proceed logic | 60 |

## Deleted Files

None.

---

## Wave Breakdown

### Wave 1: Backend Schema + API Fixes + Mobile Sync Updates
**Theme:** Address HIGH severity risks (race conditions, audit gaps, sync conflicts) before any UI work.

1. **W1-T1: Database migration** (`services/backend/mobile/migrations/005_task_race_columns.{up,down}.sql`)
   - Up: `ALTER TABLE tasks ADD COLUMN completed_by UUID, ADD COLUMN claimed_by UUID, ADD COLUMN claimed_at TIMESTAMPTZ, ADD COLUMN version INTEGER DEFAULT 1;`
   - Down: `ALTER TABLE tasks DROP COLUMN completed_by, DROP COLUMN claimed_by, DROP COLUMN claimed_at, DROP COLUMN version;`
   - Acceptance: `encore db migrate` applies cleanly; `\d tasks` shows new columns.

2. **W1-T2: Backend types update** (`services/backend/mobile/types.go`)
   - Add `CompletedBy *uuid.UUID`, `ClaimedBy *uuid.UUID`, `ClaimedAt *time.Time`, `Version int` to `Task` struct (JSON tags omitempty where nullable).
   - Add `Version *int` to `UpdateTaskRequest`.
   - Acceptance: `go build ./...` passes.

3. **W1-T3: Backend API hardening** (`services/backend/mobile/api.go`)
   - `getTaskByID`: select new columns; scan into Task struct.
   - `UpdateTask`: wrap update in transaction with `SELECT ... FOR UPDATE`; check `version` match (return 409 if mismatch); set `claimed_by = userID` and `claimed_at = now` on `pending→in_progress`; increment `version` on every update; return updated task.
   - `CompleteTask`: set `completed_by = userID` and increment `version`.
   - Acceptance: `encore test ./mobile` passes; manual `curl` with stale version returns 409.

4. **W1-T4: Shared schema updates** (`packages/data-layer/src/contracts/tasks.ts`, `packages/api-client/src/schemas.ts`)
   - Add `completed_by`, `claimed_by`, `claimed_at` as `OptionalNullableTextSchema`; add `version` as `v.optional(v.number())` in data-layer.
   - Mirror changes in api-client zod schemas; add `version: z.number().int().min(1).optional()` to `mobileTaskUpdateInputSchema`.
   - Acceptance: `pnpm nx run-many -t typecheck --projects=data-layer,api-client` passes.

5. **W1-T5: Mobile normalizer + local DB schema** (`apps/mobile-staff/src/lib/trpc/task-normalizer.ts`, `apps/mobile-staff/src/db/schema.ts`, `apps/mobile-staff/src/db/repositories/tasksRepository.ts`)
   - Normalizer: pass through new fields with `?? null` defaults.
   - WatermelonDB schema: bump version to 3; add `completed_by`, `claimed_by`, `claimed_at` (string, optional), `version` (number, optional).
   - Repository: parse/write new raw fields; in `updateTaskStatusOptimistic`, set `claimed_by = currentUserId` when `pending→in_progress`.
   - Acceptance: `pnpm --filter @khanect/mobile-staff run typecheck` passes.

6. **W1-T6: Sync conflict policy + worker** (`apps/mobile-staff/src/lib/sync/conflictPolicy.ts`, `apps/mobile-staff/src/lib/sync/worker.ts`, `apps/mobile-staff/src/lib/api.ts`)
   - `conflictPolicy.ts`: add `resolveAssignmentDrift(localAssignedTo, remoteAssignedTo)` → `{ action: 'proceed' | 'abort_and_refetch', reason }`.
   - `worker.ts`: in `reconcileTaskStatus`, after first mutate, compare `firstResult.data.assigned_to` with `localTask.assigned_to`; if drift → emit telemetry with `abort` action, skip override, call `deps.upsertTask(firstResult.data)`.
   - `api.ts`: include `version: existingTask.version` in mutate call; include `assigned_to: existingTask.assigned_to` in sync queue payload.
   - Acceptance: existing `worker.test.ts` and `worker.replay.test.ts` pass; new drift tests pass.

**Wave 1 success criteria:**
- `encore test ./mobile` green.
- `pnpm nx run-many -t typecheck --projects=mobile-staff,data-layer,api-client` green.
- Backend rejects concurrent update with wrong version (409).
- Sync worker detects assignment drift and aborts override.

---

### Wave 2: Kanban Board UI + Tap-to-Move + Task Cards
**Theme:** Build the board using existing React Native primitives (no drag-and-drop lib). Long-press menu instead of swipe (RNGH not installed).

1. **W2-T1: TaskCard component** (`apps/mobile-staff/src/components/tasks/TaskCard.tsx`)
   - Props: `task: Task`, `onPress: () => void`, `onLongPress: () => void`, `onStatusChange: (status) => void`.
   - Left border: `border-l-4` with colors — `low: border-green-500`, `medium: border-yellow-500`, `high: border-orange-500`, `urgent: border-red-500`.
   - Shows title (1 line), description (2 lines), due time (`formatDueTime`), assignee initials badge.
   - Long-press triggers action sheet: "Start", "Complete", "Cancel".
   - Acceptance: renders in isolation; border colors match priority; long-press fires `onLongPress`.

2. **W2-T2: TaskDetailSheet component** (`apps/mobile-staff/src/components/tasks/TaskDetailSheet.tsx`)
   - Bottom sheet modal (use `react-native` Modal or `@khanect/shared` bottom sheet if available).
   - Shows full task details + action buttons: "Mark In Progress", "Mark Completed".
   - Closes on backdrop tap.
   - Acceptance: opens/closes correctly; status button calls callback and closes.

3. **W2-T3: KanbanBoard component** (`apps/mobile-staff/src/components/tasks/KanbanBoard.tsx`)
   - Horizontal `ScrollView` with 3 columns (`pending`, `in_progress`, `completed`).
   - Each column: header with label + count badge + `FlatList` of `TaskCard`.
   - Tap card → open `TaskDetailSheet`. Tap status button in sheet → move to target column (optimistic update via `updateTaskStatus`).
   - Empty state per column: "No pending tasks" etc.
   - Pull-to-refresh via `RefreshControl` on the outer ScrollView (or column FlatLists).
   - Acceptance: tasks render in correct columns; count badges accurate; empty states show when column empty.

4. **W2-T4: Tasks screen orchestration** (`apps/mobile-staff/src/app/(tabs)/tasks.tsx`)
   - Replace current `TasksContent` flat list with `KanbanBoard`.
   - Keep filter tabs: `all`, `pending`, `in_progress`, `urgent`.
   - `urgent` filter: show only `priority === 'urgent'` across all columns (sectioned or filtered board).
   - Use `useTasksListQuery` with `status` filter when non-all selected; client-side filter for urgent.
   - Wire `updateTaskStatus` / `updateTaskPriority` from `lib/api.ts` for optimistic updates.
   - Acceptance: screen renders; filter tabs switch views; urgent filter shows only red-border cards.

**Wave 2 success criteria:**
- `pnpm --filter @khanect/mobile-staff run test:run` passes (existing tests).
- Board renders 3 columns with tasks in correct columns.
- Tap-to-move updates status optimistically and queues sync.
- Long-press menu triggers status changes.
- Urgent filter works.

---

### Wave 3: Tests + Final Validation
**Theme:** Verify race prevention, drift detection, and UI behavior.

1. **W3-T1: Backend race condition tests** (`services/backend/mobile/api_test.go`)
   - Test: concurrent `UpdateTask` calls with same version → one succeeds, one gets 409.
   - Test: `CompleteTask` sets `completed_by` correctly.
   - Test: `UpdateTask` with `pending→in_progress` sets `claimed_by`.
   - Acceptance: `encore test ./mobile` passes.

2. **W3-T2: Sync drift policy tests** (`apps/mobile-staff/src/lib/sync/__tests__/conflictPolicy.drift.test.ts`)
   - Test: `resolveAssignmentDrift` returns `abort` when `assigned_to` differs.
   - Test: returns `proceed` when `assigned_to` matches.
   - Acceptance: `pnpm --filter @khanect/mobile-staff run test:run` passes.

3. **W3-T3: Kanban component tests** (`apps/mobile-staff/src/components/tasks/__tests__/KanbanBoard.test.tsx`)
   - Test: renders 3 columns with correct headers.
   - Test: tasks appear in correct column based on status.
   - Test: count badge shows correct number.
   - Test: empty state renders when no tasks.
   - Acceptance: vitest passes.

4. **W3-T4: TaskCard gesture tests** (`apps/mobile-staff/src/components/tasks/__tests__/TaskCard.test.tsx`)
   - Test: priority border className contains correct color.
   - Test: long-press triggers `onLongPress`.
   - Test: tap triggers `onPress`.
   - Acceptance: vitest passes.

5. **W3-T5: Full validation** (run commands)
   - `pnpm nx run-many -t lint,typecheck,test,build --all` (or scoped to affected projects).
   - `pnpm --filter @khanect/mobile-staff run test:run`.
   - `encore test ./mobile`.
   - Acceptance: all green.

**Wave 3 success criteria:**
- All new tests pass.
- Full monorepo lint/typecheck/test green.
- `git diff --stat` shows only planned files.

---

## Test Strategy

| Layer | What | Where |
|-------|------|-------|
| Backend | Version race prevention, completed_by population, claimed_by population | `services/backend/mobile/api_test.go` |
| Backend | Migration idempotency (up/down/up) | `encore db migrate` manual |
| Sync | Assignment drift detection, version payload inclusion, abort telemetry | `apps/mobile-staff/src/lib/sync/__tests__/conflictPolicy.drift.test.ts`, `worker.replay.test.ts` additions |
| UI | Kanban column rendering, count badges, empty states, task placement | `apps/mobile-staff/src/components/tasks/__tests__/KanbanBoard.test.tsx` |
| UI | TaskCard priority borders, long-press menu, tap handling | `apps/mobile-staff/src/components/tasks/__tests__/TaskCard.test.tsx` |
| Integration | End-to-end optimistic update + sync queue | Manual / existing worker tests |

**Test patterns to follow:**
- Backend: existing `api_test.go` table-driven tests with `encore.dev/beta/errs` assertion.
- Mobile sync: existing vitest harness with mocked `StaffSyncWorkerDeps` (see `worker.replay.test.ts`).
- Mobile UI: `@testing-library/react-native` with `render`, `fireEvent.press`, `fireEvent.longPress`.

---

## Rollback Plan

1. **Code revert:** `git revert` the single Phase 05 commit (or `git checkout --` affected files if uncommitted).
2. **DB rollback:** Run `encore db migrate --down 1` against `mobile` service to apply `005_task_race_columns.down.sql`.
3. **WatermelonDB rollback:** Revert `apps/mobile-staff/src/db/schema.ts` to version 2. Existing local DBs with version 3 will not downgrade automatically; app reinstall clears local state (acceptable for pilot).
4. **Verification after rollback:** `encore test ./mobile` passes; mobile app compiles and tasks screen falls back to flat list (if reverting UI but keeping backend — partial revert supported).

---

## DAG Dependency Graph

```
W1-T1 (migration)
  |
  v
W1-T2 (backend types) --> W1-T3 (backend API)
  |
  v
W1-T4 (shared schemas) --> W1-T5 (mobile normalizer + DB schema)
  |                            |
  v                            v
W1-T6 (sync policy + worker) <-'
  |
  v
W2-T1 (TaskCard) --> W2-T2 (TaskDetailSheet)
  |                    |
  v                    v
W2-T3 (KanbanBoard) <-'
  |
  v
W2-T4 (Tasks screen)
  |
  v
W3-T1 (backend tests)     W3-T2 (sync drift tests)
  |                            |
  v                            v
W3-T3 (Kanban tests)      W3-T4 (TaskCard tests)
  |                            |
  +------------+---------------+
               |
               v
          W3-T5 (full validation)
```

**Critical path:** W1-T1 → W1-T2 → W1-T3 → W1-T4 → W1-T5 → W1-T6 → W2-T1 → W2-T3 → W2-T4 → W3-T5.

---

## Risks

| Risk | Mitigation in Plan |
|------|-------------------|
| WatermelonDB schema version bump (2→3) causes migration failure on dev devices | Acceptable for pilot; devs clear app storage. Document in PR. |
| Backend `SELECT FOR UPDATE` without explicit tx boundary in Encore | Use `s.db.Exec` inside tx if Encore supports it; otherwise document as known limitation and simulate with version check in UPDATE `WHERE version=$v`. |
| Long-press menu instead of swipe may feel slower than drag-and-drop | Document UX tradeoff in PR; swipe deferred to v0.9 if RNGH added. |
| `react-native-reanimated` v4 gesture API conflicts with assumed patterns | Do not use Reanimated gestures; use standard `TouchableOpacity` `onLongPress` to avoid API risk. |
| Mobile typecheck fails due to new nullable fields in Task type | Add `?? null` defaults in normalizer and repository parse layer; run typecheck after every schema change. |
| Column header count badge stale after optimistic update | Invalidate `tasksKeys.all` after `updateTaskStatusOptimistic` (already wired via query invalidation in `api.ts`). |

---

## Non-Goals (Confirmed)

- Task creation UI
- Drag-and-drop Kanban
- Push notification escalation
- Full SBAR handoff workflow
- Task reassignment UI
- Queue compaction cron
