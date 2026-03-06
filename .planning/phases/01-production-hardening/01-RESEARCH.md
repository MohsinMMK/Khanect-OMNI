# Phase 1 Research

## Summary

Phase 1 should focus on low-risk, high-leverage hardening work that improves confidence in the current live stack without depending on unavailable infrastructure access.

The most important finding is straightforward:

- `services/backend/jobs/` is production code with migrations, persistence logic, and worker behavior, but it currently has no tests.

The best execution shape for this phase is:

- Wave 1:
  - queue coverage
  - root workflow cleanup
- Wave 2:
  - CI signal improvement and verification/state sync

## Key Findings

### 1. Job Queue Coverage Is Missing

Relevant files:
- `services/backend/jobs/service.go`
- `services/backend/jobs/repository.go`
- `services/backend/jobs/worker.go`
- `services/backend/jobs/types.go`
- `services/backend/jobs/migrations/001_jobs_tables.up.sql`

Observations:
- `Repository` owns enqueue, dequeue, complete, fail, get-by-id, and cancel transitions.
- `Worker` owns queue polling, handler lookup, dispatch, completion, and failure fallback.
- The worker logic is testable with a fake repository seam, but the current implementation is typed directly against `*Repository`.
- Repository transition coverage may require integration-style tests against the service database or a seam introduced for behavior-focused unit tests.

Implication:
- Plan 01-1 should decide the smallest defensible test seam first, then cover the highest-value transitions rather than chasing full database simulation from the start.

### 2. Root Workflow Drift Is Real And Localized

Relevant file:
- `package.json`

Current drift:
- `dev:mobile-patient` and `dev:mobile-staff` still use Bun filters
- `build` still uses `bun run --filter '*' build`
- `typecheck` still uses `bun run --filter '*' typecheck`
- `verify:runtime` and `build:web:deploy` still invoke Bun to run preflight

Repo-standard reality:
- Nx project targets already exist for `web`, `mobile-patient`, `mobile-staff`, and `backend`
- CI already uses `pnpm install --frozen-lockfile` and `pnpm nx run-many ...`

Implication:
- Plan 01-2 should align the root commands to `pnpm + Nx` or plain `node` where appropriate, without redesigning all developer ergonomics.

### 3. CI Warning Debt Should Be Treated As Signal Work

Relevant files:
- `.github/workflows/ci.yaml`
- `package.json`
- repo scripts under `scripts/`

Observations:
- CI itself is structurally clean and already standardized on pnpm and Go setup.
- The higher-value warning cleanup is likely at the source:
  - package-manager mismatch
  - misleading root scripts
  - known non-blocking warnings that should be documented rather than ignored

Implication:
- Plan 01-3 should follow Plans 01-1 and 01-2 so it can measure what warning noise remains after the more direct fixes land.

### 4. OpenFGA Is Context, Not The Main Work Item Here

Relevant files:
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/openfga.test.ts`

Observations:
- The adapter already distinguishes `disabled`, `shadow`, and `enforce`.
- Existing tests prove current fail-open/fail-closed behavior.
- The documented concern is rollout validation, not missing code.

Implication:
- Phase 1 should avoid mixing in an actual authorization cutover.
- Any auth-related output here should stay limited to rollout boundaries or known-risk documentation.

### 5. DigitalOcean Work Is Properly Blocked

Relevant docs:
- `.planning/codebase/CONCERNS.md`
- `README.md`
- `CLAUDE.md`

Observation:
- Self-hosted Supabase depends on DigitalOcean access that is not currently available.

Implication:
- No Phase 1 plan should take a dependency on infrastructure provisioning.

## Recommended Wave Structure

### Wave 1

- `01-1`: job queue test coverage
- `01-2`: root workflow standardization

Reason:
- These are independent and can be executed in parallel.

### Wave 2

- `01-3`: CI signal improvement and planning sync

Reason:
- This plan benefits from the outcomes of the first two and closes the phase cleanly.

## Verification Priorities

1. `go test ./...` from `services/backend`
2. targeted root script smoke checks
3. `pnpm nx run-many -t lint,typecheck,test,build --all` if the cleanup scope warrants full validation

## Planning Recommendation

Proceed to `/gsd:execute-phase 1` with three plans:
- `01-1-PLAN.md`
- `01-2-PLAN.md`
- `01-3-PLAN.md`
