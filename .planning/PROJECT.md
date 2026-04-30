# Khanect OMNI — Project Context

**Project:** Khanect OMNI Health  
**Type:** Multi-tenant hospital management platform  
**Scope:** 5–10 hospitals in Hyderabad, India  
**Compliance:** DPDP Act 2023 (all patient data in India, DO BLR1)  
**Last Updated:** 2026-04-30

---

## What This Is

A monorepo hospital management system with three client surfaces (web admin, patient mobile, staff mobile) and a Go Encore backend. Multi-tenant isolation at hospital level via RLS + OpenFGA authorization.

## Core Value

Enable hospital administrators, clinicians, and staff to manage patients, appointments, billing, inventory, beds, and compliance from a unified dashboard — with AI-assisted voice interactions and ABDM government health exchange integration.

## Tech Stack

| Layer | Tech | Location |
|-------|------|----------|
| Web Dashboard | TanStack Start + Vite+ + React 19 | `apps/web-vite/` |
| Patient Mobile | Expo 55 / RN 0.83.0 | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / RN 0.83.0 | `apps/mobile-staff/` |
| Backend | Go 1.26 + Encore.go v1.52.1 | `services/backend/` |
| AI/Voice | Genkit v1.6.1 + LiveKit | `services/backend/agent/` |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS BLR1 |

## Current Milestone: v0.6-op — Production Hardening 🔄

**Goal:** Stabilize production deployment, resolve security gaps, and harden authorization before scaling to additional hospitals.

**Target Features:**
- Sidebar/shell system adversarial cleanup and a11y alignment
- Admin dashboard widget system with real-time data
- OpenFGA shadow → enforce transition
- Backend test coverage for critical security paths
- Sentry PII redaction and panic recovery fixes
- Environment variable fail-fast guards (no localhost fallbacks in production)

**Completed:**
- ✅ Sidebar/shell refactor (dropdown groups, icon sizing, right drawer overlap fix)
- ✅ Dashboard widget system (8 widgets, edit mode, persistence)
- ✅ Sentry PII redaction (5 regex patterns, event scrubbing)
- ✅ JWT validator tests (47 cases, 100% coverage)
- ✅ localhost fallback guards (13 files)
- ✅ Console emission guarding (web + mobile)

**Active:**
- 🔄 Admin dashboard real-time data wiring (Phase 01)
- ⏸️ OpenFGA enforce mode flip (operator review blocked)
- ⏸️ ABDM sandbox E2E verification (credentials blocked)
- ⏸️ Reports monolith refactor (large, needs planning)

---

## Key Decisions

- **Tenant isolation:** RLS at database level + OpenFGA at API level (defense in depth)
- **Auth:** Supabase Auth (GoTrue) for JWT; OpenFGA for fine-grained ReBAC
- **Icons:** Phosphor only (`@phosphor-icons/react`) — Lucide/Radix removed
- **UI:** shadcn/Base UI, semantic OKLCH tokens (`emerald`, `sky`, `teal`)
- **Server functions:** TanStack Start `createServerFn` with `jwtInterceptorMiddleware` → `tenantFunctionMiddleware`
- **Error handling:** SafeMessage pattern, never expose internal errors

---

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition:**
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone:**
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state
