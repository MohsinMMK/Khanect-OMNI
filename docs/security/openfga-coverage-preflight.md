# OpenFGA Coverage Preflight

> **STATUS (2026-04-23): OpenFGA server deployed and model published.** The authorization model (v1.1, 24 types) is published to the production store (`01KMAFXRDVDKGQAP3VQT11STQD`). Tuple sync covers all domain-scoped types. Shadow mode is active on production. Runtime env vars (`OPENFGA_API_URL`, `STORE_ID`, `MODEL_ID`) are rolled out in `apps-production`. Blocked on operator review of shadow logs before flipping to `enforce`.
>
> **Enforce mode rollout checklist:**
> 1. Shadow burn-in complete (7 days, zero unexpected `wouldDeny: true` events)
> 2. Tuple sync verified — `node scripts/openfga/sync-tuples.mjs --verify` reports no drift
> 3. Model published — `config/openfga/lifecycle.json` contains valid IDs
> 4. Transition readiness — `node scripts/openfga/transition-mode.mjs --verify-only` exits 0
> 5. Canary tenants configured — `OPENFGA_ENFORCE_CANARY_TENANTS` set for gradual rollout
> 6. Observability ready — Grafana dashboards for `shadowDenied` and `fallback` events
> 7. Rollback plan documented — on-call knows `kubectl patch secret` command
>
> **Emergency rollback:**
> ```bash
> kubectl -n apps-production patch secret web-vite-env --type=json \
>   -p='[{"op":"replace","path":"/data/OPENFGA_ENFORCEMENT_MODE","value":"c2hhZG93"}]'
> kubectl -n apps-production rollout restart deployment/web-vite
> ```

## Purpose

Phase 19 promotion checks must prove that the live OpenFGA graph covers every active tenant in the rollout surface before any later `enforce` work is considered.

The coverage gate is not an env-only check. It combines:

- OpenFGA runtime configuration
- the model artifact presence check
- live dry-run tuple evidence from the repo-owned sync tool
- uncovered-tenant and zero-admin tuple blocking
- drift detection from stale tuple deletes

## Commands

Report mode:

```bash
node scripts/preflight-release-readiness.mjs --surface=openfga --mode=report
```

Strict blocking mode:

```bash
node scripts/preflight-release-readiness.mjs --surface=openfga --mode=strict
```

Tuple evidence source:

```bash
node scripts/openfga/sync-tuples.mjs --dry-run
```

## What Strict Preflight Checks

Strict mode blocks promotion when any of the following are true:

- required OpenFGA env vars are missing
- the repo model artifact is missing
- coverage evidence cannot be collected from the dry-run tuple sync
- any uncovered tenant is reported
- any tenant has zero admin-relation tuples

There are no tenant waivers in this phase.

## Evidence To Capture

For promotion review, record:

- preflight command used
- preflight mode (`report` or `strict`)
- tenant count in scope
- uncovered tenant lines, if any
- drift indicator from the dry-run report
- timestamp of the evidence capture

If report mode shows uncovered tenant details, promotion review stops until the graph is repaired and strict mode passes.

## Drift Handling

Dry-run output may show tuple deletes even when all tenants are covered. That means drift exists between app-owned truth and the durable OpenFGA graph.

Treat drift as a blocking condition for later phases when:

- stale tenant tuples are scheduled for deletion
- stale patient or appointment tuples are scheduled for deletion
- the drift appears after the live shadow window has started

Required action:

1. Run the tuple sync in apply mode after validating the scope.
2. Re-run report mode and confirm drift is cleared.
3. Re-run strict mode before any promotion decision.

## Escalation Rules

Escalate immediately when:

- strict mode fails on an uncovered tenant
- strict mode fails on zero-admin coverage
- coverage collection fails because OpenFGA or Supabase admin access is misconfigured
- drift appears after a previously clean shadow window

Recommended escalation payload:

- tenant ids affected
- current enforcement mode
- latest dry-run output
- whether drift or missing tuples were observed
- whether the issue is config, coverage, or runtime reachability

## Promotion Guidance

Phase 19 can proceed only after:

- report mode shows complete evidence
- strict mode exits cleanly
- no uncovered tenant remains
- no zero-admin tenant remains
- drift is repaired or explicitly investigated before the next review
