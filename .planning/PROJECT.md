# Khanect Omni Health

## What This Is

A multi-tenant hospital management platform for hospitals in Hyderabad, India. Built as a v0.1 fresh start with lessons learned from previous iterations.

## Core Value

Enable hospitals to manage patient data, appointments, and operations with strict multi-tenant isolation while keeping all data within India (DPDP Act 2023 compliant).

## Requirements

### Validated

- Multi-tenant hospital isolation with RLS policies
- Patient data management (DPDP Act 2023 compliant)
- Appointment booking system
- Web dashboard (TanStack Start + React 19)
- Patient mobile app (Expo 55)
- Staff mobile app (Expo 55)
- Backend API (Go + Encore)
- AI voice/chat service (Genkit + LiveKit)

### Active

- Provider clinical workspace at `/provider/patients/:id` (Phase 2)

### Out of Scope

- Multi-country deployment — data must stay in India per DPDP Act
- Non-hospital use cases — focus is healthcare only
- Self-hosted option — cloud-only for v0.1

## Current State

**Phase 1: Project Initialization** — Complete (2026-04-14)

v0.1 scope defined, requirements documented and mapped to phases. Infrastructure is ready:
- Node.js 25.9.0 + pnpm 10.33.0 monorepo
- TanStack Start web app
- Expo 55 mobile apps (patient + staff)
- Go 1.26 + Encore backend with audit logging
- Supabase PostgreSQL with RLS policies

**Next:** Phase 2 — Provider Patient Detail Premium

## Constraints

- **Tech Stack**: TypeScript 6.0, React 19, Go 1.26, PostgreSQL 16, Supabase
- **Compliance**: All patient data must remain in India
- **Timeline**: MVP for 5-10 hospitals
- **Security**: OpenFGA authorization, JWT validation, audit logging

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Fresh start as v0.1 | Previous iterations accumulated technical debt | Validated — clean slate established |
| Multi-tenancy at hospital level | Simpler than user-level, matches business model | Validated — RLS policies enforce isolation |
| Self-hosted Supabase | Data sovereignty for India compliance | Validated — deployed on DOKS BLR1 |

---
*Last updated: 2026-04-14 after Phase 1 completion*
