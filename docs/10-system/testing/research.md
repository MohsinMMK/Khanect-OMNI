# Research: Go Backend Testing Best Practices for Hospital Management Systems

## Summary

Go backend testing for healthcare platforms demands a layered strategy: fast unit tests for domain logic, integration tests against real PostgreSQL for data-heavy paths, and security-specific suites that verify tenant isolation and RBAC. Encore.go accelerates this by providing auto-provisioned test databases, service mocking via `encore.dev/et`, and built-in test tracing. Target 80%+ coverage on critical paths by excluding generated code, using table-driven tests, and running the race detector in CI.

---

## Findings

### 1. Go Test Coverage Tools

**Built-in toolchain (recommended baseline)**
- `go test -cover` — prints per-package coverage percentages.
- `go test -coverprofile=coverage.out ./...` — generates a profile for all packages.
- `go tool cover -func=coverage.out` — terminal summary by function.
- `go tool cover -html=coverage.out -o coverage.html` — browseable HTML report.

**Integration test coverage (Go 1.20+)**
- `go build -cover -o myapp.exe ./...` — instrument binaries for coverage.
- `GOCOVERDIR=./covdata ./myapp.exe` — binary writes coverage data at exit.
- `go tool covdata percent -i=./covdata` — report coverage from binary runs.
- `go tool covdata textfmt -i=./covdata -o profile.txt` — convert to legacy format for `go tool cover`.
- `go tool covdata merge -i=dir1,dir2 -o=merged` — combine profiles (e.g., cross-platform or unit+integration).

**Third-party reporting**
- **Codecov** — ingests `coverage.out`, tracks trends, PR comments. Example `.codecov.yml`:
  ```yaml
  ignore:
    - "**/mock_*.go"
    - "**/*.pb.go"
    - "cmd/generated/**"
  ```
- **gocov** (`github.com/axw/gocov`) — JSON coverage reports; `gocov test ./...` wraps `go test -coverprofile`.
- **SonarQube** — accepts coverage profiles but does not generate them; configure `sonar.go.coverage.reportPaths=coverage.out`.
- **covignore / go-test-coverage** — CLI tools to exclude generated files from profiles until Go natively supports it (see [golang/go#77306](https://github.com/golang/go/issues/77306)).

**Trade-offs**
| Tool | Pros | Cons |
|------|------|------|
| Built-in `-cover` | Zero deps, IDE support, fast | Raw text only |
| `covdata` (Go 1.20+) | Merges unit + integration profiles | Binary format, extra steps |
| Codecov | Trend tracking, PR gates | External service, config needed |
| gocov | JSON for custom pipelines | Maintenance risk |

---

### 2. Table-Driven Test Patterns for Go APIs

**Idiomatic structure**
```go
func TestCreatePatient(t *testing.T) {
    tests := []struct {
        name    string
        input   CreatePatientParams
        wantErr error
        wantID  string
    }{
        {"valid", CreatePatientParams{Name: "Alice"}, nil, "p-1"},
        {"empty name", CreatePatientParams{Name: ""}, ErrInvalidName, ""},
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            t.Parallel() // optional, isolates subtests
            got, err := CreatePatient(ctx, tt.input)
            if !errors.Is(err, tt.wantErr) {
                t.Fatalf("err = %v, want %v", err, tt.wantErr)
            }
            // assertions
        })
    }
}
```

**Best practices**
- Use `t.Run(tt.name, ...)` so failures pinpoint the case.
- Shadow loop variable: `tt := tt` (pre-Go 1.22) or rely on Go 1.22+ loop semantics.
- Keep tables in the test file; extract large tables to `testdata/` or golden files for HTTP response bodies.
- Use `cmp.Diff` or `testify/assert` for complex structs; prefer `errors.Is` over string matching.

**When NOT to use tables**
- Tests with wildly different setup/teardown per case.
- One-off integration tests with heavy external dependencies.

---

### 3. Mocking SQL / Database in Go Tests

**Three approaches, ranked by realism**

**A. sqlmock (`github.com/DATA-DOG/go-sqlmock`)**
- Intercepts `database/sql` driver calls.
- Good for verifying query shapes and error paths without Docker.
- **Risk:** Mocks encode assumptions about DB behavior. UPSERT semantics, NULL handling, JSON operators, and constraint errors often differ from real PostgreSQL. Several production bugs have been traced to sqlmock tests passing while real DB behavior diverged.

**B. In-memory SQLite (`:memory:`)**
- Fast, no containers.
- **Risk:** SQLite type system, timestamp precision, and transaction isolation differ from PostgreSQL. Not recommended when production runs PG, especially for healthcare workloads with strict consistency requirements.

**C. testcontainers-go (`github.com/testcontainers/testcontainers-go/modules/postgres`)**
- Spins up a real PostgreSQL container per package or per test.
- Example:
  ```go
  container, err := postgres.RunContainer(ctx,
      testcontainers.WithImage("postgres:16-alpine"),
      postgres.WithDatabase("testdb"),
      postgres.WithUsername("test"),
      postgres.WithPassword("test"),
      testcontainers.WithWaitStrategy(
          wait.ForLog("database system is ready to accept connections").WithOccurrence(2),
      ),
  )
  ```
- Use `t.Cleanup` to terminate containers; share via `TestMain` for speed; use transactions + rollback for test isolation.
- Gate with `if testing.Short() { t.Skip(...) }` so unit tests stay fast.

**Trade-offs**
| Approach | Speed | Realism | Maintenance |
|----------|-------|---------|-------------|
| sqlmock | Fast | Low | High (brittle expectations) |
| SQLite | Very fast | Low-Medium | Medium (dialect drift) |
| Testcontainers | Slow (2–5s startup) | High | Low (real DB) |

**Encore-specific note:** Encore automatically provisions temporary PostgreSQL databases during `encore test`, skipping `fsync` and using in-memory filesystems. For test isolation, use `et.NewTestDatabase(t)` to clone a fully migrated template DB. This removes the need for testcontainers in most Encore apps.

---

### 4. Encore.go Testing Patterns

**Test runner**
- Use `encore test ./...` instead of `go test`. It compiles the Encore app, provisions infra, and passes all standard `go test` flags.
- Test tracing available at `http://localhost:9400` during local runs.

**Service mocking (`encore.dev/et`)**
- `et.MockEndpoint(products.GetPrice, func(...) {...})` — replaces a single API call for the current test + subtests.
- `et.MockService("products", &mockObj{})` — replaces an entire service.
- `et.MockService[products.Interface]("products", &mockObj{})` — compile-time safe mocking using Encore’s auto-generated `Interface`.
- Mocks set in `TestMain` apply to the whole package; mocks set in `Test_*` apply to that test tree.

**Service instance isolation**
- `et.EnableServiceInstanceIsolation()` — forces the current test to get its own service struct instance. Use when tests mutate service-level state.

**Temporary databases**
- `et.NewTestDatabase(t)` — creates a fresh, migrated DB clone for a single test. Under the hood: template DB + `CREATE DATABASE ... TEMPLATE`.

**Dependency injection**
- Define `//encore:service` structs with interface fields. In tests, inject stubs:
  ```go
  type Service struct {
      Notifier Notifier // interface
  }
  ```

**Middleware testing**
- Encore middleware uses `middleware.Request` and `middleware.Next`. Because Encore handles auth/tracing/logging natively, custom middleware is usually thin.
- Test strategy:
  1. **Unit:** Extract validation/transformation logic into pure functions and test them directly.
  2. **Integration:** Use `encore test` with `et.MockEndpoint` to verify middleware chains (e.g., custom `ValidationMiddleware`) against real request paths.
  3. **DI-based:** If middleware is a method on a `//encore:service` struct, mock dependencies via DI and call the middleware function directly with a stubbed `middleware.Request`.

---

### 5. Achieving 80%+ Coverage on Critical Paths

**Tactics**
- **Exclude non-critical/generated code** from metrics: `.pb.go`, `mock_*.go`, `zz_generated_*.go`, boilerplate mappers. Use `.codecov.yml` or `covignore`.
- **Hexagonal architecture:** Separate domain logic (pure Go) from adapters (DB, HTTP). Domain tests run in microseconds and push coverage up with minimal effort.
- **Focus on branches, not lines:** Use `go test -coverprofile` + `go tool cover -html` to find untested `if err != nil` branches and `switch` defaults.
- **Integration tests for DB layers:** Packages like `postgres.go` with heavy SQL often need real databases to reach 80%+. Run them without `-short` in CI; keep them gated locally.
- **CI threshold:** Set a project-wide floor (e.g., 55–60%) with package-level exceptions for infrastructure glue. Raise thresholds as coverage improves.

**Example workflow**
```bash
# Fast unit tests (local)
go test -short -coverprofile=unit.out ./...

# Full suite including integration (CI)
go test -race -coverprofile=full.out ./...
go tool cover -func=full.out | grep -v "mock_\|\.pb\." | awk '{sum+=$3; count++} END {print sum/count}'
```

**Real-world benchmark**
- A healthcare-related Go project (`schigh/health`) raised coverage from 67% to 90.7% by adding table-driven tests, excluding `e2e/` and `examples/` from reports, and targeting root/http/discovery packages.

---

### 6. Test Categorization: Unit vs Integration vs E2E

**Testing Pyramid for Go Microservices**

| Layer | What | Speed | Tooling | Encore Fit |
|-------|------|-------|---------|------------|
| **Unit** | Domain logic, pure functions, validation | Microseconds | Standard `testing`, table-driven, in-memory stubs | Test pure functions directly |
| **Adapter / Component** | HTTP handlers, DB repositories, serialisation | Milliseconds | `httptest`, `et.NewTestDatabase`, Encore temp DBs | Encore temp DBs + `httptest` |
| **Integration** | Cross-service calls, real DB transactions, Pub/Sub | Seconds | `encore test`, `et.MockEndpoint`, `et.MockService` | Encore’s sweet spot |
| **E2E** | Full binary, external APIs, deployment-like environment | Minutes | `go build -cover`, testcontainers, k6/Playwright | Use sparingly; Encore reduces need |

**Encore’s philosophy**
- Encore removes boilerplate (DB setup, service discovery, config), so most code is business logic touching real infrastructure. Therefore, Encore apps are **integration-test-heavy** by design. This is intentional and recommended.

**CI strategy**
- **Pre-commit / local:** Unit + adapter tests with `-short`.
- **PR / CI:** Full `encore test ./...` with `-race`, coverage report, and integration tests.
- **Nightly / staging:** E2E smoke tests against deployed environment.

---

### 7. Security-Sensitive Test Patterns

**Tenant isolation**
- **RLS policy tests:** Write integration tests that attempt to read/write data across tenant boundaries. Expect failures.
  ```go
  func TestRLS_PreventsCrossTenantRead(t *testing.T) {
      db := et.NewTestDatabase(t)
      // Insert patient as tenant A
      // Switch to tenant B context
      // Query patient → expect ErrNotFound or permission denied
  }
  ```
- **Context propagation tests:** Verify every data-touching function receives `tenantID` explicitly. No globals.
- **Negative tests:** Use table-driven cases for missing JWT, expired token, malformed tenant claim, and tampered RLS context.

**Auth / JWT**
- Test middleware/validator with:
  - Valid token, valid tenant
  - Expired token
  - Missing `aud` / `iss`
  - Token signed with wrong key
  - Token with no tenant claim
- Use `httptest` to exercise JWT interceptors at the HTTP layer.

**RBAC**
- Define a permission matrix table test:
  ```go
  tests := []struct {
      role       string
      resource   string
      action     string
      wantAllow  bool
  }{
      {"doctor", "patient", "read", true},
      {"nurse", "patient", "delete", false},
      {"admin", "billing", "write", true},
  }
  ```
- For OpenFGA: test tuple checks directly with a local OpenFGA instance or mocked `Check` calls.

**Race detection**
- Always run `go test -race ./...` in CI. The race detector catches concurrent map writes, shared buffer mutations, and unsafe singleton access that coverage numbers miss.
- Note: `-race` increases memory (~5–10x) and CPU (~2–3x); run on CI agents with sufficient resources.

**Fuzzing**
- Use `testing.F` fuzz targets for parsers, validators, and anywhere user input crosses a trust boundary:
  ```go
  func FuzzValidateMRN(f *testing.F) {
      f.Add("MRN-2025-001")
      f.Fuzz(func(t *testing.T, mrn string) {
          _, err := ValidateMRN(mrn)
          // should never panic
      })
  }
  ```

---

## Sources

### Kept
- **Encore Docs — Automated testing** (https://encore.dev/docs/go/develop/testing) — Official Encore test runner, temp DBs, service isolation.
- **Encore Docs — Mocking** (https://encore.dev/docs/go/develop/testing/mocking) — `et.MockEndpoint`, `et.MockService`, auto-generated `Interface`.
- **Encore Docs — Dependency Injection** (https://encore.dev/docs/go/how-to/dependency-injection) — Struct-based DI for testable services.
- **Encore `et` package** (https://pkg.go.dev/encore.dev/et) — API reference for `EnableServiceInstanceIsolation`, `NewTestDatabase`, `RunMiddleware`.
- **Go Docs — Coverage profiling for integration tests** (https://go.dev/doc/build-cover) — `go build -cover`, `GOCOVERDIR`, `go tool covdata`.
- **Go Wiki — TableDrivenTests** (https://go.dev/wiki/TableDrivenTests) — Canonical patterns.
- **Atharva Pandey — Database Testing with Testcontainers** (https://www.atharvapandey.com/post/go/go-testing-database/) — Detailed testcontainers-go setup, `TestMain` sharing, rollback isolation.
- **Michal Drozd — Testcontainers vs Mocking** (https://www.michal-drozd.com/en/blog/testcontainers-vs-mocking/) — Trade-offs, production bugs hidden by mocks.
- **Gabriel Anhaia — Hexagonal Testing Strategy** (https://dev.to/gabrielanhaia/testing-a-go-service-in-microseconds-the-hexagonal-testing-strategy-198p) — Domain/adapter/integration layers, handwritten doubles.
- **OWASP — Multi Tenant Security Cheat Sheet** (https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) — Tenant isolation patterns, RLS, context propagation.
- **OneUptime — Multi-Tenant APIs in Go** (https://oneuptime.com/blog/post/2026-01-25-multi-tenant-apis-tenant-isolation-go/view) — Go-specific tenant isolation, explicit context rules.
- **Bogdan — API Security in Go** (https://ubogdan.com/2025/11/api-security-in-go-rate-limiting-jwt-authentication-and-rbac/) — JWT, RBAC, rate limiting test patterns.
- **Go Race Detector** (https://tip.golang.org/doc/articles/race_detector) — `-race` usage, `GORACE` options.
- **BackendBytes — Go Testing Best Practices** (https://backendbytes.com/articles/go-testing-best-practices/) — Table tests, mocks, race detector in healthcare context.
- **Go issue #77306** (https://github.com/golang/go/issues/77306) — Generated file exclusion from coverage profiles.
- **Google go-github .codecov.yml** (https://github.com/google/go-github/blob/8c1032ac9889c9aa5dae32b196fb3c3164d64bc1/.codecov.yml) — Example ignore rules.

### Dropped
- **Codecov blog** — Generic setup; superseded by Go official docs and Encore docs.
- **Medium / Gojek coverage tool blog** — HTTP 429; content largely covered by `schigh/health` PR and Go docs.
- **Manning gRPC Microservices book excerpts** — High-level; Go wiki and Encore docs provide more actionable detail.
- **gbrayhan/microservices-go repo** — Boilerplate overview; less specific than Encore docs or hexagonal strategy article.

---

## Gaps

1. **Encore middleware unit testing examples** — Encore docs describe middleware definition but lack a canonical example of testing a custom `//encore:middleware` function in isolation without spinning up the full app. Recommendation: extract logic to pure functions; integration-test the chain via `encore test` with mocked endpoints.
2. **OpenFGA test patterns in Go** — No authoritative source found for testing OpenFGA tuple checks in Go. Next step: research OpenFGA’s `fga-cli` test commands or containerized OpenFGA in Go tests.
3. **LiveKit / Genkit testing patterns** — The AI service uses Genkit + LiveKit; no search results found for testing Go-based Genkit flows or LiveKit webhooks. Next step: inspect Genkit v1.6.1 test utilities and LiveKit server SDK test helpers.
4. **ABDM sandbox test credentials** — Callback verification is blocked on credentials; testing patterns for ABDM integration remain theoretical until sandbox access is available.

---

## Supervisor Coordination

No blockers. Research complete. Ready to proceed to internal codebase audit or test plan authoring.
