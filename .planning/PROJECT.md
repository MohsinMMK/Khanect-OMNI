# Project

## Name

Khanect Omni Health

## Type

Brownfield stabilization and rollout planning for an existing multi-tenant hospital management platform.

## What This Is

A multi-tenant hospital management platform serving 5-10 hospitals in Hyderabad, India — covering scheduling, patient records, staff workflows, ABDM health data exchange, and AI-assisted voice interactions.

## Core Value

Unified, compliant hospital operations across multiple tenants with strict data residency (India), ABDM interoperability, and fine-grained authorization — replacing fragmented per-hospital tooling.

## Requirements

See `.planning/REQUIREMENTS.md` for the full requirements matrix.

## Problem Statement

The core platform is live enough to build and deploy, but several production-readiness gaps still create avoidable risk:

- `services/backend/jobs/` has no automated tests.
- Root workflow scripts still mix legacy Bun commands with the repo-standard `pnpm + Nx` flow.
- CI output still carries warning debt, which reduces signal during real failures.
- OpenFGA is integrated and now has an explicit staging-ready rollout path, but production `enforce` is still pending external operator steps.
- Self-hosted Supabase remains blocked because DigitalOcean access is not available.

## Current Runtime Context

- Web dashboard: Next.js 16 in `apps/web`
- Mobile apps: Expo in `apps/mobile-patient` and `apps/mobile-staff`
- Backend: Go Encore modular monolith in `services/backend`
- Auth and primary data: Supabase Cloud
- Fine-grained authorization: OpenFGA integration in the web BFF
- Deployment status: Vercel web deployment is healthy after switching to `pnpm` and supplying required Supabase env vars

## Goals

### Immediate Goals

1. Stabilize the current production path before adding new infrastructure.
2. Improve verification quality around job processing, authorization rollout, and CI workflows.
3. Remove repo-level tooling drift that conflicts with the current `pnpm + Nx` standard.

### Near-Term Goals

1. Complete the staging rehearsal and final cutover decision for OpenFGA `enforce`.
2. Restore end-to-end type safety in mobile API clients.
3. Prepare infrastructure work so self-hosted Supabase can start once budget and access exist.

## Non-Goals

- Re-platforming away from Supabase Cloud right now
- Large frontend redesign work
- New feature expansion before hardening the live path
- Production infrastructure execution that requires unavailable DigitalOcean access

## Constraints

- No DigitalOcean access is currently available.
- Production still depends on Supabase Cloud.
- Changes must preserve tenant isolation and existing auth guarantees.
- Verification should prefer existing repo standards: `pnpm nx ...` and `go test ./...`.

## Success Criteria

- Phase 1 hardening tasks are traceable, executable, and verified.
- Root workflows are aligned on `pnpm + Nx`.
- Job queue behavior has meaningful automated coverage.
- OpenFGA rollout has an explicit staging runbook and validation path instead of implicit assumptions.
- Blocked infrastructure work is documented without blocking current delivery.

## Source References

- `CLAUDE.md`
- `README.md`
- `.planning/codebase/ARCHITECTURE.md`
- `.planning/codebase/CONCERNS.md`
- `.planning/codebase/STACK.md`
- `.planning/codebase/TESTING.md`
