# Phase 7 Research

## Summary

Phase 5 removed the accidental route-to-policy drift. The remaining OpenFGA work is now about explicit surface ownership, documented scope, and a staging-ready `enforce` procedure.

## Key Findings

1. The live server authorization surface is tRPC-only under `apps/web/src/server/trpc/`. The security doc still references deleted `apps/web/src/server/legacy-api/...` files and `/api/v1/mobile/*` endpoints, so part of the remaining rollout risk is documentation drift rather than code drift.
2. `mobile.patients.get` still runs through `patientReadProcedure`, which excludes patient-role actors. `updatePatient()` still exists in `apps/web/src/lib/mobile/patients/service.ts`, but there is no active tRPC route or shared mobile contract procedure that exposes patient profile edits today.
3. `apps/web/src/lib/schedule/handlers.ts` and `apps/web/src/lib/schedule/mobile-handlers.ts` still export OpenFGA-backed handlers, but no imports from the current `apps/web/src/server/trpc/router.ts` tree reference them. They currently look like duplicate or dormant surfaces rather than active rollout paths.
4. `scan.lookup` still forwards patient/self context for observability, but the OpenFGA adapter maps it to tenant `can_scan_patient`, so the current policy surface is intentionally tenant-scoped.
5. `mobile.upload.status`, `mobile.schedule.events.list`, and `schedule.events.list` are still non-OpenFGA surfaces. Their role and ownership behavior is implemented locally, so Phase 7 must either keep them explicitly excluded or expand policy coverage deliberately.
6. The repo already has the core rollout primitives: `config/openfga/lifecycle.json`, `scripts/preflight-release-readiness.mjs`, and audit-based OpenFGA observability. What is missing is a single staging-ready runbook tied to the current live surface and the current blocker set.

## Implementation Direction

- settle patient self-read and self-edit intent at the active route and contract layer
- confirm whether secondary schedule handlers are mounted, retired, or explicitly out of scope
- replace stale legacy-route claims with the real tRPC surface and document the intentional exclusions
- produce a staging `OPENFGA_ENFORCEMENT_MODE=enforce` runbook that matches the current lifecycle boundary, observability signals, smoke checks, and rollback expectations
