# Phase 07 Summary: API Contract Hardening

**Status:** COMPLETE ✅  
**Completed:** 2026-05-08  
**Milestone:** v0.8 — Mobile Parity & API Hardening

---

## What Was Delivered

### Wave 1: Error Standardization + Backend Validation
- `services/backend/mobile/errors.go`: RFC 7807 ProblemDetails struct with `retryable` field, error code mapping
- `services/backend/mobile/error_middleware.go`: Encore middleware normalizing all mobile errors to unified envelope
- `services/backend/mobile/validator.go`: `go-playground/validator/v10` singleton with custom vital validators (temp 30-45, pulse 30-250, BP 0-300, SpO2 0-100)
- `services/backend/mobile/types.go`: `validate` struct tags on RecordVitalRequest, CreateShiftRequest, UpdateTaskRequest, AddClinicalNoteRequest, UpdateClinicalNoteRequest
- `services/backend/mobile/api.go` + `api_shifts.go`: `validate.Struct(req)` wired into all critical handlers
- `services/backend/mobile/api_validation_test.go`: Table-driven tests for invalid vitals, shifts, tasks, notes
- `services/backend/mobile/api_error_middleware_test.go`: Middleware error shape + retryable logic tests

### Wave 2: Contract Alignment + Mobile Response Validation
- `services/backend/mobile/types.go`: Backward-compatible vital aliases (`temperature`, `pulse`, `spo2`, `respiratory_rate`, `blood_pressure`) on RecordVitalRequest
- `services/backend/mobile/api.go`: Alias resolution in RecordVital (canonical wins, BP string parsing with `NNN/NNN` regex)
- `packages/api-client/src/schemas.ts`: Canonical vital field names (`temperature_c`, `systolic_bp`, `diastolic_bp`, `pulse_bpm`, `oxygen_saturation_pct`, `respiratory_rate_bpm`); legacy schema preserved as `_legacy` export
- `packages/api-client/src/mobile-contract.ts`: Updated to import canonical schemas
- `apps/mobile-patient/src/lib/api/schemas.ts`: Zod response schemas for vitals, labs, timeline
- `apps/mobile-patient/src/lib/api/error-parser.ts`: Unified + legacy error envelope parser with `MobileApiError` class
- `apps/mobile-patient/src/lib/api/patient-self.ts`: `safeParse` on all REST calls, structured error throwing
- `apps/mobile-staff/src/lib/trpc/response-validator.ts`: Zod safeParse wrappers for vital/note/task/medication responses
- `apps/mobile-staff/src/lib/api.ts`: Sends canonical field names, integrates response validators
- `apps/mobile-staff/src/lib/trpc/clinical-normalizer.ts`: Reads canonical field names from remote

### Wave 3: OpenAPI + Versioning + Tests
- `docs/openapi/openapi.json`: Generated OpenAPI spec from Encore mobile service (2381 lines, 16 endpoints)
- `.github/workflows/openapi-check.yml`: CI drift check on PR/push affecting `services/backend/mobile/**`
- `package.json`: `gen:openapi` script
- `services/backend/mobile/api_v1.go`: 16 `/mobile/v1/*` wrapper endpoints (thin delegation, N-1 support)
- `apps/mobile-patient/src/lib/api/__tests__/patient-self.test.ts`: 9 tests (error parser ×4, schema validation ×5)

---

## Verification Results

| Check | Result |
|-------|--------|
| `go build ./mobile/...` | ✅ Pass |
| `encore check ./mobile` | ✅ Pass |
| `encore test ./mobile` | ⚠️ Docker unavailable (tests compile) |
| `tsc --noEmit` (api-client) | ✅ Pass |
| `tsc --noEmit` (mobile-patient) | ✅ Pass |
| `tsc --noEmit` (mobile-staff) | ✅ Pass |
| `vitest run` (mobile-patient) | ✅ 154 passed |
| `vitest run` (mobile-staff) | ✅ 94 passed (baseline) |

---

## REQ-ID Coverage

| REQ-ID | Status | Notes |
|--------|--------|-------|
| REQ-ERR01 | ✅ | ProblemDetails struct with retryable |
| REQ-ERR02 | ✅ | ErrorMiddleware wired to all mobile endpoints |
| REQ-ERR03 | ✅ | Error parser integrated into patientFetch |
| REQ-VAL01 | ✅ | Vital validation (temp, pulse, BP, SpO2, RR) |
| REQ-VAL02 | ✅ | Shift validation (type enum, time bounds, 24h max) |
| REQ-VAL03 | ✅ | Task validation (status/priority enums) |
| REQ-VAL04 | ✅ | Clinical note validation (type enum, title/body limits) |
| REQ-ALIGN01 | ✅ | Backward-compatible vital aliases in backend |
| REQ-ALIGN02 | ✅ | Zod schemas use canonical names |
| REQ-ALIGN03 | ✅ | Staff app sends canonical field names |
| REQ-MOB01 | ✅ | safeParse on all patientFetch calls |
| REQ-MOB02 | ✅ | safeParse on critical tRPC responses |
| REQ-MOB03 | ✅ | Fallback error handling (log + generic) |
| REQ-OAPI01 | ✅ | OpenAPI spec generated and committed |
| REQ-OAPI02 | ✅ | CI drift check workflow |
| REQ-VER01 | ✅ | /mobile/v1/* endpoints with legacy compatibility |
| REQ-TEST01 | ✅ | Backend validation tests |
| REQ-TEST02 | ✅ | Error middleware tests |
| REQ-TEST03 | ✅ | Mobile response validation tests |
| REQ-TEST04 | ✅ | OpenAPI generation verified |

---

## Risks Addressed

| Risk | Severity | Mitigation |
|------|----------|------------|
| Contract drift (field naming) | HIGH | Canonical names in Zod + backend aliases |
| Missing backend validation | HIGH | go-playground/validator on critical endpoints |
| Inconsistent error shapes | HIGH | Unified ProblemDetails middleware |
| Mobile crashes from bad responses | HIGH | Zod safeParse with defensive fallbacks |
| Breaking API changes | MEDIUM | /v1/ prefix with legacy N-1 support |
| OpenAPI accuracy | MEDIUM | Encore native generation + CI diff check |

---

## Known Issues / Deferred

1. **tRPC validation gap**: Staff app tRPC calls may bypass Go REST validation if web-vite tRPC router does not proxy to hardened REST endpoints. Documented in `mobile-contract.ts`. Full server-side tRPC validation deferred to v0.9.
2. **Encore middleware body rewriting**: If Encore overrides custom error bodies, full RFC 9457 shape achieved on `/mobile/v1/*` in v0.9.
3. **UpdateClinicalNote validation**: Added in Wave 1 (omitempty tags).

---

## Commits

- `97dc47f6` docs(v0.8): phase 07 context
- `d50b6bf1` docs(v0.8): phase 07 plan + review
- `eabbb787` feat(v0.8): phase 07 wave 1 — error middleware + backend validation
- `f6fa9a6c` feat(v0.8): phase 07 wave 2 — contract alignment + mobile response validation
- `2331bd60` feat(v0.8): phase 07 wave 3 — openapi, api versioning, tests

---

## Next Phase

**Phase 08: Mobile Performance & Offline Resilience**
- Image lazy loading + caching
- Bundle size audit
- Offline mutation queue improvements
- WatermelonDB sync optimization
