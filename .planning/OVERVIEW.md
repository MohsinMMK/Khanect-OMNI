# Khanect Omni Health - Project Overview

## What This Is

Multi-tenant Hospital Management SaaS Platform with role-specific interfaces ("Deel Concept") sharing a single Supabase backend.

## Core Value

Solve cognitive overload in hospital systems by providing segmented, persona-based dashboards for Admin, Clinical, Service, and Facilities staff.

## Stack

- **Framework:** Next.js 16.1.6 (App Router)
- **UI:** shadcn/ui + Tailwind CSS v4 + Framer Motion + GSAP
- **Backend:** Supabase (Mina Database)
- **Language:** TypeScript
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
- **Phase:** 12 of 12 — Settings & Documents Pages
- **Status:** COMPLETE — All 12 phases finished

### Key Decisions

- "Deel Concept" architecture: segmented persona-based interfaces
- 90/10 multi-tenancy split (hardcoded core, DB-driven customization)
- Intelly-inspired design system adopted in Phase 11 redesign
- GSAP for sidebar animations, Framer Motion for page transitions
- shadcn/ui as component foundation
- Floating sidebar with 16px margins, 20px card gaps

### Deferred Issues

- None recorded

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
