# Phase 32: Mobile Data Alignment — Context

## Phase Goal
Migrate the two mobile apps (`mobile-patient` and `mobile-staff`) from their current direct-tRPC + local-API-layer data access pattern to consuming `@khanect/data-layer` hooks and contracts consistently, eliminating duplicated type definitions, normalizers, and API calls.

## Requirement
- ALIGN-01: Shared data access aligns web and mobile clients

## Current State

### Data Layer (`packages/data-layer/`)
- `DataLayerRuntime` interface with 11 domain namespaces: tenant, ai, schedule, patients, staff, billing, compliance, documents, statistics, fulfillment, facilities
- `createMobileRuntime()` factory exists — only **schedule** and **tenant** domains actually wired; all others return stubs (empty arrays, zeros)
- Shared TanStack Query hooks for every domain
- Valibot contracts for all 11 domains (read-focused)

### Patient App (`apps/mobile-patient/`)
- `lib/api.ts`: ~254 lines, hand-rolled types + tRPC calls for: schedule, clinical summary, billing summary, compliance, notifications
- `lib/data-layer/runtime.ts`: calls `createMobileRuntime()` but only schedule wired
- Only `useScheduleWindowQuery` hook actually consumed
- **WatermelonDB initialized but bypassed** — `appointmentRepository` and `syncQueue` use AsyncStorage (JSON serialization), not WatermelonDB queries
- Sync queue with retry logic, optimistic updates, entity ID replacement
- Test coverage: 2 files / 6 tests

### Staff App (`apps/mobile-staff/`)
- `lib/api.ts`: ~543 lines, hand-rolled types + tRPC calls for: tasks, patients, wards, barcode scan, alerts, schedule events
- `lib/data-layer/runtime.ts`: calls `createMobileRuntime()` but only schedule wired
- Only `useScheduleWindowQuery` hook actually consumed
- **Properly uses WatermelonDB** with model classes, hydrate-from-DB pattern, 4 tables: tasks, alerts, schedule_events, sync_queue
- Sync workers with retry/telemetry, conflict resolution
- **BUG: `api.ts` line 180** — `setCachedPatient` calls itself (recursive, infinite loop risk)
- Test coverage: 4 files / 35 tests

### Contract Mismatches
- **Billing:** Mobile calls `billingSummary` (returns invoices+payments) but data-layer has `list() => BillingRecord[]`
- **Compliance:** Similar mismatch between mobile summary endpoint and data-layer list contract
- **Staff-specific domains:** tasks, wards, alerts, barcode scan have NO contracts in data-layer

### Storage Layer Asymmetry
- Patient app: AsyncStorage-based repositories (WatermelonDB bypassed)
- Staff app: Proper WatermelonDB with model classes and in-memory cache hydration
- Both have purpose-built sync queues with retry, backoff, optimistic updates

## Decisions

### D-01: Runtime Wiring — Wire Contract-Matching Domains + Explicit Stubs
Wire 6 domains where contracts AND tRPC endpoints align: schedule (already done), patients, staff, billing, compliance, tenant. Keep explicit stubs for domains with no mobile backend usage: documents, statistics, fulfillment, facilities, ai.

**Why:** Both apps still primarily use direct tRPC via `api.ts`, not data-layer hooks (only `useScheduleWindowQuery` consumed). Wiring contract-matching domains provides real value. Billing and compliance contracts need shape alignment first (summary vs list endpoints). Stubs return empty data — safe, no runtime errors.

### D-02: Offline Sync — Keep Both Layers (WatermelonDB + TanStack Query)
WatermelonDB/AsyncStorage owns durable offline writes (sync queue, conflict resolution, optimistic entities). TanStack Query owns online read cache (deduplication, background refetch). Wire sync-flush events to trigger TQ cache invalidation.

**Why:** Hospital environment in Hyderabad — connectivity unreliable. Offline writes that survive app restarts are non-negotiable for patient safety. TQ persistence plugins persist read cache only, not write-ahead/mutation queues. Both apps have battle-tested sync infrastructure. Key integration point: sync flush → TQ invalidation (bounded, well-understood pattern).

### D-03: Missing Contracts — Add Tasks, Wards, Alerts; Skip Barcode Scan
Create Valibot schemas, hooks, and runtime interface entries for tasks, wards, and alerts in `@khanect/data-layer`. Barcode scan stays as thin tRPC wrapper in staff `api.ts`.

**Why:** Tasks, wards, alerts are standard CRUD/query patterns matching existing namespaces. Barcode scan is a device-triggered mutation (camera → patient lookup) with no list/filter/paginate pattern — sole mutation-only namespace would be an awkward fit in `DataLayerRuntime`. Covers ~100 of 136 lines of hand-rolled types. Scan's 36 lines are small maintenance cost.

### D-04: Legacy API Removal — Domain-by-Domain
Migrate one domain at a time: wire data-layer → update call sites → delete `api.ts` section → verify. Schedule already done as proof.

**Why:** Thin test coverage (6 + 35 tests) makes clean break too risky. Domain-by-domain gives incremental verification. Staff `api.ts` has types imported by DB repository files (`alertsRepository.ts`, `scheduleRepository.ts`, `tasksRepository.ts`) — move types to data-layer contracts first per domain pass. Fix recursive bug at `api.ts:180` during patient domain migration.

**Migration order suggestion:**
1. patients (both apps use, contracts exist)
2. billing (patient app, needs contract shape alignment)
3. compliance (patient app, needs contract shape alignment)
4. tasks (staff app, new contract)
5. wards (staff app, new contract)
6. alerts (staff app, new contract)
7. clinical summary / notifications (patient app, may need new contracts)

## Dependencies
- Phase 25 (complete): `@khanect/data-layer` with `createMobileRuntime`
- Phase 31 (planned): Mutation contracts in data-layer — Phase 32 benefits from shared write schemas
- Phase 30 (in progress): No direct dependency

## Out of Scope
- Barcode scan migration (stays as direct tRPC in staff app)
- Unifying patient app AsyncStorage vs staff app WatermelonDB storage backends
- Push notification registration (device-specific, not data-domain)
- New mobile screens or features
