# Milestones

## v0.2 v0.2 (Shipped: 2026-04-15)

**Phases completed:** 3 phases, 9 plans, 29 tasks

**Key accomplishments:**

- v0.1 scope, requirements, success criteria, and two-phase implementation timeline formally documented and approved
- Two missing server-side mutation pipelines added with full auth, audit, and hook wiring.
- Schema extension, UI affordance, and timeline feed built with zero new server functions.
- UploadDocumentDialog, NewAppointmentDialog, Quick Actions wiring, and command palette entries built and integrated into the provider patient workspace
- 7 new vitest specs authored, 1 pre-existing auth test fixed, and all Phase 02 verification gates passed
- Go Encore mobile backend endpoints for vitals recording, SOAP clinical notes (with 24h edit window), diagnoses, and medication administration, all with RBAC re-validation, tenant isolation, and audit logging.
- WatermelonDB repositories, extended tRPC contracts, wired mobile runtime, offline mutation wrappers, and sync worker reconciliation for vitals, notes, diagnoses, and medications
- React Native bedside clinical workspace with 7-scrollable tabs, vitals recording, SOAP note editor, diagnoses list, and MAR optimistic toggle

---

## --dry-run --dry-run (Shipped: 2026-04-15)

**Phases completed:** 3 phases, 9 plans, 29 tasks

**Key accomplishments:**

- v0.1 scope, requirements, success criteria, and two-phase implementation timeline formally documented and approved
- Two missing server-side mutation pipelines added with full auth, audit, and hook wiring.
- Schema extension, UI affordance, and timeline feed built with zero new server functions.
- UploadDocumentDialog, NewAppointmentDialog, Quick Actions wiring, and command palette entries built and integrated into the provider patient workspace
- 7 new vitest specs authored, 1 pre-existing auth test fixed, and all Phase 02 verification gates passed
- Go Encore mobile backend endpoints for vitals recording, SOAP clinical notes (with 24h edit window), diagnoses, and medication administration, all with RBAC re-validation, tenant isolation, and audit logging.
- WatermelonDB repositories, extended tRPC contracts, wired mobile runtime, offline mutation wrappers, and sync worker reconciliation for vitals, notes, diagnoses, and medications
- React Native bedside clinical workspace with 7-scrollable tabs, vitals recording, SOAP note editor, diagnoses list, and MAR optimistic toggle

---

## v0.1 Foundation — SHIPPED 2026-04-14

**Phases:** 1–2 | **Plans:** 6 | **Tasks:** ~21

### What Shipped

A multi-tenant hospital management foundation with a fully-functional provider clinical workspace. Doctors can now record vitals, write SOAP notes, add diagnoses, prescribe medications, upload documents, and book appointments — all with audit logging, motion polish, and comprehensive test coverage.

### Key Accomplishments

1. Defined v0.1 scope, requirements, success criteria, and two-phase implementation timeline
2. Added appointment + document mutation pipelines with auth, audit, and data-layer hooks
3. Extended clinical notes with authorId end-to-end and built PatientTimelineFeed
4. Built UploadDocumentDialog, NewAppointmentDialog, and wired Quick Actions + command palette
5. Applied motion polish (stagger entrance, tab translate, modal slide, allergy ring) and keyboard help dialog
6. Added 7 new vitest specs, fixed auth test, and passed all verification gates

### Stats

- **Commits:** 1006
- **Files changed:** 1414
- **Insertions:** 200,376
- **Deletions:** 8,692
- **Timeline:** 72 days (2026-02-01 → 2026-04-14)

### Known Gaps

- LiveKit video/voice call integration deferred
- Actual file storage in UploadDocumentDialog deferred until Supabase Storage provisioning
- Full-suite vp test --run optimization still needed (focused patient tests are reliable)

---

*For milestone details, see `.planning/milestones/v0.1-ROADMAP.md` and `.planning/milestones/v0.1-REQUIREMENTS.md`*
