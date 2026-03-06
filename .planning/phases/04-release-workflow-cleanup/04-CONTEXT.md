# Phase 4 Context

## Phase

04 - Release Workflow Cleanup

## Objective

Finish the remaining release-path gaps that affect operational readiness without pretending that blocked credentials or infrastructure access can be automated away.

## Why This Phase Comes Next

- Phase 1 removed repo workflow drift and added verification capacity.
- Phase 2 validated OpenFGA rollout safety, but lifecycle handling is still manual.
- Phase 3 restored typed mobile client safety, so the next meaningful gap is delivery readiness rather than app correctness.
- Self-hosted Supabase remains blocked on DigitalOcean access, so the next highest-value work is release-path cleanup that can still move forward today.

## Current Implementation Snapshot

### GitHub Actions Cover Backend Delivery, Not Authorization Lifecycle

Current workflow files:
- `.github/workflows/ci.yaml`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`

Current reality:
- CI covers TypeScript and Go verification.
- Staging and production workflows build and deploy only the backend image path.
- There is no OpenFGA model, store, or tuple lifecycle step in CI/CD.
- There is no canonical repo-owned OpenFGA automation script under `scripts/`, `infra/`, or `.github/`.

Implication:
- OpenFGA is operationally documented, but not lifecycle-managed by the repo.

### OpenFGA Runtime Is Configurable But Still Env-Driven

Relevant files:
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/.env.example`
- `docs/security/openfga-rbac-abac-implementation.md`
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

Current reality:
- The adapter is live and supports `disabled`, `shadow`, and `enforce`.
- The runtime depends on environment variables like `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, and `OPENFGA_AUTHORIZATION_MODEL_ID`.
- Phase 2 produced rollout and rollback guidance, but not lifecycle automation.

Implication:
- The repo still lacks a source-of-truth artifact and operator workflow for how model ids, store ids, and rollout checks are supposed to move through environments.

### Mobile Release Files Exist, But Submission Setup Is Placeholder-Level

Relevant files:
- `apps/mobile-patient/eas.json`
- `apps/mobile-staff/eas.json`

Current reality:
- Both apps define `build` and `submit.production` profiles.
- Both apps point Android submit at `./google-services.json`.
- Both apps leave `appleId`, `ascAppId`, and `appleTeamId` empty.
- `google-services.json` is not present in either mobile app directory.
- There is no repo-level release checklist or validation command for mobile submission readiness.

Implication:
- Mobile release configuration exists structurally, but it is not operationally ready for store submission.

## Key Risk Findings

### 1. Lifecycle Automation And Enforce Cutover Are Different Problems

Phase 2 already showed that production should remain in `shadow` until parity blockers are resolved or explicitly waived.

Risk:
- If this phase tries to combine lifecycle automation with an immediate `enforce` cutover, it will blur a safe automation problem with an unsafe policy decision.

Implication:
- Phase 4 should automate or document lifecycle handling, not force authorization posture changes.

### 2. Credential-Blocked Work Must Be Modeled Explicitly

Apple App Store Connect setup, Google Play submission credentials, and any external OpenFGA admin credentials are not currently available in the repo context.

Risk:
- A vague “release automation” phase can create false confidence if the blocked human steps are not separated from code-owned readiness work.

Implication:
- This phase needs an explicit boundary between:
  - repo-owned assets, scripts, docs, and validation
  - human-supplied credentials and external account configuration

### 3. Secrets And Submission Artifacts Must Not Drift Into Source Control

The current `eas.json` files reference sensitive submission inputs, and Android points to `google-services.json` paths that do not exist locally.

Risk:
- Ad hoc fixes often lead to secret files being copied into the repo or undocumented local-only setup.

Implication:
- The phase should prefer:
  - checklist-driven setup
  - environment or secret-store references
  - explicit missing-file validation
  - documentation that is precise about what must remain out of git

### 4. The Repo Has No Unified Release Readiness View

Backend deploy workflows, OpenFGA runtime configuration, and mobile store submission setup currently live in separate islands of documentation and config.

Risk:
- Operators can satisfy one surface and still miss another.

Implication:
- This phase should improve the operator-facing release picture, not just add one more disconnected file.

## In Scope

### 1. OpenFGA Lifecycle Boundary

Define what the repo should own for OpenFGA lifecycle management, such as:
- canonical model artifact location
- environment validation expectations
- operator script or workflow boundary
- staging/production readiness checks tied to the Phase 2 rollout checklist

### 2. Mobile Store Submission Readiness

Make the mobile release path explicit and verifiable by:
- documenting required Apple and Google inputs
- validating missing submission prerequisites
- tightening `eas.json` expectations where the repo can do so safely

### 3. Release-Path Documentation And State Sync

Update planning and operational docs so release readiness is understandable from the repo, not hidden in memory.

## Explicitly Out Of Scope

- acquiring Apple, Google, DigitalOcean, or OpenFGA admin credentials
- committing secret files such as `google-services.json`
- switching production OpenFGA mode to `enforce`
- self-hosted Supabase execution work
- actual App Store or Play Store submission runs

## Relevant Files

### Release Workflows

- `.github/workflows/ci.yaml`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`

### OpenFGA Runtime And Docs

- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/.env.example`
- `docs/security/openfga-rbac-abac-implementation.md`
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- `.planning/phases/02-openfga-enforce-rollout/02-1-AUTHORIZATION-MATRIX.md`

### Mobile Release Config

- `apps/mobile-patient/eas.json`
- `apps/mobile-staff/eas.json`

### Planning And Status

- `.planning/REQUIREMENTS.md`
- `.planning/ROADMAP.md`
- `.planning/STATE.md`
- `.planning/codebase/CONCERNS.md`

## Constraints

- No blocked credentials should be fabricated, committed, or assumed.
- Production OpenFGA behavior must remain unchanged during this phase unless a later plan explicitly and safely changes it.
- Release-path improvements should increase operator clarity, not introduce a partially automated workflow that cannot actually run.
- The phase should stay incremental and repo-owned: scripts, docs, checks, and workflow boundaries first.

## Planning Assumptions

- One plan will likely define the OpenFGA lifecycle source of truth and operator workflow boundary.
- One plan will likely cover mobile release readiness, including `eas.json` cleanup and a credentials checklist or validator.
- A final plan should sync docs and release-path verification so operators can tell what is automated, what is manual, and what is blocked.

## Risks To Watch

- accidental coupling of “lifecycle automation” with “enforce now”
- secrets creeping into the repo while trying to make EAS submission easier
- building workflow stubs that cannot run because prerequisite credentials are still missing
- release docs drifting from the real GitHub Actions and mobile config state

## Recommended Plan Split

### Plan 04-1

Objective:
- define and implement the repo-owned OpenFGA lifecycle boundary, validation, and operator handoff points

### Plan 04-2

Objective:
- make mobile store submission readiness explicit through config cleanup, missing-prerequisite validation, and credential checklists

### Plan 04-3

Objective:
- sync release-path docs, planning artifacts, and verification expectations across backend deploy, OpenFGA lifecycle, and EAS submission

## Verification Expectations

- The repo clearly distinguishes automated release-path steps from human-blocked prerequisites.
- OpenFGA lifecycle handling is documented or scripted from a canonical source of truth.
- Mobile submission readiness has an explicit checklist or validator rather than placeholder-only config.
- Planning artifacts and operational docs reflect the actual release workflow state.

## Next Step

`/gsd:plan-phase 4`
