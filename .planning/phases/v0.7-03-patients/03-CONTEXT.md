# Phase 03 Context: Patient Management Enhancements

**Phase:** 03 — Patient Management Enhancements  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Scope

Make patient list and detail views production-ready with advanced filtering, bulk actions, clinical widgets, notes, and medication history.

---

## Current State

- **Patient list** (`/patients`): Has `PatientToolbar`, `PatientFilterSheet`, `PatientDataTable`, `PatientGrid`
- **Patient detail** (`/patients/$id`): Has tabs for Information, Appointments, Treatment, Medical Records
- **Filter sheet**: Already supports gender, blood group, age range, date range, toggles, sort, presets
- **Vitals**: No vitals tracking UI exists
- **Clinical notes**: No notes feature exists
- **Medication history**: No medication widget exists

---

## Source of Truth

| Doc | Purpose |
|-----|---------|
| `apps/web-vite/app/components/patient/PatientToolbar.tsx` | Existing toolbar with search, filter, view toggle |
| `apps/web-vite/app/components/patient/PatientFilterSheet.tsx` | Existing filter sheet with presets |
| `apps/web-vite/app/components/patient/PatientDataTable.tsx` | Data table for patient list |
| `docs/20-design/10-shadcn-compliance.md` | Form/table composition rules |

---

## Key Decisions

1. **Advanced filters extend existing `PatientFilterSheet`** — add department, priority, status filters
2. **Bulk actions use row selection** — checkbox column + bulk action bar
3. **Vitals widget uses dashboard widget registry** — same pattern as WF-003
4. **Clinical notes are rich text** — use existing `Textarea` or add a simple markdown editor
5. **Medication history shows mock data** — no backend dependency for v0.7
