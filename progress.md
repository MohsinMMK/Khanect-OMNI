# Progress

## Status
Complete

## Tasks
- [x] Add "emergency.read" and "emergency.write" to AuthorizationAction in types.ts
- [x] Add emergency cases in tuples.ts returning can_read/can_write on emergency:${tenantId}

## Files Changed
- apps/web-vite/app/lib/auth/types.ts
- apps/web-vite/app/lib/auth/tuples.ts

## Validation
- `cd apps/web-vite && pnpm exec tsc --noEmit` → no errors ✅

## Notes
Added after home_care entries to keep domain grouping consistent.

---

## v0.23 Emergency Web Route Shells

### Status
Complete

### Tasks
- [x] Created 12 lazy route shells under `/emergency/*`
- [x] ER Triage, Trauma Workflows, Mass Casualty, Bed Allocation, Blood Emergency, Medico-Legal, Ambulance Handoff, Patient Tracking, Staff Roster, Equipment, Protocols, Statistics

### Files Changed
- apps/web-vite/app/routes/_authenticated._provider.emergency.triage.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.trauma-workflows.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.mass-casualty.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.bed-allocation.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.blood-emergency.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.medico-legal.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.ambulance-handoff.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.patient-tracking.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.staff-roster.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.equipment.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.protocols.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.emergency.statistics.lazy.tsx

### Validation
- `cd apps/web-vite && pnpm exec tsc --noEmit` → no errors ✅

### Notes
Pattern: `// @ts-nocheck`, `createLazyFileRoute`, div with h1 title and p description.
