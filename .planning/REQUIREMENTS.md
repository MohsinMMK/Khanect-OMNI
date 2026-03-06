# Requirements

## Scope

This planning set covers the next brownfield delivery cycle for production hardening and rollout discipline.

## V1 Requirements

### HARDEN-01: Job Queue Test Coverage

The Go job queue in `services/backend/jobs/` must gain meaningful automated tests for core execution paths so queue changes stop shipping unverified.

Acceptance signals:
- `go test ./...` includes real coverage for `services/backend/jobs/`
- Core queue paths are covered: enqueue, claim/lock, success, retry/failure, and visibility of terminal states

### HARDEN-02: Root Workflow Standardization

The root `package.json` scripts must stop depending on legacy Bun commands where the repo standard is `pnpm + Nx`.

Acceptance signals:
- Root scripts for build and typecheck use the repo-standard toolchain
- Script intent remains clear for web, mobile, and shared workspaces

### HARDEN-03: CI Warning Signal Improvement

The main CI path must reduce or explicitly account for warning debt that hides real regressions.

Acceptance signals:
- High-noise warnings are either fixed or intentionally documented
- CI logs for common paths are easier to interpret during failures

### AUTH-01: OpenFGA Rollout Validation

OpenFGA enforcement must have a validated rollout path before production switches to full `enforce`.

Acceptance signals:
- Tuple strategy and expected relations are documented against real app flows
- Enablement criteria for `enforce` are explicit
- Production defaults remain safe until validation is complete

### DOC-01: Planning And Status Sync

Planning artifacts must stay aligned with the current architecture and delivery state.

Acceptance signals:
- Roadmap phases map back to requirements
- State file reflects current blockers and next action
- Major phase completions update planning status

## V2 Requirements

### MOBILE-01: Typed Mobile API Clients

Both mobile apps must stop using untyped tRPC proxies and adopt shared router types where practical.

### AUTH-02: OpenFGA Lifecycle Automation

OpenFGA model and tuple lifecycle should be incorporated into deployment or environment setup workflows.

### AUTH-03: OpenFGA Authorization Parity Closure

The current OpenFGA rollout blockers must be resolved or explicitly waived so `shadow` decisions match intended product behavior closely enough for a future `enforce` cutover.

Acceptance signals:
- Route guards and OpenFGA policy semantics agree for the live patient, schedule, scan, and upload surfaces
- Documented OpenFGA coverage matches the actual code paths
- Remaining `enforce` blockers are reduced to explicit, reviewable business decisions rather than accidental drift

### AUTH-04: OpenFGA Enforce Readiness

The remaining OpenFGA rollout decisions must be converted into explicit route intent, documented scope, and a staging-ready operational procedure before any `enforce` attempt.

Acceptance signals:
- Patient self-access and secondary handler surfaces are either supported through active routes or explicitly removed from the expected rollout surface
- Scan lookup, schedule list, and upload status scope are documented as either intentional exclusions or newly protected policy surfaces
- A staging `OPENFGA_ENFORCEMENT_MODE=enforce` runbook exists with smoke checks, observability expectations, and rollback steps that match the current code

### INFRA-01: Self-Hosted Supabase Readiness

Self-hosted Supabase on BLR1 should be planned and executed once infrastructure access and budget exist.

### RELEASE-01: Mobile Store Submission Readiness

Apple and Google submission credentials should be configured for release workflows.

## Exclusions

- DigitalOcean execution work without credentials
- New product features unrelated to stability, auth rollout, or delivery discipline
