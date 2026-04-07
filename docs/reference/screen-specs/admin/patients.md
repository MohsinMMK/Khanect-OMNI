# Admin Patients

- Routes:
  - `/patients`
  - `/patients/new`
  - `/patients/$id`
- Route group: `_authenticated._admin`
- Wrapper files:
  - `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx`
  - `apps/web-vite/app/routes/_authenticated._admin.patients.new.lazy.tsx`
  - `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx`
- Primary screen entries:
  - `apps/web-vite/app/components/patients/PatientsIndexPageContent.tsx`
  - `apps/web-vite/app/components/patients/NewPatientPageContent.tsx`
  - `apps/web-vite/app/components/patients/PatientDetailsPageContent.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Admin patient workspace covering list management, patient registration, and detailed patient records.

## Current Screen Split

| Route | Primary screen entry | Notes |
| --- | --- | --- |
| `/patients` | `PatientsIndexPageContent` | list and search surface |
| `/patients/new` | `NewPatientPageContent` | intake and registration |
| `/patients/$id` | `PatientDetailsPageContent` | detailed patient view |

## Key Dependencies

- `apps/web-vite/app/components/patients/PatientHeader.tsx`
- `apps/web-vite/app/components/patients/sidebar/*`
- `apps/web-vite/app/components/patients/clinical/*`
- `apps/web-vite/app/components/patients/visit/*`

## Implementation Notes

- this is one of the clearer feature-owned page-content areas in the app
- both admin and provider patient routes reuse the same `patients/*` screens
- right drawer availability comes from the shell, but the patient docs should not assume it is part of the primary patient workflow

## Related Docs

- [`../provider/patients.md`](../provider/patients.md)
- [`../../components/README.md`](../../components/README.md)
