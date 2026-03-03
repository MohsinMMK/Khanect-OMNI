# Codebase Concerns

**Analysis Date:** 2026-03-03
**Post:** Priorities 1-7 completed (except 5.1 infra deployment and OpenFGA enforce cutover)

## High-Priority Concerns

1. **Self-hosted Supabase not deployed (5.1)**
   - Supabase Cloud is still in use. Self-hosted on DOKS BLR1 not yet provisioned.
   - Requires DigitalOcean credentials to proceed.
   - Impact: DPDP Act data residency compliance depends on this.

2. **Legacy bridge overhead**
   - tRPC routers delegate to internalized legacy handlers via `forwardToLegacyApi()` + `dispatchLegacyApiRequest()` (27 route keys). These handlers are the old `/api/v1/*` code, now internal.
   - Impact: Extra indirection layer. Should be collapsed once all handlers are migrated to native tRPC procedures.

3. **Warning debt after strict gate pass**
   - Strict gate is green, but non-trivial warning volume remains in web/mobile/ai targets.
   - Impact: Reduced signal-to-noise in CI, potential hidden regressions.

4. **Job queue has no tests**
   - `services/backend/jobs/` compiles but has `[no test files]`.
   - Impact: Untested production code path.

## Medium-Priority Concerns

1. **Documentation drift risk**
   - Fast-moving architecture changes require synchronized updates across `CLAUDE.md`, `FIXES_NEEDED.md`, and `.planning/codebase/*`.

2. **Mobile tRPC clients untyped**
   - Both mobile apps use `createTRPCProxyClient<any>` instead of the typed `AppRouter`. Only the web app has full type safety.
   - Impact: No compile-time validation of mobile API calls.

3. **Root `package.json` still has `bun run` references**
   - Several root scripts (`dev:mobile-patient`, `dev:mobile-staff`, `build`, `typecheck`) still reference `bun run --filter`. Should be migrated to `pnpm nx run` pattern.

4. **EAS submit credentials placeholder**
   - `eas.json` files have empty Apple/Google credentials in the submit section.
   - Impact: Builds work but store submission requires credential setup.

5. **OpenFGA rollout not fully enforced yet**
   - Adapter and checks are integrated in web handlers, but deployment defaults can remain in `shadow`.
   - Impact: Fine-grained policy is observable but may not be fully blocking until enforce rollout is completed.

## Resolved (since last analysis)

- ~~AI service remains scaffold-level~~ — Priority 3 completed (Agno, MCP, tools, knowledge, Retell)
- ~~CI/CD standardization gap~~ — Priority 6 completed (GitHub Actions ci/staging/production workflows)
- ~~Mobile offline-first not implemented~~ — Priority 4 completed (WatermelonDB + sync workers)
- ~~Infrastructure and data platform roadmap incomplete~~ — Priority 5 local items completed (Encore migrations, Redis refactor, job queue)
- ~~No fine-grained authorization layer in web handlers~~ - OpenFGA adapter + role-capabilities integration completed for patient/schedule/upload flows
