# Project

## Name

Khanect Omni Health

## Type

Brownfield stabilization and rollout planning for an existing multi-tenant hospital management platform.

## What This Is

A multi-tenant hospital management platform serving 5-10 hospitals in Hyderabad, India — covering scheduling, patient records, staff workflows, ABDM health data exchange, and AI-assisted voice interactions.

## Core Value

Unified, compliant hospital operations across multiple tenants with strict data residency (India), ABDM interoperability, and fine-grained authorization — replacing fragmented per-hospital tooling.

## Requirements

See `.planning/REQUIREMENTS.md` for the full requirements matrix, including:
- Phase-by-phase requirements (AGENT-01 through AGENT-12)
- **Role-to-Agent Access Matrix** (target vs current implementation)
- Gap analysis driving the Phase 15+ backlog

## Validated Requirements

| Requirement | Phase | Status |
|-------------|-------|--------|
| AGENT-01: Remove Retell | 8 | ✅ Complete |
| AGENT-02: Voice Gateway (LiveKit) | 11 | ✅ Complete |
| AGENT-03: Sarvam STT | 10 | ✅ Complete |
| AGENT-04: Sarvam TTS | 10 | ✅ Complete |
| AGENT-05: Voice Session Management | 9 | ✅ Complete |
| AGENT-06: Escalation System | 12 | ✅ Complete |
| AGENT-07: Safety System Enhancement | 12 | ✅ Complete |
| AGENT-08: Exotel Client | 14 | ⏸️ Deferred |
| AGENT-09: Circuit Breaker | 10 | ✅ Complete |
| AGENT-10: Database Migrations | 8-9 | ✅ Complete |
| AGENT-11: Context Manager | 9 | ✅ Complete |
| AGENT-12: Observability Integration | 13 | ✅ Complete |

## Problem Statement

The core platform is live enough to build and deploy, but several production-readiness gaps still create avoidable risk:

- `services/backend/jobs/` has no automated tests.
- Root workflow scripts still mix legacy Bun commands with the repo-standard `pnpm + Nx` flow.
- CI output still carries warning debt, which reduces signal during real failures.
- OpenFGA is integrated and now has an explicit staging-ready rollout path, but production `enforce` is still pending external operator steps.
- Self-hosted Supabase remains blocked because DigitalOcean access is not available.

## Current Runtime Context

- Web dashboard: Next.js 16 in `apps/web`
- Mobile apps: Expo in `apps/mobile-patient` and `apps/mobile-staff`
- Backend: Go Encore modular monolith in `services/backend`
- Auth and primary data: Supabase Cloud
- Fine-grained authorization: OpenFGA integration in the web BFF
- Deployment status: Vercel web deployment is healthy after switching to `pnpm` and supplying required Supabase env vars

## Goals

### Immediate Goals

1. Stabilize the current production path before adding new infrastructure.
2. Improve verification quality around job processing, authorization rollout, and CI workflows.
3. Remove repo-level tooling drift that conflicts with the current `pnpm + Nx` standard.

### Near-Term Goals

1. Complete the staging rehearsal and final cutover decision for OpenFGA `enforce`.
2. Restore end-to-end type safety in mobile API clients.
3. Prepare infrastructure work so self-hosted Supabase can start once budget and access exist.

## Non-Goals

- Re-platforming away from Supabase Cloud right now
- Large frontend redesign work
- New feature expansion before hardening the live path
- Production infrastructure execution that requires unavailable DigitalOcean access

## Constraints

- No DigitalOcean access is currently available.
- Production still depends on Supabase Cloud.
- Changes must preserve tenant isolation and existing auth guarantees.
- Verification should prefer existing repo standards: `pnpm nx ...` and `go test ./...`.

## Success Criteria

- Phase 1 hardening tasks are traceable, executable, and verified.
- Root workflows are aligned on `pnpm + Nx`.
- Job queue behavior has meaningful automated coverage.
- OpenFGA rollout has an explicit staging runbook and validation path instead of implicit assumptions.
- Blocked infrastructure work is documented without blocking current delivery.

## Current Milestone: v1.1 Agent Architecture Implementation

**Goal:** Implement the Omni Health agent platform architecture per `docs/architecture/agents/` and remove Retell integration.

**Architecture:** In-App Voice via LiveKit SFU + WebRTC (not phone/PSTN)
- Patient speaks into mobile app microphone
- Audio streams via LiveKit Room (WebRTC/Opus) to backend
- Server processes via Sarvam STT/TTS
- Emergency escalation shows in-app screen
- TTS audio published via PCMLocalTrack with `livekit_audio` build tag

**Target features (Phases 8-13):**
- Remove Retell webhook integration
- Implement voice gateway with WebSocket support (in-app voice)
- Create Sarvam STT/TTS clients with Opus→WAV conversion
- Build voice session management
- Implement escalation and safety systems (in-app)
- Add circuit breaker and resilience patterns
- Create database migrations for voice sessions and audit logs
- Build service adapters (appointments, patients)
- Add observability (metrics, alerts, logging)

**Future features (Phases 15+):**
- **Clinical Agent** with role-appropriate access (Patient READ, Nurse/Provider FULL)
- **Billing Agent** with role-appropriate access (Patient/Nurse/Provider READ, Staff FULL)
- **Compliance Agent** (Provider READ, Admin FULL)

See `.planning/REQUIREMENTS.md` **"Role-to-Agent Access Matrix"** for target vs current state.

**Non-Goals for this milestone:**
- Production voice deployment (infrastructure only)
- Clinical agent full implementation (Phase 15+)
- Billing agent full implementation (Phase 15+)
- Compliance agent full implementation (Phase 15+)
- **Exotel integration** (deferred to Phase 14)
- **Phone-based voice** (PSTN/SIP) - using in-app voice only

## Role-to-Agent Access Control

See `.planning/REQUIREMENTS.md` Section **"Role-to-Agent Access Matrix"** for:
- **Target matrix**: What the product should support
- **Current matrix**: What's implemented today
- **Gap analysis**: What's missing and in which phase it will be built

**Key alignment notes:**
- Document "Doctor" = Code `CompatRoleProvider`
- Document "Receptionist" = Code `CompatRoleStaff` (maps from `fulfillment`, `facilities`, `staff`)
- Current: Patients have Triage/Booking only (no Clinical/Billing tools yet)
- Target: Patients get Clinical READ (own records), Billing READ (own invoices)

## Source References

- `CLAUDE.md`
- `README.md`
- `.planning/codebase/ARCHITECTURE.md`
- `.planning/codebase/CONCERNS.md`
- `.planning/codebase/STACK.md`
- `.planning/codebase/TESTING.md`
- `.planning/REQUIREMENTS.md` (Role-to-Agent Access Matrix)
- `.planning/ROADMAP.md` (Phase 15+ for Clinical/Billing/Compliance)
