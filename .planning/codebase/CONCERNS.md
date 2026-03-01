# Codebase Concerns

**Analysis Date:** 2026-03-02

## High-Priority Concerns

1. **AI service remains scaffold-level**
   - Location: `services/ai/`
   - Agents and toolchain are not production-grade (Priority 3 not implemented). `agno` framework is commented out in `requirements.txt`.
   - Impact: AI features are limited and not release-ready.

2. **Warning debt after strict gate pass**
   - Strict gate is green, but non-trivial warning volume remains in web/mobile/ai targets.
   - Impact: Reduced signal-to-noise in CI, potential hidden regressions.

3. **Legacy bridge overhead**
   - tRPC routers delegate to internalized legacy handlers via `forwardToLegacyApi()` + `dispatchLegacyApiRequest()` (27 route keys). These handlers are the old `/api/v1/*` code, now internal.
   - Impact: Extra indirection layer. Should be collapsed once all handlers are migrated to native tRPC procedures.

4. **CI/CD standardization gap**
   - No GitHub Actions workflow in repo. Build/test verification is local-only via Nx strict gate.
   - Impact: Inconsistent verification and release repeatability.

5. **Mobile offline-first not implemented**
   - WatermelonDB/offline sync architecture still pending (Priority 4).
   - Impact: Degraded reliability in poor-network hospital environments.

6. **Infrastructure and data platform roadmap incomplete**
   - Self-hosted Supabase, Redis posture, and queueing roadmap are still open (Priority 5).
   - Impact: Compliance, resilience, and scaling constraints.

## Medium-Priority Concerns

1. **Documentation drift risk**
   - Fast-moving architecture changes require synchronized updates across `CLAUDE.md`, `FIXES_NEEDED.md`, and `.planning/codebase/*`.

2. **Mobile tRPC clients untyped**
   - Both mobile apps use `createTRPCProxyClient<any>` instead of the typed `AppRouter`. Only the web app has full type safety.
   - Impact: No compile-time validation of mobile API calls.

3. **Root `package.json` still has `bun run` references**
   - Several root scripts (`dev:mobile-patient`, `dev:mobile-staff`, `build`, `typecheck`) still reference `bun run --filter`. Should be migrated to `pnpm nx run` pattern.

## Immediate Follow-ups

1. Track and reduce lint/build warnings in a dedicated cleanup pass.
2. Begin Priority 3.1 (Agno integration) in `services/ai/`.
3. Keep strict full gate (`pnpm nx run-many -t lint,typecheck,test,build --all`) as release guardrail.
4. Clean up root `package.json` scripts to use pnpm/Nx consistently.
