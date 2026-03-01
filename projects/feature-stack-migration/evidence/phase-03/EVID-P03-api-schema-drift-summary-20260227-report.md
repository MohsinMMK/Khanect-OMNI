# EVID-P03 API And Schema Drift Summary

> Date: 2026-02-27
>
> Owner: Owner
>
> Status: Final

## Drift Findings
- Identity model drift: `users` usage in runtime vs `profiles` in migration track.
- Audit model drift: `audit_log` and `audit_logs` dual usage.
- Operational entity definition uncertainty: `appointments`, `tasks`, `beds`, `documents`.
- Legacy API footprint still present outside active app tree.

## Impact
- Migration planning risk for schema compatibility.
- Contract and policy enforcement ambiguity.
- Potential rollout failures without unified schema baseline.

## Required Resolution In Phase 04/05
- ADR decision for canonical identity/audit model.
- Contract-first schema alignment with explicit source-of-truth ownership.
- Cut legacy route ambiguity through explicit deprecation map.
