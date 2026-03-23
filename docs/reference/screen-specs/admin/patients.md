# Admin Patients

- Routes:
  - `/patients`
  - `/patients/new`
  - `/patients/[id]`
- Route group: `(dashboard)`
- Wrapper files:
  - `apps/web/src/app/(dashboard)/patients/page.tsx`
  - `apps/web/src/app/(dashboard)/patients/new/page.tsx`
  - `apps/web/src/app/(dashboard)/patients/[id]/page.tsx`
- Primary screen entries:
  - `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx`
  - `apps/web/src/features/patients/pages/NewPatientPageContent.tsx`
  - `apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Admin patient workspace covering list management, patient registration, and detailed patient records.

## Current Screen Split

| Route | Primary screen entry | Notes |
| --- | --- | --- |
| `/patients` | `PatientsIndexPageContent` | list and search surface |
| `/patients/new` | `NewPatientPageContent` | intake and registration |
| `/patients/[id]` | `PatientDetailsPageContent` | detailed patient view |

## Key Dependencies

- `apps/web/src/features/patients/components/PatientHeader.tsx`
- `apps/web/src/features/patients/components/sidebar/*`
- `apps/web/src/features/patients/components/clinical/*`
- `apps/web/src/features/patients/components/visit/*`

## Implementation Notes

- this is one of the clearer feature-owned page-content areas in the app
- both admin and provider patient routes reuse the same `patients/pages/*` screens
- right drawer availability comes from the shell, but the patient docs should not assume it is part of the primary patient workflow

## Related Docs

- [`../provider/patients.md`](../provider/patients.md)
- [`../../components/README.md`](../../components/README.md)
