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

### Active (v2.17 - completing)

- [ ] OpenFGA enforce production rollout (deploy server, publish model, tuple sync, shadow→enforce)
- [ ] Production voice deployment (LiveKit Cloud keys, production config, device testing)
- [ ] ABDM integration for Clinical agent (ABHA IDs, consent management, FHIR R4 exchange)
- [ ] Nurse-specific clinical tools (dedicated nurse workflows, vitals, medication, handoffs)

### NEW: v3.0 TanStack Start Migration (14 Phases)

**Goal:** Migrate web from Next.js 16.2 to TanStack Start + Vite+, with full mobile v2 rewrite for unified architecture

**Target features:**
1. Vite+ Foundation - Edge-ready TanStack Start with file-based routing
2. Multi-Tenant Data Layer - Unified `@khanect/data-layer` for web + mobile
3. File-Based Routing - 40+ routes with auth guards and tenant isolation
4. OpenFGA Integration - Fine-grained ReBAC at route level
5. AI Agent Integration - Streaming Genkit Go agents
6. Real-Time + LiveKit - Voice rooms and Supabase real-time
7. Data Tables + Virtualization - TanStack Table for 10k+ rows
8. Forms + Valibot - 10x smaller validation
9. Mobile Data Alignment - Shared data layer with delta sync
10. Edge Deployment - Cloudflare Workers in India (DPDP)
11. Testing + Observability - 100% coverage, tracing
12. Production Deploy - Web live on edge
13. Mobile Navigation v2 - Unified navigation patterns
14. Mobile UI Alignment - Shared design system

### Out of Scope

- Phone-based voice (PSTN/SIP) — current implementation uses in-app voice only
- Exotel integration — SMS/WhatsApp/phone escalation deferred (AGENT-08)
- Model evaluation and quality gates automation — future milestone

## Key Decisions

| Decision | Outcome | Milestone |
|----------|---------|-----------|
| **TanStack Start over Next.js** | 🔄 In Progress — Edge deployment, unified data layer, better DX | v3.0 |
| **Valibot over Zod** | 🔄 In Progress — 10x smaller bundle, faster validation | v3.0 |
| **Vite+ toolchain** | 🔄 In Progress — Unified dev experience, faster builds | v3.0 |
| **Cloudflare Edge (India)** | 🔄 In Progress — DPDP compliant, <50ms latency | v3.0 |
| **Unified web+mobile data layer** | 🔄 In Progress — `@khanect/data-layer` package | v3.0 |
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

## Current Milestone: v3.0 TanStack Start Migration + Mobile v2

**Goal:** Complete architectural migration from Next.js 16.2 to TanStack Start with Vite+, enabling edge deployment, unified data layer across web and mobile, and AI agent streaming. Includes full mobile app rewrite with shared navigation and design system.

**Target features:**
1. Vite+ Foundation — Edge-ready TanStack Start with file-based routing
2. Multi-Tenant Data Layer — `@khanect/data-layer` package for web + mobile
3. File-Based Routing — 40+ routes with auth guards
4. OpenFGA Integration — Fine-grained ReBAC
5. AI Agent Integration — Streaming Genkit Go
6. Real-Time + LiveKit — Voice and real-time sync
7. Data Tables — TanStack Table with virtualization
8. Forms + Valibot — 10x smaller than Zod
9. Mobile Data Alignment — Shared hooks, delta sync
10. Edge Deployment — Cloudflare Workers India
11. Testing + Observability — 100% coverage
12. Production Deploy — Web live
13. Mobile Navigation v2 — Unified patterns
14. Mobile UI Alignment — Shared design system

**Timeline:** 10-12 weeks | **Team:** 2-3 senior devs

**Previous milestone:** v2.17 completing (Phases 22-23)
**Older:** v2.16 shipped 2026-03-20 (archive: `.planning/milestones/v2.16-ROADMAP.md`)

## Source References

- `CLAUDE.md`
- `.planning/codebase/` (ARCHITECTURE.md, STACK.md, STRUCTURE.md, etc.)
- `.planning/milestones/v2.16-ROADMAP.md`
- `.planning/milestones/v2.16-REQUIREMENTS.md`
- `docs/reference/` (UI reference docs)
- `docs/auth/`, `docs/security/` (operational docs)

---
*Last updated: 2026-03-26 — v3.0 TanStack Start migration Phase 1 complete*
