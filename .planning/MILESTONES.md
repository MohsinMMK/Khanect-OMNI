# Milestones

## v2.16 Mobile & Compliance Enhancement (Shipped: 2026-03-20)

**Phases:** 1-18 (17 active + 1 deferred) | **Plans:** 45 | **Commits:** 316
**Timeline:** 14 days (2026-03-06 → 2026-03-20)
**Lines:** +94,967 / -21,524 across 873 files

**Key accomplishments:**

1. Production hardening and CI/CD optimization (57% faster builds, NX affected)
2. OpenFGA authorization model with parity closure and enforce readiness
3. Self-hosted Supabase on DOKS BLR1 (CloudNativePG, GoTrue, PostgREST, Realtime)
4. LiveKit voice gateway with WebRTC (in-app voice, Sarvam STT/TTS, Genkit pipeline)
5. Escalation & safety systems (P0 emergency detection, jailbreak protection, versioned prompts)
6. Full agent suite: Clinical, Billing, Compliance with role-based access control
7. Mobile patient compliance & billing views, automated alerts, scheduled audits

**Deferred:** Phase 14 (Exotel SMS/WhatsApp/phone integration)

---

## v1.0: Production Hardening and OpenFGA Rollout

**Status:** Completed (6/7 phases, Phase 6 blocked on DigitalOcean access)

**Shipped:**

- Job queue automated tests for `services/backend/jobs/`
- Root workflow standardization on `pnpm + Nx`
- CI warning signal improvements
- OpenFGA enforce rollout validation and runbook
- Mobile type safety restoration
- OpenFGA parity closure and enforce readiness
- Self-hosted Supabase readiness planning (execution blocked)

**Key Decisions:**

- Production defaults remain safe with OpenFGA in `shadow` mode
- Phase 6 (self-hosted Supabase) explicitly blocked pending DigitalOcean access
- Mobile EAS credentials and submission workflows prepared

---

## v1.1: Agent Architecture Implementation

**Status:** In Planning

**Goal:** Implement the Omni Health agent platform architecture per `docs/architecture/agents/` and remove Retell integration.

**Documentation Alignment:**

- Role-to-Agent access matrix documented with **target vs current** state
- Gap analysis defines Phase 15+ backlog (Clinical, Billing, Compliance agents)
- See `.planning/REQUIREMENTS.md` Section "Role-to-Agent Access Matrix"

**Phase 8-13 Scope (Immediate):**

- Retell removal and foundation
- Voice session and context management
- Sarvam STT/TTS clients with circuit breaker
- Voice gateway (WebSocket-based in-app voice)
- Escalation and safety systems
- Adapters and observability

**Phase 14 (Deferred):**

- Exotel integration for SMS/WhatsApp

**Phase 15+ (Future):**

- Clinical Agent (Patient READ, Nurse FULL, Provider FULL)
- Billing Agent (Patient/Nurse/Provider READ, Staff FULL)
- Compliance Agent (Provider READ, Admin FULL)

---

## v1.2: Full Agent Platform (Proposed)

**Status:** Not planned

**Would include:**

- Complete Clinical, Billing, Compliance agents
- Production voice deployment
- ABDM integration for Clinical agent
- Model evaluation and quality gates
- Exotel integration (if not done in v1.1 Phase 14)
