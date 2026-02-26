# Khanect Omni Health - Project Overview
Last Updated: 2026-02-26


## What This Is

Multi-tenant Hospital Management SaaS Platform with role-specific interfaces ("Deel Concept") sharing a single Supabase backend.

## Core Value

Solve cognitive overload in hospital systems by providing segmented, persona-based dashboards for Admin, Clinical, Service, and Facilities staff.

## Stack

- **Framework:** Next.js 16.2.0 (App Router)
- **UI:** Base UI + Tailwind CSS v4.0.14 + Framer Motion + GSAP
- **Mobile:** Expo SDK 54 + React Native 0.82.0
- **Backend:** Supabase (PostgreSQL)
- **Language:** TypeScript 5.9.2
- **Package Manager:** Bun

## Requirements

- Multi-tenancy with RLS (90/10 split: core product vs custom layer)
- 4 persona dashboards: Command Center, Provider, Fulfillment, Taskmaster
- Analytics & reporting
- Settings & documents management
- Intelly-inspired design system (cream backgrounds, accent colors, rounded cards)

## Target Users

- Hospital administrators, clinicians, pharmacy/diagnostics staff, facilities/maintenance teams

---

## Current State

- **Milestone:** 1 (MVP Platform)
- **Phase:** 21 of 21 — All Phases Complete
- **Status:** COMPLETE — All 21 phases finished

### Key Decisions

- "Deel Concept" architecture: segmented persona-based interfaces
- 90/10 multi-tenancy split (hardcoded core, DB-driven customization)
- Intelly-inspired design system adopted in Phase 11 redesign
- GSAP for sidebar animations, Framer Motion for page transitions
- shadcn/ui as component foundation
- Floating sidebar with 16px margins, 20px card gaps

### Deferred Issues

- None recorded

### Recent Infrastructure Improvements (Feb 23, 2026)

Post-codebase mapping fixes applied:
- ✅ **Testing Infrastructure** - Vitest + React Testing Library across monorepo
- ✅ **Next.js Middleware** - Centralized auth/tenant validation and role-based routing
- ✅ **Error Boundaries** - Graceful error handling with Next.js error.tsx convention
- ✅ **Zod Version Alignment** - Shared package upgraded to Zod ^4.3.6
- ✅ **Version Updates** - React Native 0.82.0, TypeScript 5.9.2, Expo SDK 54
- ✅ **UI Library Migration** - Radix UI migrated to Base UI

See `.planning/FIXES.md` for details.

### Notes

- All 4 persona dashboards operational (Admin, Provider, Fulfillment, Facilities)
- Analytics page with Recharts integration complete
- Settings (5 tabs) and Documents pages complete
- Production build verified in Phase 10

---

## Roadmap — Milestone 1: MVP Platform

### Phase 1: Foundation Setup ✅

**Goal:** Project scaffolding with Next.js, Tailwind, shadcn/ui, Supabase client, design tokens.

### Phase 2: Multi-Tenancy Core ✅

**Goal:** Tenants table, profiles table, helper functions, TenantContext provider.

### Phase 3: Authentication & Authorization ✅

**Goal:** Login/signup pages, session management, route protection, profile auto-creation trigger.

### Phase 4: Command Center (Admin Persona) ✅

**Goal:** AppShell layout, sidebar nav, greeting header, stats cards, mini calendar, patient list.

### Phase 5: Provider (Clinical Persona) ✅

**Goal:** Provider sidebar, patient cards with keyboard nav, task stream, smart alerts.

### Phase 6: UX Enhancements ✅

**Goal:** Command palette (Cmd+K), fluid animations, skeleton loading, theme toggle.

### Phase 7: Fulfillment (Service Persona) ✅

**Goal:** Kanban board with drag-and-drop, service queue, inventory alerts, operational alerts.

### Phase 8: Taskmaster (Facilities Persona) ✅

**Goal:** Job cards with binary actions, job stream, photo proof upload, priority alerts.

### Phase 9: Analytics & Reporting ✅

**Goal:** Recharts wrappers, metric cards with sparklines, date range filter, export tools.

### Phase 10: Launch & Handoff ✅

**Goal:** Production build verification, linting, README, route cleanup.

### Phase 11: Intelly Dashboard Redesign ✅

**Goal:** Redesigned sidebar with GSAP, top header, 4 Intelly-style stats cards, right sidebar with calendar/timeline, visit details, patient list redesign, floating sidebar layout.

### Phase 12: Settings & Documents Pages ✅

**Goal:** Tabbed settings page (5 tabs), documents page with category filters and card grid.

### Phase 13-21: Mobile & Compliance ✅

See `AGENTS.md` for phases 13-21 (Mobile apps, ABDM compliance, etc.).

