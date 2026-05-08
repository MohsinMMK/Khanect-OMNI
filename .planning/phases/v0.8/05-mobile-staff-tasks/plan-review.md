## Review — Phase 05: Mobile Staff Tasks (plan.md)

**Reviewer:** Disciplined review subagent  
**Date:** 2026-05-08  
**Scope:** plan.md against CONTEXT.md and existing codebase  

---

### Correct

- **REQ-ID coverage:** All 23 REQ-IDs from CONTEXT.md appear in the traceability table (BE01–BE08, UI01–UI08, SYNC01–SYNC03, TEST01–TEST04). No REQ-ID is missing.
- **Wave 1 backend-first ordering:** Schema migration, API hardening, and sync policy changes are sequenced before UI work. This correctly addresses HIGH severity risks #1 (race conditions), #2 (offline sync conflicts), and #3 (audit trail gaps) before any board rendering.
- **Migration design:** `005_task_race_columns.up.sql` adds only nullable columns + `version INTEGER DEFAULT 1`. Down migration drops them. Purely additive; safe to roll back.
- **Tap-to-move Kanban architecture:** Horizontal `ScrollView` with 3 column `FlatList`s is feasible with existing React Native primitives and does not require a drag-and-drop library.
- **FlatList virtualization:** The plan correctly leverages `FlatList` per column, which handles long task lists via virtualization.
- **Empty states:** REQ-UI08 is explicitly assigned to `KanbanBoard.tsx`.
- **Data-layer / api-client schema updates:** The dependency chain (backend → api-client → data-layer → normalizer) is correctly ordered in the DAG (W1-T4 → W1-T5).
- **Rollback plan:** Includes code revert, DB down-migration, and WatermelonDB version note. Acceptable for pilot scope.

---

### Fixed (issues found and requiring correction)

#### 1. Silent requirement swap: swipe gestures → long-press
**Location:** CONTEXT.md REQ-UI03 vs plan.md REQ-UI03 traceability + W2-T1 + Risks table  
**Evidence:**
- CONTEXT.md REQ-UI03: *"Swipe right on card → 'Start' (pending → in_progress); swipe left → 'Complete' (in_progress → completed)"*
- Plan.md REQ-UI03: mapped to *"Long-press menu for quick status changes (Start/Complete)"*
- `apps/mobile-staff/package.json` does **not** list `react-native-gesture-handler`, but **does** list `react-native-reanimated` at `4.3.0`.
- Plan.md Risk #3: *"Long-press menu instead of swipe may feel slower than drag-and-drop"* and *"swipe deferred to v0.9 if RNGH added"*.

**Issue:** The plan unilaterally replaces a stated requirement with a fallback without formally moving it to Non-Goals or updating CONTEXT.md. Reanimated 4 is already installed; its gesture API could implement swipe without adding a new dependency. The plan’s justification (*"RNGH not installed"*) is factually true but incomplete because Reanimated 4’s gesture API is available.

**Resolution needed:** Either
- (a) implement swipe with Reanimated 4 gestures since it is already a dependency, or
- (b) formally move swipe gestures to Non-Goals, update REQ-UI03 in CONTEXT.md, and update TEST02 description from "swipe gestures" to "long-press gestures".

#### 2. Backend race-condition tests deferred to Wave 3
**Location:** Wave breakdown, W3-T1  
**Evidence:**
- Plan.md Wave 1 theme: *"Address HIGH severity risks (race conditions, audit gaps, sync conflicts) before any UI work."*
- REQ-BE08 (*Backend tests for race condition prevention*) is placed in **Wave 3**, after all UI work.

**Issue:** For safety-critical backend changes (version locking, `completed_by`, `claimed_by`), the tests validating correctness should run before UI code depends on those contracts. A bug in the 409/version logic would only be caught after the Kanban UI is built.

**Resolution needed:** Move REQ-BE08 (backend race tests) to **Wave 1**, immediately after W1-T3 (backend API hardening). Acceptance for Wave 1 should include `encore test ./mobile` green.

#### 3. `UpdateTask` with `status=completed` does not set `completed_by`
**Location:** W1-T3, api.go analysis  
**Evidence:**
- CONTEXT.md REQ-BE02: *"Update `CompleteTask` endpoint to set `completed_by = current_user`"* — scoped only to `CompleteTask`.
- Current `api.go` `UpdateTask` already handles `status=completed` (sets `completed_at`).
- Plan.md W1-T3 describes `CompleteTask` setting `completed_by` but does **not** specify that `UpdateTask` with `status=completed` must also set `completed_by`.

**Issue:** There are two ways to complete a task: `POST /tasks/:id/complete` and `POST /tasks/:id/update` with `status=completed`. If only `CompleteTask` writes `completed_by`, the audit trail has a gap. The mobile app currently uses `mobile.tasks.update.mutate({ status: 'completed' })` (see `api.ts` line 151 and `worker.ts` line 284).

**Resolution needed:** In W1-T3, explicitly state that `UpdateTask` must set `completed_by = userID` and increment `version` whenever `req.Status == TaskStatusCompleted`.

#### 4. `Cancelled` tasks have no column in the Kanban board
**Location:** W2-T3, CONTEXT.md TaskStatus enum  
**Evidence:**
- `types.go` defines `TaskStatusCancelled`.
- Plan.md Kanban board has exactly 3 columns: Pending, In Progress, Completed.
- No mention of how `cancelled` tasks are handled.

**Issue:** Cancelled tasks will either (a) fail to render, (b) require a hidden filter, or (c) appear in an unexpected column. This is an unhandled edge case.

**Resolution needed:** Add a line to W2-T3 or W2-T4 specifying that `cancelled` tasks are filtered out at the query layer (e.g., `status: ['pending', 'in_progress', 'completed']` in the list input) or placed in a separate hidden/archive section.

#### 5. Kanban data-fetching strategy is underspecified
**Location:** W2-T4  
**Evidence:**
- Current `tasks.tsx` calls `useTasksListQuery(runtime, input)` where `input` can filter by single `status`.
- Plan.md says: *"Use `useTasksListQuery` with `status` filter when non-all selected; client-side filter for urgent."*
- Kanban board needs tasks across **all three statuses simultaneously** to populate columns.

**Issue:** The plan does not specify whether:
- `useTasksListQuery` will be called once with **no status filter** (fetch all tasks) and then client-side grouped, or
- Three parallel queries are issued, or
- The data-layer hook needs to be extended to accept `status: ['pending', 'in_progress', 'completed']` array.

The current `mobileTasksListInputSchema` in `packages/api-client/src/schemas.ts` supports `status: z.array(taskStatusSchema).optional()`, so an array filter is already possible. The plan should explicitly state this.

**Resolution needed:** In W2-T4, specify that the Kanban board fetches with `status: ['pending', 'in_progress', 'completed']` (or no status filter) and groups client-side; individual filter tabs (`pending`, `in_progress`) pass a single-status array.

#### 6. Encore transaction pattern is uncertain
**Location:** W1-T3, Risks table  
**Evidence:**
- Plan.md W1-T3: *"wrap update in transaction with `SELECT ... FOR UPDATE`"*
- Risks table: *"Backend `SELECT FOR UPDATE` without explicit tx boundary in Encore — Use `s.db.Exec` inside tx if Encore supports it; otherwise document as known limitation and simulate with version check in UPDATE `WHERE version=$v`"*.

**Issue:** The plan author is unsure whether Encore supports `Begin()` / transactions. Encore **does** support `s.db.Begin()` / `Commit()` / `Rollback()`. However, for optimistic locking, `UPDATE ... WHERE version = $v RETURNING *` is simpler, race-free, and requires no transaction. The plan should commit to one pattern rather than hedge.

**Resolution needed:** Replace `SELECT FOR UPDATE` + tx with a single `UPDATE ... SET ..., version = version + 1 WHERE id = $1 AND tenant_id = $2 AND version = $3 RETURNING *`. If `RowsAffected == 0`, return 409. This is more robust and avoids transaction boilerplate.

#### 7. `RefreshControl` placement in horizontal ScrollView + FlatLists
**Location:** W2-T3  
**Evidence:**
- Plan.md: *"Pull-to-refresh via `RefreshControl` on the outer ScrollView (or column FlatLists)."*

**Issue:** `RefreshControl` on a horizontal `ScrollView` with nested vertical `FlatList`s can behave unpredictably on Android. The gesture may be intercepted by the horizontal scroll. React Native docs recommend placing `RefreshControl` on the vertical scrolling container (the `FlatList`), not the horizontal parent.

**Resolution needed:** Specify that `RefreshControl` is attached to **each column `FlatList`** (or to a single vertical `FlatList` if the layout is restructured), not the outer horizontal `ScrollView`.

---

### Blocker

#### B1. `version` column name in WatermelonDB
**Location:** W1-T5, `apps/mobile-staff/src/db/schema.ts`  
**Evidence:**
- WatermelonDB uses internal columns: `_status`, `_changed`, `__version` (with double underscore).
- The plan adds a user column named `version` (single underscore, no prefix).

**Risk:** While `version` is not an exact reserved word, WatermelonDB’s sync engine and adapters may treat columns prefixed with `_` or `__` specially. A plain `version` column is likely safe, but the plan provides no verification.

**Mitigation:** Rename the local DB column to `lock_version` or `task_version` to eliminate any ambiguity with WatermelonDB internals. Update `parseTask`/`writeTaskRaw` accordingly. This is a 2-minute change that removes a latent migration risk.

---

### Notes

1. **Reanimated 4 gesture API availability:** `react-native-reanimated@4.3.0` is present. If the team wants swipe gestures without adding RNGH, Reanimated’s `GestureDetector` + `Gesture.Pan()` or `Gesture.Swipe()` is viable. The plan’s blanket *"Do not use Reanimated gestures"* is overly conservative.

2. **Bottom sheet component availability:** The plan mentions using `react-native` Modal or `@khanect/shared` bottom sheet. No `@khanect/shared` bottom sheet was found in the existing file tree during review. The implementer should verify its existence or default to RN `Modal` with `animationType="slide"`.

3. **Task count badge staleness:** The plan notes count badges may stale after optimistic update and relies on `tasksKeys.all` invalidation. This is acceptable but the implementer should ensure `useTasksListQuery` re-fetches after optimistic mutations, not just on explicit `refetch()`.

4. **Test file naming mismatch:** REQ-TEST02 in CONTEXT.md says *"Component tests for swipe gestures"*, but the plan creates `TaskCard.test.tsx` testing long-press. If swipe is formally deferred, update CONTEXT.md REQ-TEST02 to match.

5. **Migration numbering:** Existing migrations are `001`–`004`. `005` is correct and sequential. ✅

6. **Column header count badge + empty state interaction:** If a column is empty, the count badge shows `0` and the empty state renders. This is acceptable UX; no conflict.

7. **Query invalidation after board move:** The current `tasks.tsx` calls `refetch()` after `handleStatusUpdate`. The Kanban board will use optimistic updates via `updateTaskStatusOptimistic`. The plan says *"Invalidate `tasksKeys.all` after `updateTaskStatusOptimistic`"* — verify that the data-layer hook `useTasksListQuery` actually respects this invalidation key.

8. **Sync worker `StaffSyncWorkerDeps` interface change:** The plan updates `worker.ts` to pass `version` and `assigned_to` but does not list updating the `StaffSyncWorkerDeps` type definition as a separate file change. Since `worker.ts` contains the interface, it is implicitly covered, but the est. lines (+35) should account for the `trpcClient.mobile.tasks.update.mutate` signature change.

---

## Summary

| Category | Count |
|----------|-------|
| Correct | 8 |
| Fixed (needs plan update) | 7 |
| Blocker | 1 |
| Note | 8 |

**Verdict:** The plan is structurally sound and covers all requirements, but it contains one silent requirement deviation (swipe→long-press), one safety sequencing issue (backend tests in Wave 3), one audit gap (`completed_by` in `UpdateTask`), and one potential WatermelonDB column name risk. Address the 7 Fixed items and the 1 Blocker before execution begins.
