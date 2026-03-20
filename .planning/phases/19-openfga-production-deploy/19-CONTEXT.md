# Phase 19: OpenFGA Production Deploy - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Deploy a live OpenFGA server on DOKS, publish the existing authorization model, seed real tuples, connect the web app's current `shadow` checks to that server, and add a preflight that blocks future cutover attempts when tenant coverage is incomplete.

This phase does not include switching to `OPENFGA_ENFORCEMENT_MODE=enforce`; that remains Phase 23.

</domain>

<decisions>
## Implementation Decisions

### Tuple coverage
- App data remains the source of truth for OpenFGA tuples; OpenFGA is not treated as an independent authority.
- Phase 19 should do an initial full-graph backfill and then keep tuples synced on live data changes.
- Durable store coverage should include tenant, patient, and appointment relationships, not just tenant-role tuples.
- Patient and appointment tuple updates should be near-real-time, not periodic-only.
- Tuples for deleted or archived records should be removed quickly so stale authorization edges do not linger.
- The preflight must hard-fail when any tenant is uncovered, not only when admin tuples are missing.
- No tenant waivers are allowed for tuple coverage in this phase.
- If tuple drift is detected after live shadow is enabled, alert immediately and block any later promotion work until the graph is healthy again.

### Shadow validation
- Phase 19 health should be judged from a Grafana dashboard backed by the existing OpenFGA audit/event stream.
- The live shadow connection should run clean for 24 hours before the phase is considered validated.
- `openfga.fallback`-style failures should trigger operational escalation immediately.
- `shadow_mode_denied` events are evidence to review for policy correctness, not automatic outage signals.
- Phase 19 should leave behind both a dashboard and a reproducible smoke checklist tied to the active rollout surface and tuple coverage checks.

### Runtime boundary
- OpenFGA should run in a dedicated `auth` namespace on DOKS.
- OpenFGA should use a dedicated database on the existing CloudNativePG stack.
- Runtime traffic and admin operations should remain internal-only rather than publicly exposed.
- Phase 19 should target HA immediately, with the practical ceiling of the current two-node cluster.

### Claude's Discretion
- Exact manifest layout under `infra/k8s/` as long as it fits the existing base/overlay pattern.
- Exact tuple sync mechanism as long as it preserves app-owned truth and near-real-time graph updates.
- Exact dashboard queries, panel design, and smoke checklist formatting.
- Exact scheduling strategy needed to make two replicas viable on the current cluster topology.

</decisions>

<specifics>
## Specific Ideas

- The current cluster has only two nodes today: one app node and one system node.
- HA should still be designed now, but planning should not assume a larger node pool than the current cluster actually has.
- Earlier phase decisions remain in force: patient self-read and self-edit stay out of the current rollout surface, `mobile.upload.status` and schedule list routes remain out of OpenFGA scope, and `scan.lookup` stays tenant-scoped.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `config/openfga/authorization-model.fga`: the existing model artifact to publish to the live store.
- `config/openfga/lifecycle.json`: the current lifecycle manifest with required env vars and manual rollout notes.
- `apps/web/src/lib/auth/openfga.ts`: the current shadow/enforce adapter, action mapping, and contextual tuple builder.
- `apps/web/src/lib/auth/openfga-observability.ts`: existing decision-to-audit logging bridge for fallbacks, denies, and shadow denies.
- `scripts/preflight-release-readiness.mjs` and `scripts/lib/release-readiness.mjs`: existing release-readiness scaffold that can be extended with tuple coverage checks.
- `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`: prior rollback/runbook baseline to carry forward.

### Established Patterns
- Kubernetes manifests follow the `infra/k8s/base` plus `infra/k8s/overlays/{staging,production}` pattern.
- Namespaces are created in deployment workflows; `infra/k8s/base/namespaces.yaml` currently has no `auth` namespace.
- Deployment workflows already install CloudNativePG, create namespaces, configure DOCR pull secrets, and apply kustomize overlays.
- The web app currently fails open in `shadow` when OpenFGA is unconfigured and fails closed in `enforce`.

### Integration Points
- New OpenFGA deployment manifests will need to fit the existing DOKS manifest and workflow structure.
- Preflight checks need to expand from env/model validation into real tenant and tuple coverage validation.
- The live OpenFGA service must feed the existing web auth adapter without widening the already-excluded rollout surface.
- Shadow validation output must land in the observability path operators already use.

</code_context>

<deferred>
## Deferred Ideas

None - discussion stayed within Phase 19 scope.

</deferred>

---

*Phase: 19-openfga-production-deploy*
*Context gathered: 2026-03-20*
