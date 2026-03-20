# Project

## Name

Khanect Omni Health

## Type

Multi-tenant hospital management platform with AI-assisted voice interactions, clinical/billing/compliance agents, and DPDP-compliant data handling.

## What This Is

A multi-tenant hospital management platform serving 5-10 hospitals in Hyderabad, India — covering scheduling, patient records, staff workflows, ABDM health data exchange, and AI-assisted voice interactions with role-based agent access (Clinical, Billing, Compliance).

## Core Value

Unified, compliant hospital operations across multiple tenants with strict data residency (India), ABDM interoperability, fine-grained authorization, and AI agents that adapt access by role — replacing fragmented per-hospital tooling.

## Requirements

### Validated

- ✓ HARDEN-01: Job Queue Test Coverage — v1.0
- ✓ HARDEN-02: Root Workflow Standardization — v1.0
- ✓ HARDEN-03: CI Warning Signal Improvement — v1.0
- ✓ AUTH-01: OpenFGA Rollout Validation — v1.0
- ✓ AUTH-02: OpenFGA Lifecycle Automation — v1.0
- ✓ AUTH-03: OpenFGA Authorization Parity Closure — v1.0
- ✓ AUTH-04: OpenFGA Enforce Readiness — v1.0
- ✓ DOC-01: Planning And Status Sync — v1.0
- ✓ MOBILE-01: Typed Mobile API Clients — v1.0
- ✓ RELEASE-01: Mobile Store Submission Readiness — v1.0
- ✓ INFRA-01: Self-Hosted Supabase On BLR1 — v2.16
- ✓ AGENT-01: Remove Retell Integration — v2.16
- ✓ AGENT-02: Voice Gateway (LiveKit SFU) — v2.16
- ✓ AGENT-03: Sarvam STT Client — v2.16
- ✓ AGENT-04: Sarvam TTS Client — v2.16
- ✓ AGENT-05: Voice Session Management — v2.16
- ✓ AGENT-06: Escalation System — v2.16
- ✓ AGENT-07: Safety System Enhancement — v2.16
- ✓ AGENT-09: Circuit Breaker & Resilience — v2.16
- ✓ AGENT-10: Database Migrations — v2.16
- ✓ AGENT-11: Context Manager — v2.16
- ✓ AGENT-12: Observability Integration — v2.16
- ✓ Clinical Agent (Patient READ, Nurse/Provider/Admin FULL) — v2.16
- ✓ Billing Agent (Patient/Nurse/Provider READ, Staff/Admin FULL) — v2.16
- ✓ Compliance Agent (Provider READ, Admin FULL) — v2.16
- ✓ Mobile Patient Compliance & Billing Views — v2.16
- ✓ Automated Compliance Alerts — v2.16
- ✓ Scheduled Audits & Reports — v2.16

### Active

(None — next milestone not yet planned. Use `/gsd:new-milestone` to define.)

### Out of Scope

- Phone-based voice (PSTN/SIP) — current implementation uses in-app voice only
- Exotel integration — SMS/WhatsApp/phone escalation deferred (AGENT-08)
- Production voice infrastructure deployment — LiveKit Cloud keys pending
- ABDM integration for Clinical agent — future milestone
- Model evaluation and quality gates automation — future milestone
- OpenFGA enforce production cutover — server not deployed, pending operator steps

## Key Decisions

| Decision | Outcome | Milestone |
|----------|---------|-----------|
| LiveKit SFU over raw WebSocket | ✓ Good — production-grade WebRTC | v2.16 |
| In-app voice only (no phone) | ✓ Good — simpler, DPDP compliant | v2.16 |
| Gemini 2.5 Flash for voice LLM | ✓ Good — low latency, good cost | v2.16 |
| Genkit multi-step pipeline | ✓ Good — clear separation of concerns | v2.16 |
| Build-tag-guarded audio publish | ✓ Good — CI works without libopus | v2.16 |
| Role-based agent access via feature flags | ✓ Good — phased rollout capability | v2.16 |
| CloudNativePG over DO Managed PG | ✓ Good — cost savings, full control | v2.16 |
| Self-hosted Supabase on DOKS | ✓ Good — DPDP data residency | v2.16 |
| OpenFGA shadow mode default | — Pending — enforce requires server deploy | v1.0 |

## Constraints

- DPDP Act 2023: All patient data must stay in India (DigitalOcean BLR1)
- ABDM: Health data exchange via ABHA IDs, consent management, FHIR R4
- Multi-tenant: Hospital-level RLS isolation, never cross tenant boundaries
- Verification: `pnpm nx ...` and `go test ./...`

## Context

Shipped v2.16 with 18 phases over 14 days. Codebase: ~95K lines added across 873 files.
Tech stack: Next.js 16, Expo 55, Go 1.24 (Encore), LiveKit, Sarvam AI, OpenFGA, CloudNativePG.
45 Vitest files / 242 tests, 30+ Go agent tests, CI fully green.

Infrastructure: Hostinger VPS (web), DOKS BLR1 (backend + Supabase), 2 CI runners.

## Current State: v2.16 Complete

**Shipped:** 2026-03-20
**Archive:** `.planning/milestones/v2.16-ROADMAP.md`

All agents (Triage, Booking, Clinical, Billing, Compliance) implemented with role-based access.
Mobile patient app has compliance and billing views.
Automated compliance alerts and scheduled audits operational.
Voice gateway deployed to staging (LiveKit Cloud keys pending for production).

## Next Milestone Goals

To be defined via `/gsd:new-milestone`. Candidates:
- OpenFGA enforce production rollout
- Exotel integration (SMS/WhatsApp/phone)
- Production voice deployment (LiveKit Cloud)
- ABDM integration for Clinical agent
- Nurse-specific clinical tools

## Source References

- `CLAUDE.md`
- `.planning/codebase/` (ARCHITECTURE.md, STACK.md, STRUCTURE.md, etc.)
- `.planning/milestones/v2.16-ROADMAP.md`
- `.planning/milestones/v2.16-REQUIREMENTS.md`
- `docs/reference/` (UI reference docs)
- `docs/auth/`, `docs/security/` (operational docs)

---
*Last updated: 2026-03-20 after v2.16 milestone*
