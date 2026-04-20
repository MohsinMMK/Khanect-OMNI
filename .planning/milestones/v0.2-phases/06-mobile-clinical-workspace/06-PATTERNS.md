# Phase 6: Mobile Clinical Workspace - Pattern Map

**Mapped:** 2026-04-15
**Files analyzed:** 18
**Analogs found:** 16 / 18

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `apps/mobile-staff/src/app/patient/[id].tsx` | component | request-response | `apps/mobile-staff/src/app/patient/[id].tsx` (existing) | exact |
| `apps/mobile-staff/src/app/patient/[id]_vitals.tsx` | component | request-response | `apps/mobile-staff/src/app/patient/[id].tsx` | role-match |
| `apps/mobile-staff/src/app/patient/[id]_note.tsx` | component | request-response | `apps/mobile-staff/src/app/patient/[id].tsx` | role-match |
| `apps/mobile-staff/src/db/repositories/vitalsRepository.ts` | repository | CRUD | `apps/mobile-staff/src/db/repositories/tasksRepository.ts` | exact |
| `apps/mobile-staff/src/db/repositories/notesRepository.ts` | repository | CRUD | `apps/mobile-staff/src/db/repositories/tasksRepository.ts` | exact |
| `apps/mobile-staff/src/db/repositories/diagnosesRepository.ts` | repository | CRUD | `apps/mobile-staff/src/db/repositories/tasksRepository.ts` | exact |
| `apps/mobile-staff/src/db/repositories/medicationsRepository.ts` | repository | CRUD | `apps/mobile-staff/src/db/repositories/tasksRepository.ts` | exact |
| `apps/mobile-staff/src/lib/api.ts` | service | request-response | `apps/mobile-staff/src/lib/api.ts` (existing) | exact |
| `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts` | utility | transform | `apps/mobile-staff/src/lib/trpc/task-normalizer.ts` | exact |
| `apps/mobile-staff/src/lib/data-layer/runtime.ts` | runtime | request-response | `apps/mobile-staff/src/lib/data-layer/runtime.ts` (existing) | exact |
| `apps/mobile-staff/src/lib/sync/worker.ts` | service | event-driven | `apps/mobile-staff/src/lib/sync/worker.ts` (existing) | exact |
| `packages/data-layer/src/runtime/create-mobile-runtime.ts` | runtime | request-response | `packages/data-layer/src/runtime/create-mobile-runtime.ts` (existing) | exact |
| `services/backend/mobile/api.go` | controller | request-response | `services/backend/mobile/api.go` (existing) | exact |
| `services/backend/mobile/types.go` | model | N/A | `services/backend/mobile/types.go` (existing) | exact |
| `services/backend/mobile/service.go` | service | N/A | `services/backend/mobile/service.go` (existing) | exact |
| `apps/mobile-staff/src/db/repositories/index.ts` | config | N/A | `apps/mobile-staff/src/db/repositories/index.ts` (existing) | exact |
| `apps/mobile-staff/src/components/vitals/VitalsForm.tsx` | component | request-response | `apps/mobile-staff/src/app/patient/[id].tsx` | partial |
| `apps/mobile-staff/src/components/notes/NoteForm.tsx` | component | request-response | `apps/mobile-staff/src/app/patient/[id].tsx` | partial |

## Pattern Assignments

### `apps/mobile-staff/src/app/patient/[id].tsx` (component, request-response)

**Analog:** `apps/mobile-staff/src/app/patient/[id].tsx` (itself — extend existing)

**Imports pattern** (lines 1-9):
```typescript
import { View, Text, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useCallback, useState } from 'react';
import { usePatientDetailQuery } from '@khanect/data-layer';
import type { PatientDetail } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';

const runtime = createMobileStaffRuntime();
```

**Tab bar pattern** (lines 246-258):
```typescript
<View className="flex-row gap-2 px-6 pt-4 pb-2">
  {(['overview', 'appointments', 'tasks'] as const).map((tab) => (
    <TouchableOpacity
      key={tab}
      onPress={() => setActiveTab(tab)}
      className={`px-4 py-2 rounded-full ${activeTab === tab ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}
    >
      <Text className={activeTab === tab ? 'text-white font-medium capitalize' : 'text-gray-700 capitalize'}>
        {tab}
      </Text>
    </TouchableOpacity>
  ))}
</View>
```

**Suspense + fallback pattern** (lines 260-273):
```typescript
<Suspense
  fallback={
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator size="large" color="#2563eb" />
    </View>
  }
>
  <PatientChartContent
    patientId={patientId}
    activeTab={activeTab}
    onRefresh={onRefresh}
  />
</Suspense>
```

**Card styling pattern** (lines 51-83):
```typescript
<View className="bg-white p-6 rounded-2xl border border-gray-200 mb-4">
  {/* content */}
</View>
```

---

### `apps/mobile-staff/src/db/repositories/vitalsRepository.ts` (repository, CRUD)

**Analog:** `apps/mobile-staff/src/db/repositories/tasksRepository.ts`

**Imports pattern** (lines 1-4):
```typescript
import type { Task } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { TaskModel } from '../models';
import { asString, RawRecord, toTimestamp } from './utils';
```

**Core repository pattern** (lines 17-59):
```typescript
function parseTask(raw: RawRecord): Task | null {
  const id = asString(raw.id);
  const tenantId = asString(raw.tenant_id);
  // ... validate required fields
  if (!id || !tenantId || /* ... */) {
    return null;
  }
  return {
    id,
    tenant_id: tenantId,
    // ...
  };
}

function writeTaskRaw(raw: RawRecord, task: Task): void {
  raw.id = task.id;
  raw.tenant_id = task.tenant_id;
  // ...
}
```

**Cache + hydration pattern** (lines 61-86):
```typescript
const taskCache = new Map<string, Task>();
let hydrated = false;

async function hydrateCache(): Promise<void> {
  if (hydrated) return;
  hydrated = true;
  const database = getStaffDatabase();
  if (!database) return;
  try {
    const records = await database.get<TaskModel>('tasks').query().fetch();
    for (const record of records) {
      const task = parseTask(record._raw as RawRecord);
      if (task) taskCache.set(task.id, task);
    }
  } catch (error) {
    console.warn('Unable to hydrate task cache from WatermelonDB.', error);
  }
}
```

**Optimistic update pattern** (lines 168-190):
```typescript
export async function updateTaskStatusOptimistic(
  taskId: string,
  status: 'in_progress' | 'completed'
): Promise<Task | null> {
  await hydrateCache();
  const existing = taskCache.get(taskId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const optimisticTask: Task = {
    ...existing,
    status,
    completed_at: status === 'completed' ? now : existing.completed_at,
    updated_at: now,
  };

  taskCache.set(taskId, optimisticTask);
  await persistTasks([optimisticTask]);
  return optimisticTask;
}
```

---

### `apps/mobile-staff/src/db/repositories/notesRepository.ts` (repository, CRUD)

**Analog:** `apps/mobile-staff/src/db/repositories/tasksRepository.ts`

Same patterns as vitalsRepository — use `parse*` / `write*Raw` helpers, `Map` cache, `hydrateCache`, and `persist*` with `database.write()`.

---

### `apps/mobile-staff/src/db/repositories/diagnosesRepository.ts` (repository, CRUD)

**Analog:** `apps/mobile-staff/src/db/repositories/tasksRepository.ts`

Same patterns — read-only cache can skip optimistic updates but must still use `hydrateCache` + `persist*` for remote reconciliation.

---

### `apps/mobile-staff/src/db/repositories/medicationsRepository.ts` (repository, CRUD)

**Analog:** `apps/mobile-staff/src/db/repositories/tasksRepository.ts`

Same patterns — read-only cache with optional optimistic `markAdministered` if scope includes MOB-03.

---

### `apps/mobile-staff/src/lib/api.ts` (service, request-response)

**Analog:** `apps/mobile-staff/src/lib/api.ts` (itself — extend existing)

**Imports pattern** (lines 1-17):
```typescript
import type {
  MobileScanResult as RemoteScanResult,
  MobileScheduleTimelineEvent as RemoteScheduleEvent,
} from '@khanect/api-client';
import type { Task } from '@khanect/data-layer';
import { TokenError } from './auth/token';
import { mobileStaffTrpcClient } from './trpc/client';
import { normalizeTask } from './trpc/task-normalizer';
import {
  enqueueSyncItem,
  getTaskById,
  listScheduleEvents,
  updateTaskPriorityOptimistic,
  updateTaskStatusOptimistic,
  upsertScheduleEvents,
  upsertTask,
} from '../db';
```

**Offline mutation wrapper pattern** (lines 131-163):
```typescript
export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const optimisticTask = await updateTaskStatusOptimistic(taskId, status);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      status,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_status',
      payload: { id: taskId, status },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });

    if (optimisticTask) {
      return optimisticTask;
    }

    const cachedTask = await getTaskById(taskId);
    if (cachedTask) {
      return cachedTask;
    }

    throw error;
  }
}
```

---

### `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts` (utility, transform)

**Analog:** `apps/mobile-staff/src/lib/trpc/task-normalizer.ts`

**Core pattern** (lines 1-11):
```typescript
import type { MobileTask as RemoteTask } from '@khanect/api-client';
import type { Task } from '@khanect/data-layer';

export function normalizeTask(task: RemoteTask): Task {
  return {
    ...task,
    description: task.description ?? null,
    due_at: task.due_at ?? null,
    completed_at: task.completed_at ?? null,
  };
}
```

---

### `apps/mobile-staff/src/lib/data-layer/runtime.ts` (runtime, request-response)

**Analog:** `apps/mobile-staff/src/lib/data-layer/runtime.ts` (itself — extend existing)

**Runtime dep injection pattern** (lines 21-65):
```typescript
export function createMobileStaffRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'staff',

    // Schedule
    listEvents: (params) => mobileStaffTrpcClient.mobile.schedule.events.list.query(params),
    setEventStatus: (params) =>
      mobileStaffTrpcClient.mobile.schedule.events.setStatus.mutate({
        id: params.id,
        status: params.status as AppointmentStatus,
      }),

    // Patients
    listPatients: (params) => mobileStaffTrpcClient.mobile.patients.list.query(params),
    getPatientById: (params) => mobileStaffTrpcClient.mobile.patients.get.query(params),

    // Tasks
    listTasks: (params) =>
      mobileStaffTrpcClient.mobile.tasks.list.query({
        status: params.status ? [params.status as TaskStatus] : undefined,
        priority: params.priority ? [params.priority as TaskPriority] : undefined,
        limit: params.limit,
        offset: params.offset,
      }),

    // Wards
    listWards: (_params) => mobileStaffTrpcClient.mobile.wards.list.query({}),

    // Alerts
    listAlerts: async (params) => {
      const result = await mobileStaffTrpcClient.mobile.alerts.list.query({
        limit: params.limit,
      });
      return result as import('@khanect/data-layer').AlertsListResponse;
    },
  });
}
```

---

### `apps/mobile-staff/src/lib/sync/worker.ts` (service, event-driven)

**Analog:** `apps/mobile-staff/src/lib/sync/worker.ts` (itself — extend existing)

**Sync worker deps interface** (lines 55-85):
```typescript
interface StaffSyncWorkerDeps {
  listPendingSyncItems: (limit?: number) => Promise<SyncQueueItem[]>;
  markSyncItemProcessing: (id: string) => Promise<void>;
  markSyncItemCompleted: (id: string) => Promise<void>;
  markSyncItemFailed: (
    id: string,
    error: string,
    options?: { nextAttemptAt?: string | null; attempts?: number },
  ) => Promise<void>;
  upsertTask: (task: Task) => Promise<void>;
  trpcClient: {
    mobile: {
      tasks: {
        update: {
          mutate: (input: {
            id: string;
            status?: SyncableTaskStatus;
            priority?: SyncableTaskPriority;
          }) => Promise<{ data?: Task }>;
        };
      };
    };
  };
  logger: StaffSyncLogger;
  invalidateTaskQueries?: () => Promise<void>;
}
```

**Queue drain + retry pattern** (lines 312-350):
```typescript
export async function drainStaffSyncQueue(deps?: StaffSyncWorkerDeps): Promise<void> {
  const resolvedDeps = deps ?? (await getDefaultDeps());
  const pendingItems = await resolvedDeps.listPendingSyncItems(25);

  for (const item of pendingItems) {
    await resolvedDeps.markSyncItemProcessing(item.id);

    try {
      await processQueueItem(item, resolvedDeps);
      await resolvedDeps.markSyncItemCompleted(item.id);
    } catch (error) {
      const attempt = item.attempts + 1;
      const reachedLimit = attempt >= MAX_RETRY_ATTEMPTS;
      const retryInMs = reachedLimit ? undefined : calculateRetryDelayMs(attempt);
      const nextAttemptAt = retryInMs === undefined ? null : new Date(Date.now() + retryInMs).toISOString();

      await resolvedDeps.markSyncItemFailed(item.id, toErrorMessage(error), {
        attempts: attempt,
        nextAttemptAt,
      });
      // ... telemetry
    }
  }
}
```

---

### `packages/data-layer/src/runtime/create-mobile-runtime.ts` (runtime, request-response)

**Analog:** `packages/data-layer/src/runtime/create-mobile-runtime.ts` (itself — extend existing)

**MobileRuntimeDeps interface** (lines 140-171):
```typescript
export interface MobileRuntimeDeps {
  auth: { getUser: () => Promise<{ data: { user: { id: string; user_metadata?: Record<string, unknown> } | null } }> };
  getTenantId: () => Promise<string | null>;
  defaultRole: string;
  eventFilter?: (event: ScheduleEventRow) => boolean;

  listEvents: (params: { from: string; to: string; provider_id?: string; patient_id?: string }) => Promise<{ data: ScheduleEventRow[] }>;
  setEventStatus: (params: { id: string; status: string }) => Promise<SetStatusResult>;

  listPatients?: (params: { limit?: number; offset?: number; search?: string }) => Promise<MobilePatientListResult>;
  getPatientById?: (params: { id: string }) => Promise<MobilePatientDetailResult>;
  getBillingSummary?: (params: { id: string }) => Promise<MobileBillingSummaryResult>;
  getComplianceSummary?: (params: { patient_id: string }) => Promise<MobileComplianceSummaryResult>;
  listTasks?: (params: { status?: string; priority?: string; assigned_to?: string; limit?: number; offset?: number }) => Promise<MobileTaskListResult>;
  listWards?: (params: { limit?: number; offset?: number }) => Promise<MobileWardsListResult>;
  listAlerts?: (params: { severity?: string; limit?: number; offset?: number }) => Promise<MobileAlertsListResult>;
}
```

**Stub-to-implementation pattern** (lines 313-396):
```typescript
patients: {
  async list(input?): Promise<PatientListResult> {
    if (!deps.listPatients) {
      return { patients: [], pageInfo: emptyPageInfo() };
    }
    const result = await deps.listPatients({
      limit: (input as { limit?: number } | undefined)?.limit,
      offset: (input as { offset?: number } | undefined)?.offset,
      search: (input as { search?: string } | undefined)?.search,
    });
    return {
      patients: result.data.map(mapPatient),
      pageInfo: {
        limit: result.limit,
        offset: result.offset,
        total: result.total,
        hasMore: result.offset + result.data.length < result.total,
      },
    };
  },

  async getById(id: string): Promise<PatientDetail> {
    if (!deps.getPatientById) {
      return { id, first_name: '', last_name: '', created_at: new Date().toISOString() };
    }
    const result = await deps.getPatientById({ id });
    return mapPatientDetail(result.data);
  },

  async recordVital() {
    throw new Error('recordVital not supported on mobile runtime');
  },
  // ... other stubs
}
```

---

### `services/backend/mobile/api.go` (controller, request-response)

**Analog:** `services/backend/mobile/api.go` (itself — extend existing)

**RBAC + tenant validation pattern** (lines 20-60):
```go
func (s *Service) UpdateTask(ctx context.Context, id string, req *UpdateTaskRequest) (*TaskResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermTaskUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	// ...
}
```

**Audit logging pattern** (lines 97-99):
```go
task.UpdatedAt = now
s.auditLog(ctx, "TASK_UPDATED", "task", taskID, nil, task)
return &TaskResponse{Data: task}, nil
```

---

### `services/backend/mobile/types.go` (model)

**Analog:** `services/backend/mobile/types.go` (itself — extend existing)

**Type + enum pattern** (lines 9-59):
```go
type TaskStatus string

const (
	TaskStatusPending    TaskStatus = "pending"
	TaskStatusInProgress TaskStatus = "in_progress"
	TaskStatusCompleted  TaskStatus = "completed"
	TaskStatusCancelled  TaskStatus = "cancelled"
)

type Task struct {
	ID          uuid.UUID    `json:"id"`
	TenantID    uuid.UUID    `json:"tenant_id"`
	AssignedTo  uuid.UUID    `json:"assigned_to"`
	CreatedBy   uuid.UUID    `json:"created_by"`
	Title       string       `json:"title"`
	Description *string      `json:"description,omitempty"`
	Priority    TaskPriority `json:"priority"`
	Status      TaskStatus   `json:"status"`
	DueAt       *time.Time   `json:"due_at,omitempty"`
	CompletedAt *time.Time   `json:"completed_at,omitempty"`
	CreatedAt   time.Time    `json:"created_at"`
	UpdatedAt   time.Time    `json:"updated_at"`
}
```

---

### `apps/web-vite/app/lib/server/patients-data.ts` (reference for 24h edit window)

**Analog:** `apps/web-vite/app/lib/server/patients-data.ts`

**24h edit guard pattern** (lines 858-895):
```typescript
export async function updateTenantPatientClinicalNote({
  tenantId,
  patientId,
  id,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  id: string;
  data: { title: string; body: string };
  actorUserId?: string;
}): Promise<PatientClinicalNote> {
  const supabase = createSupabaseServiceClient();
  const { data: row, error } = await (supabase as any)
    .from("patient_clinical_notes")
    .select("id, recorded_at, author_id, author_name, note_type, title, body")
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .eq("patient_id", patientId)
    .single();

  if (error) {
    throw new Error(`Failed to fetch clinical note: ${(error as { message: string }).message}`);
  }

  const existing = row as any;
  if (existing.author_id !== actorUserId) {
    throw new Error("You can only edit notes that you authored.");
  }

  const recordedAt = new Date(existing.recorded_at).getTime();
  const now = Date.now();
  if (now - recordedAt >= 24 * 60 * 60 * 1000) {
    throw new Error("Notes can only be edited within 24 hours of creation.");
  }

  // ... update
}
```

---

## Shared Patterns

### WatermelonDB Repository Pattern
**Source:** `apps/mobile-staff/src/db/repositories/tasksRepository.ts`
**Apply to:** All new repository files (`vitalsRepository.ts`, `notesRepository.ts`, `diagnosesRepository.ts`, `medicationsRepository.ts`)

```typescript
import type { Task } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { TaskModel } from '../models';
import { asString, RawRecord, toTimestamp } from './utils';

const TASK_STATUSES: Task['status'][] = ['pending', 'in_progress', 'completed', 'cancelled'];

function normalizeStatus(value: string | undefined): Task['status'] {
  return TASK_STATUSES.includes(value as Task['status']) ? (value as Task['status']) : 'pending';
}

function parseTask(raw: RawRecord): Task | null {
  const id = asString(raw.id);
  // ...
  if (!id /* ... */) return null;
  return { id, /* ... */ };
}

function writeTaskRaw(raw: RawRecord, task: Task): void {
  raw.id = task.id;
  // ...
}

const taskCache = new Map<string, Task>();
let hydrated = false;

async function hydrateCache(): Promise<void> { /* ... */ }
async function persistTasks(tasks: Task[]): Promise<void> { /* database.write ... */ }
```

### Offline Mutation Wrapper Pattern
**Source:** `apps/mobile-staff/src/lib/api.ts` (lines 131-163)
**Apply to:** New API wrappers for vitals, notes, diagnoses, medications

1. Call optimistic repository update
2. Try tRPC mutation
3. On success: normalize + upsert to repository
4. On failure: `enqueueSyncItem` + return optimistic result

### Mobile Runtime Dep Injection
**Source:** `apps/mobile-staff/src/lib/data-layer/runtime.ts`
**Apply to:** `createMobileStaffRuntime` extension

Pass new tRPC client methods into `createMobileRuntime` so shared data-layer hooks work on mobile.

### RBAC + Tenant Guard (Go)
**Source:** `services/backend/mobile/api.go` (lines 20-60)
**Apply to:** All new Go endpoints (`RecordVital`, `AddClinicalNote`, `UpdateClinicalNote`, `ListDiagnoses`, `ListMedications`)

```go
tenantID, err := requireTenant(ctx)
userID := getUserID(ctx)
role := getRole(ctx)
checker := rbac.NewChecker()
if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
    return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
}
```

### 24h Edit Window Guard
**Source:** `apps/web-vite/app/lib/server/patients-data.ts` (lines 887-895)
**Apply to:** Go `UpdateClinicalNote` endpoint

```go
// After fetching existing note:
if existing.AuthorID != userID {
    return nil, &errs.Error{Code: errs.PermissionDenied, Message: "only author can edit"}
}
if time.Since(existing.CreatedAt) >= 24*time.Hour {
    return nil, &errs.Error{Code: errs.InvalidArgument, Message: "notes can only be edited within 24 hours"}
}
```

### Sync Worker Extension
**Source:** `apps/mobile-staff/src/lib/sync/worker.ts`
**Apply to:** `processQueueItem` + `StaffSyncWorkerDeps`

Add new `parse*SyncPayload` functions for `vital:create`, `note:create`, `note:update`, then branch in `processQueueItem`.
Add `invalidatePatientRecordQueries` to `StaffSyncWorkerDeps` and call it after successful clinical sync.

### Valibot Contract Pattern
**Source:** `packages/data-layer/src/contracts/patients.ts`
**Apply to:** Any new mobile-specific tRPC input/output schemas (should live in `packages/data-layer` or `packages/api-client`)

```typescript
import * as v from 'valibot'

export const CreatePatientVitalInputSchema = v.object({
  patientId: UuidSchema,
  temperatureC: v.optional(v.number()),
  // ...
})
```

### Test Pattern
**Source:** `packages/data-layer/src/__tests__/create-mobile-runtime.test.ts`
**Apply to:** `create-mobile-runtime.test.ts` extensions

```typescript
import { describe, it, expect, vi } from 'vitest'
const mockRecordVital = vi.fn().mockResolvedValue({ data: { id: '...', recordedAt: '...' } })
const runtime = createMobileRuntime(makeBaseDeps({ recordVital: mockRecordVital }))
```

**Source:** `apps/mobile-staff/src/lib/sync/__tests__/worker.test.ts`
**Apply to:** New sync worker tests for clinical entities

```typescript
import { describe, expect, it, vi } from 'vitest';
const deps = {
  listPendingSyncItems: vi.fn().mockResolvedValue([...]),
  markSyncItemProcessing: vi.fn(),
  markSyncItemCompleted: vi.fn(),
  markSyncItemFailed: vi.fn(),
  // ...
};
```

## No Analog Found

Files with no close match in the codebase (planner should use RESEARCH.md patterns instead):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `apps/mobile-staff/src/components/vitals/VitalsForm.tsx` | component | request-response | No reusable form component exists in mobile-staff; build from screen primitives |
| `apps/mobile-staff/src/components/notes/NoteForm.tsx` | component | request-response | No reusable form component exists in mobile-staff; build from screen primitives |

## Metadata

**Analog search scope:**
- `apps/mobile-staff/src/`
- `packages/data-layer/src/`
- `services/backend/mobile/`
- `apps/web-vite/app/lib/server/`

**Files scanned:** 25+
**Pattern extraction date:** 2026-04-15
