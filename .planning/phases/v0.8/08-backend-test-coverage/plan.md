# Implementation Plan: Phase 08 — Backend Test Coverage

## Goal
Fix two build-failing test files and expand Go test coverage on critical untested paths (rbac middleware, auth verifier, tenant middleware, reports service) using table-driven tests, manual fakes, and clock injection, while keeping all packages compiling with `go build ./...`.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Owner File(s) | Wave |
|--------|-------------|---------------|------|
| REQ-FIX01 | Fix `mobile/api_validation_test.go` uuid type mismatch | `mobile/api_validation_test.go` | 1 |
| REQ-FIX02 | Fix `agent/sentry_test.go` undefined function reference | `agent/sentry_test.go` | 1 |
| REQ-RBAC01 | Tests for `rbac/middleware.go` — OpenFGA check paths, permission denied, shadow mode, chaining, skip paths | `rbac/middleware_test.go` | 1 |
| REQ-RBAC02 | Tests for `rbac/permissions.go` — edge cases in `GetPermissionInfo`, `PermissionGroup` validation, matrix consistency | `rbac/permissions_test.go` | 1 |
| REQ-AUTH01 | Tests for `auth/verifier.go` — JWT verification edge cases (expired, malformed, wrong key, missing claims, replay, cache TTL) | `auth/verifier_test.go` | 2 |
| REQ-TENANT01 | Tests for `tenant/middleware.go` — tenant context injection, missing tenant, multi-tenant isolation, response headers | `tenant/middleware_test.go` | 2 |
| REQ-REPORTS01 | Tests for `reports/service.go` — helper functions, scheduled report CRUD error paths, analytics error paths, query validation | `reports/service_test.go` | 2 |
| REQ-PAT01 | Clock injection — add `now func() time.Time` to `reports.Service` and `auth.TokenVerifier` | `reports/service.go`, `auth/verifier.go` | 3 |
| REQ-PAT02 | Transaction rollback helper for DB tests (Encore `et.NewTestDatabase` wrapper) | `test/integration/fixtures/db.go` | 3 |
| REQ-CI01 | Coverage report generation script (`go test -coverprofile`) | `scripts/coverage-backend.sh` | 3 |
| REQ-CI02 | Coverage gate comment — document 60% target, not enforced yet | `docs/coverage/backend-v0.8-coverage.md` | 3 |

---

## Files

### New Files

| File | Purpose | Est. Lines |
|------|---------|------------|
| `services/backend/rbac/middleware_test.go` | Table-driven tests for all middleware constructors, Encore middleware signatures, HTTP middleware variants, chaining, skip-path logic | 420 |
| `services/backend/rbac/permissions_test.go` | Edge-case tests for `GetPermissionInfo` (all permissions), `PermissionGroup` consistency, `PermissionMatrix` completeness | 180 |
| `services/backend/auth/verifier_test.go` | RSA-signed JWT tests for `VerifyToken`, JWKS cache TTL, replay detection, claim extraction, error mapping | 380 |
| `services/backend/tenant/middleware_test.go` | Fake Encore request tests for `TenantMiddleware`, `RequireTenant`, `TenantInjector`, `TenantResponse`, `ErrorResponse` | 260 |
| `services/backend/reports/service_test.go` | Tests for `requireTenant`, `getUserID`, `auditLog`, scheduled report CRUD error paths, analytics structure validation, query building | 450 |
| `services/backend/test/integration/fixtures/db.go` | `NewTestDB(t)` wrapper around `et.NewTestDatabase` with automatic migration and cleanup | 60 |
| `scripts/coverage-backend.sh` | Generates per-package coverage report, outputs markdown table | 40 |
| `docs/coverage/backend-v0.8-coverage.md` | Coverage baseline document with 60% target and current snapshot | 30 |

### Modified Files

| File | Changes | Est. Lines Changed |
|------|---------|-------------------|
| `services/backend/mobile/api_validation_test.go` | Change `validUUID` and struct literals from `string` to `uuid.UUID` (`uuid.New()` not `.String()`) | 5 |
| `services/backend/agent/sentry_test.go` | Rename `hashForSentry` → `truncateForSentry`; update expected values to match truncation logic | 3 |
| `services/backend/reports/service.go` | Add `now func() time.Time` field to `Service`; default in `initService`; replace all `time.Now()` with `s.now()` | 25 |
| `services/backend/auth/verifier.go` | Add `now func() time.Time` field to `TokenVerifier`; default in constructors; replace `time.Now()` / `time.Since` with `v.now()` / `v.now().Sub()` | 15 |

### Deleted Files
None.

---

## Wave Breakdown

### Wave 1: Fix Build Failures + RBAC Tests
> **Goal:** Unblock mobile and agent packages; secure rbac middleware and permission edge cases.
> **Estimated total:** ~1,000 new/modified lines.

#### Task 1.1 — Fix mobile test uuid types (REQ-FIX01)
- **File:** `services/backend/mobile/api_validation_test.go`
- **Changes:**
  - `validUUID := uuid.New().String()` → `validUUID := uuid.New()` (type `uuid.UUID`)
  - In `TestCreateShiftValidation`: `StaffID: uuid.New().String()` → `StaffID: uuid.New()`
  - In `TestAddClinicalNoteValidation` / `TestUpdateClinicalNoteValidation`: `PatientID: uuid.New().String()` → `PatientID: uuid.New()`
- **Acceptance:** `go build ./mobile/...` compiles; `go test ./mobile/...` runs (may skip if no DB).

#### Task 1.2 — Fix agent sentry test function name (REQ-FIX02)
- **File:** `services/backend/agent/sentry_test.go`
- **Changes:**
  - Rename `hashForSentry` call to `truncateForSentry` in `TestHashForSentry`
  - Update test name to `TestTruncateForSentry`
- **Acceptance:** `go build ./agent/...` compiles; `go test ./agent/...` passes.

#### Task 1.3 — RBAC middleware tests (REQ-RBAC01)
- **File:** `services/backend/rbac/middleware_test.go`
- **Test categories (table-driven, `t.Run`):**
  1. `TestNewMiddleware` — nil config, strict mode, default role
  2. `TestRBACMiddleware` — role from claims context, role from user context, default role fallback, strict mode rejection, permission set injection, checker injection
  3. `TestRequirePermission` / `TestRequireAnyPermission` / `TestRequireAllPermissions` — allowed, denied, missing role
  4. `TestRequireRole` / `TestRequireStaff` / `TestRequireClinical` / `TestRequireAdmin` — sufficient role, insufficient role, missing role
  5. `TestChain` — reverse order execution, short-circuit on denial
  6. `TestSkipPathMiddleware` — exact match, prefix match, non-match applies RBAC
  7. `TestNewHTTPMiddleware` — header extraction, default role, strict mode
  8. `TestPermissionMiddlewareHTTP` / `TestRoleMiddlewareHTTP` — allow, deny, missing role
  9. `TestForbiddenResponse` / `TestWriteForbidden` — correlation ID propagation, JSON structure
- **Fakes:** `newTestRequest(ctx)` and `mockNext()` copied from `auth/service_middleware_test.go` pattern; `mockEncoreRequest` with configurable headers and path.
- **Acceptance:** `go test ./rbac/...` passes; `go build ./rbac/...` compiles.

#### Task 1.4 — RBAC permissions edge-case tests (REQ-RBAC02)
- **File:** `services/backend/rbac/permissions_test.go`
- **Test categories:**
  1. `TestGetPermissionInfo_AllPermissions` — iterate `PermissionMatrix`, ensure every permission has non-empty `DisplayName`, `Category`
  2. `TestGetPermissionInfo_Unknown` — unknown permission returns sensible defaults
  3. `TestGetPermissionGroups_Consistency` — every group permission exists in matrix; no duplicates
  4. `TestPermissionMatrix_RoleCompleteness` — every defined role has a matrix entry; `RoleUnknown` has empty slice
- **Acceptance:** `go test ./rbac/...` passes.

#### Wave 1 Success Criteria
- [ ] `go build ./mobile/...` succeeds
- [ ] `go build ./agent/...` succeeds
- [ ] `go test ./rbac/...` passes with ≥10 new test functions
- [ ] `encore check --tests` passes

---

### Wave 2: Auth Verifier + Tenant Middleware + Reports Service Tests
> **Goal:** Cover JWT verification edge cases, tenant isolation middleware, and reports service business logic.
> **Dependencies:** Wave 1 (build failures fixed; wave ordering ensures rbac patterns are established).
> **Estimated total:** ~1,200 new lines.

#### Task 2.1 — Auth verifier tests (REQ-AUTH01)
- **File:** `services/backend/auth/verifier_test.go`
- **Test categories:**
  1. `TestVerifyToken_Valid` — sign token with test RSA key, verify via `NewTokenVerifierWithJWKS`, assert all claims extracted
  2. `TestVerifyToken_Expired` — signed expired token returns `ErrExpiredToken`
  3. `TestVerifyToken_NotYetValid` — signed future token returns `ErrTokenNotYetValid`
  4. `TestVerifyToken_InvalidSignature` — token signed with wrong RSA key returns `ErrInvalidSignature`
  5. `TestVerifyToken_Malformed` — garbage string returns `ErrMalformedToken`
  6. `TestVerifyToken_MissingKeyID` — token without `kid` header returns `ErrMalformedToken`
  7. `TestVerifyToken_WrongIssuer` — correct signature, wrong `iss` returns `ErrInvalidIssuer`
  8. `TestVerifyToken_WrongAudience` — correct signature, wrong `aud` returns `ErrInvalidAudience`
  9. `TestVerifyToken_MissingUserID` — token without `x-user-id` or `sub` returns `ErrInvalidClaims`
  10. `TestVerifyToken_Replay` — same `jti` twice returns `ErrReplayDetected`
  11. `TestGetPublicKey_CacheHit` — second call with same `kid` does not fetch JWKS
  12. `TestGetPublicKey_CacheExpiry` — manually expire cache via clock injection, trigger re-fetch
  13. `TestExtractClaims` — all standard + custom claims parsed correctly; fallback `sub` → `UserID`
  14. `TestValidateAudience` — single match, no match, empty list
- **Fakes:** Re-use `generateTestRSAKey` and `generateValidToken` patterns from `auth/middleware_test.go`; fix `kid` injection in token header (`token.Header["kid"] = "test-key-1"` before `SignedString`).
- **Acceptance:** `go test ./auth/...` passes; all verifier tests run without network calls.

#### Task 2.2 — Tenant middleware tests (REQ-TENANT01)
- **File:** `services/backend/tenant/middleware_test.go`
- **Test categories:**
  1. `TestTenantMiddleware` — valid auth context injects tenant; missing auth context returns 403 with JSON
  2. `TestRequireTenant` — valid tenant context passes; missing/invalid tenant returns 403
  3. `TestTenantInjector` — `X-Tenant-ID` header injected into context; no header passes through
  4. `TestTenantResponse` — response header `X-Tenant-ID` set when tenant present; nil tenant safe
  5. `TestErrorResponse` — writes correct status, Content-Type, JSON body
  6. `TestGetTenantID` — extracts from context; empty string when missing
- **Fakes:** `newTestRequest(ctx)` from `auth/service_middleware_test.go`; `mockNext()`; custom `middleware.Request` with configurable `Headers` and `Path`.
- **Acceptance:** `go test ./tenant/...` passes.

#### Task 2.3 — Reports service tests (REQ-REPORTS01)
- **File:** `services/backend/reports/service_test.go`
- **Test categories:**
  1. `TestRequireTenant` — missing tenant returns `errs.PermissionDenied`; invalid UUID format returns error
  2. `TestGetUserID` — empty auth.UserID returns `uuid.Nil`; valid string parses to UUID
  3. `TestAuditLog` — nil logger is no-op; create/update/delete/read paths call correct logger method
  4. `TestCreateScheduledReport_InvalidType` — invalid `ReportType` returns `errs.InvalidArgument`
  5. `TestUpdateScheduledReport_InvalidID` — non-UUID string returns `errs.InvalidArgument`
  6. `TestUpdateScheduledReport_NotFound` — valid ID but no row returns `errs.NotFound`
  7. `TestDeleteScheduledReport_InvalidID` — non-UUID string returns `errs.InvalidArgument`
  8. `TestListReportHistory_LimitClamping` — limit ≤0 or >200 clamped to 50
  9. `TestListScheduledReports_Pagination` — offset calculated correctly; total pages math
  10. `TestListScheduledReports_InvalidIsActive` — non-bool string returns `errs.InvalidArgument`
  11. `TestGetBedOccupancyForecast_Structure` — returns forecast with 7 days when historical data exists (integration with `et.NewTestDatabase`)
  12. `TestGetRevenueLeakagePatterns_Structure` — returns report with patterns slice initialized
  13. `TestGetVoiceEscalationMetrics_Structure` — metrics fields populated correctly
  14. `TestGetNetworkOccupancy` / `TestGetNetworkRevenue` / `TestGetNetworkSatisfaction` — no DB panic on empty tables
- **Fakes:** For unit tests without DB, test helper functions directly. For DB-touching tests, use `encore test` with `et.NewTestDatabase(t)` (requires `encore.dev/et` import). Use manual fake `auditlog.Logger` by setting `s.logger = &fakeAuditLogger{}`.
- **Acceptance:** `go test ./reports/...` passes; `encore test ./reports` passes if run with Docker.

#### Wave 2 Success Criteria
- [ ] `go test ./auth/...` passes with ≥12 new verifier test cases
- [ ] `go test ./tenant/...` passes with ≥6 new middleware test cases
- [ ] `go test ./reports/...` passes with ≥10 new service test cases
- [ ] `go build ./...` compiles across all backend packages

---

### Wave 3: Clock Injection + CI Coverage Gate + Coverage Report
> **Goal:** Eliminate time flakiness; establish coverage baseline documentation.
> **Dependencies:** Wave 2 (all new tests written; clock injection must not break them).
> **Estimated total:** ~170 new/modified lines.

#### Task 3.1 — Clock injection in reports service (REQ-PAT01)
- **File:** `services/backend/reports/service.go`
- **Changes:**
  - Add `now func() time.Time` to `Service` struct
  - In `initService`: `now: time.Now`
  - Replace every `time.Now()` call in service methods with `s.now()`
- **Acceptance:** Existing tests still pass; new service tests can freeze time via `s.now = func() time.Time { return frozen }`.

#### Task 3.2 — Clock injection in auth verifier (REQ-PAT01)
- **File:** `services/backend/auth/verifier.go`
- **Changes:**
  - Add `now func() time.Time` to `TokenVerifier` struct
  - In constructors: `now: time.Now`
  - In `fetchJWKS`: `v.jwksLastFetch = v.now()`
  - In `getPublicKey`: `v.now().Sub(v.jwksLastFetch) > v.jwksCacheTTL`
- **Acceptance:** `go test ./auth/...` passes; `TestGetPublicKey_CacheExpiry` can advance clock without `time.Sleep`.

#### Task 3.3 — DB test helper (REQ-PAT02)
- **File:** `services/backend/test/integration/fixtures/db.go`
- **Changes:**
  - `func NewTestDB(t *testing.T) *sqldb.Database` — wraps `et.NewTestDatabase(t)`, runs migrations, returns handle
  - `func WithTestDB(t *testing.T, fn func(db *sqldb.Database))` — auto-cleanup pattern
- **Acceptance:** Used by at least one reports test; compiles with `encore test`.

#### Task 3.4 — Coverage report script (REQ-CI01)
- **File:** `scripts/coverage-backend.sh`
- **Changes:**
  - Runs `go test -coverprofile=coverage.out ./...` for pure packages
  - Runs `encore test -coverprofile=coverage.encore.out ./...` for Encore packages (if supported)
  - Generates markdown table: package, coverage %, delta from baseline
- **Acceptance:** Script exits 0; produces readable markdown.

#### Task 3.5 — Coverage gate document (REQ-CI02)
- **File:** `docs/coverage/backend-v0.8-coverage.md`
- **Contents:**
  - Baseline per-package coverage (before phase)
  - Target: 60% on rbac, auth, tenant, reports packages
  - Enforcement: deferred to v0.9; gate is informational only
  - How to run coverage locally
- **Acceptance:** Document committed; no CI workflow changes.

#### Wave 3 Success Criteria
- [ ] `go build ./...` compiles
- [ ] `go test ./reports/...` passes with frozen-time assertions
- [ ] `go test ./auth/...` passes with cache-expiry test using clock injection
- [ ] Coverage report generated and saved to `docs/coverage/`
- [ ] `encore check --tests` passes

---

## Test Strategy

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| **Pattern** | Table-driven with `t.Run(tt.name, ...)` | Standard Go idiom; readable; parallel-safe |
| **Fakes** | Manual structs implementing interfaces | No mock framework dependency; matches existing `auth/middleware_test.go` pattern |
| **Middleware fakes** | `middleware.NewRequest(ctx, &encore.Request{...})` + `mockNext()` | Already proven in `auth/service_middleware_test.go` and `mobile/api_error_middleware_test.go` |
| **JWT signing** | Real RSA-2048 keys via `rsa.GenerateKey`; `jwt.SigningMethodRS256` | Ensures `auth/verifier.go` crypto paths are exercised; avoid fake signatures that bypass verification |
| **DB tests** | `encore test` with `et.NewTestDatabase(t)` for reports service | Encore provides isolated migrated DB clones; no testcontainers needed |
| **Clock control** | `now func() time.Time` field with `time.Now` default | Minimal production change; zero-cost abstraction; deterministic assertions |
| **Coverage inflation guard** | Skip getters/setters, simple type constructors | Focus on conditional logic, error paths, security boundaries |
| **Compliance exclusion** | Do NOT test `compliance/` or `engagement/` packages | Explicitly out of scope per CONTEXT.md |
| **CI gate** | Document-only; no workflow enforcement | Baseline must be established before enforcement in v0.9 |

---

## Rollback Plan

1. **Per-wave commits:** Each wave committed separately (`git commit -m "test(backend): wave 1 — fix build failures + rbac tests"`).
2. **Revert single wave:** `git revert <wave-commit>` — build fixes are independent; test files can be deleted without affecting production code.
3. **Clock injection rollback:** If `now func() time.Time` causes runtime issues (unlikely, defaults to `time.Now`), revert the two production files (`reports/service.go`, `auth/verifier.go`) while keeping tests.
4. **Build break emergency:** If any change breaks `go build ./...`, immediately revert the offending file; Wave 1 build fixes are highest priority.
5. **Coverage report only:** `docs/` and `scripts/` changes are zero-risk; never block on them.

---

## DAG Dependency Graph (Text)

```
Wave 1
  ├─ FIX01  →  mobile/api_validation_test.go compiles
  ├─ FIX02  →  agent/sentry_test.go compiles
  ├─ RBAC01 →  rbac/middleware_test.go passes
  └─ RBAC02 →  rbac/permissions_test.go passes
         │
         ▼
Wave 2  (depends: Wave 1 build fixes complete)
  ├─ AUTH01   →  auth/verifier_test.go passes
  │       └─ depends on: fixtures/tokens.go RSA patterns (read-only)
  ├─ TENANT01 →  tenant/middleware_test.go passes
  │       └─ depends on: RBAC01 (middleware fake patterns established)
  └─ REPORTS01 →  reports/service_test.go passes
          └─ depends on: PAT01 clock injection (soft — can test without, then freeze)
         │
         ▼
Wave 3  (depends: Wave 2 tests stable)
  ├─ PAT01  →  reports/service.go + auth/verifier.go modified
  │     ├─ reports: time.Now() → s.now()
  │     └─ auth: time.Now()/time.Since → v.now()/v.now().Sub()
  ├─ PAT02  →  test/integration/fixtures/db.go added
  ├─ CI01   →  scripts/coverage-backend.sh added
  └─ CI02   →  docs/coverage/backend-v0.8-coverage.md added

Critical path:
  FIX01 → FIX02 → RBAC01 → AUTH01 → PAT01 → CI01
```

---

## Risks

| Risk | Mitigation |
|------|------------|
| Encore `middleware.Request` internals change | Use `middleware.NewRequest` public API only; avoid struct literal `{}` where possible (tenant tests may use `{}` as in `mobile/api_error_middleware_test.go`) |
| `et.NewTestDatabase` unavailable or slow | Fallback: test helper functions (`requireTenant`, `getUserID`, `auditLog`) without DB; skip heavy DB tests with `t.Skip` if `encore test` not running |
| RSA key generation slows tests | Generate once per `TestTokenVerifier` run, not per sub-test; cache in package-level var |
| Clock injection changes goroutine behavior in `cleanupSeenTokens` | Do NOT modify `cleanupSeenTokens` goroutine; only inject clock into `fetchJWKS` and `getPublicKey` cache logic |
| `reports/service.go` has 1,423 lines — too much for one phase | Test highest-ROI paths only: helper functions, validation error paths, scheduled report CRUD; defer full SQL query-path integration to v0.9 |
| Coverage target unrealistic | Gate is document-only; no CI enforcement; actual numbers measured at end of phase |

---

## Validation Checklist (Before Marking Done)

- [ ] `go build ./mobile/...` succeeds
- [ ] `go build ./agent/...` succeeds
- [ ] `go test ./rbac/...` passes
- [ ] `go test ./auth/...` passes
- [ ] `go test ./tenant/...` passes
- [ ] `go test ./reports/...` passes
- [ ] `go build ./...` succeeds (all backend packages)
- [ ] `encore check --tests` passes
- [ ] Coverage report generated (`scripts/coverage-backend.sh`)
- [ ] `git diff --stat` matches planned file list
