# 07-2 Summary

Objective achieved:
- finalized the explicit boundary between the active OpenFGA surface and the intentional non-OpenFGA or tenant-scoped surfaces

What changed:
- replaced stale `legacy-api` route claims in `docs/security/openfga-rbac-abac-implementation.md` with the real tRPC-backed surface
- updated the Phase 2 authorization matrix to record patient self-read or self-edit as out of scope, scan lookup as intentionally tenant-scoped, and schedule list plus upload status as intentional exclusions
- updated the Phase 2 enforce checklist to reflect the locked staging scope rather than unresolved parity blockers

Why this matters:
- docs now describe the code that actually exists
- staging reviewers can distinguish deliberate exclusions from missing implementation work
