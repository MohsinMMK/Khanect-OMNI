# Khanect Omni Health

## What This Is

Khanect Omni Health is a multi-tenant hospital operations platform for hospitals in Hyderabad, India. It covers scheduling, patient records, staff workflows, ABDM health-data exchange, and AI-assisted voice and agent workflows across web and mobile surfaces.

## Core Value

Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.

## Requirements

### Validated

- ✓ Production hardening, release workflow cleanup, and OpenFGA rollout readiness — v1.0
- ✓ Typed mobile API clients and mobile type-safety restoration — v1.0
- ✓ Self-hosted Supabase on DOKS BLR1 — v2.16
- ✓ LiveKit-based voice gateway with Sarvam STT/TTS and safety systems — v2.16
- ✓ Clinical, Billing, and Compliance agents with role-based access — v2.16
- ✓ Mobile patient compliance and billing surfaces with automated alerts and audits — v2.16

### Active

- [ ] Complete the v3.0 web migration from Next.js 16.2 to TanStack Start + Vite+ with `vp` as the `apps/web-vite` runner baseline
- [x] Establish a shared tenant-safe data layer for web and mobile — v3.0 Phase 25
- [ ] Migrate routing, authorization, AI, and real-time flows onto the new TanStack architecture
- [ ] Ship edge-ready deployment, observability, and production cutover for the migrated web surface
- [ ] Align mobile navigation and UI around the shared v2 architecture

### Out of Scope

- Phone-based voice (PSTN/SIP) — in-app voice remains the supported voice path
- Exotel integration — deferred beyond the current migration milestone
- Model evaluation and quality-gate automation — deferred until the migration milestone stabilizes

## Context

- Brownfield codebase: Next.js 16 web, Expo 55 mobile apps, Go 1.24 Encore backend, LiveKit, Supabase, OpenFGA, and Genkit.
- v1.0 and v2.16 shipped; v3.0 is the active milestone. Phase 24 (Vite+ Foundation), Phase 25 (Multi-Tenant Data Layer), and Phase 26 (File-Based Routing) are complete as of 2026-03-27.
- Root planning drift came from mixing milestone history, active roadmap state, and session detail across the same files.
- Prior-milestone carryover still exists in the roadmap: Nurse Clinical Tools and OpenFGA Enforce Cutover were not closed before the v3.0 migration lane began.

## Constraints

- **Security**: Tenant isolation cannot be bypassed — hospital-level isolation and RLS must remain intact.
- **Compliance**: Patient data must remain in India — DPDP Act 2023 drives deployment and infrastructure choices.
- **Interoperability**: ABDM flows must support ABHA, consent management, and FHIR R4 exchanges.
- **Platform**: The migration must coexist with the current production stack during rollout.
- **Verification**: Milestone claims require fresh lint, typecheck, test, and build evidence.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| TanStack Start + Vite+ replaces Next.js for the new web surface | Faster builds, file-based routing, and a unified `vp` runner baseline for the migrated web surface | Foundation verified; full migration pending |
| Valibot replaces Zod in the new data layer | Smaller bundle size and lighter validation for the migrated stack | ✓ Good |
| Shared tenant-safe data access will live in `@khanect/data-layer` | Reduces duplicated client logic across web and mobile | ✓ Good |
| Self-hosted Supabase remains on DOKS BLR1 | Preserves India residency and operational control | ✓ Good |
| In-app LiveKit voice remains the supported voice architecture | Simpler DPDP story and better runtime control than PSTN/SIP | ✓ Good |

---
*Last updated: 2026-03-28 after Phase 32 Mobile Data Alignment completion*
