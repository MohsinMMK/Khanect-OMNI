# Khanect Omni Health

## What This Is

Khanect Omni Health is a multi-tenant hospital operations platform for hospitals in Hyderabad, India. It spans scheduling, patient records, staff workflows, ABDM health-data exchange, and AI-assisted experiences across web and mobile surfaces.

## Core Value

Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.

## Current State

- Latest shipped milestone: `v3.0 TanStack Start Migration + Mobile v2` on 2026-03-30
- The migrated TanStack Start web surface, shared data layer, production deployment path, and shared mobile navigation/UI foundations are in place
- Carryover closeout from `v2.17` still exists for LiveKit production evidence, ABDM external verification, nurse workflows, and OpenFGA enforce cutover
- Next milestone planning is pending

## Requirements

### Validated

- ✓ Production hardening, release workflow cleanup, and OpenFGA rollout readiness — v1.0
- ✓ Typed mobile API clients and mobile type-safety restoration — v1.0
- ✓ Self-hosted Supabase on DOKS BLR1 — v2.16
- ✓ LiveKit-based voice gateway with Sarvam STT/TTS and safety systems — v2.16
- ✓ Clinical, Billing, and Compliance agents with role-based access — v2.16
- ✓ Mobile patient compliance and billing surfaces with automated alerts and audits — v2.16
- ✓ TanStack Start + Vite+ web migration foundation, routing, authorization, AI streaming, and real-time integration — v3.0
- ✓ Shared tenant-safe data layer across web and mobile — v3.0
- ✓ Virtualized tables, Valibot forms, testing/observability, and India-resident production deploy for the migrated web surface — v3.0
- ✓ Shared mobile navigation v2 and mobile UI alignment across patient and staff apps — v3.0

### Active

- [ ] Close out the `v2.17` carryover phases when the remaining external/manual prerequisites are available
- [ ] Define the next milestone for dead-code reduction, simplification, and section-by-section optimization

### Out of Scope

- Phone-based voice (PSTN/SIP) — in-app voice remains the supported voice path
- Exotel integration — deferred beyond the current active work
- Model evaluation and quality-gate automation — deferred until the migration milestone stabilizes

## Context

- Brownfield codebase: Next.js 16 web, Expo 55 mobile apps, Go 1.24 Encore backend, LiveKit, Supabase, OpenFGA, and Genkit
- TanStack Start + Vite+ is now the shipped migrated web surface
- Shared `@khanect/data-layer` and `@khanect/shared` foundations span web and mobile
- India-resident infrastructure on DOKS BLR1 remains a non-negotiable platform constraint

## Constraints

- **Security:** Tenant isolation cannot be bypassed
- **Compliance:** Patient data must remain in India
- **Interoperability:** ABDM flows must support ABHA, consent, and FHIR R4 exchange
- **Verification:** Claims of milestone completion require fresh evidence

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| TanStack Start + Vite+ replaces Next.js for the migrated web surface | Faster builds, file-based routing, and a unified runner baseline | ✓ Shipped in v3.0 |
| Shared tenant-safe data access lives in `@khanect/data-layer` | Reduces duplicated logic across runtimes | ✓ Shipped in v3.0 |
| India-resident runtime stays on DOKS BLR1 | Preserves DPDP compliance and operational control | ✓ Shipped in v3.0 |
| Shared mobile navigation/UI primitives live in `@khanect/shared` | Keeps patient and staff apps aligned while allowing persona expression | ✓ Shipped in v3.0 |

---
*Last updated: 2026-03-30 after v3.0 milestone completion*
