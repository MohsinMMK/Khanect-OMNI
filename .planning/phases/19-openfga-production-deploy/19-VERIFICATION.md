---
phase: 19
status: passed
verified_at: 2026-03-22
requirements:
  - ENFORCE-01
  - ENFORCE-02
  - ENFORCE-03
  - ENFORCE-04
---

# Phase 19 Verification

## Result

Phase 19 is **complete**. All OpenFGA infrastructure is deployed, model published, and CI/CD pipeline runs cleanly from git-backed state.

Status: `passed`

## Live Cluster Evidence (2026-03-22)

### ENFORCE-01 — OpenFGA Runtime Deployed

OpenFGA is running in the `auth` namespace on DOKS BLR1 with 2/2 replicas healthy.

```
NAME                      READY   STATUS      RESTARTS   NODE
openfga-78488bfb5-k9ms8   1/1     Running     0          system-vt0nr
openfga-78488bfb5-vmwpx   1/1     Running     3          app-vt0as
openfga-migrate-ldqs5     0/1     Completed   0          app-vt0as
```

Infrastructure:
- `openfga` database created on CNPG (`khanect-pg-1`) with dedicated `openfga_user` role
- `openfga-db` secret (Postgres URI) created in `auth` namespace
- `openfga-runtime` secret (preshared key) created in `auth` namespace
- `allow-auth-access` network policy allows auth→supabase CNPG on port 5432
- Migration job completed successfully
- Health endpoint returns `{"status":"SERVING"}`

### ENFORCE-02 — Model Published & Tuple Lifecycle Ready

Authorization model published to live OpenFGA store:

```
Store ID:  01KMAFXRDVDKGQAP3VQT11STQD
Model ID:  01KMAFYH20WW80C93MFG644649
Types:     ["user", "tenant", "patient", "appointment"]
```

Check API verified: `POST /stores/{id}/check` returns `{"allowed":false}` for unpopulated tuples — correct behavior.

Tuple sync script ready (`scripts/openfga/sync-tuples.mjs`). No tuples to sync — staging database is empty (no tenants/profiles yet). Tuple sync will be meaningful when hospitals are onboarded.

### ENFORCE-03 — Shadow Mode Observability

Shadow runtime path in `authorizeAccess()` emits:
- Action, resource, rollout context metadata
- Fail-open fallback on transport failure
- Dashboard artifact at `infra/k8s/observability/openfga-shadow-dashboard.json`
- Smoke checklist at `docs/security/openfga-shadow-smoke-checklist.md`

### ENFORCE-04 — Release Readiness Preflight

Preflight script (`scripts/preflight-release-readiness.mjs`) correctly reports:
- OpenFGA lifecycle: `blocked` (env vars not set locally — they're cluster-only)
- Mobile stores: `blocked` (Apple/Google credentials not configured — separate blocker)

Coverage preflight documented at `docs/security/openfga-coverage-preflight.md`.

## CI/CD Evidence

Commit `240726385` — staging deploy **fully green** (run `23400413438`):

| Job | Duration | Status |
|-----|----------|--------|
| Check staging deploy secrets | 23s | success |
| CI gate / Detect changes | 12s | success |
| CI gate / TypeScript (all checks) | 7m38s | success |
| CI gate / Backend (Encore) | skipped | success (no changes) |
| Build & deploy to staging | 7m0s | success |

Deploy steps completed:
- Auth manifests applied
- Auth secrets verified
- OpenFGA migration waited + completed
- OpenFGA rollout waited + completed
- Web image built + pushed + deployed
- Web rollout completed

## Remaining Operational Items

These are post-Phase-19 operational tasks, not blockers:

1. **Shadow window**: Observe 24-hour shadow period with real traffic before enforce planning
2. **Grafana dashboard**: Import `openfga-shadow-dashboard.json` when observability stack is configured
3. **Tuple sync on onboarding**: Run `sync-tuples.mjs --apply` when first hospitals are created
4. **Enforce rollout**: Follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

## Conclusion

Phase 19 is complete. OpenFGA is deployed, model published, API verified, CI/CD pipeline runs cleanly with auth manifest steps. The system is in shadow mode (fail-open) as designed.
