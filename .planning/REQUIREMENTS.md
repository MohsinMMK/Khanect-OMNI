# Requirements - v0.1

**Defined:** 2026-04-08  
**Updated:** 2026-04-14  
**Version:** v0.1

## v0.1 Scope

v0.1 establishes the foundation for Khanect Omni Health — a multi-tenant hospital management platform for 5–10 hospitals in Hyderabad, India. Multi-tenant isolation is enforced at the hospital level via RLS policies. All patient data stays within India (DPDP Act 2023 compliant) using the DigitalOcean BLR1 region.

### In Scope

- Multi-tenant hospital isolation with PostgreSQL RLS policies
- Web dashboard (TanStack Start + React 19 + Vite+)
- Patient mobile app (Expo 55 / React Native)
- Staff mobile app (Expo 55 / React Native)
- Backend API and AI voice/chat service (Go 1.26 + Encore.go, Genkit + LiveKit)
- Provider clinical workspace at `/provider/patients/:id` (Phase 2)
- Appointment booking system
- Audit logging for DPDP compliance
- Authentication (JWT + Supabase Auth) with OpenFGA authorization scaffolding

### Out of Scope

- Large-scale features beyond 5–10 hospital pilot
- Full production deployment hardening (targeted for v1.0)
- Multi-country deployment — data must remain in India per DPDP Act
- Self-hosted option — cloud-only for v0.1
- Non-hospital use cases

## Core Features

| ID | Feature | Description |
|----|---------|-------------|
| F-01 | Tenant Isolation | Hospital-level multi-tenancy enforced by PostgreSQL RLS |
| F-02 | Web Dashboard | Administrative and provider web surface on TanStack Start |
| F-03 | Patient Mobile | Expo 55 app for patients (appointments, records, notifications) |
| F-04 | Staff Mobile | Expo 55 app for hospital staff (sync, tasks, alerts) |
| F-05 | Backend API | Go + Encore backend with typed APIs and audit logging |
| F-06 | AI Voice/Chat | Genkit + LiveKit voice gateway with emergency detection |
| F-07 | Clinical Workspace | Premium provider patient detail page with vitals, notes, diagnoses, medications |
| F-08 | Booking System | Appointment search, booking, cancellation, slot availability |
| F-09 | Compliance Audit | DPDP-compliant audit logs across all domain services |
| F-10 | Authorization | OpenFGA model defined; shadow-mode scaffolding in place |

## Success Criteria

1. Clear v0.1 scope documented in REQUIREMENTS.md ✅
2. Requirements defined, approved, and mapped to phases ✅
3. First implementation plan created (Phase 2: Provider Patient Detail Premium) ✅
4. `patient_medications` migration runs without error; RLS policy enforced
5. All 5 clinical workspace tabs render with real seeded data
6. Cmd+K command palette opens and executes all actions
7. Motion spec respected with `prefers-reduced-motion` gate
8. TypeScript strict: 0 errors; lint: 0 warnings; all new tests pass

## Implementation Timeline

| Phase | Name | Status | Target |
|-------|------|--------|--------|
| 1 | Project Initialization | Complete | 2026-04-14 |
| 2 | Provider Patient Detail Premium | Planned | TBD |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| F-01 Tenant Isolation | Phase 1 | Complete |
| F-02 Web Dashboard | Phase 1 | Complete |
| F-03 Patient Mobile | Phase 1 | Complete |
| F-04 Staff Mobile | Phase 1 | Complete |
| F-05 Backend API | Phase 1 | Complete |
| F-06 AI Voice/Chat | Phase 1 | Complete |
| F-07 Clinical Workspace | Phase 2 | Planned |
| F-08 Booking System | Phase 1 | Complete |
| F-09 Compliance Audit | Phase 1 | Complete |
| F-10 Authorization | Phase 1 | Complete |

**Coverage:**
- v0.1 requirements: 10
- Mapped to phases: 10
- Unmapped: 0

---

*Requirements defined: 2026-04-08*  
*Requirements validated: 2026-04-14*
