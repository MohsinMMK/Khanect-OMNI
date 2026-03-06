# State

## Last Updated

2026-03-06

## Workflow Position

- GSD status: `phase_5_completed`
- Last completed step: `execute-phase 5`
- Current step: `phase_6_blocked`
- Next recommended step: `unblock DigitalOcean access before Phase 6 or add a new non-blocked phase`

## Current Focus

Phase 6 `Self-Hosted Supabase On BLR1` remains blocked, so the repo is back at a blocked-infra checkpoint after Phase 5.

Recently completed:
- Phase 4 `Release Workflow Cleanup`
- repo-owned OpenFGA lifecycle boundary under `config/openfga/`
- mobile release readiness validation and secret-handling guardrails
- release-path docs and command surface sync
- Phase 5 `OpenFGA Parity Closure`
- shared schedule authorization helpers and patient self-booking parity
- tighter rollout docs for remaining non-OpenFGA and business-scope decisions

## Blockers

- Self-hosted Supabase work remains blocked because DigitalOcean access is not available.

## Active Decisions

- Supabase Cloud remains the active data and auth platform for now.
- `pnpm + Nx` is the repo-standard workflow and should replace legacy root Bun drift.
- Mobile apps now consume a shared typed tRPC contract from `packages/api-client`.
- OpenFGA remains a rollout candidate, not a blindly enforced default.
- Production hardening takes priority over new infrastructure work.

## Recent Operational Context

- Root `README.md` was rewritten to match the current architecture.
- Vercel web deployment was fixed by aligning it with `pnpm` and supplying required environment variables.
- A tenant admin test login was created in Supabase for operational testing.
- Phase 3 completed the typed mobile tRPC boundary and normalized the highest-value mobile API/sync call sites.
- Phase 4 added `pnpm run preflight:release` plus canonical OpenFGA lifecycle artifacts and mobile release guardrails.
- The latest CI lockfile drift was fixed with `9eedb48d`, so current follow-on work can focus on OpenFGA parity instead of repo plumbing.

## Next Command

Unblock DigitalOcean access before Phase 6 or add a new non-blocked roadmap phase.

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
