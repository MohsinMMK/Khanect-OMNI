# State

## Last Updated

2026-03-06

## Workflow Position

- GSD status: `phase_7_completed`
- Last completed step: `execute-phase 7`
- Current step: `manual_staging_openfga_enforce`
- Next recommended step: `run the staging OpenFGA enforce runbook or unblock DigitalOcean for Phase 6`

## Current Focus

Phase 7 `OpenFGA Enforce Readiness` is complete. The next auth step is a manual staging rehearsal while Phase 6 `Self-Hosted Supabase On BLR1` remains infra-blocked.

Recently completed:
- Phase 4 `Release Workflow Cleanup`
- repo-owned OpenFGA lifecycle boundary under `config/openfga/`
- mobile release readiness validation and secret-handling guardrails
- release-path docs and command surface sync
- Phase 5 `OpenFGA Parity Closure`
- shared schedule authorization helpers and patient self-booking parity
- tighter rollout docs for remaining non-OpenFGA and business-scope decisions
- Phase 7 discussion kickoff for explicit `enforce` readiness decisions and staging procedure planning
- Phase 7 planning split into patient-surface intent, boundary cleanup, and staging runbook execution plans

## Blockers

- Self-hosted Supabase work remains blocked because DigitalOcean access is not available.
- OpenFGA still remains in `shadow` until the staging runbook is executed successfully with real environment and tuple state.

## Active Decisions

- Supabase Cloud remains the active data and auth platform for now.
- `pnpm + Nx` is the repo-standard workflow and should replace legacy root Bun drift.
- Mobile apps now consume a shared typed tRPC contract from `packages/api-client`.
- OpenFGA remains a rollout candidate, not a blindly enforced default.
- The repo-side OpenFGA ambiguity cleanup is complete; the remaining work is external operator setup plus a staging rehearsal.
- Production hardening takes priority over new infrastructure work.

## Recent Operational Context

- Root `README.md` was rewritten to match the current architecture.
- Vercel web deployment was fixed by aligning it with `pnpm` and supplying required environment variables.
- A tenant admin test login was created in Supabase for operational testing.
- Phase 3 completed the typed mobile tRPC boundary and normalized the highest-value mobile API/sync call sites.
- Phase 4 added `pnpm run preflight:release` plus canonical OpenFGA lifecycle artifacts and mobile release guardrails.
- The latest CI lockfile drift was fixed with `9eedb48d`, so current follow-on work can focus on OpenFGA parity instead of repo plumbing.
- Phase 5 shipped in commit `625dccc0`, so the next auth work is decision and rollout readiness rather than parity cleanup.
- Phase 7 completed the staging-ready rollout boundary, retired duplicate auth surfaces, and added a dedicated staging `enforce` runbook.

## Next Command

Run the staging OpenFGA enforce runbook or unblock DigitalOcean for Phase 6.

## Notes

- `.planning/codebase/` is the current source of truth for stack, architecture, testing, and concerns analysis.
- Phase 1 context is defined in `.planning/phases/01-production-hardening/01-CONTEXT.md`.
- Phase 1 plans are defined in `.planning/phases/01-production-hardening/01-1-PLAN.md`, `.planning/phases/01-production-hardening/01-2-PLAN.md`, and `.planning/phases/01-production-hardening/01-3-PLAN.md`.
- Phase 1 execution summaries live alongside the plans, and verification is recorded in `.planning/phases/01-production-hardening/01-VERIFICATION.md`.
- Phase 2 context is defined in `.planning/phases/02-openfga-enforce-rollout/02-CONTEXT.md`.
- Phase 2 plans are defined in `.planning/phases/02-openfga-enforce-rollout/02-1-PLAN.md`, `.planning/phases/02-openfga-enforce-rollout/02-2-PLAN.md`, and `.planning/phases/02-openfga-enforce-rollout/02-3-PLAN.md`.
- Phase 2 execution summaries and verification live in `.planning/phases/02-openfga-enforce-rollout/`.
- Phase 3 context is defined in `.planning/phases/03-mobile-type-safety/03-CONTEXT.md`.
- Phase 3 plans are defined in `.planning/phases/03-mobile-type-safety/03-1-PLAN.md`, `.planning/phases/03-mobile-type-safety/03-2-PLAN.md`, and `.planning/phases/03-mobile-type-safety/03-3-PLAN.md`.
- Phase 3 execution summaries and verification live in `.planning/phases/03-mobile-type-safety/`.
- Phase 4 context is defined in `.planning/phases/04-release-workflow-cleanup/04-CONTEXT.md`.
- Phase 4 plans are defined in `.planning/phases/04-release-workflow-cleanup/04-1-PLAN.md`, `.planning/phases/04-release-workflow-cleanup/04-2-PLAN.md`, and `.planning/phases/04-release-workflow-cleanup/04-3-PLAN.md`.
- Phase 4 execution summaries and verification live in `.planning/phases/04-release-workflow-cleanup/`.
- Phase 5 context is defined in `.planning/phases/05-openfga-parity-closure/05-CONTEXT.md`.
- Phase 5 execution summaries and verification live in `.planning/phases/05-openfga-parity-closure/`.
- Phase 7 context is defined in `.planning/phases/07-openfga-enforce-readiness/07-CONTEXT.md`.
- Phase 7 research, execution summaries, and verification live in `.planning/phases/07-openfga-enforce-readiness/`.
