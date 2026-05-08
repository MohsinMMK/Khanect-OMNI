# Plan Review: Phase 08 — Backend Test Coverage

**Reviewer:** Subagent review  
**Date:** 2026-05-08  
**Source:** `plan.md` (`.planning/phases/v0.8/08-backend-test-coverage/plan.md`)  
**Scope:** Completeness, feasibility, edge cases, REQ-ID coverage  

---

## 1. REQ-ID Traceability

**Blocker:** `CONTEXT.md` was not found in the chain-run directory (`dba54693`) or anywhere in the repository root.  
- Cannot verify whether all REQ-IDs from `CONTEXT.md` are covered.  
- The plan defines 11 REQ-IDs (FIX01–FIX02, RBAC01–RBAC02, AUTH01, TENANT01, REPORTS01, PAT01–PAT02, CI01–CI02). Without `CONTEXT.md`, traceability is **unverified**.

**Note:** If `CONTEXT.md` exists under a different name (e.g., `.planning/CONTEXT.md`, `docs/40-plans/CONTEXT.md`), the plan author should cite it explicitly.

---

## 2. Build Failures (Wave 1)

**Correct — diagnoses verified by compilation:**

| Claim | Evidence | Status |
|-------|----------|--------|
| `mobile/api_validation_test.go` uuid type mismatch | `go test -c ./mobile/...` fails with 11 errors: `cannot use validUUID (variable of type string) as uuid.UUID value` (`api_validation_test.go:22`, `35`, `44`, etc.) | ✅ Confirmed |
| `agent/sentry_test.go` undefined `hashForSentry` | `go test -c ./agent/...` fails: `undefined: hashForSentry` (`sentry_test.go:23`) | ✅ Confirmed |

**Fix accuracy:**
- `mobile`: `validUUID := uuid.New().String()` → `validUUID := uuid.New()` (type `uuid.UUID`) is correct. Also `StaffID: uuid.New().String()` → `StaffID: uuid.New()` and `PatientID: uuid.New().String()` → `PatientID: uuid.New()` are correct per `mobile/types.go` (`CreateShiftRequest.StaffID uuid.UUID`, `AddClinicalNoteRequest.PatientID uuid.UUID`).
- `agent`: Function is `truncateForSentry` in `agent/sentry.go:154`. Rename call and test name is correct.

**Note:** The plan estimates 5 lines changed for mobile and 3 for agent. The mobile fix touches ~5 assignments plus the `validUUID` declaration — estimate is reasonable.

---

## 3. RBAC Middleware Testability (REQ-RBAC01)

**Verdict: Testable without Encore runtime.**

Evidence:
- `rbac/middleware.go` operates on `context.Context` and `middleware.Request`.
- `auth/service_middleware_test.go` already demonstrates the exact fake pattern needed:
  ```go
  func newTestRequest(ctx context.Context) middleware.Request {
      return middleware.NewRequest(ctx, &encore.Request{Headers: make(http.Header)})
  }
  func mockNext() (middleware.Next, *bool) { ... }
  ```
- `RBACMiddleware` and all `Require*` helpers are pure functions — no DB, no network, no goroutines.

**Missing edge case in plan:**
- `handleForbidden` has an `OnForbidden` config branch that is dead code (empty block after `if m.config.OnForbidden != nil`). The plan lists `TestForbiddenResponse` / `TestWriteForbidden` but does **not** mention testing the `OnForbidden` callback path. If the config field is meant to be used, this is untested dead code. If it is not meant to be used, it should be removed or noted as technical debt.
- `RoleFromHeaderExtractor` (line 97) always returns `RoleUnknown` with `nil` error because it cannot access the request. The plan does not flag this as a bug or incomplete implementation. Testing it will reveal it always returns `RoleUnknown` — the test should document this behavior or the plan should note the limitation.

---

## 4. RBAC Permissions Testability (REQ-RBAC02)

**Verdict: Fully testable, zero dependencies.**

Evidence:
- `permissions.go` contains only maps, slices, and switch statements.
- `GetPermissionInfo` has a switch covering all 55 permissions but returns `DisplayName: ""` for unknown permissions (the default case sets nothing). The plan's `TestGetPermissionInfo_Unknown` should verify this behavior explicitly.
- `GetPermissionGroups` returns a hard-coded slice. Consistency check is valuable.

**Missing edge case:**
- `PermissionMatrix` does not contain `RoleUnknown`. The plan correctly notes `RoleUnknown` should have an empty slice, but does not explicitly test that `GetPermissionsForRole(RoleUnknown)` returns `nil` (or empty slice) and that `HasPermission(RoleUnknown, any)` returns `false`.

---

## 5. Auth Verifier Testability (REQ-AUTH01)

**Verdict: Testable with manual RSA key fakes.**

Evidence:
- `auth/middleware_test.go` already has `generateTestRSAKey`, `generateValidToken`, `generateExpiredToken`, and `generateTokenWithWrongKey` (lines 152–212). The plan correctly identifies these patterns can be reused.
- `TokenVerifier` can be constructed with `NewTokenVerifierWithJWKS` to bypass network calls.

**Blocker / Risk — Cache expiry test:**
- The plan's `TestGetPublicKey_CacheExpiry` claims to "manually expire cache via clock injection, trigger re-fetch."
- However, `fetchJWKS()` performs an HTTP request to `v.supabaseURL + "/auth/v1/certs"`. If the verifier is constructed with `NewTokenVerifierWithJWKS` (JWKS pre-seeded), `fetchJWKS` is never called for the initial key lookup — but if the key is missing from the pre-seeded JWKS, it **will** call `fetchJWKS`.
- The test must either:
  1. Pre-seed with a JWKS containing the key, then manually expire cache and assert re-fetch is triggered (but the re-fetch will network-fail), or
  2. Inject a fake `httpClient` or mock `fetchJWKS`.
- The plan does **not** mention mocking `fetchJWKS` or injecting an `httpClient`. Without this, `TestGetPublicKey_CacheExpiry` will either fail with a network error or be untestable as described.

**Missing edge cases:**
- **Goroutine leak:** `NewTokenVerifier` and `NewTokenVerifierWithJWKS` both start `go v.cleanupSeenTokens()`. This goroutine runs until the test process exits. The plan does not mention stopping it. For deterministic tests, the verifier should expose a `Stop()` method or the plan should accept goroutine leakage in tests.
- **Concurrent access:** `seenTokens` map is protected by `sync.RWMutex`, but the plan does not include concurrent `VerifyToken` calls or race detection tests (`go test -race`). Given replay protection is security-critical, a concurrent-replay test is warranted.
- **`getUserID` error swallowing:** `getUserID` in `reports/service.go` ignores errors from `auth.UserID()` and `uuid.Parse()`. The plan does not test malformed user ID strings.

---

## 6. Tenant Middleware Testability (REQ-TENANT01)

**Verdict: Testable with same fake patterns as RBAC.**

Evidence:
- `tenant/middleware.go` uses only `middleware.Request`, `context.Context`, and `tenant` package helpers.
- `tenant/tenant_test.go` already exists and tests context injection/extraction.

**Missing edge case / architectural note:**
- `TenantResponse(tc *TenantContext)` is **not** a standard middleware constructor — it takes a `*TenantContext` parameter rather than extracting it from context. This means it cannot be used as `TenantResponse()` in a middleware chain; it must be used as `TenantResponse(tc)` where `tc` is known at chain construction time. The plan's `TestTenantResponse` should document this unusual signature, or the plan should note it as a potential API design issue.
- `ErrorResponse` writes to `http.ResponseWriter`, not `middleware.Response`. It is a utility function, not Encore middleware. The plan's categorization under "Tenant middleware tests" is slightly misleading — it is an HTTP helper test.

---

## 7. Reports Service Testability (REQ-REPORTS01)

**Verdict: Partially testable without Encore stack; DB tests require `encore test`.**

Evidence:
- Helper functions (`requireTenant`, `getUserID`, `auditLog`, `auditLogRead`) are package-level or methods with no external dependencies other than `context` and `auth.UserID()`.
- `requireTenant` returns `errs.PermissionDenied` for empty tenant and raw `uuid.Parse` error for invalid UUID. The plan says "invalid UUID format returns error" — correct, but imprecise: it returns the raw `uuid.Parse` error, not `errs.InvalidArgument`.
- `auditLog` and `auditLogRead` both have nil-logger guards. The plan correctly notes testing the nil path.

**Line count risk:**
- `reports/service.go` has **11** `time.Now()` calls (lines 50, 152, 214, 352, 450, 630, 631, 636, 793, 867, 1001, 1110).
- The plan estimates 25 lines changed for clock injection. Replacing 11 calls + adding struct field + modifying `initService` + any import changes will likely exceed 25 lines. Estimate is **optimistic**; expect 35–50 lines.

**Missing edge cases:**
- **`getUserID` ignores `auth.UserID()` error:** If `auth.UserID()` returns an error, `getUserID` returns `uuid.Nil`. The plan does not test this error branch.
- **`ListReportHistory_LimitClamping`:** The plan says "limit ≤0 or >200 clamped to 50". Need to verify the actual clamping logic in `ListReportHistory` exists — from inspection, the clamping logic is present but should be confirmed.
- **`ListScheduledReports_InvalidIsActive`:** The plan says "non-bool string returns errs.InvalidArgument". Need to verify `ListScheduledReports` parses `is_active` as a boolean query param. This logic should be inspected during implementation.
- **DB panic on empty tables:** The plan tests `GetNetworkOccupancy`, `GetNetworkRevenue`, `GetNetworkSatisfaction` for "no DB panic on empty tables". These methods perform `JOIN` queries. If tables are empty, `QueryRow` may return `sql.ErrNoRows`. The service must handle this gracefully. From inspection, some methods use `QueryRow` + `COALESCE` which is safe, but others use `Query` + loop which is also safe. This is a valid test category.
- **Existing tests overlap:** `reports/reports_test.go` already has 28 test functions covering structs, validation, and helpers. The plan does not reference these existing tests. New tests should avoid redundant struct-validation tests (e.g., `TestInventorySummaryReport` just checks `TotalItems >= 0`) and focus on service logic.

---

## 8. Clock Injection (REQ-PAT01)

**Verdict: Backward-compatible if implemented correctly.**

Evidence:
- Adding `now func() time.Time` to `Service` and `TokenVerifier` with `time.Now` as the default is a standard, non-breaking pattern.
- `initService` sets `now: time.Now`; constructors for `TokenVerifier` do the same.
- Existing callers that construct `Service` via `initService()` or `TokenVerifier` via `NewTokenVerifier*` will see no behavior change.

**Risk:**
- `TokenVerifier` has a background goroutine `cleanupSeenTokens` that uses `time.NewTicker` and `time.Now()`. The plan explicitly says "Do NOT modify `cleanupSeenTokens` goroutine." This is correct — the goroutine's `time.Now()` is acceptable because it only cleans up expired entries and does not affect deterministic test assertions.
- However, tests that create many `TokenVerifier` instances will leak goroutines. The plan should note this or provide a cleanup mechanism.

---

## 9. DB Test Helper (REQ-PAT02)

**Verdict: Feasible but depends on Encore test infrastructure.**

Evidence:
- `encore.dev/et` provides `et.NewTestDatabase(t)` which creates an isolated, migrated database clone.
- The plan proposes `test/integration/fixtures/db.go` as a wrapper.

**Risk:**
- `encore test` requires Docker or a running PostgreSQL instance. The plan's fallback (`t.Skip` if `encore test` not running) is sensible but should be explicit in the test file.
- `encore test` does **not** use the standard `go test` runner for DB-bound packages. The helper must compile under `encore test`, which has slightly different build tags and environment setup.

---

## 10. Coverage Script & Gate (REQ-CI01 / REQ-CI02)

**Risk:**
- The plan says the script runs `encore test -coverprofile=coverage.encore.out ./...`. It is **unclear** whether `encore test` supports `-coverprofile` in the same way as `go test`. Encore's test runner wraps `go test` but may not pass all flags transparently.
- The plan says "if supported" for Encore coverage, which is a good hedge, but the acceptance criteria "Script exits 0" may be met by silently skipping Encore packages.
- Recommendation: Test `encore test -coverprofile=...` manually before committing the script. If unsupported, generate coverage only for pure packages and document the limitation.

---

## 11. Missing Edge Cases & Risks Summary

| # | Issue | Location | Severity |
|---|-------|----------|----------|
| 1 | `CONTEXT.md` not found — REQ-ID traceability unverified | N/A | Blocker (for traceability) |
| 2 | `fetchJWKS` network call in cache-expiry test — needs mock or pre-seeded JWKS + fake HTTP client | `auth/verifier.go` | Blocker (test will fail) |
| 3 | `OnForbidden` callback is dead code (empty block) — untested and potentially misleading | `rbac/middleware.go:handleForbidden` | Note |
| 4 | `RoleFromHeaderExtractor` always returns `RoleUnknown` — bug or incomplete feature | `rbac/middleware.go:97` | Note |
| 5 | Goroutine leak from `cleanupSeenTokens` — no cleanup in tests | `auth/verifier.go` | Note |
| 6 | No concurrent/race tests for `seenTokens` replay protection | `auth/verifier.go` | Note |
| 7 | `getUserID` swallows errors — not tested | `reports/service.go` | Note |
| 8 | `TenantResponse` unusual signature (param instead of context extraction) | `tenant/middleware.go` | Note |
| 9 | Line estimate for `reports/service.go` changes (~25) is low for 11 `time.Now()` replacements | `reports/service.go` | Note |
| 10 | `encore test -coverprofile` flag support is unverified | `scripts/coverage-backend.sh` | Risk |
| 11 | Plan does not reference existing test files (`reports_test.go`, `rbac_test.go`, `tenant_test.go`) | N/A | Note |
| 12 | `requireTenant` returns raw `uuid.Parse` error for invalid UUID, not `errs.InvalidArgument` | `reports/service.go` | Note |

---

## 12. Overall Assessment

| Criterion | Rating | Notes |
|-----------|--------|-------|
| **Completeness** | ⚠️ Good | Covers build fixes, 4 critical packages, clock injection, CI docs. Missing concurrent/race tests. `CONTEXT.md` missing. |
| **Feasibility** | ⚠️ Mostly feasible | RBAC, tenant, permissions are straightforward. Auth verifier cache-expiry test needs HTTP mock. Reports DB tests need `encore test`. |
| **Accuracy of build failure fixes** | ✅ Accurate | Both failures confirmed by compilation; fixes are correct. |
| **Clock injection backward-compat** | ✅ Yes | Default `time.Now` pattern is safe. |
| **Edge case coverage** | ⚠️ Partial | Missing concurrent access, error swallowing, dead code paths, and goroutine cleanup. |
| **Estimate realism** | ⚠️ Optimistic | `reports/service.go` line count and some test file line counts may be low. |

---

## 13. Recommendations

1. **Locate `CONTEXT.md`** and add a traceability matrix referencing it, or document why it is absent.
2. **Fix `TestGetPublicKey_CacheExpiry` design:** Inject a fake `httpClient` (e.g., `httptest.Server` or custom `http.RoundTripper`) into `TokenVerifier`, or export `fetchJWKS` for testing. Alternatively, test cache expiry by verifying `jwksLastFetch` is updated after calling `getPublicKey` with a mock.
3. **Document `OnForbidden` and `RoleFromHeaderExtractor`** as known limitations or remove the dead code.
4. **Add `Stop()` or `cleanupStop` channel** to `TokenVerifier` to prevent goroutine leaks in tests.
5. **Revise `reports/service.go` line estimate** from 25 to ~40 lines.
6. **Verify `encore test -coverprofile`** before finalizing the coverage script.
7. **Add a concurrent replay test** for `TokenVerifier` (`go test -race` should pass).
8. **Reference existing tests** in the plan to avoid duplication.
