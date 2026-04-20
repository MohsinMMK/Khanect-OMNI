# Khanect Omni Health

## What This Is

A multi-tenant hospital management platform for hospitals in Hyderabad, India. Built as a v0.1 fresh start with lessons learned from previous iterations.

## Core Value

Enable hospitals to manage patient data, appointments, and operations with strict multi-tenant isolation while keeping all data within India (DPDP Act 2023 compliant).

## Requirements

### Validated

- ✓ Multi-tenant hospital isolation with RLS policies — v0.1
- ✓ Patient data management (DPDP Act 2023 compliant) — v0.1
- ✓ Appointment booking system — v0.1
- ✓ Web dashboard (TanStack Start + React 19) — v0.1
- ✓ Patient mobile app (Expo 55) — v0.1
- ✓ Staff mobile app (Expo 55) — v0.1
- ✓ Backend API (Go + Encore) — v0.1
- ✓ AI voice/chat service (Genkit + LiveKit) — v0.1
- ✓ Provider clinical workspace at `/provider/patients/:id` — v0.1
- ✓ Inpatient Management (bed board, admissions, discharges) — Phase 01 v0.3

### Active

- [ ] LiveKit video/voice call integration in provider workspace
- [ ] Actual file storage for patient documents (Supabase Storage)
- [ ] Full-suite vp test --run optimization and broader test coverage
- [ ] Production deployment hardening
- [ ] OpenFGA authorization enforcement rollout completion

### Out of Scope

- Multi-country deployment — data must stay in India per DPDP Act
- Non-hospital use cases — focus is healthcare only
- Self-hosted option — cloud-only for v0.1

## Current Milestone: v0.3 Pilot Readiness & Clinical Depth

**Goal:** Prepare the platform for a 2-hospital pilot in Hyderabad by delivering inpatient management, real document storage, video calling in the provider workspace, closing critical test debt, completing the OpenFGA enforcement rollout, and extending into pharmacy, diagnostics, AI operations, and multi-hospital networking.

**Target features:**
- Inpatient bed management, admissions, and discharges
- Document upload/download with Supabase Storage signed URLs
- LiveKit video calling from the provider patient workspace
- Enforcement of OpenFGA authorization across all routes
- Test suite optimization and expanded coverage

## Current State

**Milestone v0.1 Foundation** — Complete (2026-04-14)

The foundation is shipped. The provider clinical workspace is fully functional with vitals, notes, diagnoses, medications, documents, and appointments.

**Phase 01: Inpatient Management** — Complete (2026-04-15)

- Wards/beds schema with RLS and Encore backend
- Bed board UI with real-time occupancy display
- Admission and discharge flows (bed board + patient workspace)
- Backend Go tests and web server-function tests passing
- Tenant isolation enforced on all inpatient mutations

## Constraints

- **Tech Stack**: TypeScript 6.0, React 19, Go 1.26, PostgreSQL 16, Supabase
- **Compliance**: All patient data must remain in India
- **Timeline**: MVP for 5-10 hospitals
- **Security**: OpenFGA authorization, JWT validation, audit logging

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Fresh start as v0.1 | Previous iterations accumulated technical debt | ✓ Good — clean slate established |
| Multi-tenancy at hospital level | Simpler than user-level, matches business model | ✓ Good — RLS policies enforce isolation |
| Self-hosted Supabase | Data sovereignty for India compliance | ✓ Good — deployed on DOKS BLR1 |
| `patient.edit_clinical` reused for appt/doc auth | Dedicated actions don't exist yet | ⚠️ Revisit when role-capabilities expand |
| Metadata-only document upload | Supabase Storage not yet provisioned | ⚠️ Revisit in v0.3 Phase 02 |
| `rowIterator` interface in Go backend | `*sqldb.Rows` couldn't be mocked directly | ✓ Good — tests compile and service stays testable |
| Supabase (not Encore) for inpatient mutations | Web-vite server functions already use Supabase pattern | ✓ Good — consistent with existing web stack |

---

*Last updated: 2026-04-15 after Phase 01 completion*
