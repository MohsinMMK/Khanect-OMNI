---
phase: 19
slug: openfga-production-deploy
status: in_progress
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-20
---

# Phase 19 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Kustomize manifest validation, Vitest, manual operator smoke |
| **Config file** | `infra/k8s/auth/kustomization.yaml`, `apps/web/vitest.config.ts`, root workspace Vitest |
| **Quick run command** | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test,build --all` |
| **Estimated runtime** | ~240 seconds |

---

## Sampling Rate

- **After every task commit:** Run the narrowest relevant command for the touched files.
- **After Wave 1:** Run `kustomize build infra/k8s/auth`, then the focused OpenFGA web Vitest suite.
- **After Wave 2:** Run the focused OpenFGA web Vitest suite plus `pnpm exec vitest run packages/shared/src/release-readiness.test.ts`.
- **Before `$gsd-verify-work`:** Full suite must be green and the strict OpenFGA preflight must pass in an environment with real credentials.
- **Max feedback latency:** 120 seconds.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 19-01-01 | 01 | 1 | ENFORCE-01 | manifest | `kubectl kustomize infra/k8s/auth` | yes | green |
| 19-01-02 | 01 | 1 | ENFORCE-01 | workflow smoke | `rg -n "auth|openfga-migrate|openfga-db|openfga-runtime" .github/workflows/deploy-staging.yaml .github/workflows/deploy-production.yaml` | yes | green |
| 19-02-01 | 02 | 1 | ENFORCE-02 | unit | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/auth/openfga-tuple-sync.test.ts src/lib/mobile/openfga-caller-context.test.ts` | yes | green |
| 19-02-02 | 02 | 1 | ENFORCE-02 | script smoke | `node --check scripts/openfga/sync-tuples.mjs` | yes | green |
| 19-03-01 | 03 | 2 | ENFORCE-03 | unit | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts` | yes | green |
| 19-03-02 | 03 | 2 | ENFORCE-03 | artifact parse | `node -e "JSON.parse(require('node:fs').readFileSync('infra/k8s/observability/openfga-shadow-dashboard.json','utf8'))"` | yes | green |
| 19-04-01 | 04 | 2 | ENFORCE-04 | unit | `pnpm exec vitest run packages/shared/src/release-readiness.test.ts` | yes | green |
| 19-04-02 | 04 | 2 | ENFORCE-04 | CLI smoke | `node scripts/preflight-release-readiness.mjs --surface=openfga --mode=report` | yes | green |

*Status: pending - green - red - flaky*

---

## Wave 0 Requirements

- [x] `infra/k8s/auth/kustomization.yaml` - auth namespace manifest entrypoint.
- [x] `infra/k8s/auth/openfga.yaml` - deployment, service, secret refs, migration job, and network policy bundle.
- [x] `infra/k8s/observability/openfga-shadow-dashboard.json` - dashboard artifact for shadow validation.
- [x] `docs/security/openfga-shadow-smoke-checklist.md` - reproducible smoke checklist for the active rollout surface.
- [x] `docs/security/openfga-coverage-preflight.md` - operator runbook for coverage evidence and strict preflight.

*Wave 0 artifacts were completed during execution. Remaining validation is live-environment-only.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| OpenFGA pods stay healthy in the `auth` namespace over a rollout | ENFORCE-01 | Cluster scheduling and readiness are environment-specific | Deploy to staging, run `kubectl get pods -n auth`, verify two replicas when capacity allows, and inspect readiness/liveness behavior |
| Shadow mode stays clean for 24 hours | ENFORCE-03 | Time-window validation cannot be collapsed into unit tests | Review Grafana panels and audit counts over a 24-hour period; confirm no unresolved `openfga.fallback` incidents |
| Preflight evidence matches real tenant state | ENFORCE-04 | Requires live data in the deployment environment | Run strict preflight with real credentials and compare reported uncovered tenants against operator spot checks |

---

## Validation Sign-Off

- [x] All tasks have automated verify or explicit manual-only validation.
- [x] Sampling continuity: no 3 consecutive tasks without automated verification.
- [x] Wave 0 covers all missing artifacts required for phase execution.
- [x] No watch-mode flags.
- [x] Feedback latency < 120s.
- [x] `nyquist_compliant: true` set in frontmatter once execution artifacts and validation commands are confirmed.

**Approval:** pending
