# Progress

## Status
In Progress — Phase 05: Mobile Staff Tasks (Wave 1.7 complete)

## Tasks
- [x] Wave 1.1: Database migration for task race columns
  - [x] services/backend/mobile/migrations/005_task_race_columns.up.sql
  - [x] services/backend/mobile/migrations/005_task_race_columns.down.sql
- [x] Wave 1.2: Backend types update
  - [x] services/backend/mobile/types.go — Task +4 fields, UpdateTaskRequest +LockVersion
- [x] Wave 1.3: Backend API hardening
  - [x] getTaskByID — selects completed_by, claimed_by, claimed_at, lock_version
  - [x] UpdateTask — optimistic locking with lock_version, claimed_by on pending→in_progress, completed_by on status=completed
  - [x] CompleteTask — sets completed_by, increments lock_version
  - [x] Returns errs.FailedPrecondition on version mismatch
- [x] Wave 1.4: Shared schema updates for task audit fields
  - [x] packages/api-client/src/mobile-contract.ts — mobileTaskSchema +4 fields
  - [x] packages/api-client/src/schemas.ts — mobileTaskUpdateInputSchema +lock_version
  - [x] packages/data-layer/src/contracts/tasks.ts — TaskSchema +4 fields
  - [x] Typecheck verified (data-layer ✅, api-client ✅)
- [x] Wave 1.5: Mobile normalizer + local DB schema updates
  - [x] apps/mobile-staff/src/lib/trpc/task-normalizer.ts — pass through new fields
  - [x] apps/mobile-staff/src/db/schema.ts — bump version 2→3, add 4 columns
  - [x] apps/mobile-staff/src/db/repositories/tasksRepository.ts — parse/write new fields
- [x] Wave 1.6: Sync conflict policy + worker + API mutations
  - [x] apps/mobile-staff/src/lib/sync/conflictPolicy.ts — resolveAssignmentDrift
  - [x] apps/mobile-staff/src/lib/sync/worker.ts — drift check, lock_version in payload
  - [x] apps/mobile-staff/src/lib/api.ts — pass lock_version + assigned_to in calls/sync queue
  - [x] Typecheck verified (mobile-staff ✅)
- [x] Wave 1.7: Backend tests for race condition prevention
  - [x] TestUpdateTask_SetsClaimedBy — claimed_by populated on pending→in_progress
  - [x] TestCompleteTask_SetsCompletedBy — completed_by populated on completion
  - [x] TestUpdateTask_RaceCondition_409 — stale lock_version returns FailedPrecondition
  - [x] encore check --tests ✅

## Files Changed
- services/backend/mobile/migrations/005_task_race_columns.up.sql
- services/backend/mobile/migrations/005_task_race_columns.down.sql
- services/backend/mobile/types.go
- services/backend/mobile/api.go
- services/backend/mobile/api_test.go
- packages/api-client/src/mobile-contract.ts
- packages/api-client/src/schemas.ts
- packages/data-layer/src/contracts/tasks.ts
- apps/mobile-staff/src/lib/trpc/task-normalizer.ts
- apps/mobile-staff/src/db/schema.ts
- apps/mobile-staff/src/db/repositories/tasksRepository.ts
- apps/mobile-staff/src/lib/sync/conflictPolicy.ts
- apps/mobile-staff/src/lib/sync/worker.ts
- apps/mobile-staff/src/lib/api.ts
- progress.md

## Commits
- 389b9661 feat(v0.8): phase 05 wave 1.5-1.6 — mobile sync + local DB updates for task locking
- 69ec7342 feat(v0.8): phase 05 wave 1.1-1.3+1.7 — backend task race prevention + audit fields

## Notes
- Backend race prevention fully implemented with optimistic locking (lock_version).
- All Wave 1 tasks complete. Next: Wave 2 — Kanban board UI components.
