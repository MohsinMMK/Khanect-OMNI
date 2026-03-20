# Phase 19: OpenFGA Production Deploy - Research

**Researched:** 2026-03-20
**Domain:** OpenFGA runtime deployment, tuple lifecycle, shadow validation, release gating
**Confidence:** HIGH

## User Constraints

### Phase Boundary
Deploy a live OpenFGA runtime on DOKS, publish the repo-owned authorization model, seed durable tuples from app data, connect the current `shadow` path to the live server, and add a hard preflight gate that blocks any future enforce promotion when tenant coverage is incomplete.

This phase does not switch `OPENFGA_ENFORCEMENT_MODE` to `enforce`. Phase 23 owns the cutover.

### Locked Decisions
- App data remains the source of truth. OpenFGA stores authorization state but does not become a separate authority.
- Tuple coverage must be full graph coverage for the active rollout surface: tenant memberships plus patient and appointment edges.
- Initial backfill is required, followed by near-real-time sync on live patient and appointment changes.
- Tuples for deleted or archived records must be removed quickly.
- Preflight must hard-fail if any tenant is uncovered. There are no tenant waivers.
- Shadow validation is judged from Grafana plus the existing audit/event stream.
- A 24-hour clean shadow window is required before the phase is operationally validated.
- `openfga.fallback`-type failures trigger immediate escalation.
- Runtime and admin traffic stay internal-only.
- OpenFGA runs in a dedicated `auth` namespace and uses a dedicated database on the existing CloudNativePG stack.
- HA should be designed now, within the limits of the current two-node cluster.

### Claude's Discretion
- Exact manifest layout under `infra/k8s/` as long as it fits the existing repo pattern and keeps admin/runtime traffic private.
- Exact tuple sync packaging as long as it supports bootstrap, dry-run reporting, live updates, and fast deletes.
- Exact Grafana dashboard shape and checklist wording.
- Exact anti-affinity and topology-spread details needed to make two replicas practical on the current cluster.

### Specific Ideas
- Reuse the current `config/openfga/authorization-model.fga` artifact and `config/openfga/lifecycle.json` contract.
- Reuse the current audit bridge in `apps/web/src/lib/auth/openfga-observability.ts` rather than inventing a second logging path.
- Treat Phase 2 rollback notes as the baseline for future cutover safety, not as permission to enable enforce now.
- Keep patient self-read/self-edit, `mobile.upload.status`, and schedule list routes outside the active OpenFGA rollout surface exactly as prior phases documented.

### Deferred Ideas
- Phase 23 enforce cutover.
- OIDC-backed OpenFGA admin auth if the team wants stronger operator identity later.
- Any policy expansion beyond the current tenant/patient/appointment surface.

## Summary

The repo is already prepared for a controlled production deployment in some important ways: the authorization model exists, the web app already supports `disabled`, `shadow`, and `enforce` modes, audit logging already distinguishes `openfga.shadow_deny`, `openfga.denied`, and fallback conditions, and the release preflight already has a repo-owned OpenFGA readiness scaffold.

What is missing is the actual production runtime and the data path behind it:
- no OpenFGA manifests exist under `infra/k8s/`
- deploy workflows do not create or reconcile an `auth` namespace
- there is no store bootstrap or model-publish automation
- no durable tuple sync path exists for tenant, patient, and appointment relations
- the current preflight checks env vars and model artifact presence only, not real tenant coverage
- no dashboard artifact or operator smoke checklist exists for the 24-hour shadow window

The clean planning shape is four plans:
- Wave 1: deploy the internal OpenFGA runtime and build the tuple bootstrap/sync path
- Wave 2: connect live shadow mode plus observability, and extend preflight into a real coverage gate

That split keeps file ownership clean and matches the dependency chain:
- runtime must exist before live shadow checks are meaningful
- tuple durability must exist before shadow results and preflight can be trusted
- preflight and observability can then close the operational confidence loop in parallel

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ENFORCE-01 | OpenFGA server deployed on DOKS with postgres backend on CloudNativePG | `infra/k8s/base/namespaces.yaml`, `.github/workflows/deploy-staging.yaml`, `.github/workflows/deploy-production.yaml`, `infra/k8s/supabase/cloudnative-pg.yaml` |
| ENFORCE-02 | Relationship tuples seeded for all existing tenants and role memberships | `apps/web/src/lib/auth/openfga.ts`, `config/openfga/authorization-model.fga`, `apps/web/src/lib/mobile/openfga-caller-context.test.ts` |
| ENFORCE-03 | Shadow mode connected to real OpenFGA server with structured observability | `apps/web/src/lib/auth/openfga.ts`, `apps/web/src/lib/auth/openfga-observability.ts`, `apps/web/src/lib/auth/openfga.test.ts` |
| ENFORCE-04 | Preflight script validates tuple coverage before enforce cutover | `scripts/preflight-release-readiness.mjs`, `scripts/lib/release-readiness.mjs`, `packages/shared/src/release-readiness.test.ts`, `config/openfga/lifecycle.json` |

## Standard Stack

### Core
| Library / System | Purpose | Why Standard Here |
|------------------|---------|-------------------|
| OpenFGA | Fine-grained authorization runtime | Repo already owns the model and web adapter |
| CloudNativePG PostgreSQL 16 | OpenFGA datastore | Existing DOKS database pattern already runs on CNPG |
| Kubernetes + Kustomize | Runtime deployment | Existing `infra/k8s/base` and overlay workflow pattern |
| GitHub Actions | DOKS reconciliation | Existing staging and production deployment workflows |
| Node.js scripts | Bootstrap, sync, preflight | Existing release-readiness and utility script approach |
| Vitest | Web and script-adjacent verification | Existing auth and release-readiness tests |

### Supporting
| Tool | Use | When To Use |
|------|-----|-------------|
| `kustomize build` | Manifest verification | Validate auth manifests before cluster rollout |
| `kubectl rollout status` | Runtime verification | Confirm OpenFGA deployment and migration job health |
| OpenFGA CLI or admin HTTP API | Store/model bootstrap and tuple writes | Bootstrap and dry-run reporting |
| Grafana | Shadow validation dashboard | Operator evidence during 24-hour shadow window |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Dedicated `auth` namespace | Reuse `apps-production` or `supabase` directly | Faster initially, but weakens boundary clarity and makes policy/service ownership muddy |
| App-owned tuple sync | Manual tuple management | Lower engineering effort now, but unsafe and guaranteed to drift |
| Real coverage gate | Env-only preflight | Easier, but gives false confidence and does not prevent tenant lockout |
| Internal-only admin/runtime access | Public ingress to OpenFGA | Simpler to reach manually, but expands the attack surface with little operational benefit |

## Architecture Patterns

### Pattern 1: Dedicated auth runtime on DOKS
**What:** OpenFGA runs in its own `auth` namespace with a ClusterIP service, health probes, metrics enabled, and no public ingress.
**When to use:** All runtime and admin traffic for the live authorization server.
**Why:** This matches the user's boundary decision and keeps the authorization plane distinct from app workloads.

### Pattern 2: App-owned tuple lifecycle
**What:** The application writes and removes durable tuples based on tenant memberships, patient records, and appointment ownership rather than treating contextual tuples as the long-term answer.
**When to use:** Backfill, create/update/delete flows, and drift repair.
**Why:** The current adapter already knows the runtime tuple shape. Phase 19 needs to persist the same truth into the store.

### Pattern 3: Shared bootstrap path for store, model, and sync
**What:** One repo-owned bootstrap path should create or reconcile the store, publish the model, and then run tuple sync in dry-run or apply mode.
**When to use:** Initial deployment, recovery, and operator reruns.
**Why:** This prevents store/model drift and gives operators one repeatable entry point.

### Pattern 4: Shadow validation through the existing audit path
**What:** Keep using the audit logger bridge from `openfga-observability.ts` and turn its events into dashboard panels and escalation rules.
**When to use:** Measuring `shadow_mode_denied`, `openfga.denied`, and `openfga.fallback`.
**Why:** The repo already emits these events. Phase 19 should not create a parallel telemetry system.

### Pattern 5: Hard preflight gate before any future enforce work
**What:** Release readiness must query real tenant coverage, not just env vars.
**When to use:** Promotion checks after tuple sync and before any enforce change in later phases.
**Why:** The main failure mode is tenant lockout from incomplete data, not missing configuration alone.

### Anti-Patterns To Avoid
- Do not treat contextual tuples in `authorizeAccess()` as a substitute for durable store coverage.
- Do not expose the OpenFGA admin or runtime API through a public ingress.
- Do not use OpenFGA's built-in access control as the first production hardening layer; current upstream docs still mark it experimental.
- Do not count only admin tuples and call the graph healthy.
- Do not couple Phase 19 success to turning on `enforce`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Runtime observability | Ad hoc console logging | Existing audit logger plus Grafana panels | Keeps alerts in the operator path already in use |
| Tuple authority | Separate YAML or spreadsheet source | App data and repo-owned sync code | Prevents dual-write drift |
| Production admin UI | Public playground | OpenFGA CLI/admin API plus internal-only service | Upstream playground guidance is explicitly not for production management |
| Release gating | Manual tenant spot checks | Repo-owned strict preflight | Operators need deterministic go/no-go evidence |
| Cluster boundary | Shared app namespace | Dedicated `auth` namespace | Cleaner network policy and lifecycle ownership |

## Common Pitfalls

### Pitfall 1: Two-node HA still needs explicit scheduling intent
Two replicas can both land on the same node unless anti-affinity or topology spread is defined. The plan should express preferred separation while tolerating the current cluster ceiling.

### Pitfall 2: Store/model bootstrap drift
If the store is created manually once and never reconciled from repo artifacts, later model IDs and env vars drift from the deployed reality. The model publish step must be repeatable and captured in scripts.

### Pitfall 3: Full-graph coverage gets reduced to tenant-role coverage
The user explicitly rejected that. Preflight and sync logic must account for patient and appointment edges used by the live rollout surface.

### Pitfall 4: Audit events exist but are not dashboard-ready
The current auth bridge emits events, but Phase 19 still needs a durable dashboard artifact and a checklist that tells operators what counts as healthy, suspicious, and paging-worthy.

### Pitfall 5: Preflight becomes a one-time bootstrap check
The phase requires drift blocking after live shadow is enabled. Coverage must be checkable repeatedly, not just once during initial rollout.

## Code Examples

### Existing shadow and enforce behavior
```ts
if (!isConfigured(config)) {
  if (config.mode === 'enforce') {
    return finalizeDecision(input, {
      allowed: false,
      mode: config.mode,
      source: 'fallback',
      reason: 'openfga_not_configured',
    })
  }

  return finalizeDecision(input, {
    allowed: true,
    mode: config.mode,
    source: 'fallback',
    reason: 'openfga_not_configured',
  })
}
```

### Existing audit bridge for shadow and fallback evidence
```ts
if (decision.reason === 'shadow_mode_denied') {
  return 'openfga.shadow_deny'
}

if (decision.reason === 'openfga_denied') {
  return 'openfga.denied'
}

if (decision.source === 'fallback') {
  return 'openfga.fallback'
}
```

### Existing release-readiness gap
```ts
const requiredEnvVars = Array.isArray(lifecycleManifest?.requiredEnvVars)
  ? lifecycleManifest.requiredEnvVars.filter(hasValue)
  : []
const missingEnvVars = requiredEnvVars.filter((key) => !hasValue(env?.[key]))
```

Current implication: the preflight knows about env vars and artifact presence, but it does not yet know anything about actual tenant coverage.

## State Of The Art

- OpenFGA's current docs keep the production path centered on a dedicated server, a configured datastore, metrics, and explicit model plus tuple management rather than ad hoc manual policy editing.
- OpenFGA's playground docs explicitly say the playground is for prototyping and recommend disabling it in production.
- OpenFGA's access-control docs still label built-in access control as experimental and not recommended for production. For this phase, internal-only network reachability plus a simple server auth mode is the safer first step.
- Current repo patterns already match a sensible production split: DOKS namespaces, CNPG for Postgres, GitHub Actions-driven reconciliation, and audit-first observability.

## Open Questions

1. **Server auth mode for internal traffic**
   - Recommendation: start with internal-only networking plus a pre-shared key or bearer token carried in K8s secrets. Defer OIDC until the team wants stronger per-operator identity.

2. **Bootstrap execution surface**
   - Recommendation: make `scripts/openfga/*.mjs` the source of truth and let Kubernetes Jobs or operators wrap those scripts when cluster execution is needed.

3. **Deletion semantics for archived rows**
   - Recommendation: explicit delete/write compensation in patient and appointment mutation paths plus a periodic drift-repair dry run.

4. **Where to keep store and model identifiers**
   - Recommendation: lifecycle manifest documents the contract; actual resolved values live in K8s secrets and deployment env, not in git.

5. **How strict to make HA on the current cluster**
   - Recommendation: request two replicas with preferred anti-affinity and accept degraded scheduling on a single surviving node rather than pretending the cluster has more capacity than it does.

## Validation Architecture

### Test Framework
| Layer | Framework | Config file | Quick run command |
|------|-----------|-------------|-------------------|
| Infra manifest validation | Kustomize | `infra/k8s/auth/kustomization.yaml` | `kustomize build infra/k8s/auth` |
| Web auth runtime | Vitest | `apps/web/vitest.config.ts` | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts` |
| Preflight and script logic | Vitest | root workspace Vitest | `pnpm exec vitest run packages/shared/src/release-readiness.test.ts` |
| Operator smoke | Manual checklist | `docs/security/openfga-shadow-smoke-checklist.md` | manual after rollout |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ENFORCE-01 | OpenFGA manifests build cleanly and deployment workflows reconcile the auth namespace | manifest + workflow smoke | `kustomize build infra/k8s/auth` | no |
| ENFORCE-02 | Bootstrap/backfill covers tenants, patient edges, and appointment edges; live writes update tuples | script + service tests | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts src/lib/mobile/openfga-caller-context.test.ts` | partial |
| ENFORCE-03 | Shadow mode hits the live server and emits structured deny/fallback evidence | unit | `pnpm --filter @khanect/web exec vitest run src/lib/auth/openfga.test.ts` | yes |
| ENFORCE-04 | Preflight blocks uncovered tenants and zero-admin coverage in strict mode | unit | `pnpm exec vitest run packages/shared/src/release-readiness.test.ts` | yes |

### Sampling Rate
- After every task commit: run the narrowest relevant command for the touched file group.
- After Wave 1: `kustomize build infra/k8s/auth`, then the focused OpenFGA Vitest suite.
- After Wave 2: rerun focused OpenFGA Vitest plus release-readiness tests.
- Before later `/gsd:verify-work` or any enforce planning: run `pnpm nx run-many -t lint,typecheck,test,build --all` and the strict OpenFGA preflight.

### Wave 0 Gaps
- `infra/k8s/auth/kustomization.yaml` and `infra/k8s/auth/openfga.yaml` do not exist yet.
- `infra/k8s/observability/openfga-shadow-dashboard.json` does not exist yet.
- `docs/security/openfga-shadow-smoke-checklist.md` and `docs/security/openfga-coverage-preflight.md` do not exist yet.
- Existing auth tests cover adapter behavior and caller context, but not tuple sync or real coverage queries.

## Sources

### Primary local sources
- `D:/Khanect OMNI/.planning/phases/19-openfga-production-deploy/19-CONTEXT.md`
- `D:/Khanect OMNI/.planning/ROADMAP.md`
- `D:/Khanect OMNI/.planning/REQUIREMENTS.md`
- `D:/Khanect OMNI/.planning/STATE.md`
- `D:/Khanect OMNI/CLAUDE.md`
- `D:/Khanect OMNI/config/openfga/authorization-model.fga`
- `D:/Khanect OMNI/config/openfga/lifecycle.json`
- `D:/Khanect OMNI/apps/web/src/lib/auth/openfga.ts`
- `D:/Khanect OMNI/apps/web/src/lib/auth/openfga-observability.ts`
- `D:/Khanect OMNI/apps/web/src/lib/auth/openfga.test.ts`
- `D:/Khanect OMNI/apps/web/src/lib/mobile/openfga-caller-context.test.ts`
- `D:/Khanect OMNI/scripts/preflight-release-readiness.mjs`
- `D:/Khanect OMNI/scripts/lib/release-readiness.mjs`
- `D:/Khanect OMNI/packages/shared/src/release-readiness.test.ts`
- `D:/Khanect OMNI/infra/k8s/base/namespaces.yaml`
- `D:/Khanect OMNI/infra/k8s/supabase/cloudnative-pg.yaml`
- `D:/Khanect OMNI/.github/workflows/deploy-staging.yaml`
- `D:/Khanect OMNI/.github/workflows/deploy-production.yaml`
- `D:/Khanect OMNI/.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

### External references
- OpenFGA Getting Started: https://openfga.dev/docs/getting-started
- OpenFGA Playground guidance: https://openfga.dev/docs/getting-started/setup-openfga/playground
- OpenFGA Access Control guidance: https://openfga.dev/docs/getting-started/setup-openfga/access-control

## Metadata

**Confidence breakdown:**
- Runtime deployment shape: HIGH
- Tuple sync and preflight direction: HIGH
- Observability and operator workflow: HIGH

**Research date:** 2026-03-20
**Valid until:** 2026-04-19
