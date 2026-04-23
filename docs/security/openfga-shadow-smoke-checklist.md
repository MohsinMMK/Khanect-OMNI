# OpenFGA Shadow Smoke Checklist

> **STATUS (2026-04-23): OpenFGA is DEPLOYED in `shadow` mode.** Production server running in `auth` namespace (2 replicas). Store ID `01KMAFXRDVDKGQAP3VQT11STQD`, model published (`01KMAFYH20WW80C93MFG644649`). This checklist is now executable. Enforcement mode is `shadow` — all decisions are logged but not enforced. Blocked on operator review of shadow logs before flipping to `enforce`.

Use this checklist during the 24-hour Phase 19 shadow window. The goal is to prove that the live OpenFGA runtime stays reachable, shadow decisions are visible, and fallback conditions are escalated immediately.

## Scope

- Active rollout surface only:
  - patient read for tenant-scoped access
  - patient profile edit for tenant-scoped staff access already in the rollout surface
  - patient clinical edit for assigned providers
  - appointment booking and updates
  - report upload
  - scan lookup
- Out of scope for this smoke window:
  - patient self-read and patient self-edit promotion work
  - `mobile.upload.status`
  - schedule list routes excluded by earlier phases
  - any `OPENFGA_ENFORCEMENT_MODE=enforce` change

## Checklist

- Confirm the OpenFGA deployment is healthy and reachable through the internal service only.
- Confirm the web runtime is reading `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, and `OPENFGA_AUTHORIZATION_MODEL_ID` from the live shadow environment.
- Confirm the dashboard at `infra/k8s/observability/openfga-shadow-dashboard.json` is imported and rendering fallback, shadow deny, reachability, and tenant anomaly panels.
- Confirm `openfga.shadow_deny` events are present for expected policy mismatches and are not treated as outages.
- Confirm `openfga.denied` events are visible only where enforce behavior would deny access and that they remain distinguishable from fallback events.
- Confirm `openfga.fallback` events are zero or explained; any non-zero spike requires immediate escalation.
- Confirm the audit payload includes `authorization_action`, resource type, rollout context, enforcement mode, and correlation ID.
- Confirm the active rollout surface does not include any excluded routes or operations outside the Phase 19 scope.
- Confirm the first 24 hours after shadow cutover remain clean: no unexplained fallback bursts, no repeated timeout storms, and no tenant-scoped anomaly clusters.

## Escalation Triggers

- Page immediately on any `openfga.fallback` event caused by timeout, HTTP failure, missing configuration, or other runtime reachability issues.
- Escalate immediately if fallback events cluster by tenant or appear across more than one tenant.
- Escalate if the dashboard shows rising shadow denies paired with unexpected fallback noise.
- Escalate if the audit trail stops recording OpenFGA decisions or the correlation ID is missing from the metadata path.
- Escalate if the runtime is using a public endpoint or any configuration that implies a wider rollout surface than the shadow plan allows.

## Sign-Off Criteria

- The dashboard shows stable reachability and clean shadow behavior for 24 consecutive hours.
- Fallback events are absent or fully explained and remediated.
- Shadow-deny events are reviewed and understood, not suppressed.
- Operators can separate policy denial from transport failure using the audit trail alone.
- No step in this window enables `enforce`.
