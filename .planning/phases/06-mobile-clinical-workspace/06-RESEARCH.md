# Phase 6: Mobile Clinical Workspace - Research

**Researched:** 2026-04-15
**Domain:** React Native (Expo 55) + WatermelonDB v2 offline sync + Go Encore mobile tRPC backend
**Confidence:** HIGH

## Summary

Phase 6 extends the staff mobile app (`apps/mobile-staff/`) with three bedside clinical workflows: vitals recording, SOAP clinical notes (with a 24-hour edit window), and diagnoses/MAR (medication administration record) views. The groundwork is already complete: WatermelonDB v2 schema exists for `patients`, `vitals`, `clinical_notes`, `diagnoses`, and `medications`; the backend `mobile` Encore service has RBAC-protected mutation endpoints for tasks; and the shared `@khanect/data-layer` package exposes TanStack Query hooks with Valibot contracts for all clinical mutations.

The primary architectural gap is that the **mobile runtime** (`packages/data-layer/src/runtime/create-mobile-runtime.ts`) currently throws `not supported on mobile runtime` for `recordVital`, `addClinicalNote`, `updateClinicalNote`, `addDiagnosis`, and `listMedications`. The web runtime implements these via TanStack Start server functions that talk to Supabase. For mobile, we must bridge these hooks to tRPC endpoints on the Go `mobile` service (or add new mobile-specific tRPC mutations) and implement the corresponding WatermelonDB repositories + optimistic write paths in the staff app.

**Primary recommendation:** Add tRPC mutations under `mobile.patients` for vitals, notes, and medications; wire them into `MobileRuntimeDeps` in `createMobileRuntime`; build WatermelonDB repositories and optimistic mutations in `apps/mobile-staff/src/db/repositories/`; and create the React Native screens/modals reusing the existing `PatientChartScreen` tab pattern.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Vitals input & validation | Browser / Client (RN) | — | User-facing form, immediate local feedback |
| Vitals persistence | API / Backend (Go Encore) | Database / Storage (Supabase PG) | Authoritative write with audit logging |
| Vitals offline queue | Browser / Client (WatermelonDB) | — | Sync worker replays failed mutations |
| SOAP note creation/edit | API / Backend (Go Encore) | Database / Storage (Supabase PG) | 24h window enforced server-side |
| Diagnoses/MAR read | API / Backend (Go Encore) | Database / Storage (Supabase PG) | Read-only views fetched on demand |
| RBAC enforcement | API / Backend (Go Encore) | — | `mobile` service re-validates every mutation [VERIFIED: services/backend/mobile/api.go] |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@nozbe/watermelondb` | 0.28.0 [VERIFIED: npm registry] | Offline-first SQLite/LokiJS local store | Already used for tasks/alerts/schedule in staff app |
| `@tanstack/react-query` | 5.90.21 (mobile-staff) / 5.99.0 latest [VERIFIED: npm registry] | Server-state caching, suspense, mutations | Shared across web and mobile via `@khanect/data-layer` |
| `@trpc/client` | 11.12.0 [VERIFIED: package.json] | Type-safe RPC over HTTP to Go backend | Existing mobile transport layer |
| `expo` | 55.0.15 [VERIFIED: npm registry] | React Native SDK, camera, haptics | Project standard |
| `react-native` | 0.85.0 (0.85.1 latest) [VERIFIED: npm registry] | Core mobile framework | Expo 55 compatible |
| `valibot` | latest (via data-layer) | Schema validation, contracts | Replaces Zod in migrated stack per guardrail |
| `nativewind` | 4.2.3 | Tailwind CSS for RN | Existing styling approach |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `expo-haptics` | ~55.0.14 | Touch feedback on save actions | Vitals/note save confirmation |
| `phosphor-react-native` | 3.0.4 | Iconography | Consistent with web Phosphor-only rule |
| `zustand` | 5.0.3 | Local UI state (modals, filters) | When prop drilling would be excessive |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| WatermelonDB | RxDB / PowerSync | WatermelonDB already integrated; switching adds migration risk |
| tRPC | REST + manual fetch | tRPC is already the mobile transport; abandoning it breaks type safety |
| Server functions (TanStack Start) | Direct tRPC | Server functions are web-only; mobile must use tRPC directly |

**Installation:** Already present in `apps/mobile-staff/package.json`. No new runtime dependencies required.

**Version verification:**
- `@nozbe/watermelondb`: 0.28.0 (current)
- `expo`: 55.0.15 (current)
- `react-native`: 0.85.0 (project pinned)

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Staff Mobile App (RN)                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐ │
│  │ VitalsForm  │  │ NoteForm    │  │ Diagnoses   │  │ MAR View       │ │
│  │   Screen    │  │   Screen    │  │   Screen    │  │                │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └───────┬────────┘ │
│         │                │                │                 │          │
│         ▼                ▼                ▼                 ▼          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │        @khanect/data-layer hooks (useRecordVitalMutation,       │   │
│  │         useAddClinicalNoteMutation, usePatientMedicationsQuery) │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│         │                │                │                 │          │
│         ▼                ▼                ▼                 ▼          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │      MobileRuntimeDeps (createMobileRuntime adapter)            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│         │                │                │                 │          │
│         ├─ optimistic write ─┬─ optimistic write ─┐        │          │
│         ▼                    ▼                    ▼        ▼          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │   WatermelonDB repositories (vitals, notes, diagnoses, meds)    │   │
│  │   + sync queue enqueue on network failure                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│         │                │                │                 │          │
│         └────────────────┴────────────────┴─────────────────┘          │
│                              │                                         │
│                              ▼                                         │
│                    tRPC over HTTP (mobileStaffTrpcClient)              │
└─────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Go Encore /mobile service                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────────┐ │
│  │ RecordVital │  │ AddNote     │  │ ListDiagnoses│  │ ListMedications│ │
│  │   endpoint  │  │ UpdateNote  │  │   endpoint   │  │   endpoint     │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └───────┬────────┘ │
│         │                │                │                 │          │
│         └────────────────┴────────────────┴─────────────────┘          │
│                              │                                         │
│                              ▼                                         │
│              RBAC middleware → Supabase service client (RLS)            │
│                              │                                         │
│                              ▼                                         │
│                    PostgreSQL (CloudNativePG on DOKS)                   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Recommended Project Structure

```
apps/mobile-staff/src/
├── app/
│   ├── patient/
│   │   ├── [id].tsx                 # Existing chart screen — add tabs for vitals/notes/diagnoses/mar
│   │   ├── [id]_vitals.tsx          # NEW: record vitals modal/screen
│   │   ├── [id]_note.tsx            # NEW: add/edit SOAP note
│   │   └── [id]_mar.tsx             # NEW: medication administration record
│   └── (tabs)/
│       └── index.tsx                # Rounds — already links to patient chart
├── db/
│   ├── repositories/
│   │   ├── vitalsRepository.ts      # NEW: WatermelonDB CRUD + optimistic updates
│   │   ├── notesRepository.ts       # NEW: WatermelonDB CRUD + optimistic updates
│   │   ├── diagnosesRepository.ts   # NEW: WatermelonDB read cache
│   │   └── medicationsRepository.ts # NEW: WatermelonDB read cache
│   ├── schema.ts                    # EXTEND: already has v2 tables
│   └── models.ts                    # EXTEND: already has model classes
├── lib/
│   ├── api.ts                       # EXTEND: add mutation wrappers with offline fallback
│   ├── trpc/
│   │   └── clinical-normalizer.ts   # NEW: normalize tRPC clinical responses
│   └── data-layer/
│       └── runtime.ts               # EXTEND: inject new tRPC deps into createMobileStaffRuntime
└── components/
    ├── vitals/
    │   └── VitalsForm.tsx           # NEW
    ├── notes/
    │   └── NoteForm.tsx             # NEW
    └── mar/
        └── MedicationList.tsx       # NEW
```

### Pattern 1: Optimistic Offline Mutation (Task Pattern Reuse)
**What:** Update WatermelonDB cache immediately, attempt tRPC mutation, enqueue sync item on failure.
**When to use:** All mobile clinical mutations (vitals, notes) where bedside connectivity is unreliable.
**Example:**
```typescript
// Source: apps/mobile-staff/src/lib/api.ts (existing task pattern)
export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const optimisticTask = await updateTaskStatusOptimistic(taskId, status);
  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({ id: taskId, status });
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
    return optimisticTask ?? cachedTask;
  }
}
```

### Pattern 2: Mobile Runtime Dep Injection
**What:** Pass tRPC client methods into `createMobileRuntime` so shared data-layer hooks work on mobile.
**When to use:** Any time a new `@khanect/data-layer` hook needs to run in the staff mobile app.
**Example:**
```typescript
// Source: apps/mobile-staff/src/lib/data-layer/runtime.ts (existing pattern)
export function createMobileStaffRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'staff',
    // ... existing deps
    recordVital: (input) => mobileStaffTrpcClient.mobile.patients.recordVital.mutate(input),
    addClinicalNote: (input) => mobileStaffTrpcClient.mobile.patients.addClinicalNote.mutate(input),
    // etc.
  });
}
```

### Anti-Patterns to Avoid
- **Putting the 24h edit window check only on the client:** The web backend already enforces this in `updateTenantPatientClinicalNote` [VERIFIED: apps/web-vite/src/lib/server/patients-data.ts]; the mobile backend must do the same.
- **Bypassing WatermelonDB for reads:** Reading directly from tRPC on every screen mount will be slow offline; use the repository cache-first pattern established for tasks.
- **Adding Zod schemas in the mobile stack:** The migrated-stack guardrail (`scripts/check-migrated-stack-validators.mjs`) enforces Valibot-only in shared packages.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Offline SQLite sync/cache | Custom SQLite wrapper | WatermelonDB + existing repository pattern | Schema migrations, optimistic writes, and sync-queue replay already solved |
| tRPC client typing | Manual fetch/axios | `@trpc/client` + `mobileAppRouter` type contract | Type-safe end-to-end; already wired |
| Form state management | Custom useState forms | `@tanstack/react-form` (web uses it) or simple controlled inputs | Consistent validation UX; web dialogs already use `react-form` |
| Clinical note 24h window | Client-side timer only | Server-side timestamp check + client feedback | Security/compliance requirement |
| Vitals validation | Regex number parsing | Valibot `v.number()` schema in `@khanect/data-layer` | Reusable, testable, i18n-ready |

**Key insight:** The web clinical workspace is already fully implemented (dialogs, server functions, Supabase data layer). The mobile phase is primarily a **transport and UI adaptation** problem, not a new domain design problem.

## Runtime State Inventory

> This phase is a greenfield feature extension, not a rename/refactor/migration. However, we must account for the existing WatermelonDB local state.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | WatermelonDB v2 in `mobile-staff` already has empty `vitals`, `clinical_notes`, `diagnoses`, `medications` tables [VERIFIED: apps/mobile-staff/src/db/schema.ts] | None — new repositories will populate them |
| Live service config | No mobile-specific service configs in external UIs | None |
| OS-registered state | None — no OS registrations for these tables | None |
| Secrets/env vars | `EXPO_PUBLIC_TRPC_URL` already used by mobile tRPC client [VERIFIED: apps/mobile-staff/src/lib/trpc/client.ts] | None |
| Build artifacts | `mobile-staff` uses standard Expo / Metro; no custom native modules for clinical data | None |

**Nothing found in category:** N/A for rename phase.

## Common Pitfalls

### Pitfall 1: Mobile Runtime Stubs
**What goes wrong:** Calling `useRecordVitalMutation` in the staff app throws `recordVital not supported on mobile runtime`.
**Why it happens:** `createMobileRuntime` does not yet inject the new tRPC deps.
**How to avoid:** Extend `MobileRuntimeDeps` interface and `createMobileStaffRuntime` before writing any UI code.
**Warning signs:** Unit tests for hooks crash with `Error: recordVital not supported on mobile runtime`.

### Pitfall 2: WatermelonDB Schema Mismatch
**What goes wrong:** Repository writes fail silently because column names in `schema.ts` do not match the repository `write*Raw` functions.
**Why it happens:** WatermelonDB uses exact column names from `tableSchema`.
**How to avoid:** Mirror the existing `tasksRepository.ts` pattern — define `parse*` and `write*Raw` helpers, and write a repository unit test.
**Warning signs:** `console.warn('Unable to persist ... to WatermelonDB.')` appears in Metro logs.

### Pitfall 3: tRPC Contract Version Skew
**What goes wrong:** Mobile app compiles but runtime tRPC call fails because the Go backend does not implement the new mutation.
**Why it happens:** `mobile-contract.ts` is type-only; the actual Encore endpoint must be added separately.
**How to avoid:** Add the Go endpoint, then regenerate/review the tRPC proxy, then add the mobile contract schema, then inject into the runtime.
**Warning signs:** 404 or `Procedure not found` from tRPC proxy.

### Pitfall 4: Missing Query Invalidation After Sync
**What goes wrong:** A vital is recorded offline, sync worker replays it later, but the patient chart still shows stale data.
**Why it happens:** The sync worker only invalidates `tasksKeys.all` today.
**How to avoid:** Add `invalidatePatientRecordQueries` to `StaffSyncWorkerDeps` and call it after successful clinical sync reconciliation.
**Warning signs:** Pull-to-refresh does not surface newly synced data.

### Pitfall 5: 24h Edit Window Not Enforced on Mobile Backend
**What goes wrong:** A provider edits a note on day 2 from the mobile app and the change persists.
**Why it happens:** Mobile backend (`services/backend/mobile/`) does not yet have note endpoints; if we add them without the timestamp guard, compliance breaks.
**How to avoid:** Copy the guard from `updateTenantPatientClinicalNote` in the web server data layer into the Go mobile service (or route mobile notes through the same server functions via a new tRPC bridge).
**Warning signs:** E2E or integration test with `Date.now() + 25h` passes incorrectly.

## Code Examples

### WatermelonDB Repository Pattern (Vitals)
```typescript
// Pattern derived from apps/mobile-staff/src/db/repositories/tasksRepository.ts
import type { PatientVital } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { VitalsModel } from '../models';
import { asString, asNumber, RawRecord } from './utils';

function parseVital(raw: RawRecord): PatientVital | null {
  const id = asString(raw.id);
  const recordedAt = asString(raw.recorded_at);
  if (!id || !recordedAt) return null;
  return {
    id,
    recordedAt,
    temperatureC: asNumber(raw.temperature_c) ?? null,
    pulseBpm: asNumber(raw.pulse_bpm) ?? null,
    systolicBp: asNumber(raw.systolic_bp) ?? null,
    diastolicBp: asNumber(raw.diastolic_bp) ?? null,
    oxygenSaturationPct: asNumber(raw.oxygen_saturation_pct) ?? null,
    respiratoryRateBpm: asNumber(raw.respiratory_rate_bpm) ?? null,
    notes: asString(raw.notes) ?? null,
  };
}

function writeVitalRaw(raw: RawRecord, vital: PatientVital): void {
  raw.id = vital.id;
  raw.recorded_at = vital.recordedAt;
  raw.temperature_c = vital.temperatureC ?? null;
  raw.pulse_bpm = vital.pulseBpm ?? null;
  raw.systolic_bp = vital.systolicBp ?? null;
  raw.diastolic_bp = vital.diastolicBp ?? null;
  raw.oxygen_saturation_pct = vital.oxygenSaturationPct ?? null;
  raw.respiratory_rate_bpm = vital.respiratoryRateBpm ?? null;
  raw.notes = vital.notes ?? null;
}
```

### Mobile tRPC Mutation Wrapper with Offline Fallback
```typescript
// Pattern derived from apps/mobile-staff/src/lib/api.ts
export async function recordPatientVital(input: CreatePatientVitalInput): Promise<PatientVital> {
  const optimisticVital = await insertVitalOptimistic(input);
  try {
    const result = await mobileStaffTrpcClient.mobile.patients.recordVital.mutate(input);
    const normalized = normalizeVital(result.data);
    await upsertVital(normalized);
    return normalized;
  } catch (error) {
    await enqueueSyncItem({
      entityType: 'vital',
      entityId: optimisticVital?.id ?? input.patientId,
      operation: 'create',
      payload: input,
      lastError: error instanceof Error ? error.message : 'Remote create failed',
    });
    if (optimisticVital) return optimisticVital;
    throw error;
  }
}
```

### Go Encore Mobile Endpoint (Vitals) — RBAC Pattern
```go
// Pattern derived from services/backend/mobile/api.go
//encore:api method=POST path=/mobile/patients/:id/vitals auth
func (s *Service) RecordVital(ctx context.Context, id string, req *RecordVitalRequest) (*VitalResponse, error) {
    tenantID, err := requireTenant(ctx)
    if err != nil { return nil, err }
    userID := getUserID(ctx)
    role := getRole(ctx)
    checker := rbac.NewChecker()
    if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
        return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
    }
    // ... insert into patient_vitals table with tenant_id, patient_id=id, created_by=userID
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom REST endpoints for mobile | tRPC proxy over Encore Go APIs | Phase 32 | Unified type safety; mobile and web share contracts |
| Zod in shared packages | Valibot in `@khanect/data-layer` | Phase 32 | Smaller bundle, aligned with guardrail |
| WatermelonDB v1 (tasks only) | WatermelonDB v2 (+ clinical tables) | Phase 3-MOB-04 | Offline clinical data now possible |

**Deprecated/outdated:**
- Direct Supabase client calls from mobile: **deprecated** — all mobile mutations must go through tRPC/Encore for RBAC re-validation per MOB-05.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The Go `mobile` service can safely add new `patient_vitals`, `patient_clinical_notes`, `patient_diagnoses`, and `patient_medications` endpoints under `/mobile/patients/*` without conflicting with the main `patients` Encore service. | Architecture Patterns | Route collision or RBAC duplication; must verify Encore path uniqueness |
| A2 | The web's 24-hour clinical note edit window logic (author match + timestamp diff) is sufficient for mobile compliance and does not need additional mobile-specific rules. | Common Pitfalls | If compliance requires stricter rules, the shared logic must be updated |
| A3 | `expo-haptics` and `phosphor-react-native` versions in `mobile-staff/package.json` are sufficient for the new UI components and do not need upgrading. | Standard Stack | Feature gaps if newer SDK features are needed |

## Open Questions

1. **Should mobile clinical mutations be routed through existing TanStack Start server functions (web) or new Go Encore endpoints?**
   - What we know: The mobile app uses tRPC that talks to a Go proxy/Encore directly; server functions are web-only.
   - What's unclear: Whether there is an existing tRPC-to-server-function bridge for clinical mutations.
   - Recommendation: Add new Go Encore endpoints in `services/backend/mobile/` for vitals/notes/diagnoses/medications to keep mobile self-contained and avoid coupling mobile to the web server-function surface.

2. **Does the sync worker need to support clinical entity reconciliation (conflict policy) like it does for tasks?**
   - What we know: Tasks have `resolveTaskStatusConflict` and `resolveTaskPriorityConflict`.
   - What's unclear: Whether vitals/notes need similar conflict resolution or can use simple "last write wins" replay.
   - Recommendation: Start with simple replay (no conflict resolution) for vitals and notes because they are append-only or author-scoped; document this decision.

3. **Is there an existing `patient_medications` mutation endpoint (prescribe/update) that mobile should expose, or is MAR view-only for nurses?**
   - What we know: `usePrescribeMedicationMutation` exists in data-layer, but MAR for nurses is typically view-only + "administered" checkbox.
   - What's unclear: Whether the scope includes marking medications as administered.
   - Recommendation: For MOB-03, implement a read-only MAR view with an "administered" toggle that calls a lightweight `markMedicationAdministered` endpoint (or defer if out of scope).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Expo CLI | Mobile dev | ✓ | 55.0.15 | — |
| Metro bundler | Mobile dev | ✓ | Bundled with Expo | — |
| WatermelonDB native bindings | Offline SQLite | ✓ | 0.28.0 | LokiJS (web) |
| Go / Encore | Backend APIs | ✓ | 1.26 / 1.52.1 | — |
| Supabase (DOKS) | Auth + data | ✓ | Self-hosted | — |
| tRPC proxy | Mobile transport | ✓ | Existing | — |
| iOS Simulator / Android Emulator | Testing | [ASSUMED] | — | Manual device test deferred to VOICE-04 |

**Missing dependencies with no fallback:**
- None identified.

**Missing dependencies with fallback:**
- None identified.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (mobile-staff) |
| Config file | `apps/mobile-staff/vitest.config.ts` (inferred from `package.json`) |
| Quick run command | `pnpm --filter @khanect/mobile-staff exec vitest run` |
| Full suite command | `pnpm --filter @khanect/mobile-staff exec vitest run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MOB-01 | Nurse records vitals offline, syncs when online | unit + integration | `vitest run` (repository + API wrapper tests) | ❌ Wave 0 |
| MOB-02 | Provider creates SOAP note; 24h edit enforced | unit + integration | `vitest run` (note repository + form tests) | ❌ Wave 0 |
| MOB-03 | Staff views diagnoses and MAR | unit | `vitest run` (screen + repository tests) | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm --filter @khanect/mobile-staff exec vitest run`
- **Per wave merge:** `pnpm --filter @khanect/mobile-staff exec vitest run`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `apps/mobile-staff/src/db/repositories/vitalsRepository.ts` + unit test
- [ ] `apps/mobile-staff/src/db/repositories/notesRepository.ts` + unit test
- [ ] `apps/mobile-staff/src/db/repositories/diagnosesRepository.ts` + unit test
- [ ] `apps/mobile-staff/src/db/repositories/medicationsRepository.ts` + unit test
- [ ] `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts` + tests
- [ ] `packages/data-layer/src/runtime/create-mobile-runtime.ts` extended with clinical deps
- [ ] `services/backend/mobile/` new endpoints + tests

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | Supabase Auth JWT (existing) |
| V3 Session Management | yes | Same as web — short-lived JWT + refresh |
| V4 Access Control | yes | RBAC (`rbac.PermRecordCreate`, `PermPatientView`, etc.) + OpenFGA shadow on staging |
| V5 Input Validation | yes | Valibot schemas in `@khanect/data-layer` |
| V6 Cryptography | no | No new crypto primitives introduced |
| V7 Error Handling | yes | SafeMessage pattern + `TokenError` classification |
| V10 Logging | yes | Audit logging on all mutations (DPDP compliant) |

### Known Threat Patterns for Mobile + Clinical Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Offline data tampering | Tampering | WatermelonDB is local-only; no integrity guarantees offline. Mitigation: sync worker replays to authoritative backend which validates RBAC + tenant isolation. |
| Cross-tenant clinical data leak | Information Disclosure | RLS policies on all PG tables + `tenant_id` check in every Encore endpoint. |
| Replay of stale sync queue items | Elevation of Privilege | JWT expiry + server-side RBAC re-validation on every mutation (MOB-05). |
| Note edit after 24h | Repudiation | Server-side timestamp check + audit log with old/new values. |

## Sources

### Primary (HIGH confidence)
- `apps/mobile-staff/src/db/schema.ts` — WatermelonDB v2 clinical schema
- `apps/mobile-staff/src/db/models.ts` — Model class definitions
- `apps/mobile-staff/src/lib/api.ts` — Existing offline mutation + sync queue pattern
- `apps/mobile-staff/src/lib/sync/worker.ts` — Sync worker architecture
- `apps/mobile-staff/src/lib/data-layer/runtime.ts` — Mobile runtime dep injection
- `packages/data-layer/src/runtime/create-mobile-runtime.ts` — Factory and stub methods
- `packages/data-layer/src/patients/hooks.ts` — Shared clinical workspace hooks
- `packages/data-layer/src/contracts/patients.ts` — Valibot contracts for vitals/notes/diagnoses/medications
- `apps/web-vite/src/lib/server-fns/patients.ts` — Web server functions (reference for RBAC + audit)
- `apps/web-vite/src/lib/server/patients-data.ts` — Supabase data layer (reference for 24h window logic)
- `services/backend/mobile/api.go` — Go mobile service RBAC pattern
- `services/backend/rbac/permissions.go` — Permission matrix
- `supabase/migrations/20260412090000_patient_clinical_record_tables.sql` — PG schema for clinical records
- `supabase/migrations/20260413033601_patient_medications.sql` — PG schema for medications

### Secondary (MEDIUM confidence)
- npm registry version checks for WatermelonDB, Expo, React Native, TanStack Query

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries are already in use and verified against npm registry.
- Architecture: HIGH — existing task/offline pattern provides a clear blueprint; web clinical workspace is fully implemented.
- Pitfalls: HIGH — derived directly from verified code gaps (runtime stubs, missing repositories, backend endpoint absence).

**Research date:** 2026-04-15
**Valid until:** 2026-05-15 (stable stack, low churn expected)
