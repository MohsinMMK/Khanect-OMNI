# Provider Patients

- Routes:
  - `/provider/patients`
  - `/provider/patients/[id]`
- Route group: `_authenticated._provider`
- Wrapper files:
  - `apps/web-vite/app/routes/_authenticated._provider/provider/patients/index.lazy.tsx`
  - `apps/web-vite/app/routes/_authenticated._provider/provider/patients/[id]/index.lazy.tsx`
- Primary screen entries:
  - `apps/web-vite/app/components/patients/pages/PatientsIndexPageContent.tsx`
  - `apps/web-vite/app/components/patients/pages/PatientDetailsPageContent.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider view of the shared patient workspace, reusing the patient feature screens under provider-specific routes.

## Implementation Notes

- provider patient screens currently reuse the same feature page-content components used by admin patient routes
- route ownership changes the shell and navigation context, not the underlying page-content components

## Related Docs

- [`../admin/patients.md`](../admin/patients.md)
- [`./dashboard.md`](./dashboard.md)
