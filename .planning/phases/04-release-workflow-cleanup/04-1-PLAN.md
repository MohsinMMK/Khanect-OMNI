---
plan_id: 04-1
phase: 4
phase_name: Release Workflow Cleanup
gap_closure: false
objective: Define and implement the repo-owned OpenFGA lifecycle boundary so release readiness no longer depends on undocumented model and environment handling.
req_ids: [AUTH-02, DOC-01]
---

<context>
Dependencies: None
Blocks: 04-3
Autonomous: true
</context>

<execution>

## Files To Read

- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/.env.example`
- `docs/security/openfga-rbac-abac-implementation.md`
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`
- `scripts/preflight-web-runtime.mjs`
- `package.json`

## Task 1: Choose The Canonical OpenFGA Repo Boundary

Prompt:
Decide what the repo should own as the source of truth for OpenFGA lifecycle handling.

Options to evaluate:
- a canonical model artifact in the repo plus validation script
- a config/manifest file that documents store/model ids and expectations without embedding secrets
- another incremental boundary that is concrete, automatable, and safe

Guardrails:
- do not couple this plan to an `enforce` cutover
- do not assume external OpenFGA admin credentials are available
- do not leave the lifecycle story as docs-only drift

## Task 2: Implement OpenFGA Readiness Validation

Prompt:
Add the smallest useful validation/preflight surface for OpenFGA release readiness.

Expected outcomes:
- canonical artifact or manifest location
- script or command that validates required runtime/lifecycle inputs
- operator-facing output that distinguishes:
  - missing env/config
  - blocked external credentials
  - intentionally manual steps

## Task 3: Connect The Validation To Release Workflow Handoff

Prompt:
Wire the new OpenFGA lifecycle boundary into the repo’s release-path guidance.

Possible outputs:
- root script entry in `package.json`
- workflow or deploy docs note showing where the validation should run
- explicit handoff instructions tied to the Phase 2 enforce checklist

</execution>

<verification>
- [ ] OpenFGA lifecycle handling has a canonical repo-owned source of truth
- [ ] Missing or incomplete OpenFGA readiness inputs are caught by a script or validator
- [ ] The change does not silently alter production authorization mode
- [ ] Operators can tell which OpenFGA steps are automated vs still manual
</verification>
