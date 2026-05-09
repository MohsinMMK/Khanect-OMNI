# Progress

## Status
Completed

## Tasks
- [x] Added `ophthalmology.read` and `ophthalmology.write` to `AuthorizationAction` in `apps/web-vite/app/lib/auth/types.ts`
- [x] Added OpenFGA tuple cases for `ophthalmology.read` and `ophthalmology.write` in `apps/web-vite/app/lib/auth/tuples.ts`
- [x] Validated: `cd apps/web-vite && pnpm exec tsc --noEmit` → no errors

## Files Changed
- `apps/web-vite/app/lib/auth/types.ts`
- `apps/web-vite/app/lib/auth/tuples.ts`

## v0.32 Ophthalmology Route Shells

### Status
Completed

### Tasks
- [x] Created 12 lazy route shells under `/ophthalmology/*`
- [x] Each route: ts-nocheck, createLazyFileRoute, title heading + description
- [x] Validated: `cd apps/web-vite && pnpm exec tsc --noEmit` → no errors

### Files Changed
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.eye-exams.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.visual-acuity.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.iop-monitoring.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.cataract-surgery.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.retinal-imaging.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.optical-dispensing.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.contact-lens.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.glaucoma.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.pediatric-eye.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.cornea-clinic.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.low-vision.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.ophthalmology.oculoplasty.lazy.tsx`

## Notes
Followed existing pattern (dental.read/dental.write) for placement and tuple key structure.
Followed existing dental route pattern for lazy route shells.
