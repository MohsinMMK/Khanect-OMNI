# Progress

## Status
In Progress — Phase 05: Mobile Staff Tasks (Wave 1.6 complete)

## Tasks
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

## Files Changed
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

## Notes
- Commit: 389b9661
- Next: Wave 2.1 — TaskCard component with priority borders + swipe gestures
