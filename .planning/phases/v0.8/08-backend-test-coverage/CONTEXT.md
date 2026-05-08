# Phase 08: Backend Test Coverage — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Expand backend Go test coverage on critical untested paths. Fix build failures blocking existing tests. Target 60%+ coverage on highest-ROI packages.

**Out of scope:**
- Zero-test packages `compliance` and `engagement` (deferred to v0.9)
- Sandbox E2E tests (blocked on credentials)
- Rewriting existing test files
- Tests for simple getters/setters (coverage inflation)
- Full 80% coverage across all packages (unrealistic in one phase)

---

## Current State

### Test Inventory
- **72 test files** across 21+ packages, ~748 test functions
- **Docker required** for `encore test` (PostgreSQL containers)
- **2 build failures** blocking entire packages:
  1. `mobile/api_validation_test.go`: `uuid.New().String()` used where `uuid.UUID` expected
  2. `agent/sentry_test.go`: calls undefined `hashForSentry()` (actual func is `truncateForSentry`)

### Critical Untested Paths (Highest ROI)
| File | Lines | Tests | Risk |
|------|-------|-------|------|
| `rbac/middleware.go` | 651 | 0 | OpenFGA auth bypass vector |
| `rbac/permissions.go` | 784 | 0 | Permission resolution logic |
| `auth/verifier.go` | 416 | 0 | JWT verification edge cases |
| `tenant/middleware.go` | 116 | 0 | Tenant isolation bypass vector |
| `reports/service.go` | 1,423 | 0 | Business-critical reporting |

### Package Coverage (plain go test)
| Package | Coverage | Notes |
|---------|----------|-------|
| `rbac` | 26.9% | Only checker partially tested |
| `auth` | BLOCKED | Encore panic |
| `tenant` | 40.5% | Partial context tests only |
| `reports` | 21% | Only utility functions tested |
| `mobile` | BLOCKED | Build failure |

---

## Requirements (REQ-IDs)

### Build Failures
- **REQ-FIX01**: Fix `mobile/api_validation_test.go` uuid type mismatch
- **REQ-FIX02**: Fix `agent/sentry_test.go` undefined function reference

### RBAC Tests
- **REQ-RBAC01**: Tests for `rbac/middleware.go` — OpenFGA check paths, permission denied handling, shadow mode behavior
- **REQ-RBAC02**: Tests for `rbac/permissions.go` — permission resolution, role mapping, edge cases

### Auth Tests
- **REQ-AUTH01**: Tests for `auth/verifier.go` — JWT verification edge cases (expired, malformed, wrong key, missing claims)

### Tenant Tests
- **REQ-TENANT01**: Tests for `tenant/middleware.go` — tenant context injection, missing tenant handling, multi-tenant isolation

### Reports Tests
- **REQ-REPORTS01**: Tests for `reports/service.go` — report generation, scheduling, SQL query paths, error handling

### Patterns & CI
- **REQ-PAT01**: Add clock interface injection pattern (freeze time in tests)
- **REQ-PAT02**: Add transaction rollback helper for DB tests
- **REQ-CI01**: Add coverage report generation to CI (`go test -coverprofile`)
- **REQ-CI02**: Add coverage gate comment (document threshold, not enforce yet)

---

## Architecture Decisions

1. **Fix build failures first** — unblocks mobile package (1,913 lines of tests)
2. **Target security-critical paths** — rbac, auth, tenant before business logic
3. **Table-driven tests** — standard Go pattern, one test function per logical unit
4. **No mock frameworks** — continue manual fakes pattern (already used in abdm, jobs)
5. **Clock injection** — add `now func() time.Time` field to time-sensitive services
6. **Encore test for integration** — use `encore test` for DB-touching tests; plain `go test` for pure logic
7. **Coverage gate deferred** — document 60% target in CI; enforce in v0.9 after baseline established

---

## External Research Highlights

- Encore `et.NewTestDatabase(t)` creates isolated migrated DB clones
- Encore `et.MockEndpoint` replaces service calls in tests
- Go 1.20+ `go build -cover` enables integration test coverage
- Table-driven tests with `t.Run(tt.name, ...)` is canonical
- testcontainers-go for real PostgreSQL; Encore temp DBs remove need in most cases
- Race detector (`go test -race`) catches concurrency bugs coverage misses

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation |
|---|------|----------|------------|
| 1 | Docker/Encore runtime required | HIGH | Keep GitHub-hosted runners; plain `go test` for pure logic |
| 2 | Mocking Encore services complex | HIGH | Shared test doubles in `test/integration/fixtures/` |
| 3 | DB state contamination | MEDIUM | Transaction rollback per test; fakes for unit tests |
| 4 | Coverage inflation | MEDIUM | Target business logic only; skip getters/setters |
| 5 | time.Now() flakiness | MEDIUM | Inject clock interface; freeze time in tests |
| 6 | Discovering bugs during testing | LOW | File separate tickets; merge in small increments |
| 7 | Maintenance burden | MEDIUM | Delete skipped tests; focus on changed files |

---

## Non-Goals

- Compliance/engagement package tests
- Sandbox E2E tests
- Rewriting existing tests
- 80% global coverage target
- Pact/contract testing
- Load/performance tests

---

## Verification Gate

Before marking complete:
1. `mobile/api_validation_test.go` compiles (`go build ./mobile/...`)
2. `agent/sentry_test.go` compiles (`go build ./agent/...`)
3. New rbac tests pass (`go test ./rbac/...` or `encore test ./rbac`)
4. New auth tests pass (`go test ./auth/...` or `encore test ./auth`)
5. New tenant tests pass (`go test ./tenant/...` or `encore test ./tenant`)
6. New reports tests pass (`go test ./reports/...` or `encore test ./reports`)
7. `encore check --tests` passes
8. Coverage report generated and committed to `docs/coverage/`
9. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
