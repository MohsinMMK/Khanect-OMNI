# Provider Patients

- Routes:
  - `/provider/patients`
  - `/provider/patients/[id]`
- Route group: `(provider)`
- Wrapper files:
  - `apps/web/src/app/(provider)/provider/patients/page.tsx`
  - `apps/web/src/app/(provider)/provider/patients/[id]/page.tsx`
- Primary screen entries:
  - `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx`
  - `apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider view of the shared patient workspace, reusing the patient feature screens under provider-specific routes.

## Implementation Notes

- provider patient screens currently reuse the same feature page-content components used by admin patient routes
- route ownership changes the shell and navigation context, not the underlying page-content components

## Related Docs

- [`../admin/patients.md`](../admin/patients.md)
- [`./dashboard.md`](./dashboard.md)
