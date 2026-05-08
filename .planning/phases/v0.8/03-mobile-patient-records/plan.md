# Phase 03: Mobile Patient Records — Implementation Plan (Revised)

> **Revision:** 2026-05-08 | **Reviewer findings applied:** BLOCKER-1, BLOCKER-2, NOTE-1, NOTE-3, NOTE-5, NOTE-7, NOTE-8, NOTE-9

---

## 1. Overview

Enable patients on the mobile app to view their own clinical records: vitals history (with sparkline charts), lab results (with contextualized reference-range bars), and a unified health timeline. All data is patient-scoped via backend endpoints, RLS policies, and JWT `patient_id` extraction.

**Key revision themes:**
- **Reference-range parsing** (BLOCKER-1): Backend parses free-text `reference_range` into nullable numeric fields; UI falls back to plain text.
- **Timeline SQL direct query** (BLOCKER-2): Timeline aggregates appointments, vitals, and labs via a single SQL `UNION ALL` instead of cross-service Encore API calls.
- **Parallel Wave 2 UI** (NOTE-5): Vitals, Labs, and Timeline screens run in parallel after API wiring.
- **JWT `patient_id` discovery** (NOTE-7): Mobile extracts `patient_id` from JWT; falls back to `GET /patients/me` if absent.

---

## 2. Scope

### Files New (18)

| # | File | Purpose |
|---|------|---------|
| 1 | `services/backend/mobile/api_patient_self.go` | Patient-self endpoints: `GetMyVitals`, `GetMyLabResults`, `GetMyTimeline` |
| 2 | `services/backend/mobile/reference_range.go` | `parseReferenceRange()` helper + unit tests |
| 3 | `services/backend/mobile/api_patient_self_test.go` | Endpoint isolation tests |
| 4 | `services/backend/mobile/migrations/004_patient_rls_policies.up.sql` | Patient-scoped `FOR SELECT` RLS policies |
| 5 | `services/backend/mobile/migrations/004_patient_rls_policies.down.sql` | Rollback `DROP POLICY` |
| 6 | `packages/api-client/src/schemas.ts` additions | Zod schemas for vitals, labs, timeline |
| 7 | `packages/api-client/src/mobile-contract.ts` additions | tRPC router additions for patient-self queries |
| 8 | `apps/mobile-patient/src/db/secureCache.ts` | SecureStore PHI cache with size guard |
| 9 | `apps/mobile-patient/src/lib/api/patient-self.ts` | Encore REST fetch wrappers for patient-self endpoints |
| 10 | `apps/mobile-patient/src/app/(tabs)/care/vitals.tsx` | Vitals screen with SVG sparkline |
| 11 | `apps/mobile-patient/src/app/(tabs)/care/labs.tsx` | Lab results screen with contextualized bars |
| 12 | `apps/mobile-patient/src/app/(tabs)/care/timeline.tsx` | Health timeline FlatList |
| 13 | `apps/mobile-patient/src/components/vitals/SparklineChart.tsx` | Reusable SVG sparkline |
| 14 | `apps/mobile-patient/src/components/vitals/BpChart.tsx` | Dual-line BP chart (systolic + diastolic) |
| 15 | `apps/mobile-patient/src/components/labs/LabResultBar.tsx` | Reference-range bar component |
| 16 | `apps/mobile-patient/src/components/timeline/TimelineItem.tsx` | Timeline row component |
| 17 | `apps/mobile-patient/src/app/(tabs)/care/__tests__/vitals.test.tsx` | Vitals component tests |
| 18 | `apps/mobile-patient/src/app/(tabs)/care/__tests__/labs.test.tsx` | Labs component tests |

### Files Modified (5)

| # | File | Change |
|---|------|--------|
| 1 | `services/backend/auth/context.go` | Add `PatientID string` to `UserContext` |
| 2 | `services/backend/auth/middleware.go` | Extract `patient_id` from `user_metadata` / `app_metadata` into `UserContext` |
| 3 | `apps/mobile-patient/src/lib/auth/token.ts` | Add `decodeJwtPatientId()`; update `initializeFromSession()` to extract/store `patient_id` |
| 4 | `apps/mobile-patient/src/stores/authStore.ts` | Add `patientId` state; persist/load alongside session |
| 5 | `apps/mobile-patient/src/app/(tabs)/records.tsx` | Refactor to records hub with links to Vitals/Labs/Timeline |

### Files Deleted (1)

| # | File | Change |
|---|------|--------|
| 1 | `apps/mobile-patient/src/db/contentRepository.ts` | Dead code removed after records hub refactor (Task 3.5 / NOTE-9) |

---

## 3. REQ-ID Traceability

| REQ-ID | Requirement | Wave | File(s) |
|--------|-------------|------|---------|
| **BE01** | Patient-self endpoint: vitals | 1.2a | `api_patient_self.go` |
| **BE02** | Patient-self endpoint: labs | 1.2b | `api_patient_self.go`, `reference_range.go` |
| **BE03** | Patient-self endpoint: timeline | 1.3 | `api_patient_self.go` |
| **BE04** | JWT `patient_id` extraction | 0.5, 1.1 | `token.ts`, `authStore.ts`, `auth/context.go`, `auth/middleware.go` |
| **BE05** | RLS patient isolation | 1.4 | `004_patient_rls_policies.up.sql` |
| **BE06** | Backend tenant/patient isolation tests | 1.7 | `api_patient_self_test.go` |
| **V01** | Vitals list view | 2.2 | `vitals.tsx` |
| **V02** | Vitals line chart | 2.2 | `SparklineChart.tsx`, `BpChart.tsx` |
| **V03** | Vitals time-range filter (D/W/M/3M/6M/Y) | 2.2 | `vitals.tsx` |
| **V04** | Vitals detail on tap | 2.2 | `vitals.tsx` |
| **V05** | Vitals offline cache | 1.6 | `secureCache.ts` |
| **V06** | Vitals SecureStore PHI | 1.6 | `secureCache.ts` |
| **L01** | Lab results list view | 2.3 | `labs.tsx` |
| **L02** | Lab contextualized bars | 2.3 | `LabResultBar.tsx` |
| **L03** | Lab time-range filter | 2.3 | `labs.tsx` |
| **L04** | Lab detail on tap | 2.3 | `labs.tsx` |
| **L05** | Lab offline cache | 1.6 | `secureCache.ts` |
| **L06** | Lab SecureStore PHI | 1.6 | `secureCache.ts` |
| **T01** | Timeline list view | 2.4 | `timeline.tsx` |
| **T02** | Timeline type icons | 2.4 | `TimelineItem.tsx` |
| **T03** | Timeline time-range filter | 2.4 | `timeline.tsx` |
| **T04** | Timeline detail on tap | 2.4 | `timeline.tsx` |
| **T05** | Timeline offline cache | 1.6 | `secureCache.ts` |
| **TEST01** | Component tests (vitals, labs) | 3.1 | `__tests__/vitals.test.tsx`, `__tests__/labs.test.tsx` |
| **TEST02** | Backend isolation tests | 1.7 | `api_patient_self_test.go` |
| **TEST03** | Mobile typecheck/lint/test | 3.3 | CI pipeline |
| **TEST04** | Full verification gate | 3.4 | `pnpm nx run-many -t lint,typecheck,test,build --all` |

---

## 4. Wave 0: Prerequisites

### Task 0.5 — Mobile `patient_id` JWT extraction & discovery
> **Reviewer:** NOTE-7

**Goal:** Ensure the mobile app knows its own `patient_id` before any patient-self API calls.

**Files:** `apps/mobile-patient/src/lib/auth/token.ts`, `apps/mobile-patient/src/stores/authStore.ts`

**Acceptance criteria:**
1. `decodeJwtPatientId(token: string): string | null` added to `token.ts` (mirrors `decodeJwtTenantId`).
   - Searches `patient_id` in `user_metadata`, then `app_metadata`, then top-level claim.
2. `authStore.ts` extended with `patientId: string | null` and `setPatientId` action.
3. `initializeFromSession()` extracts `patient_id` from the Supabase session JWT and stores it in `authStore`.
4. **Fallback:** If `patient_id` is missing from JWT:
   - Call `GET /mobile/patients/me` (existing endpoint) to discover patient ID from the authenticated user.
   - Store returned `id` in `authStore`.
   - If both fail, set `patientId` to `null` and show "Account setup incomplete" banner.

---

## 5. Wave 1: Backend & Security

### DAG
```
0.5 → 1.1 → 1.2a/1.2b/1.3/1.6 → 1.4 → 1.5
               ↓
              1.7
```

### Task 1.1 — Auth context `patient_id`

**Files:** `services/backend/auth/context.go`, `services/backend/auth/middleware.go`

**Changes:**
- Add `PatientID string` field to `UserContext`.
- In `middleware.go` (or JWT validation logic), extract `patient_id` from `user_metadata.patient_id` / `app_metadata.patient_id` using the same fallback pattern as `tenant_id` and `role`.

### Task 1.2a — `GetMyVitals` endpoint

**File:** `services/backend/mobile/api_patient_self.go`

**Spec:**
```go
//encore:api method=GET path=/mobile/patients/me/vitals auth
func (s *Service) GetMyVitals(ctx context.Context) (*ListVitalsResponse, error)
```
- Reads `PatientID` from `UserContext`.
- Queries `patient_vitals` for `patient_id = $patientID`, ordered by `recorded_at DESC`, limit 500.
- Returns `ListVitalsResponse{Data: []Vital}`.
- Bypasses RBAC checker (patient-self pattern).

### Task 1.2b — `parseReferenceRange` helper + `GetMyLabResults` endpoint
> **Reviewer:** BLOCKER-1

**Files:** `services/backend/mobile/reference_range.go`, `services/backend/mobile/api_patient_self.go`

**Acceptance criteria:**
1. `parseReferenceRange(text string) *ParsedRange` in `reference_range.go`:
   ```go
   type ParsedRange struct {
       Min  *float64 `json:"min,omitempty"`
       Max  *float64 `json:"max,omitempty"`
       Unit string   `json:"unit,omitempty"`
   }
   ```
2. Supported patterns (case-insensitive, whitespace tolerant):
   - `"70–110 mg/dL"` → min: 70, max: 110, unit: "mg/dL"
   - `"10-20"` → min: 10, max: 20
   - `"\u003e 40"` → min: 40, max: nil
   - `"\u003c 150"` → min: nil, max: 150
   - Unit extraction: any alphabetic suffix after the numeric range.
3. Returns `nil` for unparseable strings. No panic, no error — parser is defensive.
4. Unit tests in `reference_range_test.go` cover all patterns + edge cases (empty, gibberish, unicode dash).

**Endpoint update:**
```go
//encore:api method=GET path=/mobile/patients/me/labs auth
func (s *Service) GetMyLabResults(ctx context.Context) (*ListLabResultsResponse, error)
```
- Queries `patient_lab_results` for `patient_id = $patientID`, ordered by `resulted_at DESC`, limit 500.
- For each row, calls `parseReferenceRange(row.ReferenceRange)`.
- Response schema includes:
  ```go
  type LabResult struct {
      ID                uuid.UUID  `json:"id"`
      TestName          string     `json:"test_name"`
      ResultValue       string     `json:"result_value"`
      ReferenceRange    *string    `json:"reference_range,omitempty"`
      ReferenceRangeMin *float64   `json:"reference_range_min,omitempty"`
      ReferenceRangeMax *float64   `json:"reference_range_max,omitempty"`
      Unit              string     `json:"unit,omitempty"`
      Interpretation    *string    `json:"interpretation,omitempty"`
      ResultedAt        time.Time  `json:"resulted_at"`
  }
  ```
- Numeric fields are nullable; mobile UI uses them for bar math. When both `Min` and `Max` are nil, bar falls back to plain text display.

### Task 1.3 — `GetMyTimeline` endpoint (direct SQL)
> **Reviewer:** BLOCKER-2

**File:** `services/backend/mobile/api_patient_self.go`

**Change:** Replaced cross-service Encore API call with direct SQL `UNION ALL` across `appointments`, `patient_vitals`, and `patient_lab_results`.

**Spec:**
```go
//encore:api method=GET path=/mobile/patients/me/timeline auth
func (s *Service) GetMyTimeline(ctx context.Context) (*TimelineResponse, error)
```

**SQL query:**
```sql
(
  SELECT
    'appointment' AS kind,
    id::text AS entity_id,
    scheduled_at AS occurred_at,
    status AS title,
    COALESCE(reason, 'Appointment') AS subtitle,
    NULL AS value_label,
    NULL AS value_numeric
  FROM appointments
  WHERE tenant_id = $1 AND patient_id = $2
)
UNION ALL
(
  SELECT
    'vital' AS kind,
    id::text AS entity_id,
    recorded_at AS occurred_at,
    'Vitals recorded' AS title,
    CONCAT('BP ', COALESCE(systolic_bp::text, '-'), '/', COALESCE(diastolic_bp::text, '-')) AS subtitle,
    'systolic_bp' AS value_label,
    systolic_bp AS value_numeric
  FROM patient_vitals
  WHERE tenant_id = $1 AND patient_id = $2
)
UNION ALL
(
  SELECT
    'lab' AS kind,
    id::text AS entity_id,
    resulted_at AS occurred_at,
    test_name AS title,
    COALESCE(interpretation, 'Result available') AS subtitle,
    test_name AS value_label,
    NULL AS value_numeric
  FROM patient_lab_results
  WHERE tenant_id = $1 AND patient_id = $2
)
ORDER BY occurred_at DESC
LIMIT 100
```

- Parameters: `$1 = tenantID`, `$2 = patientID`.
- Response returns `TimelineEvent` array with `kind`, `occurred_at`, `title`, `subtitle`.
- No dependency on `appointments` service export; compiles within `mobile` service only.

### Task 1.4 — RLS patient isolation migration
> **Reviewer:** NOTE-3

**Files:** `services/backend/mobile/migrations/004_patient_rls_policies.up.sql`, `.down.sql`

**Spec:**
- Additive migration — only `CREATE POLICY`, no data changes.
- Each policy uses `FOR SELECT` explicitly (not `ALL`).
- Policies are **additive** to existing tenant isolation policy; both must pass (AND logic).

```sql
-- Up migration
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_vitals' AND policyname = 'patient_vitals_self_access') THEN
    CREATE POLICY patient_vitals_self_access ON patient_vitals
      FOR SELECT USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_lab_results' AND policyname = 'patient_lab_results_self_access') THEN
    CREATE POLICY patient_lab_results_self_access ON patient_lab_results
      FOR SELECT USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_diagnoses' AND policyname = 'patient_diagnoses_self_access') THEN
    CREATE POLICY patient_diagnoses_self_access ON patient_diagnoses
      FOR SELECT USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_imaging_studies' AND policyname = 'patient_imaging_self_access') THEN
    CREATE POLICY patient_imaging_self_access ON patient_imaging_studies
      FOR SELECT USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_clinical_notes' AND policyname = 'patient_clinical_notes_self_access') THEN
    CREATE POLICY patient_clinical_notes_self_access ON patient_clinical_notes
      FOR SELECT USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;
END $$;
```

**Note:** `app.current_patient` is set by backend middleware when `PatientID` is present in `UserContext`. If not set, the policy evaluates to false (safe default).

### Task 1.5 — API client schemas

**Files:** `packages/api-client/src/schemas.ts`, `packages/api-client/src/mobile-contract.ts`

**Changes:**
- Add Zod schemas for `ListVitalsResponse`, `ListLabResultsResponse`, `TimelineResponse`.
- Add `reference_range_min`, `reference_range_max`, `unit` to lab result schema (all nullable).
- Add tRPC router entries under `mobile.patients.myVitals`, `mobile.patients.myLabs`, `mobile.patients.myTimeline`.

### Task 1.6 — SecureStore PHI cache

**File:** `apps/mobile-patient/src/db/secureCache.ts`

**Spec:**
- Key pattern: `phi:vitals:{patientId}`, `phi:labs:{patientId}`, `phi:timeline:{patientId}`.
- JSON size check before write; if > 1800 bytes, truncate to last 50 entries.
- If SecureStore throws quota error, fallback to `AsyncStorage` with a non-blocking warning log.
- TTL: 5 minutes. Stale-while-revalidate pattern.

### Task 1.7 — Backend tests

**File:** `services/backend/mobile/api_patient_self_test.go`

**Spec:**
- `testContext` helper updated to accept optional `patientID` (or create `testPatientContext` alongside it).
- Tests verify:
  - Patient can only access their own vitals/labs/timeline (isolation).
  - Empty arrays return 200 (not 404).
  - Tenant mismatch returns 404.
  - `parseReferenceRange` unit tests cover all known patterns.

---

## 6. Wave 2: Mobile UI

### DAG (Revised)
> **Reviewer:** NOTE-5

```
2.1 → (2.2 || 2.3 || 2.4) → 2.5
```

- **2.2 (Vitals), 2.3 (Labs), 2.4 (Timeline)** run in parallel after 2.1 completes.
- **2.5 (Records hub)** remains serial; it links to all three screens.

### Task 2.1 — API + cache wiring

**File:** `apps/mobile-patient/src/lib/api/patient-self.ts`

**Spec:**
- Encore REST fetch wrappers (not tRPC) calling `EXPO_PUBLIC_API_URL`:
  - `getMyVitals()` → `GET /mobile/patients/me/vitals`
  - `getMyLabResults()` → `GET /mobile/patients/me/labs`
  - `getMyTimeline()` → `GET /mobile/patients/me/timeline`
- Reads `patientId` from `authStore` for cache keys.
- Integrates with `secureCache.ts` for offline reads.

### Task 2.2 — Vitals screen

**Files:** `apps/mobile-patient/src/app/(tabs)/care/vitals.tsx`, `SparklineChart.tsx`, `BpChart.tsx`

**Spec:**
- FlatList of vital entries (temperature, pulse, BP, SpO2, respiratory rate).
- Time-range selector: D / W / M / 3M / 6M / Y.
- Sparkline chart per vital type using `react-native-svg`.
- **BP chart clarification (NOTE-8):**
  - Systolic and diastolic plotted as **two separate lines** on the same chart.
  - Systolic line = red (`#ef4444`).
  - Diastolic line = blue (`#3b82f6`).
  - Legend shown below chart: "Systolic" (red dot) / "Diastolic" (blue dot).
- Tap row → bottom sheet with full details.

**Acceptance criteria (empty states — NOTE-1):**
- If patient has zero vitals history: show "No vitals recorded yet" illustration + CTA to book appointment.
- If selected timeframe yields no data: show "No data for this period" with prompt to select a wider range.
- Default timeframe to "All time" when current selection is empty and wider data exists.

### Task 2.3 — Labs screen

**Files:** `apps/mobile-patient/src/app/(tabs)/care/labs.tsx`, `LabResultBar.tsx`

**Spec:**
- FlatList of lab results grouped by month.
- Each row shows test name, result value, reference-range bar.
- **Bar formula (revised):**
  ```
  if (referenceRangeMin != null && referenceRangeMax != null && value != null):
    barWidth% = clamp(((value - min) / (max - min)) * 100, 0, 100)
    color = value < min || value > max ? 'red' : 'green'
  else:
    show plain text "Reference range: {originalText}" (no bar)
  ```
- Time-range selector same as vitals.
- Tap row → detail bottom sheet.

**Acceptance criteria (empty states — NOTE-1):**
- Zero lab results: "No lab results yet" illustration.
- No data in selected timeframe: "No lab results for this period" with range suggestion.
- Missing `reference_range` (NULL): hide bar, show "No reference range available" in muted text.

### Task 2.4 — Timeline screen

**Files:** `apps/mobile-patient/src/app/(tabs)/care/timeline.tsx`, `TimelineItem.tsx`

**Spec:**
- FlatList of `TimelineEvent` objects from `GetMyTimeline`.
- Left edge: vertical line + icon dot (calendar for appointment, heart for vital, flask for lab).
- Right side: title, subtitle, relative date ("2 days ago").
- Time-range filter (same D/W/M/3M/6M/Y).
- Tap → navigate to relevant detail screen.

**Acceptance criteria (empty states — NOTE-1):**
- Zero events: "Your health timeline is empty" illustration + CTA.
- No data in selected timeframe: "No events for this period" with prompt to expand range.

### Task 2.5 — Records hub refactor

**File:** `apps/mobile-patient/src/app/(tabs)/records.tsx`

**Spec:**
- Replace mock record list with three summary cards: Vitals, Labs, Timeline.
- Each card shows last-updated timestamp and a "View" link.
- Deep-link to `/care/vitals`, `/care/labs`, `/care/timeline`.
- Remove all imports from `contentRepository.ts` (dead code cleanup handled in Task 3.5).

---

## 7. Wave 3: Verification & Cleanup

### DAG
```
3.1 → 3.2 → 3.3 → 3.4 → 3.5
```

### Task 3.1 — Component tests

**Files:** `__tests__/vitals.test.tsx`, `__tests__/labs.test.tsx`

**Spec:**
- Vitals: render list, filter by timeframe, tap row opens detail, empty state renders.
- Labs: render list, bar width calculation, NULL reference_range fallback, empty state renders.
- Mock API responses via MSW or jest mocks.

### Task 3.2 — Backend suite

**Spec:**
- `encore check --tests` passes.
- All new tests in `api_patient_self_test.go` and `reference_range_test.go` pass.

### Task 3.3 — Mobile typecheck/lint/test

**Spec:**
- `pnpm --filter @khanect/mobile-patient run typecheck` clean.
- `pnpm --filter @khanect/mobile-patient run lint` clean.
- `pnpm --filter @khanect/mobile-patient run test` clean.

### Task 3.4 — Verification gate

**Spec:**
- `pnpm nx run-many -t lint,typecheck,test,build --all` passes.
- No regressions in web-vite or backend tests.

### Task 3.5 — Dead code removal
> **Reviewer:** NOTE-9

**File:** `apps/mobile-patient/src/db/contentRepository.ts`

**Spec:**
- Delete `contentRepository.ts` after confirming `records.tsx` no longer imports it.
- Remove `AsyncStorage` import from `db/index.ts` if no longer used elsewhere.
- Verify no other file imports `listMedicalRecords` or `listNotifications` from `contentRepository.ts`.

---

## 8. Rollback Plan

| Layer | Rollback Action |
|-------|-----------------|
| **Database** | Run `004_patient_rls_policies.down.sql` (`DROP POLICY ...`). Zero data migration risk. |
| **Backend** | Revert commits for `api_patient_self.go`, `reference_range.go`, `auth/context.go`, `auth/middleware.go`. |
| **Mobile** | Revert commits for new screens/components; restore previous `records.tsx`. EAS OTA rollback available. |
| **Timeline degrade** | If `GetMyTimeline` fails, mobile falls back to vitals + labs only (skip timeline tab). |

---

## 9. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| JWT missing `patient_id` | Medium | High | Fallback to `GET /patients/me` (Task 0.5). If both fail, show setup banner. |
| `reference_range` parser misses hospital format | Medium | Medium | Return `nil` gracefully; UI falls back to plain text. Extend parser patterns as needed. |
| Cross-service latency (timeline) | **N/A** | — | **Resolved by BLOCKER-2:** Single SQL query eliminates cross-service call. |
| SecureStore size limits (<2KB on some Android) | Medium | Low | Truncate to last 50 entries; fallback to AsyncStorage with warning log. |
| SVG sparkline performance on low-end Android | Low | Medium | Keep path simple (<200 points); use `react-native-svg` `Path` with `d` prop, no re-renders during scroll. |
| RLS `FOR SELECT` scope too narrow | Low | High | Policy is additive; existing tenant policy remains. `FOR SELECT` prevents accidental write leakage. |

---

## 10. Architecture Notes

### tRPC vs Encore REST
The `mobile-contract.ts` router is **type-only** (`createTypeOnlyResolver`). Mobile app calls Encore REST directly via `fetch` in `patient-self.ts` using `EXPO_PUBLIC_API_URL`. tRPC schemas remain for type inference shared between mobile and backend test mocks.

### Patient-Self Endpoint Pattern
New endpoints (`GetMyVitals`, `GetMyLabResults`, `GetMyTimeline`) bypass `rbac.Checker.Require(...)` and instead rely on:
1. JWT validation (`auth` tag on `//encore:api`).
2. `UserContext.PatientID` equality check against row `patient_id`.
3. RLS `FOR SELECT` policy as defense-in-depth.

This matches the existing architecture decision #2 in `CONTEXT.md`.
