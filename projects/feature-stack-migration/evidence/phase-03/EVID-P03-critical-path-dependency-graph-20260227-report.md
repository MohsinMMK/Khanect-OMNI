# EVID-P03 Critical-Path Dependency Graph

> Date: 2026-02-27
>
> Owner: Owner
>
> Status: Final

## Dependency Chain
1. Platform env/secrets preflight.
2. Core tenancy and RBAC migration readiness.
3. Service-role hardening policy alignment.
4. Runtime enforcement validation (auth, tenant, role, limiter).
5. Web readiness validation.
6. Mobile readiness validation.
7. Compliance/ABDM readiness validation.
8. Go/No-Go control decision.

## Top Risks
- Migration provenance drift.
- SQL function `search_path` hardening advisory.
- Deploy secret dependency risk.
- Missing distributed limiter and external integration smoke evidence.
- Mobile E2E coverage gap.

## Mitigation Baseline
- Migration manifest and checksum gate.
- Advisor cleanup gate before cutover.
- Hard preflight secret checks.
- Mandatory smoke suite artifacts in verify phase.

## Source
- Subagent ID: `019c9f7e-e0d5-7f51-9a4a-95e3bd399200`
