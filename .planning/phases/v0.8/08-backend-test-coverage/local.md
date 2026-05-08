# Backend Test Coverage Audit

## Date
2026-05-08

## Executive Summary

- **72 test files** containing ~**748 test functions** across `services/backend/`
- **Plain `go test` fails for ~15 packages** due to Encore runtime requirement (`sqldb.NewDatabase` panics outside `encore test`)
- **Docker daemon required** to run `encore test ./...`
- **2 test files have build failures** blocking entire packages from running
- **4 packages have zero tests**; **several critical security paths are lightly tested**

---

## 1. Test File Inventory

```
abdm/           5 test files
agent/         32 test files (includes audio/)
appointments/   3 test files
auditlog/       2 test files
auth/           7 test files
billing/        2 test files
compliance/     0 test files
engagement/     0 test files
fulfillment/    1 test file
idempotency/    2 test files
inpatient/      2 test files
inventory/      2 test files
jobs/           2 test files
mobile/         6 test files
observability/  2 test files (agent/ only)
patients/       3 test files
rbac/           1 test file
referrals/      1 test file
reports/        1 test file
security/       2 test files (includes jwt/)
tenant/         2 test files
test/integration/ 1 test file
```

**Top test files by function count:**
| File | Tests |
|------|-------|
| `agent/voice_gateway_test.go` | 40 |
| `appointments/service_test.go` | 31 |
| `billing/service_test.go` | 26 |
| `reports/reports_test.go` | 25 |
| `abdm/service_test.go` | 24 |
| `rbac/rbac_test.go` | 22 |
| `referrals/referral_test.go` | 21 |
| `auth/api_test.go` | 19 |

---

## 2. Coverage from Plain `go test -cover ./...`

> ⚠️ **Encore apps must be run using the `encore` command.** Plain `go test` panics for any package importing `encore.dev/storage/sqldb`.

**Packages that passed plain `go test` (no sqldb dependency in init path):**

| Package | Coverage | Notes |
|---------|----------|-------|
| `backend/agent/audio` | **71.3%** | Audio encoder only |
| `backend/auditlog` | **16.3%** | Very low |
| `backend/observability/agent` | **81.1%** | Metrics + logging |
| `backend/rbac` | **26.9%** | Only checker logic partially tested |
| `backend/security` | **50.0%** | Redis client + misc |
| `backend/security/jwt` | **66.0%** | Validator logic |
| `backend/tenant` | **40.5%** | Partial tenant context tests |

**Packages with 0.0% coverage (no test files or no executable tests):**
- `backend/compliance`
- `backend/engagement`
- `backend/observability/auth`
- `backend/test/integration/fixtures`

**Packages that FAILED (Encore runtime panic or build error):**
- `backend/abdm`
- `backend/agent` (build failure)
- `backend/appointments`
- `backend/auth`
- `backend/billing`
- `backend/fulfillment`
- `backend/idempotency`
- `backend/inpatient`
- `backend/inventory`
- `backend/jobs`
- `backend/mobile` (build failure)
- `backend/patients`
- `backend/referrals`
- `backend/reports`
- `backend/test/integration/auth`

---

## 3. Critical Untested Paths

### 3.1 Mobile API (High Priority)

| File | Lines | Test File | Status |
|------|-------|-----------|--------|
| `mobile/api.go` | **719** | `mobile/api_test.go` | **BLOCKED** — package fails to build |
| `mobile/api_shifts.go` | **359** | `mobile/api_shifts_test.go` | **BLOCKED** |
| `mobile/api_patient_self.go` | **225** | `mobile/api_patient_self_test.go` | **BLOCKED** |
| `mobile/api_error_middleware_test.go` | — | — | Error middleware tested separately |

**Root cause:** `mobile/api_validation_test.go` has a **build error** — uses `uuid.New().String()` (type `string`) where structs expect `uuid.UUID`:

```go
// mobile/types.go:85
PatientID uuid.UUID `json:"patient_id"`

// mobile/api_validation_test.go:22
validUUID := uuid.New().String()  // string
req := RecordVitalRequest{
    PatientID: validUUID,  // ERROR: cannot use string as uuid.UUID
}
```

Same issue affects `CreateShiftRequest.StaffID` (`uuid.UUID`) and other UUID fields in validation tests.

**Impact:** The entire `backend/mobile` package (6 test files, ~1,913 lines of tests) cannot compile or run.

### 3.2 Auth Middleware & Service Layer

| File | Lines | Test File | Status |
|------|-------|-----------|--------|
| `auth/middleware.go` | **276** | `auth/middleware_test.go` (1,065 lines, 17 tests) | **BLOCKED** — Encore panic |
| `auth/service_middleware.go` | **152** | `auth/service_middleware_test.go` (331 lines, 15 tests) | **BLOCKED** |
| `auth/api.go` | **447** | `auth/api_test.go` (507 lines, 19 tests) | **BLOCKED** |
| `auth/verifier.go` | **416** | — | **NO TESTS** |
| `auth/validation.go` | **348** | `auth/validation_test.go` (55 lines) | Partial |

`auth/repository.go:11` calls `sqldb.NewDatabase`, causing init panic in plain `go test`. All auth tests require `encore test`.

### 3.3 RBAC (Very Low Coverage)

| File | Lines | Test File | Status |
|------|-------|-----------|--------|
| `rbac/checker.go` | **455** | `rbac/rbac_test.go` (665 lines, 22 tests) | 26.9% coverage |
| `rbac/middleware.go` | **651** | — | **NO TESTS** |
| `rbac/permissions.go` | **784** | — | **NO TESTS** |
| `rbac/roles.go` | **224** | — | Partial via checker tests |

`rbac/permissions.go` (784 lines) is explicitly called out in AGENTS.md as a large untested file. `rbac/middleware.go` (651 lines) has zero tests.

### 3.4 Tenant

| File | Lines | Test File | Status |
|------|-------|-----------|--------|
| `tenant/middleware.go` | **116** | — | **NO TESTS** |
| `tenant/repository.go` | **109** | — | **NO TESTS** |
| `tenant/context.go` | **132** | `tenant/tenant_test.go` | Partial (40.5%) |

Tenant middleware is critical for multi-tenant isolation but untested.

### 3.5 Zero-Test Packages

| Package | Files | Lines | Risk |
|---------|-------|-------|------|
| `compliance` | `service.go` | 591 | Regulatory/HIPAA risk |
| `engagement` | `service.go` | 492 | Patient engagement |
| `observability/auth` | `alerts.go`, `logging.go`, `metrics.go` | ~2,400 | Security observability |

---

## 4. Test Build Failures

### 4.1 `agent/sentry_test.go` — Undefined Symbol

```
agent\sentry_test.go:23:13: undefined: hashForSentry
FAIL	backend/agent [build failed]
```

**Problem:** Test calls `hashForSentry()` but the actual function is `truncateForSentry(id string) string` in `agent/sentry.go:140`.

**Fix:** Rename test references from `hashForSentry` → `truncateForSentry`, and update expected values accordingly (actual function truncates to 8 chars + `hash:` prefix).

### 4.2 `mobile/api_validation_test.go` — Type Mismatch

```
mobile\api_validation_test.go:22:26: cannot use validUUID (variable of type string) as uuid.UUID value in struct literal
```

**Problem:** `validUUID := uuid.New().String()` produces `string`, but request structs use `uuid.UUID`.

**Fix:** Change to `validUUID := uuid.New()` or use `uuid.MustParse(...)`.

---

## 5. Test Infrastructure

### 5.1 Libraries Used
- **`stretchr/testify`** — used in 5 files (agent circuit_breaker, tts_client, voice_gateway; auditlog tests)
- **`net/http/httptest`** — used in 9 files (auth, abdm, agent, integration)
- **No mocking framework** — no `gomock`, `mockery`, or `testify/mock` found
- **No SQL mocking** — no `sqlmock` or similar

### 5.2 Test Helpers / Fixtures
- `test/integration/fixtures/tokens.go` (10,745 bytes) — JWT token builder with RSA/EC keys for auth testing
- `test/integration/auth/auth_flow_test.go` — integration test for auth flow
- Some packages define inline helpers (e.g., `float64Ptr`, `intPtr` in mobile tests)

### 5.3 Encore Dependency
- **Docker required:** `encore test` spins up containers for Encore runtime
- `scripts/test-backend.sh` enforces Docker daemon check before running `encore test`
- CI runs `encore check --tests` then `encore test ./...`

---

## 6. Package Size vs Test Size

| Package | Source Lines | Test Lines | Ratio |
|---------|-------------|-----------|-------|
| agent | 10,497 | 8,175 | 0.78 |
| auth | 2,541 | 2,920 | 1.15 |
| mobile | 2,198 | 1,913 | 0.87 |
| abdm | 3,819 | 2,676 | 0.70 |
| reports | 2,166 | 462 | 0.21 |
| rbac | 2,114 | 665 | 0.31 |
| billing | 2,659 | 1,293 | 0.49 |
| appointments | 1,385 | 1,263 | 0.91 |
| patients | 731 | 869 | 1.19 |
| inpatient | 1,225 | 1,003 | 0.82 |
| inventory | 1,285 | 539 | 0.42 |
| security | 1,057 | 866 | 0.82 |
| tenant | 357 | 583 | 1.63 |
| fulfillment | 1,113 | 702 | 0.63 |
| jobs | 581 | 357 | 0.61 |
| idempotency | 661 | 481 | 0.73 |
| auditlog | 341 | 358 | 1.05 |
| referrals | 822 | 652 | 0.79 |
| **compliance** | **591** | **0** | **0.00** |
| **engagement** | **492** | **0** | **0.00** |

---

## 7. Recommendations for Phase 0.8

### P0 — Fix Build Failures
1. **`mobile/api_validation_test.go`** — Fix `uuid.New().String()` → `uuid.New()` (affects ~10 struct literals)
2. **`agent/sentry_test.go`** — Replace `hashForSentry` with `truncateForSentry`; update expected outputs

### P1 — Close Critical Gaps
3. **`rbac/middleware.go`** (651 lines) — Add middleware tests for OpenFGA integration paths
4. **`rbac/permissions.go`** (784 lines) — Add permission resolution tests
5. **`auth/verifier.go`** (416 lines) — Add JWT verification edge-case tests
6. **`tenant/middleware.go`** (116 lines) — Add tenant context injection tests
7. **`mobile/api.go`** (719 lines) — After build fix, ensure handler tests run and cover success + error paths

### P2 — Zero-Test Packages
8. **`compliance/service.go`** — Add compliance rule engine tests
9. **`engagement/service.go`** — Add engagement service unit tests
10. **`observability/auth/`** — Add alert/logging/metrics tests

### P3 — Coverage Targets
- Aim for **>60% coverage** on `auth`, `rbac`, `tenant`, `mobile`
- Aim for **>50% coverage** on `billing`, `reports`, `inventory`
- Bring all packages to at least one test file
