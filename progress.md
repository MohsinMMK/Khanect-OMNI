# Progress

## Status
In Progress

## Tasks
- [x] v0.24 ambulance auth: add ambulance.read / ambulance.write to AuthorizationAction
- [x] v0.24 ambulance tuples: add can_read / can_write cases for ambulance:${tenantId}
- [x] Validation: tsc --noEmit passes (0 errors)

## Files Changed
- apps/web-vite/app/lib/auth/types.ts
- apps/web-vite/app/lib/auth/tuples.ts

- [x] v0.24 ambulance routes: create 12 lazy route shells under /ambulance/*
- [x] Validation: tsc --noEmit passes (0 errors)

## Files Changed
- apps/web-vite/app/lib/auth/types.ts
- apps/web-vite/app/lib/auth/tuples.ts
- apps/web-vite/app/routes/_authenticated._provider.ambulance.fleet.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.gps-tracking.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.dispatch.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.patient-handoff.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.maintenance.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.fuel-tracking.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.response-analytics.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.staff.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.equipment.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.routes.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.incidents.lazy.tsx
- apps/web-vite/app/routes/_authenticated._provider.ambulance.schedules.lazy.tsx

## Notes
Pattern-matched emergency.read/write entries. Inserted ambulance entries immediately after emergency block in both files. Route shells follow triage.lazy.tsx pattern exactly.
