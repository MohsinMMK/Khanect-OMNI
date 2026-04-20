# Enterprise Test Upgrade — Design Document

**Date:** 2026-04-20  
**Status:** Approved  
**Approach:** Parallel Tracks + Sprint Gates (Hybrid B+C)  
**Baseline:** ~168 test files, ~570+ tests, backend compile blocked, E2E = 1 stub

---

## 1. Sprint Structure & Workstreams

### Sprint 1 (Weeks 1–2): Foundation + Security

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Backend Compile | Senior Dev | Fix `referrals`/`reports` `map[string]any`, `encore check --tests` green, all 65 Go tests pass |
| E2E Bootstrap | Frontend Dev | Playwright config verified, 4 specs (login, patient-list, admin-shell, tenant-isolation) |
| Security Hard Tests | QA | `e2e/security/tenant-boundary.spec.ts` with 10 cross-tenant denial cases |

**Gate:** All tests pass, no lint/typecheck failures, E2E runs in CI with artifacts.

### Sprint 2 (Weeks 3–4): Coverage + Contracts + A11y

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Component Fill | Frontend Dev | 5 missing component tests |
| Backend Deep | Senior Dev | 25+ new tests across billing, inventory, ABDM, appointments, fulfillment |
| API Contracts | Senior Dev | 3 contract tests (patient, appointment, billing schema parity) |
| A11y Baseline | QA | `@axe-core/playwright` scan, 4 critical pages, 0 serious violations |

### Sprint 3 (Weeks 5–6): Mobile + Performance + RLS

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Mobile Unit | Frontend Dev | 6 mobile unit test files |
| Mobile E2E | QA | 4 Maestro flows |
| Performance | Senior Dev | 4 Playwright-based benchmarks |
| RLS Verification | QA | 8 RLS policy tests |

### Sprint 4 (Weeks 7–8): Compliance + CI Polish

| Track | Owner | Deliverables |
|-------|-------|-------------|
| Compliance | QA | 6 DPDP tests |
| Observability | Senior Dev | 3 alert tests |
| CI Hardening | DevOps | Sharding, artifacts, flaky detection, coverage gates |
| Documentation | QA + Dev | `docs/testing/*.md` |

---

## 2. Architecture & Test Infrastructure

### 2.1 Playwright E2E Architecture

```
apps/web-vite/e2e/
├── fixtures/
│   ├── auth.ts              # Login/logout helpers
│   ├── hospital-context.ts  # Test tenant + admin user
│   └── test-data.ts         # Patient/appointment factories
├── utils/
│   ├── tenant-factory.ts    # UUID-based test-tenant IDs
│   ├── supabase-client.ts   # Direct Supabase for assertions
│   └── selectors.ts         # data-testid map
├── auth/
│   └── login-flow.spec.ts
├── patient/
│   └── patient-list.spec.ts
├── staff/
│   └── vitals-entry.spec.ts
├── tenant/
│   └── isolation.spec.ts
├── security/
│   └── tenant-boundary.spec.ts
├── a11y/
│   └── critical-pages.spec.ts
├── abdm/
│   └── health-id-linking.spec.ts
└── performance/
    └── dashboard-load.bench.ts
```

**Auth Fixture Pattern:**
- `loginAs(role, tenantId)` uses Supabase auth API directly, injects session into browser storage.
- UI-based login tested once in `auth/login-flow.spec.ts` only.

**Tenant Factory:**
- Every run generates `test-tenant-{uuid}`.
- `afterAll` scrubs all rows matching `tenant_id`. Nightly cron handles orphan cleanup.

### 2.2 Backend Test Architecture (Encore)

- Tests co-located with services (`billing/billing_test.go`).
- Use `encore.dev/et` for test utilities.
- Mock external APIs via Go interfaces + `httptest`.
- Encore spins up per-test Postgres automatically.

### 2.3 Mobile Test Architecture

- Unit: Jest (Expo default), co-located.
- E2E: Maestro YAML in `apps/mobile-*/.maestro/`.
- Maestro runs locally only; CI runs unit tests only.

### 2.4 Shared Test Utilities

New: `packages/shared/src/test-utils/`
- `mock-patient.ts`
- `mock-appointment.ts`
- `tenant-helpers.ts`

---

## 3. Data Flow, Error Handling & Test Lifecycle

### 3.1 E2E Data Flow

```
Playwright Browser → TanStack Start → Server Functions → Supabase (RLS) + Encore API
                              ↓
                        Test Fixtures (auth.ts)
                              ↓
                    Supabase Admin Client (setup/teardown)
```

### 3.2 Error Handling Patterns

| Failure | Handling |
|---------|----------|
| E2E fail | Screenshot + video → `test-results/`. Trace in CI artifacts. |
| Backend fail | Encore logs + DB state dump. `t.Logf` per setup step. |
| Flaky test | Retry once. 3 flakes/week → quarantine to `e2e/flaky/`. |
| Auth expiry | Auto-refresh in fixture. Never fail on session timeout. |
| Cleanup fail | Warning only. Nightly cron scrubs `test-tenant-*`. |

### 3.3 Lifecycle Rules

- No shared state between tests.
- No real external APIs in E2E (all stubbed).
- No production data. All synthetic with `test-` prefix.
- No secrets in test code. Use `.env.test` + GitHub Secrets.

---

## 4. Testing Strategy & Coverage Model

### 4.1 Test Pyramid (Target)

```
        ┌─────────┐  E2E (~40 specs) — 5%
        │  ~40    │
       ├───────────┤
       │ Component │  ~100 files — 15%
       │  ~100     │
      ├─────────────┤
      │  Integration │  ~60 files — 20%
      │    ~60      │
     ├───────────────┤
     │     Unit      │  ~180 files — 60%
     │    ~180       │
     └───────────────┘
```

### 4.2 Coverage Gates

| Surface | Week 4 | Week 8 |
|---------|--------|--------|
| Web-vite unit + component | 50% | 65% |
| Web-vite integration | 40% | 60% |
| Backend Go | 50% | 70% |
| E2E critical paths | 4 specs | 20 specs |
| A11y critical violations | 0 | 0 |

Gates are ratcheting — coverage only increases. No gate in Weeks 1–2 (baseline).

### 4.3 Flakiness Mitigation

- `data-testid` on every interactive element.
- `waitForLoadState('networkidle')` before assertions.
- `retries: 2` in Playwright config.
- Isolated tenants per test.
- `vi.useFakeTimers()` for time-dependent logic.
- Quarantine after 3 flakes/week.

---

## 5. Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Encore schema fix harder than expected | Time-box 3 days; escalate to Encore community. |
| Playwright flakiness | data-testid, networkidle wait, retries. |
| Maestro emulator unavailable in CI | Local-only; unit tests cover logic in CI. |
| Test data pollution | Unique tenant prefix + cleanup + nightly cron. |
| Coverage gate blocks delivery | Start at 50%, ratchet 5%/week. |

---

## 6. Immediate Next Steps (Sprint 1, Day 1–3)

1. Fix Backend Compile: Replace `map[string]any` in `referrals/types.go` and `reports/types.go`.
2. Bootstrap E2E: Verify Playwright runs, commit `e2e/tenant/isolation.spec.ts`.
3. Update CI: Unblock `encore check --tests` from `ENCORE_AUTH_KEY` gate.
