---
phase: "03"
name: "enforcement-&-test-debt"
discussed: "2026-04-15"
status: discussed
---

# Phase 03 Context: Enforcement & Test Debt

## Locked Decisions

### 1. OpenFGA Enforcement Rollout
- **Strategy:** Per-route enforcement via the existing `checkAuthorization` `mode` parameter.
- **Default:** `shadow` mode remains the global default.
- **Activation:** Create an env-driven `ENFORCE_ROUTES` allowlist. Phase 03 will start with **admin CRUD routes** (`/admin/*`, table mutations).
- **Rationale:** Avoids a big-bang global flip while still piloting enforce mode on low-frequency, high-privilege routes where authorization mistakes are most dangerous.
- **Downstream note:** Planner should add a task to read `config/openfga/` and wire a route-matcher utility that maps patterns to `mode: "enforce"`.

### 2. Revoked User Handling
- **Primary gate:** Add a `profile.status === 'active'` check inside `tenantFunctionMiddleware`. If the profile status is `revoked`, `suspended`, or `inactive`, return HTTP 403 with a safe message.
- **Secondary gate:** In `jwtInterceptorMiddleware`, check `user.app_metadata.revoked === true` as an early exit.
- **Rationale:** Defense in depth. The middleware gate covers all server functions uniformly; the JWT interceptor catches edge cases before tenant context is built.
- **Downstream note:** Need to verify the `profiles` table has a `status` enum/text column; if missing, add a migration.

### 3. Test Suite Speed (<90s target)
- **Approach:** Two-pronged:
  1. **Configuration:** Increase Vitest `pool` workers and evaluate `isolate: false` for unit tests that don't share mutable module state.
  2. **Pruning:** Audit the 5-10 slowest tests (heavy chart rendering, deep component trees) and replace them with lighter unit tests or better mocks.
- **Scope:** Only `apps/web-vite` test suite. Mobile and backend tests are not part of the 90s target.
- **Downstream note:** Use `vitest --reporter=verbose` or profile output to identify slow tests.

### 4. Zero Stale/Failing Tests Scope
- **Included:**
  - `apps/web-vite` — fix skipped/failing/slow tests
  - `services/backend` — ensure `go test ./...` is green
- **Excluded:**
  - Mobile apps (already passing, small surface)
- **Known debt:**
  - `UploadDocumentDialog.test.tsx` has 1 skipped test (JSDOM FileReader async timing)
  - Full web test suite exceeded 300s in recent runs

## Requirements Mapping

| Requirement | How it's addressed |
|-------------|--------------------|
| AUTH-07 | Per-route OpenFGA enforce rollout + revoked-user middleware gates |
| TEST-01 | Fix skipped/stale tests in web-vite |
| TEST-02 | Fix slow tests so full suite <90s |
| TEST-03 | Backend Go test greenness |

## Deferred Ideas

- Moving heavy UI tests to Playwright e2e (not in this phase; needs spec suite restoration)
- Global OpenFGA enforce flip (deferred until route-level pilot proves stable)

## Next Step

Proceed to planning.
