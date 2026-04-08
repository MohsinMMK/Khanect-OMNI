# Khanect Omni Health

## What This Is

A multi-tenant hospital management platform for hospitals in Hyderabad, India. Built as a v0.1 fresh start with lessons learned from previous iterations.

## Core Value

Enable hospitals to manage patient data, appointments, and operations with strict multi-tenant isolation while keeping all data within India (DPDP Act 2023 compliant).

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Multi-tenant hospital isolation with RLS policies
- [ ] Patient data management (DPDP Act 2023 compliant)
- [ ] Appointment booking system
- [ ] Web dashboard (TanStack Start + React 19)
- [ ] Patient mobile app (Expo 55)
- [ ] Staff mobile app (Expo 55)
- [ ] Backend API (Go + Encore)
- [ ] AI voice/chat service (Genkit + LiveKit)

### Out of Scope

- Multi-country deployment — data must stay in India per DPDP Act
- Non-hospital use cases — focus is healthcare only
- Self-hosted option — cloud-only for v0.1

## Context

- **Location**: Hyderabad, India
- **Target**: 5-10 hospitals initially
- **Compliance**: DPDP Act 2023 (all data in India)
- **Infrastructure**: DigitalOcean BLR1 region
- **Fresh Start**: v0.1 began 2026-04-08 after reset from v3.1

## Constraints

- **Tech Stack**: TypeScript 6.0, React 19, Go 1.26, PostgreSQL 16, Supabase
- **Compliance**: All patient data must remain in India
- **Timeline**: MVP for 5-10 hospitals
- **Security**: OpenFGA authorization, JWT validation, audit logging

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Fresh start as v0.1 | Previous iterations accumulated technical debt | — Pending |
| Multi-tenancy at hospital level | Simpler than user-level, matches business model | — Pending |
| Self-hosted Supabase | Data sovereignty for India compliance | — Pending |

---
*Last updated: 2026-04-08 after v0.1 initialization*
