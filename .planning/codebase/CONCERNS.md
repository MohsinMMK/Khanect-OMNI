# Codebase Concerns

**Analysis Date:** 2026-03-10
**Post:** Web theme/token cleanup, route-prop fixes, lint cleanup, and docs refresh completed. Web gates are green locally and on GitHub. External deployment prerequisites still block full rollout.

## High-Priority Concerns

1. **Self-hosted Supabase is still not deployed**
   - Supabase Cloud remains in use.
   - Self-hosted deployment on DOKS BLR1 still requires DigitalOcean credentials and operator time.
   - Impact: India-region data residency goals still depend on this remaining infrastructure step.

2. **Staging and production deployment secrets remain incomplete**
   - GitHub `Deploy Staging` currently validates CI gates successfully, but actual deploy steps are skipped when `DIGITALOCEAN_ACCESS_TOKEN` or `DOKS_CLUSTER_ID` is missing.
   - Encore checks can also skip authenticated paths when `ENCORE_AUTH_KEY` is not configured.
   - Impact: code health is green, but automated deployment confidence is still partially blocked by environment configuration.

## Medium-Priority Concerns

1. **Documentation drift risk remains real**
   - The March 9-10 dashboard/theme cleanup touched many surfaces quickly.
   - `.planning/codebase/*`, `CLAUDE.md`, and UI reference docs must stay synchronized with actual implementation to avoid stale guidance.

2. **Shared mobile contract still has limited direct runtime test coverage**
   - `packages/api-client` is validated via typecheck/build and downstream consumer tests.
   - Dedicated package-level runtime unit coverage is still thinner than the web app and backend suites.

3. **External mobile store credentials are still blocked**
   - Release preflight now checks the EAS submission surface, but App Store / Play submission still depends on external credentials and operator-managed secrets.

4. **OpenFGA `enforce` cutover still requires external operator execution**
   - The repo owns the model, lifecycle metadata, and the staging runbook.
   - Actual publish, tuple sync, and the first `enforce` rehearsal are still operational tasks, not repo-only tasks.

## Resolved Since Last Refresh

- Warning debt in the web target is now resolved: `lint`, `typecheck`, `vitest`, and `build` all passed on 2026-03-10.
- The March 9-10 dashboard and palette cleanup removed remaining hardcoded color/shadow literals from the primary web surfaces.
- Next.js page prop typing issues on statistics and provider patient routes were fixed.
- `scripts/run-web-command.mjs` was hardened so web commands prefer the local Next CLI and fall back cleanly when needed.
- GitHub web CI gates for the latest web cleanup passed under the `Deploy Staging` workflow on 2026-03-10.
