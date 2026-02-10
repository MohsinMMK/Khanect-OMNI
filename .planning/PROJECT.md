# Khanect Omni Health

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
