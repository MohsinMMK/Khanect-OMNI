# Priority 4 Offline-First Kickoff (Phase 4 Start)

Date: 2026-03-02
Status: 100% complete (offline-first foundation deployed and validated)
Execution mode: parallel subagents (patient + staff)

## Scope Started

1. Establish WatermelonDB foundations in both mobile apps.
2. Move key mobile API flows to local-first behavior.
3. Add sync queue primitives for eventual background reconciliation.

## Implemented

### Mobile Patient

1. Added dependencies:
   - `@nozbe/watermelondb`
   - `@nozbe/with-observables`
2. Added DB foundation under `apps/mobile-patient/src/db/`:
   - `schema.ts`
   - `database.ts`
   - `appointmentRepository.ts`
   - `syncQueue.ts`
3. Updated `apps/mobile-patient/src/lib/api.ts`:
   - local-first `fetchScheduleEvents()`
   - optimistic `createScheduleEvent()` + enqueue sync fallback
4. Added reconciliation worker:
   - `apps/mobile-patient/src/lib/sync/worker.ts`
   - queue drain + retry/backoff
   - persisted reconciliation telemetry sink:
     - `apps/mobile-patient/src/lib/sync/reconciliationTelemetry.ts`
5. Added offline stores for remaining surfaces:
   - `apps/mobile-patient/src/db/contentRepository.ts`
   - wired `records` and `messages` tabs to offline repository reads
6. Expanded queue coverage beyond create-only:
   - added `setScheduleEventStatus()` optimistic write path in `apps/mobile-patient/src/lib/api.ts`
   - queue now supports `set_schedule_event_status`
   - worker replay supports create + status operations
7. Added patient replay tests:
   - `apps/mobile-patient/src/lib/sync/__tests__/worker.replay.test.ts`
   - validates network flap replay, max-attempt cap, and duplicate replay prevention
8. Added patient telemetry debug command helpers:
   - `runPatientReconciliationTelemetryCommand('inspect' | 'clear')` in `reconciliationTelemetry.ts`
   - covered by `apps/mobile-patient/src/lib/sync/reconciliationTelemetry.command.test.ts`

### Mobile Staff

1. Added dependencies:
   - `@nozbe/watermelondb`
   - `@nozbe/with-observables`
2. Added DB foundation under `apps/mobile-staff/src/db/`:
   - `schema.ts`
   - `models.ts`
   - `database.ts`
   - repositories for `tasks`, `alerts`, `schedule_events`, `sync_queue`
3. Updated `apps/mobile-staff/src/lib/api.ts`:
   - local-first `fetchTasks()`, `fetchAlerts()`, `fetchScheduleEvents()`
   - optimistic `updateTaskStatus()` + enqueue sync fallback
4. Added reconciliation worker + conflict policy:
   - `apps/mobile-staff/src/lib/sync/worker.ts`
   - `apps/mobile-staff/src/lib/sync/conflictPolicy.ts`
   - deterministic conflict resolution and retry/backoff handling
   - persisted reconciliation telemetry sink:
     - `apps/mobile-staff/src/lib/sync/reconciliationTelemetry.ts`
5. Extended offline coverage for remaining staff surfaces:
   - local-first caches for `fetchPatient()` and `fetchWards()` in `apps/mobile-staff/src/lib/api.ts`
6. Stabilized test environment:
   - Vitest startup now stable for `mobile-staff`
   - added worker unit tests under `src/lib/sync/__tests__/worker.test.ts`
7. Added offline replay network-flap tests:
   - `apps/mobile-staff/src/lib/sync/__tests__/worker.replay.test.ts`
   - verifies retry scheduling, replay on recovery, and max-attempt stop behavior
8. Expanded queue coverage beyond status-only:
   - added `updateTaskPriority()` optimistic write path in `apps/mobile-staff/src/lib/api.ts`
   - worker replay now supports `update_status` + `update_priority`
9. Added staff telemetry debug command helpers:
   - `runStaffReconciliationTelemetryCommand('inspect' | 'clear')` in `reconciliationTelemetry.ts`
   - covered by `apps/mobile-staff/src/lib/sync/__tests__/reconciliationTelemetry.command.test.ts`

## Verification

1. `corepack pnpm install` -> pass
2. `corepack pnpm --filter @khanect/mobile-patient test:run` -> pass (`6 passed`)
3. `corepack pnpm --filter @khanect/mobile-staff test:run` -> pass (`54 passed`)
4. `corepack pnpm --filter @khanect/mobile-patient typecheck` -> pass
5. `corepack pnpm --filter @khanect/mobile-staff typecheck` -> pass
6. `corepack pnpm --filter @khanect/api-client typecheck` -> pass

7. ~~Expand queue-backed write coverage for records/messages domain operations.~~
   - **Resolution (2026-03-02):** Cancelled. A comprehensive scan of both the `mobile-patient` and `mobile-staff` codebases, as well as the Encore backend services, confirms that the `records` and `messages/notifications` domains are currently **100% read-only**. Wait until write operations (such as record uploads or outbound messages) are officially introduced before creating queue fallback primitives for them.

_Priority 4 is now fully complete._
