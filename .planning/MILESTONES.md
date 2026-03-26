# Milestones

## v3.0: TanStack Start Migration + Mobile v2 (Active: 2026-03-26)

**Status:** In Progress  
**Phases:** 24-37 (14 phases) | **Timeline:** 10-12 weeks  
**Team:** 2-3 senior developers

**Goal:** Complete architectural migration from Next.js 16.2 to TanStack Start with Vite+, enabling edge deployment, unified data layer across web and mobile, and AI agent streaming. Includes full mobile app rewrite with shared navigation and design system.

**Key Technologies:**
- TanStack Start + TanStack Router
- Vite+ unified toolchain
- Valibot (10x smaller than Zod)
- TanStack Table + Virtual
- Cloudflare Workers (India edge)
- Unified `@khanect/data-layer` package

**Phases:**
1. ✅ Phase 24: Vite+ Foundation — COMPLETE (2026-03-26)
2. 🔄 Phase 25: Multi-Tenant Data Layer — STARTING
3. ⏳ Phase 26: File-Based Routing — 40+ routes
4. ⏳ Phase 27: OpenFGA Integration — Fine-grained ReBAC
5. ⏳ Phase 28: AI Agent Integration — Streaming Genkit Go
6. ⏳ Phase 29: Real-Time + LiveKit — Voice and sync
7. ⏳ Phase 30: Data Tables + Virtualization
8. ⏳ Phase 31: Forms + Valibot
9. ⏳ Phase 32: Mobile Data Alignment
10. ⏳ Phase 33: Edge Deployment — Cloudflare India
11. ⏳ Phase 34: Testing + Observability
12. ⏳ Phase 35: Production Deploy
13. ⏳ Phase 36: Mobile Navigation v2
14. ⏳ Phase 37: Mobile UI Alignment

**Deliverables:**
- `apps/web-vite/` — New web app (TanStack Start)
- `packages/data-layer/` — Unified data access
- `packages/design-system/` — Shared UI components
- `packages/mobile-shared/` — Mobile navigation v2
- Edge deployment on Cloudflare Workers
- 100% test coverage with unified tooling

---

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
