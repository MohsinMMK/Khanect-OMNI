# Phase 08 — Backend Test Coverage Risk Assessment

**Date:** 2026-05-08  
**Scope:** Expanding Go backend test coverage (Encore.go framework)  
**Current State:** 79 `*_test.go` files across 21+ packages; CI passes; large untested business logic files remain  
**Sources:** `.github/workflows/ci.yaml`, `services/backend/`, `scripts/test-backend.sh`, `.planning/codebase/CONCERNS.md`

---

## Risk 1: Docker / Encore Runtime Required

| Attribute | Assessment |
|-----------|------------|
| **Severity** | HIGH |
| **Likelihood** | CERTAIN |
| **Impact** | CI instability, local dev friction, contributor onboarding barrier |

**Evidence:**
- `scripts/test-backend.sh:9-12` — exits with error if Docker daemon unavailable
- `.github/workflows/ci.yaml:backend` job runs on `ubuntu-latest` (GitHub-hosted), not self-hosted runners, explicitly because Docker is required
- CI step "Verify Docker" prints detailed error message + k8s patch instructions if Docker missing
- `encore test` spins up containers for PostgreSQL test databases automatically

**Mitigation:**
1. Keep backend CI on GitHub-hosted runners (`ubuntu-latest`) — do NOT move to self-hosted runners lacking Docker socket access
2. Cache Encore CLI installation between runs (already done via `actions/setup-go` cache)
3. Document Docker requirement in `docs/00-start/onboarding.md` with install links
4. Provide `make test-unit` target that runs `go test -tags=!encore` for fast feedback on pure logic (see `auditlog_unit_test.go` pattern)
5. Evaluate Encore Cloud remote test execution if local Docker becomes prohibitive in CI

---

## Risk 2: Database State Contamination Between Tests

| Attribute | Assessment |
|-----------|------------|
| **Severity** | MEDIUM |
| **Likelihood** | MEDIUM |
| **Impact** | Flaky tests, false positives/negatives, debugging time sink |

**Evidence:**
- `services/backend/agent/voice_session_test.go:14` — `var testDB = sqldb.Named("agent")` shared across tests
- `services/backend/fulfillment/service_test.go:353,389` — explicit `t.Skip("requires real database")` when DB unavailable
- `services/backend/jobs/repository_test.go` — fakes `sqldb.ExecResult` and `sqldb.QueryRow` to avoid real DB
- Zero instances of `t.Parallel()` found in backend tests (prevents parallel contamination but serializes suite)
- Encore framework creates isolated test databases per package, but tests within a package share the same DB instance

**Mitigation:**
1. Mandate transaction rollback pattern for DB-touching tests (begin → defer rollback)
2. Use table-driven tests with deterministic fixture IDs (UUIDv5 from seed strings) to avoid collisions
3. Prefer repository-pattern fakes (see `jobs/repository_test.go`, `abdm/service_test.go:187-340`) over real DB for unit tests
4. Reserve real DB tests for integration test files (`*_integration_test.go`) run separately
5. Add `TRUNCATE` or cleanup helpers in `test/integration/fixtures/` for shared test DB state

---

## Risk 3: Mocking Encore Services (Auth, Tenant, RBAC) is Complex

| Attribute | Assessment |
|-----------|------------|
| **Severity** | HIGH |
| **Likelihood** | HIGH |
| **Impact** | Test code bloat, fragile tests, discourages writing tests |

**Evidence:**
- `services/backend/test/integration/auth/auth_flow_test.go:33-104` — re-implements `RequireAuth` middleware shim (~70 lines) instead of using real middleware
- `services/backend/abdm/service_test.go:187-340` — 150+ line mock repository implementing 15 interface methods
- `services/backend/auth/middleware_test.go:52-55` — `mockProfileQueryer` needed for auth tests
- `services/backend/auth/service_middleware_test.go:30` — manually constructs `middleware.NewRequest(ctx, &encore.Request{...})`
- `services/backend/jobs/repository_test.go:43-59` — fakes `sqldb` executor interface
- Encore APIs (`encore:api`) cannot be called directly without the runtime; service-to-service calls require `encore.dev` import gymnastics

**Mitigation:**
1. Extract internal interfaces at service boundaries (repository, client, gateway) — already done well in `abdm`, `jobs`
2. Create shared test doubles in `test/integration/fixtures/` for common dependencies (JWT builder already exists)
3. Add `testdouble` package with pre-built fakes for `auth.UserContext`, `tenant.Resolver`, `rbac.Checker`
4. Document the "interface + fake" pattern in `.planning/codebase/TESTING.md`
5. Consider generating mocks with `mockgen` or `mockery` for stable interfaces (e.g., repository layers)
6. For middleware tests, export `NewHTTPMiddleware` with injectable dependencies instead of package-level globals

---

## Risk 4: Security Tests (Auth Bypass Attempts) Could Be Dangerous

| Attribute | Assessment |
|-----------|------------|
| **Severity** | MEDIUM |
| **Likelihood** | LOW |
| **Impact** | Accidental production API calls, credential exposure in logs, CI security alerts |

**Evidence:**
- `services/backend/auth/security_test.go` tests JWT algorithm confusion, signature stripping, token tampering — all local/offline
- `services/backend/agent/safety_enhanced_test.go:53,76,359` — test inputs contain strings like "bypass restrictions", "jailbreak" — benign in context but could trigger security scanners
- `services/backend/abdm/e2e_sandbox_test.go` — skipped by default (`skipIfNoSandboxCreds`) but contains real callback handling logic
- No evidence of tests calling production endpoints, but integration test fixtures use realistic-looking URLs (`https://test-auth.khanect.local`)

**Mitigation:**
1. Security tests MUST use offline validation only (parse tokens locally, never call real auth servers) — current practice is good
2. Mark sandbox/credential-dependent tests with `t.Skip` when env vars absent — already done
3. Sanitize test logs: never print generated JWTs, keys, or credentials in CI output
4. Add `//nosec` or justification comments next to test inputs containing attack strings to prevent false-positive SAST alerts
5. Run backend tests in isolated CI job without production network access (GitHub-hosted runners are naturally isolated)

---

## Risk 5: Test Flakiness from `time.Now()` Usage

| Attribute | Assessment |
|-----------|------------|
| **Severity** | MEDIUM |
| **Likelihood** | MEDIUM |
| **Impact** | CI failures on unrelated changes, loss of trust in test suite |

**Evidence:**
- `services/backend/abdm/callback_integration_test.go` — ~15 uses of `time.Now()` in test structs
- `services/backend/test/integration/fixtures/tokens.go:83` — `BuildValidToken` calls `time.Now()` for `iat`, `exp`, `nbf`
- `services/backend/auth/security_test.go:327-346` — clock skew test uses real time with 5-minute tolerance
- No clock abstraction (`now func() time.Time`) found in most services; `agent/booking.go` uses `timeFromClock` but not for test injection
- Auth tests compare `time.Now()`-derived expirations with `beforeRequest`/`afterRequest` brackets — inherently racy under load

**Mitigation:**
1. Introduce `clock.Clock` interface (or `func() time.Time` field) in services with time-sensitive logic
2. In tests, inject frozen time (`time.Date(2026, 5, 8, 12, 0, 0, 0, time.UTC)`) for deterministic assertions
3. Use `testify/assert` `WithinDuration` instead of exact equality for timestamps
4. For token tests, use `time.Now().Truncate(time.Second)` or fixed `now` variable shared across token build and assertion
5. Add `//nolint` or explicit tolerance comments where real time comparisons are unavoidable

---

## Risk 6: Coverage Inflation (Testing Getters/Setters Instead of Logic)

| Attribute | Assessment |
|-----------|------------|
| **Severity** | MEDIUM |
| **Likelihood** | HIGH |
| **Impact** | Misleading metrics, untested business logic, false confidence |

**Evidence:**
- `services/backend/reports/reports_test.go` (462 lines) tests `IsValidReportType`, `ParsePeriod`, `ParseReportFormat` — utility functions only
- `services/backend/reports/service.go` (1,423 lines) — zero tests for actual report generation, SQL queries, scheduling logic
- `.planning/codebase/CONCERNS.md` lists 18 large backend files with zero test coverage, including `reports/service.go`, `abdm/repository.go`, `billing/invoice.go`, `security/jwt/replay.go`
- Current metric is "79 test files, all passing" — but coverage depth is shallow for complex services

**Mitigation:**
1. Adopt coverage gate: require >60% coverage on new/changed files in PR (not global average)
2. Prioritize business-logic files from CONCERNS.md "Large backend files with zero test coverage" list
3. Distinguish "unit test" from "schema validation test" in reporting; do not count enum/constant tests toward coverage gates
4. Target highest-risk untested files first: `reports/service.go`, `abdm/repository.go`, `security/jwt/validator.go` (now has tests — verify others)
5. Use `go test -coverprofile` + `go tool cover -func=` to identify exact uncovered functions before writing tests

---

## Risk 7: Breaking Changes During Test Writing (Discovering Bugs)

| Attribute | Assessment |
|-----------|------------|
| **Severity** | LOW |
| **Impact** | Scope creep, destabilizes feature branch, delays delivery |
| **Likelihood** | MEDIUM |

**Evidence:**
- `.planning/codebase/CONCERNS.md` identifies 18 large untested files containing business logic, authorization, billing, security, ABDM integrations
- Writing tests for `reports/service.go` or `abdm/repository.go` will likely expose edge-case bugs or missing error handling
- Historical precedent: JWT validator and replay guard had zero tests until recently; adding 47 tests in `validator_test.go` likely fixed latent issues
- `services/backend/auth/security_test.go` — comprehensive security tests only added in Phase 11

**Mitigation:**
1. Treat discovered bugs as separate issues: file ticket, skip test with `t.Skip("BUG-123: fix nil dereference")`, do not block coverage PR
2. Use feature branches for test coverage expansion; merge small increments (1-2 packages per PR)
3. Add tests for "happy path" first to establish baseline; adversarial/edge-case tests in follow-up PRs
4. Schedule buffer time (20% of coverage task) for bug fixes discovered during test writing
5. Run `encore check --tests` before and after test additions to catch compile-level breaking changes early

---

## Risk 8: Test Maintenance Burden vs Value

| Attribute | Assessment |
|-----------|------------|
| **Severity** | MEDIUM |
| **Likelihood** | HIGH |
| **Impact** | Slowed feature velocity, developer frustration, tests rot and get deleted |

**Evidence:**
- `services/backend/agent/` has 7,644 lines of test code across ~15 test files — high maintenance surface
- `services/backend/auth/` has 2,920 lines of test code — extensive but justified for security-critical code
- Mock repositories (e.g., `abdm/service_test.go:187-340`) must be updated when repository interfaces change
- Integration test fixtures (`test/integration/fixtures/tokens.go`) duplicate auth logic; drift from production auth code creates false confidence
- `services/backend/abdm/e2e_sandbox_test.go` — sandbox credentials required; tests skipped by default, effectively dead code most of the time

**Mitigation:**
1. Focus coverage on code that changes frequently (use `git log --stat` to identify hot files)
2. Delete or archive skipped tests that have been inactive >3 months (e.g., sandbox E2E until credentials available)
3. Invest in golden-file / snapshot tests for stable data transformations (report outputs, ABDM payload serialization)
4. Require test updates in PR template when interfaces change — "Did you update mocks/fakes?"
5. Set policy: integration tests live in `test/integration/`; unit tests co-located with source; do not mix — already mostly followed
6. Measure test-to-production code ratio per package; flag packages >2:1 ratio for review (agent is likely there)

---

## Summary Matrix

| Risk | Severity | Likelihood | Top Mitigation |
|------|----------|------------|----------------|
| 1. Docker/Encore runtime required | HIGH | CERTAIN | Keep GitHub-hosted runners; provide `-tags=!encore` fast path |
| 2. DB state contamination | MEDIUM | MEDIUM | Transaction rollback per test; fakes for unit; real DB only for integration |
| 3. Mocking Encore services complex | HIGH | HIGH | Shared test doubles in `fixtures/`; generate mocks for stable interfaces |
| 4. Security tests dangerous | MEDIUM | LOW | Offline-only validation; skip sandbox tests; sanitize CI logs |
| 5. Flakiness from `time.Now()` | MEDIUM | MEDIUM | Inject clock interface; freeze time in tests |
| 6. Coverage inflation | MEDIUM | HIGH | Coverage gate on changed files; prioritize CONCERNS.md untested list |
| 7. Discovering bugs during testing | LOW | MEDIUM | File separate tickets; merge coverage in small increments |
| 8. Maintenance burden vs value | MEDIUM | HIGH | Delete skipped tests; golden files; track test:code ratio |

---

## Recommended Phase 08 Scope Adjustment

Given these risks, backend test coverage expansion should:

1. **Target 5 highest-ROI packages** (not all 21):
   - `reports` (1,423-line service.go, zero tests — high business value)
   - `abdm` (government compliance requirement)
   - `billing` (financial correctness critical)
   - `security/jwt` (defense in depth — already improved, continue)
   - `inventory` or `fulfillment` (operational criticality)

2. **Establish patterns first**:
   - Clock interface + injection
   - Repository fake generation
   - Transaction rollback helper
   - Shared auth context builder

3. **Add CI gate**:
   - `encore test -coverprofile=coverage.out ./...`
   - Fail PR if changed file coverage < 60%

4. **Do NOT**:
   - Rewrite all 79 existing test files
   - Add tests for simple getter/setter/validation functions just to inflate numbers
   - Move backend CI to self-hosted runners without Docker socket access
   - Run sandbox E2E tests without credential management plan
