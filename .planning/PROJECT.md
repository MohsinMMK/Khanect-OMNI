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

### Active

- [ ] LiveKit video/voice call integration in provider workspace
- [ ] Actual file storage for patient documents (Supabase Storage)
- [ ] Full-suite vitest run optimization and broader test coverage
- [ ] Production deployment hardening

### Out of Scope

- Multi-country deployment — data must stay in India per DPDP Act
- Non-hospital use cases — focus is healthcare only
- Self-hosted option — cloud-only for v0.1

## Current Milestone: v0.2 Production & Platform Expansion

**Goal:** Harden the platform for production, deploy voice infrastructure, unstub billing workflows, and extend clinical capabilities to mobile staff.

**Target features:**
- OpenFGA authorization enforcement rollout (disabled → shadow → enforce)
- Billing & Reports implementation (invoice PDFs, claim document uploads, scheduled reports)
- Voice pilot deployment (LiveKit Cloud provisioning + physical device testing)
- Mobile feature parity (clinical workspace capabilities in staff mobile app)

## Current State

**Milestone v0.1 Foundation** — Complete (2026-04-14)

The foundation is shipped. The provider clinical workspace is fully functional with:
- Vitals, notes, diagnoses, medications, documents, and appointments
- Command palette (Cmd+K) and keyboard shortcuts (`?` help dialog)
- Motion polish with `prefers-reduced-motion` gates
- Audit logging across all 5 Go domain services
- 97 data-layer tests passing, 43 patient workspace tests passing
- TypeScript strict: 0 errors; lint: 0 warnings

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
| Metadata-only document upload | Supabase Storage not yet provisioned | ⚠️ Revisit in v0.2 |

---

*Last updated: 2026-04-14 after v0.1 Foundation milestone completion*
