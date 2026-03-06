# Phase 4 Research

## Summary

Phase 4 should focus on release readiness boundaries the repo can actually own today.

The key findings are:

- OpenFGA runtime configuration exists, but there is no repo-owned model artifact or lifecycle script.
- Backend GitHub Actions cover CI and deploys, but they do not manage authorization lifecycle.
- Mobile `eas.json` files define submission structure, but the actual submission prerequisites are still placeholder-level.
- Secret-handling around mobile submission is under-specified because `google-services.json` is referenced but not present and not explicitly ignored.

## Key Findings

### 1. OpenFGA Has Runtime Wiring, But No Lifecycle Source Of Truth

Relevant files:
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/.env.example`
- `docs/security/openfga-rbac-abac-implementation.md`
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

Observations:
- The web app supports `disabled`, `shadow`, and `enforce` modes.
- The runtime depends on env vars for API URL, store ID, model ID, and token.
- The security doc includes only an illustrative model skeleton.
- There is no actual `.fga`, JSON model, or repo-owned model artifact anywhere in the tree.

Implication:
- Plan 04-1 must start by deciding what the canonical OpenFGA source of truth is before it can automate validation or handoff.

### 2. GitHub Actions Do Not Own Authorization Lifecycle

Relevant files:
- `.github/workflows/ci.yaml`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`

Observations:
- CI validates TypeScript and Go.
- Staging and production workflows deploy the backend image path only.
- There is no OpenFGA model publish, validate, sync, or readiness step.

Implication:
- Phase 4 should define an automation boundary that fits the current deployment model instead of pretending the existing workflows already have auth lifecycle hooks.

### 3. Mobile Release Config Exists, But Submission Readiness Does Not

Relevant files:
- `apps/mobile-patient/eas.json`
- `apps/mobile-staff/eas.json`
- `apps/mobile-patient/app.json`
- `apps/mobile-staff/app.json`

Observations:
- Both apps define build profiles and `submit.production`.
- Both apps point Android submission to `./google-services.json`.
- Both apps leave iOS submit fields blank: `appleId`, `ascAppId`, `appleTeamId`.
- Both apps have bundle/package identifiers in `app.json`, so the app identities are present even though submission setup is incomplete.

Implication:
- Plan 04-2 should focus on readiness checks and operator checklist quality, not store submission execution.

### 4. Secret-Handling Around Mobile Submission Needs Explicit Guardrails

Relevant files:
- `.gitignore`
- `apps/mobile-patient/eas.json`
- `apps/mobile-staff/eas.json`

Observations:
- `google-services.json` is not present in either mobile app.
- `.gitignore` does not explicitly ignore `google-services.json` or other mobile credential artifacts.
- Current config makes it easy for a local operator to add sensitive files ad hoc without repo guidance.

Implication:
- Phase 4 should add explicit guardrails for release secrets so “readiness” does not become accidental secret sprawl.

### 5. There Is No Unified Release Readiness Command Or Checklist

Relevant files:
- `package.json`
- `scripts/preflight-web-runtime.mjs`
- `README.md`
- `CLAUDE.md`
- `.planning/codebase/CONCERNS.md`

Observations:
- The repo already has a preflight pattern for web runtime validation.
- There is no equivalent release-readiness command covering OpenFGA lifecycle expectations and mobile submission prerequisites.
- Operator guidance is currently split across docs, workflow files, and config files.

Implication:
- Phase 4 should likely produce both:
  - a bounded validation or preflight command
  - synchronized docs that explain what it validates and what still requires human credentials

## Recommended Wave Structure

### Wave 1

- `04-1`: OpenFGA lifecycle boundary and validation
- `04-2`: mobile release readiness and secret-handling cleanup

Reason:
- These are independent and can progress in parallel once the scope is fixed.

### Wave 2

- `04-3`: release-path documentation, root command wiring, and verification sync

Reason:
- This plan depends on the concrete outputs from the OpenFGA and EAS readiness work.

## Verification Priorities

1. OpenFGA lifecycle artifact or validation command exists from a canonical repo location.
2. Mobile release readiness detects blocked credentials and missing files without requiring secrets to be committed.
3. Docs and planning artifacts distinguish repo-owned automation from human-blocked prerequisites.
4. Release-path verification is runnable through a small, explicit command surface.

## Planning Recommendation

Proceed to `/gsd:execute-phase 4` with:
- `04-1-PLAN.md`
- `04-2-PLAN.md`
- `04-3-PLAN.md`
