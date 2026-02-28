# EVID-P23 Provider Persona Parity (2026-02-28)

**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Subagent:** 02 - Provider Persona  
**Owner:** Frontend Developer (Subagent 02)  
**Evidence Date:** 2026-02-28  
**Status:** Partial (migration in progress)

---

## Scope

### In Scope For This Evidence Snapshot
- Provider shell and route wiring under `apps/web/src/app/(provider)/provider/*`
- Provider dashboard, schedule, patients list, patient details, settings surfaces
- Provider sidebar schedule/stats data loading path

### Out Of Scope / Not Yet Landed In Current Route Tree
- ` /provider/appointments/* ` dedicated route family
- ` /provider/notes/* ` route family
- ` /provider/prescriptions/* ` route family
- ` /provider/tasks/* ` route family
- ` /provider/rounds/* ` route family

---

## Workflows Checklist

| Workflow Area | Evidence In Codebase | Status |
|---|---|---|
| Provider dashboard entry (`/provider`) | Route exists: `apps/web/src/app/(provider)/provider/page.tsx`; renders patient/task/alert cards | Partial |
| Today's schedule widget | Implemented in provider right sidebar via `fetchProviderSidebarData` and calendar UI | Complete |
| Provider patient list (`/provider/patients`) | Route exists and uses `PatientsIndexPageContent` with provider-specific base path | Complete |
| Provider patient details (`/provider/patients/[id]`) | Route exists and uses `PatientDetailsPageContent` | Complete |
| Provider schedule surface (`/provider/schedule`) | Route exists and uses shared `SchedulePageContent` | Partial |
| Appointment details/check-in/check-out flows | No dedicated provider appointments route family found | Pending |
| Clinical notes (SOAP/templates/dictation) | No provider notes route family found | Pending |
| Prescriptions workflow | No provider prescriptions route family found | Pending |
| Provider task management route family | No provider tasks route family found | Pending |
| Provider rounds/bed workflow route family | No provider rounds route family found | Pending |
| Provider settings (`/provider/settings`) | Route exists and renders shared settings content | Complete |

---

## Implementation Summary

1. Provider shell composition is active through `TenantProvider` + `ProviderAppShell` in `apps/web/src/app/(provider)/layout.tsx`.
2. Provider route coverage currently includes:
   - `/provider`
   - `/provider/schedule`
   - `/provider/patients`
   - `/provider/patients/[id]`
   - `/provider/settings`
3. Provider schedule/quick-stats sidebar is data-backed:
   - `apps/web/src/features/provider/components/ProviderRightSidebar.tsx`
   - `apps/web/src/features/schedule/lib/scheduleData.ts` (`fetchProviderSidebarData`)
4. Patient workflows are integrated by reusing shared patient feature pages with provider pathing.
5. Dashboard clinical cards in `/provider` still use local mock arrays, not fully live data parity.

---

## Clinical Safety Checks

| Safety Check | Observation | Result |
|---|---|---|
| Tenant isolation on provider data reads | Queries include `eq('tenant_id', tenantId)` on appointments/tasks in provider schedule data loaders | Pass |
| Provider-bound data visibility | Provider sidebar queries filter by `provider_id` / `assigned_to` | Pass |
| Safe degradation on query failure | Warning strings + empty-state fallbacks returned when data fetch fails | Pass |
| PHI-safe client logging | Provider dashboard includes `console.log` callbacks with patient/task context | Gap |
| Live-data reliability for clinical decisions | Provider dashboard currently uses mock patient/task/alert datasets | Gap |
| High-risk workflows (notes/prescriptions/rounds) available | Required provider route families not present in current tree | Gap |

---

## Known Gaps

1. Provider dashboard (`/provider`) is not fully parity-migrated to live contract-backed clinical data.
2. Dedicated provider route families for appointments, notes, prescriptions, tasks, and rounds are missing.
3. No evidence of provider-specific parity tests executed in this subagent evidence snapshot.
4. No performance measurements captured yet for provider critical paths under Phase 23.

---

## Validation Commands

All commands below are **unrun in this task** and therefore marked **PENDING**.

| Command | Purpose | Status |
|---|---|---|
| `bun run typecheck` | Workspace type safety check | PENDING (unrun) |
| `bun run test:run -- --grep "provider"` | Provider-focused tests | PENDING (unrun) |
| `bun run build:web` | Web build verification | PENDING (unrun) |
| `bun run --filter @khanect/web typecheck` | Web package typecheck | PENDING (unrun) |
| `bun run --filter @khanect/web test:run` | Web unit/integration tests | PENDING (unrun) |

---

## Sign-Off

**Prepared By:** Subagent 02 - Provider Persona  
**Prepared On:** 2026-02-28  
**Evidence Type:** Route/workflow parity snapshot (code inspection based)  
**Implementation State:** Partial parity, additional migration required

| Role | Name | Decision | Date |
|---|---|---|---|
| Subagent 02 Owner | Frontend Developer | Submitted | 2026-02-28 |
| QA Reviewer | Pending Assignment | Pending | Pending |
| Phase 23 Orchestrator | Pending Assignment | Pending | Pending |

