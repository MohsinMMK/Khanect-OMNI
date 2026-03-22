---
phase: 19
status: human_needed
verified_at: 2026-03-22
requirements:
  - ENFORCE-01
  - ENFORCE-02
  - ENFORCE-03
  - ENFORCE-04
---

# Phase 19 Verification

## Result

Automated implementation and local verification for Phase 19 are complete, but live-environment validation is still required before the phase can be marked fully complete.

Status: `human_needed`

## Verified Locally

### ENFORCE-01

Verified that the repo now contains the OpenFGA runtime boundary required for DOKS deployment:

- `auth` namespace definition exists
- `infra/k8s/auth` builds through Kustomize
- staging and production workflows reconcile auth resources and wait for migration plus rollout
- runtime is internal-only with ClusterIP service, health probes, metrics, and network policy

Evidence:

- `kubectl kustomize infra/k8s/auth`
- workflow wiring present in `.github/workflows/deploy-staging.yaml` and `.github/workflows/deploy-production.yaml`

### ENFORCE-02

Verified that the repo has a durable tuple lifecycle for the active rollout surface:

- admin client for live tuple reads and writes
- tuple graph builders for tenant, patient, and appointment resources
- dry-run and apply tuple sync entrypoint
- live mutation hooks for patient creation and appointment create/update

Evidence:

- `pnpm --filter @khanect/web exec tsc --noEmit --pretty false`
- `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/auth/openfga-tuple-sync.test.ts src/lib/mobile/openfga-caller-context.test.ts`
- `node --check scripts/openfga/sync-tuples.mjs`

### ENFORCE-03

Verified that the shadow runtime path now behaves like a live client and emits richer operator metadata:

- no-cache runtime requests
- timeout-aware fetch handling
- explicit fail-open shadow fallback on transport failure
- enriched observability metadata for action, resource, rollout context, and reason
- dashboard and smoke-checklist artifacts added

Evidence:

- `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts`
- `node -e "JSON.parse(require('node:fs').readFileSync('infra/k8s/observability/openfga-shadow-dashboard.json','utf8'))"`

### ENFORCE-04

Verified that release readiness now uses real coverage evidence instead of env vars alone:

- readiness library accepts tuple coverage evidence and classifies uncovered tenants, zero-admin coverage, and drift
- CLI invokes dry-run tuple sync when OpenFGA env is present
- report mode surfaces coverage evidence without failing
- strict mode remains the promotion blocker
- operator runbook documents evidence, drift handling, and escalation

Evidence:

- `pnpm exec vitest run packages/shared/src/release-readiness.test.ts`
- `node scripts/preflight-release-readiness.mjs --surface=openfga --mode=report`

## Human Verification Still Required

The following cannot be proven from local code execution alone and must be validated in the target environment:

1. Deploy Phase 19 resources to the cluster and confirm OpenFGA pods are healthy in the `auth` namespace.
2. Confirm the `openfga-db` and `openfga-runtime` secrets exist and the migration job completes successfully.
3. Publish the model and run dry-run plus apply tuple sync against the live environment.
4. Re-run `node scripts/preflight-release-readiness.mjs --surface=openfga --mode=strict` with live env configured and confirm zero uncovered tenants.
5. Import the Grafana dashboard artifact and verify `openfga.shadow_deny` and `openfga.fallback` events appear as expected during the shadow window.
6. Observe a clean 24-hour shadow window before any later enforce planning.

## Conclusion

Phase 19 has no identified local code gaps for ENFORCE-01 through ENFORCE-04.

The remaining work is operational validation, so the correct GSD outcome is `human_needed`, not `passed`.
