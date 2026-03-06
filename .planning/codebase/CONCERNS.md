# Codebase Concerns

**Analysis Date:** 2026-03-06
**Post:** Phases 1-7 completed + legacy bridge removed. Phase 6 (self-hosted Supabase) blocked on DigitalOcean access. OpenFGA enforce cutover pending external operator steps.

## High-Priority Concerns

1. **Self-hosted Supabase not deployed (5.1)**
   - Supabase Cloud is still in use. Self-hosted on DOKS BLR1 not yet provisioned.
   - Requires DigitalOcean credentials to proceed.
   - Impact: DPDP Act data residency compliance depends on this.

2. **Warning debt after strict gate pass**
   - Strict gate is green, but non-trivial warning volume remains in web/mobile/ai targets.
   - Main root workflow drift has been cleaned up; remaining warning debt is now primarily application/runtime noise and ancillary legacy scripts.
   - Impact: Reduced signal-to-noise in CI, potential hidden regressions.

## Medium-Priority Concerns

1. **Documentation drift risk**
   - Fast-moving architecture changes require synchronized updates across `CLAUDE.md`, `README.md`, and `.planning/codebase/*`.

2. **Shared mobile contract has limited direct test coverage**
   - Both mobile apps now use the typed shared contract from `packages/api-client`, but the package itself is still covered primarily by typecheck/build and downstream mobile sync tests.
   - Impact: Contract regressions are caught at compile time, but dedicated package-level runtime tests are still thin.

3. **External mobile store credentials are still blocked**
   - `pnpm run preflight:release` now validates the EAS submit surface and credential file paths, but both mobile apps still require Apple and Google store credentials before real submission.
   - Impact: Build profiles exist, but store release remains blocked on external accounts and local or CI-managed secret files.

4. **OpenFGA `enforce` cutover still needs staging execution and external operator steps**
   - The repo now owns `config/openfga/authorization-model.fga`, `config/openfga/lifecycle.json`, and a release preflight command.
   - Phase 7 locked the rollout surface, retired duplicate handlers, and added a staging runbook, but model publish, tuple sync, and the first staging rehearsal still require external operator action.
   - Impact: the repo-side ambiguity is gone, but `enforce` is still not a flip-now change.

## Resolved (since last analysis)

- ~~Legacy bridge overhead (27 route keys)~~ - All tRPC routers now call service modules directly. `legacy-api/`, `legacy-proxy.ts`, and mobile API clients were deleted.
- ~~Mobile tRPC clients untyped~~ - Both mobile apps now consume the shared `MobileAppRouter` contract from `packages/api-client`, and high-value wrappers/sync paths were normalized to typed payloads.
- ~~AI service remains scaffold-level~~ - Priority 3 completed (Agno, MCP, tools, knowledge, Retell).
- ~~CI/CD standardization gap~~ - Priority 6 completed (GitHub Actions ci/staging/production workflows).
- ~~Mobile offline-first not implemented~~ - Priority 4 completed (WatermelonDB + sync workers).
- ~~Infrastructure and data platform roadmap incomplete~~ - Priority 5 local items completed (Encore migrations, Redis refactor, job queue).
- ~~No fine-grained authorization layer in web handlers~~ - OpenFGA adapter + role-capabilities integration completed for patient/schedule/upload flows.
- ~~Job queue has no tests~~ - `services/backend/jobs/` now has repository and worker coverage for queue transitions and dispatch behavior.
- ~~Root `package.json` still has `bun run` references~~ - Main root workflows now use `pnpm + Nx` or direct `node` helpers; residual Bun mentions are limited to ancillary scripts and reports.
- ~~OpenFGA parity gaps~~ - Phases 2, 5, and 7 closed all route-to-policy mismatches; repo owns model, lifecycle, and staging runbook.
- ~~Mobile tRPC contract untyped~~ - Phase 3 restored typed shared contract via `packages/api-client/mobile-contract.ts`.
