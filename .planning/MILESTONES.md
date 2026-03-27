# Project Milestones: Khanect Omni Health

## v3.0 TanStack Start Migration + Mobile v2 (In Progress)

**Goal:** Migrate web surface from Next.js to TanStack Start + Vite+, establish shared data layer, and align mobile architecture.
**CLI Guidance For Every Phase:** `pnpm exec tanstack --help` and `pnpm exec vp --help` are available in this repo as official CLI help/guidance. They support execution but do not replace the repo's TanStack Start + Vite+ configuration.

**Phases:** 24-37 (14 phases planned)

**Completed so far:**
- Phase 24: Vite+ Foundation — `vp` runner baseline verified for `apps/web-vite` while preserving TanStack Start routing (2026-03-27)
- Phase 25: Multi-Tenant Data Layer — `@khanect/data-layer` package with shared hooks, Valibot contracts, tenant-safe server functions, and mobile runtime factory (2026-03-26)
- Phase 26: File-Based Routing — 40+ TanStack Start routes verified across admin, provider, facilities, fulfillment, and platform flows (2026-03-27)

**Progress:** 3 of 14 phases complete (Phases 24-26), 14 plans total
**Next:** Phase 27 — OpenFGA Integration

---

## v2.17 Production Auth, Voice & ABDM (Carryover)

**Status:** Paused — code complete for Phases 19-21, verification pending. Phases 22-23 not started.

**Phases completed:** 19-21 (12 plans, code done — manual/external verification pending)
**Phases remaining:** 22 (Nurse Clinical Tools), 23 (OpenFGA Enforce Cutover)

**Key accomplishments:**
- OpenFGA production deploy infrastructure ready (Phase 19)
- LiveKit Cloud production code and config complete (Phase 20, device testing pending)
- ABDM Clinical Agent integration code complete (Phase 21, external callback verification pending)

**Blockers:**
- Phase 20: Physical device voice testing needed
- Phase 21: ABDM sandbox credentials needed for callback verification
- Phase 22-23: Not started, depend on Phase 19 completion evidence

---

## v2.16 Mobile & Compliance Enhancement (Shipped: 2026-03-20)

**Delivered:** Voice, agent, mobile compliance, and self-hosted data-platform capabilities for the hospital operations stack.

**Phases completed:** 8-18 (45 plans total)

**Key accomplishments:**
- Landed the LiveKit voice gateway with Sarvam STT/TTS and safety controls
- Shipped Clinical, Billing, and Compliance agents with role-based access
- Brought self-hosted Supabase online in DOKS BLR1
- Added mobile patient compliance and billing surfaces with automated alerts and audits

**Stats:**
- 873 files changed
- +94,967 / -21,524 lines
- 11 phases, 45 plans
- 14 days from 2026-03-06 to 2026-03-20

**What's next:** v2.17 production auth, voice, and ABDM closeout

---

## v1.0 Production Hardening (Shipped: 2026-03-12)

**Delivered:** Production hardening, OpenFGA rollout readiness, mobile type safety, and release workflow cleanup.

**Phases completed:** 1-7 (21 plans total)

**Key accomplishments:**
- Added job queue test coverage and workflow standardization on `pnpm` plus Nx
- Closed OpenFGA parity and enforce-readiness groundwork
- Restored mobile type safety and release workflow consistency
- Prepared the platform for later Supabase and agent milestones

**Stats:**
- 7 phases, 21 plans
- Detailed file and LOC stats were not preserved in the current milestone summary

**What's next:** v2.16 Mobile & Compliance Enhancement

---
