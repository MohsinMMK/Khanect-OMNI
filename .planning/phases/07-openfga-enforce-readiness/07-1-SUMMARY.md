# 07-1 Summary

Objective achieved:
- settled patient self-read and self-edit as intentionally out of the active rollout surface
- retired dormant or duplicate code paths that made the live authorization boundary ambiguous

What changed:
- removed the unmounted duplicate schedule handlers under `apps/web/src/lib/schedule/`
- removed the dormant `updatePatient()` service path from `apps/web/src/lib/mobile/patients/service.ts`
- updated the shared schedule barrel export to point at the active authorization helpers instead of deleted handlers

Why this matters:
- the live OpenFGA rollout surface is now defined by the tRPC router tree rather than by dormant service or handler code
- future `enforce` work no longer has to guess whether patient profile self-access or duplicate schedule handlers are in scope
