# Phase 01: Inpatient Management - Context

**Gathered:** 2026-04-15
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers inpatient bed management, patient admissions, and discharges for the hospital platform. It includes:
- `wards` and `beds` database schema with tenant isolation
- Backend CRUD endpoints for ward/bed management and bed assignment
- A visual bed board page for real-time occupancy tracking
- An admission flow from the provider patient workspace
- A discharge flow with summary generation and bed release

Out of scope for this phase: pharmacy inventory integration, automated billing invoicing on discharge, and patient mobile app bed views.
</domain>

<decisions>
## Implementation Decisions

### Bed Status Model
- **D-01:** Beds have 4 statuses: `available`, `occupied`, `maintenance`, `cleaning`.
- **D-02:** Status transitions: admission moves `available` → `occupied`; discharge moves `occupied` → `cleaning`; staff manually moves `cleaning` → `available` or `available` → `maintenance`.
- **D-03:** A bed can only be assigned to a patient if its status is `available`.

### Admission Entry Point
- **D-04:** Admission can be initiated from two places:
  1. A new "Admission" tab in the provider patient workspace (`/provider/patients/:id`)
  2. The bed board page (`/facilities/beds`) by clicking an available bed
- **D-05:** Required admission fields: ward, bed, admission diagnosis, expected stay duration (days).
- **D-06:** On admission, the patient's `patient_id` is written to the bed row and bed status becomes `occupied`.

### Bed Board Visualization
- **D-07:** The existing `InpatientOverviewCard` monthly trend chart on the admin dashboard is kept as-is (analytics view).
- **D-08:** A new dedicated bed board page is created at `/facilities/beds` (accessible to admin and facilities personas).
- **D-09:** Bed board uses a visual grid grouped by ward. Each cell shows bed number, status color/badge, and patient name/avatar if occupied.
- **D-10:** Ward grouping follows the default stub wards: ICU, General Ward, Emergency, Private Room, Pediatric Ward. Hospitals can add custom wards via admin settings later.

### Discharge Handoff
- **D-11:** A discharge summary must be completed before discharge is finalized.
- **D-12:** On discharge, the bed status moves to `cleaning` (not directly back to `available`).
- **D-13:** The patient's billing tab gets a "discharge ready" handoff flag. Auto-invoice generation is explicitly out of scope for this phase.

### Claude's Discretion
- Bed board card sizing and exact color palette for status badges
- Whether to add a confirmation dialog before bed status manual changes
- Exact layout of the admission form (single column vs two-column)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Web stubs and existing code
- `apps/web-vite/app/lib/server/wards-data.ts` — Ward/bed data model and default ward stubs
- `apps/web-vite/app/lib/server-fns/wards.ts` — Tenant-safe wards server function
- `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx` — Existing inpatient trend chart component
- `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` — Admin dashboard route using the chart

### Project conventions
- `.planning/codebase/CONVENTIONS.md` — Naming, server function patterns, component patterns
- `.planning/codebase/STACK.md` — Tech stack and dependency versions

### Database and backend
- No existing `wards`/`beds` migration exists — schema must be created in this phase
- Existing patient workspace tabs pattern at `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `InpatientOverviewCard` component: can stay on dashboard; not reused for bed board
- `Card`, `Badge`, `Sheet`, `Select`, `Separator` from `@khanect/ui` for bed board UI
- `createServerFn` + middleware pattern (`jwtInterceptorMiddleware`, `tenantFunctionMiddleware`) for backend endpoints
- `fetchWards` / `listWardsServerFn` web stubs: already wired to Supabase with tenant isolation

### Established Patterns
- TanStack Start server functions with Valibot input validation
- Route-based persona layouts (`_authenticated._facilities`, `_authenticated._provider`)
- Patient workspace uses tabbed interface with command palette integration
- Supabase RLS for tenant isolation; Go Encore for backend domain services

### Integration Points
- Add "Admission" tab to existing patient workspace tab array
- Create new `/facilities/beds` lazy route under the facilities persona
- Extend `fetchWards` to return real DB data instead of stubs once schema exists
- Backend Go endpoints under `services/backend/facilities/` or `services/backend/inpatient/`

</code_context>

<specifics>
## Specific Ideas

- Bed board grid should feel like a kanban or room-key board — visually scannable at a glance
- Status colors: available (emerald), occupied (primary/blue), cleaning (amber), maintenance (slate/gray)
- Default ward stubs should seed automatically on tenant creation or first access
- Admission diagnosis should be a free-text field with optional ICD-10 code (ICD-10 can be a future enhancement)

</specifics>

<deferred>
## Deferred Ideas

- Mobile app bed board view — belongs in a future mobile-focused phase
- Automated billing invoice generation on discharge — belongs in Phase 2 (Document Storage & Provider Video) or a billing hardening phase
- Pharmacy requisition triggered at admission — belongs in Phase 5 (Pharmacy & Inventory)
- Cross-hospital bed referrals — belongs in Phase 8 (Multi-Hospital Network)
</deferred>

---

*Phase: 01-inpatient-management*
*Context gathered: 2026-04-15*
