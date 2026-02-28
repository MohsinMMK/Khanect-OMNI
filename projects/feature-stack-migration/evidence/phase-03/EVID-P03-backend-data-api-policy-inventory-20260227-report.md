# EVID-P03 Backend/Data/API Policy Inventory

> Date: 2026-02-27
>
> Owner: Owner
>
> Status: Final

## Scope
- Current schema inventory and policy posture.
- API surface inventory.
- Drift and unknowns affecting migration readiness.

## Summary
- Data inventory completed across Supabase migrations and app usage.
- API inventory completed for active `/api/v1/*` web/mobile/ABDM endpoints.
- Policy posture confirms RLS foundation with service-role hardening for sensitive writes.
- Drift risks identified around `users` vs `profiles`, dual audit tables, and missing DDL references for operational entities.

## Risk Classification
- High: schema identity drift and audit table duality.
- Medium: operational table definition mismatches and advisory gaps.
- Medium: legacy route footprints with uncertain activation.

## Source
- Subagent ID: `019c9f72-b0c3-7bc3-97a5-7f398aab593e`
