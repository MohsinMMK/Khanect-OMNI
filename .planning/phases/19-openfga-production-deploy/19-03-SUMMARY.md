# 19-03 Summary

## Outcome

Connected the web auth runtime to a live OpenFGA shadow deployment and added operator-facing evidence for the 24-hour validation window.

- hardened the runtime client in [openfga.ts](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga.ts)
- enriched audit metadata in [openfga-observability.ts](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga-observability.ts)
- expanded focused coverage in [openfga.test.ts](/D:/Khanect%20OMNI/apps/web/src/lib/auth/openfga.test.ts)
- added the dashboard artifact at [openfga-shadow-dashboard.json](/D:/Khanect%20OMNI/infra/k8s/observability/openfga-shadow-dashboard.json)
- added the operator smoke checklist at [openfga-shadow-smoke-checklist.md](/D:/Khanect%20OMNI/docs/security/openfga-shadow-smoke-checklist.md)

## What Changed

The runtime client now:

- trims OpenFGA env inputs before use
- sends no-cache requests with explicit headers
- omits credentials and rejects redirects on the runtime fetch path
- applies a bounded request timeout through `OPENFGA_REQUEST_TIMEOUT_MS`
- classifies timeout failures as `openfga_timeout` while keeping shadow mode fail-open

The observability bridge now records:

- action domain and rollout surface
- resource type
- rollout context (`live_shadow`, `shadow_fallback`, `shadow_deny`, `enforce_deny`)
- OpenFGA reason and rollout mode

The operator artifacts now cover:

- fallback event counts
- shadow deny counts
- reachability failure counts
- tenant-scoped anomaly breakdown
- the 24-hour shadow smoke and escalation rules

## Verification

- `pnpm --filter @khanect/web exec tsc --noEmit --pretty false`
- `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts`
- `node -e "JSON.parse(require('node:fs').readFileSync('infra/k8s/observability/openfga-shadow-dashboard.json','utf8'))"`
- `rg -n "openfga\\.shadow_deny|openfga\\.denied|openfga\\.fallback|authorization_action" apps/web/src/lib/auth/openfga-observability.ts`

## Notes

- This plan keeps shadow mode fail-open and does not enable `enforce`.
- The dashboard assumes the existing `audit_log` data source path remains the operator source of truth.
