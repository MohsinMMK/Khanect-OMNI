# Backend Inpatient Hotspot Review

## Graph Summary

- Batch: `graphify-out/batches/backend-inpatient`
- Corpus: 191 files, ~222k words
- Graph: 3482 nodes, 6972 edges, 623 communities
- Largest backend graph by far.

## File Scale

Top large files:

- `services/backend/inpatient/encore.gen.go` — 3597 LOC (generated)
- `services/backend/inpatient/inpatient_test.go` — 737 LOC
- `api_ot.go` — 663 LOC
- `api_icu.go` — 618 LOC
- many specialty API files ~450–560 LOC each

Pattern: large feature fan-out by specialty/domain (`api_cardiology`, `api_maternity`, `api_diagnostics`, `api_orthopedics`, etc.). This is broad surface area more than one giant handwritten monolith.

## Findings

### IP-1 — Generated code dominates graph degree

`encore.gen.go` and `Context` nodes are high-degree. Treat as generated coupling, not direct refactor target.

Action: exclude generated files from future hotspot scoring or down-weight them.

### IP-2 — Service-local tenant/role helpers are true hotspots

`requireTenant()` and `getRole()` appear in inpatient service and are central because nearly every operation gates on tenant + role.

Action: add focused regression tests for missing tenant, invalid tenant, unknown role, super_admin role.

### IP-3 — Specialty APIs are broad and repetitive

Many files follow similar API CRUD/list patterns with tenant ID fields. Good candidate for pattern audit, not immediate blanket refactor.

Action: sample 3 high-risk domains (ICU, OT, discharge/admission) and verify all handlers:
- call `requireTenant()`
- apply tenant filtering in queries
- validate role if mutating
- return safe errors

### IP-4 — Existing tests cover core flow but not every specialty surface

Evidence from tests includes OT missing tenant cases and admission occupied bed case. Need coverage matrix by domain.

Action: create test matrix:
- admissions
- beds/wards
- transfers
- discharge
- ICU
- OT
- specialty modules

## Recommended Next Code Work

1. Add/extend tests for `services/backend/inpatient`:
   - `TestRequireTenantMissing`
   - `TestGetRoleUnknown`
   - `TestAdmitPatientCrossTenantDenied`
   - `TestTransferBedCrossTenantDenied`
2. Add helper test fixtures for tenant contexts to reduce repetition.
3. Consider shared helper for tenant/role extraction after tests lock behavior.

## Do Not Do Yet

- Do not refactor generated `encore.gen.go`.
- Do not mass-refactor specialty APIs before coverage matrix exists.
