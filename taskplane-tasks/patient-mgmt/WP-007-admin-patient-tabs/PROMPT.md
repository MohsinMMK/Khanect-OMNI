# Task: Add missing clinical tabs to admin patient detail

## Problem
The provider route (`_provider.provider_.patients_.$id`) has all 10 tabs including vitals, lab_results, timeline. The admin route (`_admin.patients.$id`) only has 4 tabs: information, appointments, treatment, records. Admin users cannot access the new clinical modules.

## Fixes Required
1. Open `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx`.
2. Add imports for `VitalsTab`, `LabResultsTab`, and `HealthTimeline` (or whatever the tab components are called).
3. Add tab entries for "vitals", "lab_results", and "timeline" to the admin route's tab configuration.
4. Ensure each tab receives the correct props (patient data, runtime, etc.).
5. If the admin route uses `PatientRecordPageContent` instead of `PatientWorkspace`, either:
   - Switch admin route to use `PatientWorkspace` (preferred, if auth/permissions allow), OR
   - Add the tabs inline in `PatientRecordPageContent`

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
