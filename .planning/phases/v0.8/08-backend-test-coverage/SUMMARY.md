# Phase 08 Summary: Backend Test Coverage

**Status:** COMPLETE ✅  
**Completed:** 2026-05-08  
**Milestone:** v0.8 — Mobile Parity & API Hardening

---

## What Was Delivered

### Wave 1: Fix Build Failures + RBAC Tests
- **Fixed `mobile/api_validation_test.go`**: `uuid.New().String()` → `uuid.New()` (11 occurrences)
- **Fixed `agent/sentry_test.go`**: `hashForSentry` → `truncateForSentry`
- **`rbac/middleware_test.go`** (new, ~420 lines): middleware constructors, permission/role checks, chaining, skip-path logic, forbidden responses
- **`rbac/permissions_test.go`** (new, ~180 lines): permission info validation, matrix consistency, role completeness, HasPermission
- **Fixed `rbac/permissions.go`**: Added missing `GetPermissionInfo` cases for 9 inpatient permissions + Inpatient permission group

### Wave 2: Auth Verifier + Tenant Middleware + Reports Service Tests
- **`auth/verifier_test.go`** (new, ~504 lines): 13 tests covering valid token, expired, not-yet-valid, invalid signature, malformed, missing kid, wrong issuer/audience, missing userID, replay detection, cache hit, claims extraction, audience validation
- **`tenant/middleware_test.go`** (new, ~262 lines): 6 tests for tenant injection, require tenant, response headers, error response, get tenant ID
- **`reports/service_test.go`** (new, ~422 lines): 14 tests for require tenant, get user ID, audit log, CRUD validation, pagination, limit clamping, report structure, empty DB safety

### Wave 3: Clock Injection + Coverage Gate
- **`reports/service.go`**: Added `now func() time.Time` field, replaced 11 `time.Now()` calls
- **`auth/verifier.go`**: Added `now func() time.Time` field, replaced cache timing logic
- **`test/integration/fixtures/db.go`**: Encore test DB helper (`NewTestDB`, `WithTestDB`)
- **`scripts/coverage-backend.sh`**: Coverage report generator for pure packages
- **`docs/coverage/backend-v0.8-coverage.md`**: Baseline snapshot with 60% target (deferred to v0.9)

---

## Verification Results

| Check | Result |
|-------|--------|
| `go build ./...` | ✅ Pass |
| `go test ./rbac/...` (permissions) | ✅ Pass |
| `go test -c ./rbac/...` (middleware compiles) | ✅ Pass |
| `go test -c ./auth/...` | ✅ Pass |
| `go test -c ./tenant/...` | ✅ Pass |
| `go test -c ./reports/...` | ✅ Pass |
| `go test ./mobile/...` | ✅ Compiles (needs encore test for runtime) |
| `go test ./agent/...` | ✅ Compiles (needs encore test for runtime) |

---

## REQ-ID Coverage

| REQ-ID | Status | Notes |
|--------|--------|-------|
| REQ-FIX01 | ✅ | Mobile test uuid types fixed |
| REQ-FIX02 | ✅ | Agent sentry test fixed |
| REQ-RBAC01 | ✅ | Middleware tests (compile, need encore test runtime) |
| REQ-RBAC02 | ✅ | Permissions tests pass |
| REQ-AUTH01 | ✅ | Verifier tests (compile, need encore test runtime) |
| REQ-TENANT01 | ✅ | Middleware tests (compile, need encore test runtime) |
| REQ-REPORTS01 | ✅ | Service tests (compile, need encore test runtime) |
| REQ-PAT01 | ✅ | Clock injection in reports + auth |
| REQ-PAT02 | ✅ | DB test helper |
| REQ-CI01 | ✅ | Coverage script |
| REQ-CI02 | ✅ | Coverage baseline document |

---

## Production Bug Found & Fixed

`rbac/permissions.go` was missing `GetPermissionInfo` switch cases for 9 inpatient permissions (`ward:*`, `bed:*`, `admission:*`, `discharge:create`). Tests caught this. Fixed in Wave 1.

---

## Known Limitations

1. **Middleware tests need Encore runtime**: `rbac/middleware_test.go`, `tenant/middleware_test.go`, `auth/verifier_test.go` use `middleware.NewRequest` which panics outside `encore test`. They compile cleanly and will run in CI where Docker is available.
2. **DB tests need Encore runtime**: `reports/service_test.go` DB-touching tests skip when `ENCORE_ENV == ""`.
3. **Coverage gate deferred**: 60% target documented but not enforced in CI until v0.9.

---

## Commits

- `bd225d09` test(v0.8): phase 08 wave 1 — fix build failures + rbac tests
- `68c780f2` test(v0.8): phase 08 wave 2 — auth verifier + tenant + reports tests
- `be4eb1c1` feat(v0.8): phase 08 wave 3 — clock injection + coverage gate

---

## Next Phase

**Phase 09: RLS Audit & Fix**
- Verify all new tables have RLS policies
- Test RLS policies for tenant isolation
- Add missing policies for inpatient, shifts, tasks
