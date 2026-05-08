# Implementation Plan — Phase 07: API Contract Hardening

## Goal
Harden API contracts between Go backend and mobile apps with unified error envelopes, backend input validation, vital field naming alignment, mobile response validation, and OpenAPI spec generation.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Wave | Owner File(s) |
|--------|-------------|------|---------------|
| REQ-ERR01 | Unified error envelope (RFC 9457 + `retryable`) | 1 | `services/backend/mobile/errors.go` |
| REQ-ERR02 | Encore middleware normalizes mobile endpoint errors | 1 | `services/backend/mobile/error_middleware.go`, `middleware.go` |
| REQ-ERR03 | Mobile error parser handles unified + legacy shapes | 2 | `apps/mobile-patient/src/lib/api/error-parser.ts`, `patient-self.ts` |
| REQ-VAL01 | `RecordVitalRequest` validation (temp 30-45, pulse 30-250, BP 0-300, SpO2 0-100) | 1 | `services/backend/mobile/types.go`, `validator.go` |
| REQ-VAL02 | `CreateShiftRequest` validation (enum, time bounds, max 24h) | 1 | `services/backend/mobile/types.go`, `api_shifts.go` |
| REQ-VAL03 | `UpdateTaskRequest` validation (status enum, priority enum) | 1 | `services/backend/mobile/types.go`, `api.go` |
| REQ-VAL04 | `AddClinicalNoteRequest` validation (note_type enum, title max 200, body max 10000) | 1 | `services/backend/mobile/types.go`, `api.go` |
| REQ-ALIGN01 | Backward-compatible vital aliases (`temperature` → `temperature_c`) | 2 | `services/backend/mobile/types.go`, `api.go` |
| REQ-ALIGN02 | Zod schemas use `systolic_bp` + `diastolic_bp`, drop composite `blood_pressure` | 2 | `packages/api-client/src/schemas.ts`, `mobile-contract.ts` |
| REQ-ALIGN03 | Mobile staff vital form sends correct field names | 2 | `apps/mobile-staff/src/lib/api.ts`, `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts` |
| REQ-MOB01 | Zod `safeParse` on all `patientFetch` calls in `patient-self.ts` | 2 | `apps/mobile-patient/src/lib/api/patient-self.ts`, `apps/mobile-patient/src/lib/api/schemas.ts` |
| REQ-MOB02 | Zod `safeParse` on critical tRPC responses in mobile staff app | 2 | `apps/mobile-staff/src/lib/trpc/response-validator.ts`, `apps/mobile-staff/src/lib/api.ts` |
| REQ-MOB03 | Fallback error handling for validation failures (log + generic error) | 2 | `apps/mobile-patient/src/lib/api/patient-self.ts`, `apps/mobile-staff/src/lib/api.ts` |
| REQ-OAPI01 | Generate OpenAPI spec via `encore gen client --lang=openapi` | 3 | `docs/openapi/openapi.json` (generated) |
| REQ-OAPI02 | CI check fails if OpenAPI spec drifts | 3 | `.github/workflows/openapi-check.yml` |
| REQ-VER01 | `/mobile/v1/*` prefix with `/mobile/*` legacy compatibility | 3 | `services/backend/mobile/api_v1.go` |
| REQ-TEST01 | Backend validation tests (invalid vitals → 422) | 1 | `services/backend/mobile/api_validation_test.go` |
| REQ-TEST02 | Error envelope middleware tests | 1 | `services/backend/mobile/api_error_middleware_test.go` |
| REQ-TEST03 | Mobile response validation tests | 3 | `apps/mobile-patient/src/lib/api/__tests__/patient-self.test.ts` |
| REQ-TEST04 | OpenAPI generation test | 3 | `.github/workflows/openapi-check.yml` |

---

## Files

### New Files

| File | Purpose | Est. Lines |
|------|---------|------------|
| `services/backend/mobile/errors.go` | `ProblemDetails` struct, error code constants, `retryable` mapping | ~70 |
| `services/backend/mobile/validator.go` | `go-playground/validator/v10` singleton + custom validators | ~50 |
| `services/backend/mobile/error_middleware.go` | Encore middleware that normalizes errors to unified envelope | ~60 |
| `apps/mobile-patient/src/lib/api/schemas.ts` | Zod response schemas for patient-self REST endpoints | ~90 |
| `apps/mobile-patient/src/lib/api/error-parser.ts` | Parse unified envelope + legacy shapes, extract `retryable` | ~50 |
| `apps/mobile-staff/src/lib/trpc/response-validator.ts` | Zod safeParse wrappers for critical tRPC mutations | ~80 |
| `services/backend/mobile/api_v1.go` | `/mobile/v1/*` endpoint wrappers, legacy compatibility | ~100 |
| `services/backend/mobile/api_validation_test.go` | Table-driven tests for invalid vitals, shifts, tasks, notes | ~140 |
| `services/backend/mobile/api_error_middleware_test.go` | Middleware error shape tests | ~70 |
| `docs/openapi/openapi.json` | Encore-generated OpenAPI spec | generated |
| `.github/workflows/openapi-check.yml` | CI job: regenerate spec, fail on git diff | ~45 |

### Modified Files

| File | Changes | Est. Δ Lines |
|------|---------|--------------|
| `services/backend/mobile/types.go` | Add `validate` struct tags; add backward-compat aliases `Temperature`, `Pulse`, etc.; add `note_type` enum validation | ~45 |
| `services/backend/mobile/middleware.go` | Wire `ErrorMiddleware` after `MobileAuthMiddleware` | ~15 |
| `services/backend/mobile/api.go` | Call `validate.Struct(req)` in `RecordVital`, `UpdateTask`, `AddClinicalNote`, `UpdateClinicalNote`; alias resolution for vitals | ~35 |
| `services/backend/mobile/api_shifts.go` | Call `validate.Struct(req)` in `CreateShift` | ~10 |
| `packages/api-client/src/schemas.ts` | Rename `mobileRecordVitalInputSchema` fields to `temperature_c`, `systolic_bp`, `diastolic_bp`, `pulse_bpm`, `oxygen_saturation_pct`, `respiratory_rate_bpm`; update `mobileVitalResponseSchema` | ~40 |
| `packages/api-client/src/mobile-contract.ts` | Import canonical-named schemas for `recordVital` and `addClinicalNote`; legacy schemas kept as `_legacy` aliases | ~20 |
| `apps/mobile-patient/src/lib/api/patient-self.ts` | Import Zod schemas; `safeParse` all `patientFetch` responses; integrate `parseMobileError` for error branch; throw structured `MobileApiError` | ~50 |
| `apps/mobile-staff/src/lib/api.ts` | Send `temperature_c`, `systolic_bp`, `diastolic_bp`, etc.; validate tRPC responses before normalization | ~40 |
| `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts` | Read `temperature_c`, `pulse_bpm`, `systolic_bp`, `diastolic_bp`, `oxygen_saturation_pct`, `respiratory_rate_bpm` from response | ~25 |
| `services/backend/mobile/api_test.go` | Add validation error test cases to existing table tests | ~30 |

### Deleted Files
None.

---

## Wave Breakdown

### Wave 1: Error Standardization Middleware + Backend Validation + Tests
**Theme:** Foundation. Address HIGH severity risks first (missing validation, inconsistent errors).
**Parallelizable:** Yes — backend files have no cross-wave dependencies.
**Test Strategy:** Validation tests written alongside validation wiring (not pure TDD but immediate feedback loop).

#### Task 1.1 — Unified Error Envelope
- **File:** `services/backend/mobile/errors.go` (new)
- **Changes:**
  - Define `ProblemDetails` struct: `Type`, `Title`, `Status`, `Detail`, `Instance`, `CorrelationID`, `Retryable bool`
  - Define error code mapping: `errs.InvalidArgument` → `"INVALID_ARGUMENT"`, `errs.PermissionDenied` → `"PERMISSION_DENIED"`, etc.
  - Define `retryable` logic: 5xx = true, 429 = true, 4xx (except 409) = false
- **Acceptance:** `go test ./services/backend/mobile -run TestProblemDetails` passes

#### Task 1.2 — Error Normalization Middleware
- **File:** `services/backend/mobile/error_middleware.go` (new)
- **Changes:**
  - Implement `ErrorMiddleware(req middleware.Request, next middleware.Next) middleware.Response`
  - Intercept `middleware.Response.Err`
  - If `Err` is `*errs.Error`, convert to `ProblemDetails` with correlation ID from context
  - Set `Content-Type: application/problem+json` header
  - Return rewritten `middleware.Response` with unified JSON body
  - If `Err` is generic `error`, wrap as `InternalError` with `retryable: true`
  - **Fallback:** If Encore overrides middleware body, document Encore-native shape as transitional and move full RFC 9457 to `/mobile/v1/*` wrapper in v0.9
- **Acceptance:** All existing `services/backend/mobile` tests pass; new middleware test passes

#### Task 1.3 — Wire Middleware
- **File:** `services/backend/mobile/middleware.go`
- **Changes:** Chain `ErrorMiddleware` after `MobileAuthMiddleware` or register as separate `//encore:middleware` target applied to mobile service
- **Acceptance:** `encore check` passes; middleware runs on all `/mobile/*` endpoints

#### Task 1.4 — Validator Singleton + `go get`
- **File:** `services/backend/mobile/validator.go` (new)
- **Changes:**
  - Run `cd services/backend && go get github.com/go-playground/validator/v10`
  - `var validate = validator.New()` singleton
  - Register JSON tag name function: `validate.RegisterTagNameFunc(...)`
  - Register custom validators: `vital_temp` (30-45), `vital_pulse` (30-250), `vital_bp` (0-300), `vital_spo2` (0-100)
- **Acceptance:** Singleton initializes without panic; custom validators callable

#### Task 1.5 — Add Validation Tags to Critical Request Types
- **File:** `services/backend/mobile/types.go`
- **Changes:**
  - `RecordVitalRequest`: `TemperatureC validate:"omitempty,vital_temp"`, `PulseBpm validate:"omitempty,vital_pulse"`, `SystolicBp validate:"omitempty,vital_bp"`, `DiastolicBp validate:"omitempty,vital_bp"`, `OxygenSaturationPct validate:"omitempty,vital_spo2"`, `RespiratoryRateBpm validate:"omitempty,min=1,max=100"`
  - `CreateShiftRequest`: `ShiftType validate:"oneof=day night on_call"`, `StartsAt validate:"required,ltfield=EndsAt"`, `EndsAt validate:"required"` + custom cross-field validator for max 24h
  - `UpdateTaskRequest`: `Status validate:"omitempty,oneof=pending in_progress completed cancelled"`, `Priority validate:"omitempty,oneof=low medium high urgent"`
  - `AddClinicalNoteRequest`: `NoteType validate:"required,oneof=progress assessment plan consult discharge"`, `Title validate:"required,min=1,max=200"`, `Body validate:"required,min=1,max=10000"`
  - **UpdateClinicalNoteRequest**: Add `Title validate:"omitempty,min=1,max=200"`, `Body validate:"omitempty,min=1,max=10000"` (Note A in review)
- **Acceptance:** `go test ./services/backend/mobile -run TestValidation` passes

#### Task 1.6 — Wire Validation into Critical Handlers
- **Files:** `services/backend/mobile/api.go`, `services/backend/mobile/api_shifts.go`
- **Changes:**
  - In `RecordVital`, `UpdateTask`, `AddClinicalNote`, `UpdateClinicalNote`, `CreateShift`: call `validate.Struct(req)` immediately after auth checks
  - On validation error, return `&errs.Error{Code: errs.InvalidArgument, Message: validationErrors()}`
- **Acceptance:** Backend rejects `temp=-999` with 400/422; rejects `shift_type="malicious"` with 400/422

#### Task 1.7 — Backend Validation Tests (Wave 1)
- **File:** `services/backend/mobile/api_validation_test.go` (new)
- **Changes:**
  - Table-driven tests for `RecordVital`: temp=-999, pulse=0, spo2=101, systolic=400 → expect `errs.InvalidArgument`
  - Table-driven tests for `CreateShift`: `shift_type="invalid"`, `starts_at` after `ends_at`, duration > 24h → expect `errs.InvalidArgument`
  - Table-driven tests for `UpdateTask`: `status="deleted"`, `priority="critical"` → expect `errs.InvalidArgument`
  - Table-driven tests for `AddClinicalNote`: `title` = 201 chars, `note_type="random"` → expect `errs.InvalidArgument`
- **Acceptance:** All test cases pass after validation wired

#### Task 1.8 — Error Envelope Middleware Tests (Wave 1)
- **File:** `services/backend/mobile/api_error_middleware_test.go` (new)
- **Changes:**
  - Test `ErrorMiddleware` with mocked `middleware.Request`/`Next`
  - Assert `ProblemDetails` shape on `errs.InvalidArgument`, `errs.Internal`, generic `error`
  - Assert `retryable: false` for 400, `retryable: true` for 500
  - Assert `X-Correlation-ID` header preserved
- **Acceptance:** `go test ./services/backend/mobile -run TestErrorMiddleware` passes

#### Wave 1 Success Criteria
1. `encore check --tests` passes for mobile package
2. `go test ./services/backend/mobile` passes
3. Invalid vital payloads rejected before DB touch
4. Mobile endpoints return consistent `ProblemDetails` envelope on all errors
5. `X-Correlation-ID` header present on all error responses

---

### Wave 2: Contract Alignment + Mobile Response Validation
**Theme:** Fix the vital field naming drift and harden mobile clients against bad responses.
**Depends on:** Wave 1 (backend validation active; error envelope stable).

#### Task 2.1 — Backward-Compatible Vital Aliases in Backend
- **File:** `services/backend/mobile/types.go`
- **Changes:**
  - Add alias fields to `RecordVitalRequest`: `Temperature *float64 json:"temperature,omitempty"`, `Pulse *int json:"pulse,omitempty"`, `SpO2 *float64 json:"spo2,omitempty"`, `RespiratoryRate *int json:"respiratory_rate,omitempty"`, `BloodPressure string json:"blood_pressure,omitempty"`
  - Add alias resolution in `RecordVital` handler: canonical field wins if both present; if canonical nil and alias set, map alias to canonical
  - Parse `blood_pressure` `"120/80"` with `trim + regex ^(\d{1,3})/(\d{1,3})$`; on parse failure return `InvalidArgument`
- **Acceptance:** Legacy mobile staff app (sending old field names) still works; new apps sending canonical names work

#### Task 2.2 — Align Zod Schemas with Backend Names
- **File:** `packages/api-client/src/schemas.ts`
- **Changes:**
  - `mobileRecordVitalInputSchema`: rename `temperature` → `temperature_c`, remove `blood_pressure` string, add `systolic_bp`, `diastolic_bp`, rename `pulse` → `pulse_bpm`, rename `spo2` → `oxygen_saturation_pct`, rename `respiratory_rate` → `respiratory_rate_bpm`
  - `mobileVitalResponseSchema`: same field renames, preserve nullability
  - Keep old schema as `mobileRecordVitalInputLegacySchema` (deprecated, for transition)
  - Export canonical schema as `mobileRecordVitalInputSchema` (original name now points to canonical)
- **File:** `packages/api-client/src/mobile-contract.ts`
- **Changes:** Import canonical `mobileRecordVitalInputSchema` for `recordVital` endpoint; import canonical `mobileClinicalNoteInputSchema` for `addClinicalNote`
- **Acceptance:** `tsc --noEmit` in `packages/api-client` passes

#### Task 2.3 — Update Mobile Staff Vital Form + Normalizer
- **Files:** `apps/mobile-staff/src/lib/api.ts`, `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts`
- **Changes:**
  - `recordPatientVital`: send `temperature_c`, `systolic_bp`, `diastolic_bp`, `pulse_bpm`, `oxygen_saturation_pct`, `respiratory_rate_bpm` instead of old names
  - `normalizeVital`: read `temperature_c`, `pulse_bpm`, `systolic_bp`, `diastolic_bp`, `oxygen_saturation_pct`, `respiratory_rate_bpm` from `remote`; remove null hardcoding for BP fields
- **Acceptance:** Staff app vital recording end-to-end works; BP values no longer lost

#### Task 2.4 — Zod Response Schemas for Patient-Self REST
- **File:** `apps/mobile-patient/src/lib/api/schemas.ts` (new)
- **Changes:**
  - Define `vitalSchema`, `labResultSchema`, `timelineEventSchema` matching backend response `data` shapes
  - Define list response wrappers: `vitalsListSchema = z.object({ data: z.array(vitalSchema) })`, etc.
- **Acceptance:** Schemas parse valid backend responses without error

#### Task 2.5 — SafeParse Patient-Self REST Calls + Error Parser Integration
- **File:** `apps/mobile-patient/src/lib/api/patient-self.ts`
- **Changes:**
  - Import schemas from `./schemas`
  - Wrap each `patientFetch` result with `.safeParse()`:
    ```ts
    const parsed = vitalsListSchema.safeParse(raw);
    if (!parsed.success) { console.error('Vitals validation failed', parsed.error); return cached ?? []; }
    ```
  - On parse failure: log structured error, return cached data if available, otherwise return empty array (never throw to UI)
  - **Integrate error parser:** In `patientFetch` error branch, call `parseMobileError(body)` and throw structured `MobileApiError` with `retryable` flag
  - `MobileApiError` class extends `Error` with `{ code: string; retryable: boolean; correlationId?: string }`
- **Acceptance:** Malformed server response does not crash patient app; falls back gracefully; error branch throws structured error

#### Task 2.6 — SafeParse Critical tRPC Responses in Staff App
- **File:** `apps/mobile-staff/src/lib/trpc/response-validator.ts` (new)
- **Changes:**
  - Export `validateVitalResponse(data: unknown): PatientVital` using Zod schema from `@khanect/api-client`
  - Export `validateClinicalNoteResponse`, `validateTaskResponse`, `validateMedicationResponse`
  - Each returns validated object or returns `null` with logged error (never throw to caller)
- **File:** `apps/mobile-staff/src/lib/api.ts`
- **Changes:**
  - Call validators on critical mutation results before normalization
  - On validation error: enqueue sync item, return optimistic data, log error
- **Acceptance:** Invalid tRPC response triggers sync-retry instead of crash

#### Task 2.7 — Mobile Error Parser
- **File:** `apps/mobile-patient/src/lib/api/error-parser.ts` (new)
- **Changes:**
  - `parseMobileError(err: unknown): { code: string; message: string; retryable: boolean; correlationId?: string }`
  - Handles Wave 1 unified envelope: `err.error.code`, `err.error.retryable`
  - Handles legacy Encore shape: `err.code`, `err.message`
  - Handles legacy agent shape: `err.error` (string), `err.message`
  - Defaults: `code = "UNKNOWN"`, `retryable = false`
- **Acceptance:** Parser unit tests cover all 3 legacy shapes + unified shape

#### Wave 2 Success Criteria
1. Mobile staff app sends canonical vital field names
2. Mobile patient app validates all REST responses with Zod
3. Mobile staff app validates critical tRPC responses
4. Backend accepts both old and new vital field names (backward compat)
5. `packages/api-client` typecheck passes
6. Mobile patient + staff lint passes (0 errors)
7. Error parser integrated into `patientFetch` error handling

---

### Wave 3: OpenAPI Generation + API Versioning + Mobile Tests
**Theme:** Spec, versioning, and mobile test coverage.
**Depends on:** Wave 1 (error envelope finalized), Wave 2 (field names finalized).

#### Task 3.1 — OpenAPI Spec Generation
- **File:** `docs/openapi/openapi.json` (generated)
- **Changes:**
  - Run `cd services/backend && encore gen client --lang=openapi` (verify exact syntax with `encore gen client --help` first)
  - If package-scoping is unsupported, generate full-app spec and filter manually
  - Commit generated spec to `docs/openapi/openapi.json`
  - Add `package.json` script: `gen:openapi`
- **Acceptance:** Spec contains all `/mobile/*` endpoints; valid per Swagger Editor

#### Task 3.2 — CI Drift Check for OpenAPI
- **File:** `.github/workflows/openapi-check.yml` (new)
- **Changes:**
  - Job runs on PR/push affecting `services/backend/mobile/**`
  - Steps: checkout, install Encore CLI (`curl -L "https://encore.dev/install.sh" | bash`), `encore gen client --lang=openapi`, `git diff --exit-code docs/openapi/openapi.json`
- **Acceptance:** CI fails when spec drifts; passes when spec matches code

#### Task 3.3 — API Versioning (`/mobile/v1/*`)
- **File:** `services/backend/mobile/api_v1.go` (new)
- **Changes:**
  - Thin wrapper functions for each critical endpoint:
    ```go
    //encore:api method=POST path=/mobile/v1/patients/:id/vitals auth
    func (s *Service) RecordVitalV1(ctx context.Context, id string, req *RecordVitalRequest) (*VitalResponse, error) {
        return s.RecordVital(ctx, id, req)
    }
    ```
  - Wrappers for: `RecordVital`, `UpdateTask`, `CompleteTask`, `AddClinicalNote`, `UpdateClinicalNote`, `CreateShift`, `ClockIn`, `ClockOut`, `AdministerMedication`, `GetMyVitals`, `GetMyLabResults`, `GetMyTimeline`
  - Legacy `/mobile/*` endpoints remain unchanged (N-1 support)
  - No HTTP redirects — dual registration for additive-only compatibility
- **Acceptance:** All `/mobile/v1/*` endpoints respond identically to `/mobile/*`; `encore check` passes

#### Task 3.4 — Mobile Response Validation Tests
- **File:** `apps/mobile-patient/src/lib/api/__tests__/patient-self.test.ts` (new)
- **Changes:**
  - Mock `fetch` to return malformed vital response (missing `patient_id`)
  - Assert `safeParse` catches error, falls back to empty array
  - Mock `fetch` to return valid response; assert parsed data returned
- **Acceptance:** `pnpm --filter @khanect/mobile-patient test` passes

#### Task 3.5 — tRPC Validation Gap Resolution
- **Note:** Staff app tRPC calls (`mobile.patients.recordVital.mutate`) may bypass Go REST validation if the web-vite tRPC router does not proxy to hardened REST endpoints.
- **Resolution:** Add documentation in `packages/api-client/src/mobile-contract.ts` and `apps/mobile-staff/src/lib/api.ts` that tRPC routes MUST proxy to Go REST endpoints. The Zod schema in `mobile-contract.ts` already validates inputs; this is acceptable for v0.8. Full server-side tRPC validation to be addressed in v0.9.
- **Acceptance:** Code comments document the proxy requirement; no action needed if proxy already exists.

#### Wave 3 Success Criteria
1. `docs/openapi/openapi.json` generated and committed
2. CI fails on uncommitted OpenAPI changes
3. `/mobile/v1/*` endpoints functional; `/mobile/*` still work
4. All new backend tests pass
5. Mobile patient response validation tests pass
6. tRPC validation gap documented
7. Full verification gate passes:
   ```bash
   cd services/backend && encore check --tests
   pnpm nx run-many -t lint,typecheck,test --projects=mobile-patient,mobile-staff,api-client
   ```

---

## Test Strategy

| Layer | What | Where |
|-------|------|-------|
| Backend unit | Validation rules, error middleware, alias resolution | `services/backend/mobile/*_test.go` |
| Backend integration | End-to-end handler validation with fake DB | `services/backend/mobile/api_validation_test.go` |
| Mobile unit | Zod schema parsing, error parser, response validators | `apps/mobile-patient/src/lib/api/__tests__/*`, `apps/mobile-staff/src/lib/trpc/__tests__/*` |
| CI | OpenAPI drift detection | `.github/workflows/openapi-check.yml` |
| Manual | Legacy mobile app compatibility (N-1) | Verify `/mobile/*` with old field names still works |

**Test ordering:** Write validation tests alongside validation wiring (immediate feedback loop). Run `encore test ./mobile` after each Wave 1 task. Run mobile typecheck after each Wave 2 task.

---

## Rollback Plan

| Scenario | Rollback Action | Recovery Time |
|----------|----------------|---------------|
| Validation too strict (false rejects) | Revert `types.go` validation tags; keep middleware | ~5 min |
| Mobile staff app broken by field rename | Revert `packages/api-client/src/schemas.ts` and staff app changes; backend aliases remain | ~10 min |
| Error middleware breaks existing clients | Remove `ErrorMiddleware` from `middleware.go` chain; revert to Encore-native error shape | ~5 min |
| `/mobile/v1/*` endpoints fail | Remove `api_v1.go`; clients fall back to `/mobile/*` | ~2 min |
| OpenAPI CI blocking merges | Disable `openapi-check.yml` job temporarily | ~1 min |

**Pre-deploy safety:**
- Verify locally with `encore run`
- Keep legacy `/mobile/*` endpoints untouched until v0.9
- Feature-flag validation strictness via env var `MOBILE_VALIDATION_STRICT` (default `true`) if needed

---

## DAG Dependency Graph

```
Wave 1: Foundation
  ┌─────────────────┐
  │ errors.go       │ ──┐
  │ (REQ-ERR01)     │   │
  └─────────────────┘   │
  ┌─────────────────┐   │
  │ validator.go    │   │
  │ (REQ-VAL*)      │   │
  └─────────────────┘   │    ┌──────────────────────┐
  ┌─────────────────┐   ├──→ │ middleware.go        │ ──→ api.go, api_shifts.go
  │ error_middleware│───┘    │ (wire middleware)    │     (REQ-VAL01–04)
  │ (REQ-ERR02)     │        └──────────────────────┘
  └─────────────────┘                │
                                     │
                                     ▼
                          ┌──────────────────────┐
                          │ api_validation_test  │
                          │ api_error_middleware │
                          │ (REQ-TEST01,02)      │
                          └──────────────────────┘

Wave 2: Alignment + Mobile
  ┌──────────────────────────┐
  │ types.go (aliases)       │ ──→ api.go (alias resolution)
  │ (REQ-ALIGN01)            │
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ packages/api-client/     │ ──→ apps/mobile-staff/src/lib/api.ts
  │ schemas.ts, mobile-      │     apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts
  │ contract.ts              │     (REQ-ALIGN02,03)
  │ (REQ-ALIGN02)            │
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ apps/mobile-patient/src/ │
  │ lib/api/schemas.ts       │ ──→ patient-self.ts (safeParse)
  │ (REQ-MOB01)              │     (REQ-MOB01, REQ-MOB03, REQ-ERR03)
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ apps/mobile-staff/src/   │
  │ lib/trpc/response-       │ ──→ api.ts (critical paths)
  │ validator.ts             │     (REQ-MOB02, REQ-MOB03)
  │ (REQ-MOB02)              │
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ apps/mobile-patient/src/ │
  │ lib/api/error-parser.ts  │
  │ (REQ-ERR03)              │
  └──────────────────────────┘

Wave 3: Versioning + Spec + Tests
  ┌──────────────────────────┐
  │ api_v1.go                │
  │ (REQ-VER01)              │ ──→ depends on Wave 1 + Wave 2 (stable contracts)
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ docs/openapi/openapi.json│
  │ .github/workflows/       │ ──→ depends on all endpoints stable
  │ openapi-check.yml        │
  │ (REQ-OAPI01, REQ-OAPI02) │
  └──────────────────────────┘
  ┌──────────────────────────┐
  │ patient-self.test.ts     │
  │ (REQ-TEST03)             │ ──→ depends on Wave 2 schemas
  └──────────────────────────┘
```

---

## Risks

| Risk | Mitigation in Plan |
|------|-------------------|
| Encore typed-endpoint error body rewriting may not support exact RFC 9457 nested shape | Middleware uses `middleware.Response` with custom payload; if framework overrides, document Encore-native shape as transitional and achieve full RFC 9457 on `/mobile/v1/*` raw endpoints in v0.9 |
| Mobile staff app has many tRPC call sites — missing one safeParse leaves crash vector | Focus on **critical mutations only** (vitals, notes, medications, tasks); list exact call sites in Task 2.6 |
| `blood_pressure` string parsing (`"120/80"`) in alias layer is brittle | Use regex `^(\d{1,3})/(\d{1,3})$` with trim + bounds check; on parse failure return `InvalidArgument` |
| Validation on `CreateShift` cross-field (max 24h) requires custom validator | Register `lt_duration=24h` custom validator in `validator.go`; well-tested |
| `/mobile/v1/*` wrappers duplicate endpoint surface — maintenance burden | Wrappers are thin one-liners; remove legacy `/mobile/*` in v0.9 after N-1 window closes |
| OpenAPI generation includes internal endpoints | Verify `encore gen client` scoping; filter manually if needed |
| tRPC bypasses Go REST validation | Documented in Task 3.5; web-vite Zod schema already validates inputs. Full server-side validation deferred to v0.9. |
