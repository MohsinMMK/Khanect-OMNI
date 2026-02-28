# Phase 23 - Admin Persona Parity Migration Evidence

**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Subagent:** 01 - Admin Persona  
**Date:** 2026-02-28  
**Status:** In Progress (Route Coverage Established, Full Parity Pending)

---

## Scope

This evidence covers Admin persona migration status for:
- `/dashboard`
- `/patients` and `/patients/[id]`
- `/schedule`
- `/billing`
- `/documents`
- `/settings`
- `/analytics`
- `/statistics` (admin analytics surface)

Evidence is based on direct code inspection in `apps/web/src/app/(dashboard)` and linked feature modules.

---

## Routes And Workflows Checklist

Legend: `Complete` = implemented and wired in code path, `Partial` = UI/path exists but not fully parity-complete, `Gap` = not found or not implemented.

| Route | Workflow | Status | Evidence |
|------|----------|--------|----------|
| `/dashboard` | Patient census widget | Partial | `features/dashboard/components/StatsBentoCards.tsx` (static dataset) |
| `/dashboard` | OPD/IPD flow charts | Partial | `features/dashboard/components/StatsBentoCards.tsx` (static dataset) |
| `/dashboard` | Patient acuity display | Partial | `features/dashboard/components/StatsBentoCards.tsx` (static dataset) |
| `/dashboard` | Staff activity metrics | Partial | `features/dashboard/components/StatsBentoCards.tsx` (static dataset) |
| `/dashboard` | Quick action buttons | Gap | No dedicated actionable admin quick-action module found on dashboard route |
| `/patients` | Patient list with filters | Partial | `features/patients/pages/PatientsIndexPageContent.tsx` (list present; search input not wired) |
| `/patients/[id]` | Patient detail view | Partial | `features/patients/pages/PatientDetailsPageContent.tsx` + `components/mock-data.ts` |
| `/patients/*` | Patient registration | Gap | No admin patient registration flow under dashboard patient routes |
| `/patients/*` | Patient search | Gap | Search control present but no query/data binding found |
| `/patients/*` | Document management | Partial | Patient detail contains document panels with mock-backed content |
| `/schedule` | Calendar view (day/week/month) | Complete | `features/schedule/pages/SchedulePageContent.tsx` + timeline view components |
| `/schedule` | Appointment management | Complete | `createScheduleAppointment` and `updateScheduleAppointment` via `/api/v1/schedule/events` |
| `/schedule` | Resource scheduling | Partial | Provider/patient option loading present; no explicit resource allocation module |
| `/schedule` | Provider availability | Gap | No explicit provider availability endpoint/workflow surfaced in admin UI |
| `/billing` | Invoice list | Partial | `features/billing/components/InvoiceTable.tsx` (static data) |
| `/billing` | Invoice creation/editing | Gap | No create/edit invoice workflow wired |
| `/billing` | Payment tracking | Partial | `LatestTransactions` and summary cards present (static data) |
| `/billing` | Insurance claims | Gap | No claims workflow found |
| `/billing` | Financial reports | Partial | Billing visuals present; no report generation flow wired |
| `/documents` | Document list | Partial | `features/documents/components/DocumentsPage.tsx` (local static dataset) |
| `/documents` | Upload/download | Partial | Buttons/icons present; no API/upload pipeline wiring found |
| `/documents` | Category management | Partial | Local filter tabs implemented; no persisted taxonomy workflow |
| `/documents` | Access controls | Gap | No access-control or permission editor found on route |
| `/settings` | Tenant configuration | Partial | `features/settings/components/system/SystemTab.tsx` (static tenant/system values) |
| `/settings` | User management | Gap | No user management workflow in settings module |
| `/settings` | Role/permission management | Gap | No role/permission admin editor found |
| `/settings` | Integration settings | Partial | API/webhook card present, static state |
| `/analytics` | Dashboard metrics | Partial | `app/(dashboard)/analytics/page.tsx` metrics currently static |
| `/analytics` | Report generation | Partial | Export controls present, not wired to report API |
| `/analytics` | Data visualization | Partial | Chart components present with static content |
| `/analytics` | Export functionality | Partial | Export action currently toast/print behavior |

---

## Implementation Summary

1. Admin route shell is centralized under `apps/web/src/app/(dashboard)` and wrapped with `TenantProvider` + `AppShell` in `layout.tsx`.
2. Route coverage exists for all required admin surfaces (`dashboard`, `patients`, `schedule`, `billing`, `documents`, `settings`, `analytics`, `statistics`).
3. Schedule is the most migrated workflow:
   - Windowed schedule loading by tenant/profile/role.
   - Create/edit/status appointment actions.
   - API integration with `/api/v1/schedule/events`.
4. Remaining admin surfaces are largely UI-complete but still rely on static/mock datasets or local-only interactions, so full parity migration is not yet complete.

---

## Known Gaps

1. Patient module parity gaps: registration flow, real search, and real detail data integration.
2. Billing parity gaps: invoice create/edit, claims flow, and API-backed financial reporting.
3. Documents parity gaps: API-backed upload/download and access-control workflows.
4. Settings parity gaps: user and role/permission management not implemented in current settings module.
5. Analytics parity gaps: report/export controls are present but not contract-client integrated.
6. Dashboard KPI cards currently use static data; parity with live admin metrics remains pending.

---

## Validation Commands

Command execution is marked `Pending` unless executed by this subagent in this task.

| Command | Purpose | Executed By This Subagent | Status |
|--------|---------|---------------------------|--------|
| `bun run typecheck` | Global type safety check | No | Pending |
| `bun run test:run -- --grep "admin"` | Admin-focused regression checks | No | Pending |
| `bun run build:web` | Build verification for admin surfaces | No | Pending |
| `bun run --filter @khanect/web typecheck` | Web-only type check | No | Pending |
| `bun run --filter @khanect/web test:run` | Web unit/integration tests | No | Pending |

---

## Security And RBAC Checks

| Check | Result | Evidence |
|------|--------|----------|
| Auth gating for protected routes | Pass | `apps/web/src/proxy.ts` enforces auth for non-public routes |
| Admin persona route access mapping | Pass | `features/auth/lib/rbac.ts` includes admin route prefixes and roles |
| Tenant/user context header propagation | Pass | `proxy.ts` sets `x-tenant-id`, `x-user-id`, `x-user-role` |
| Server-side role/path enforcement | Pass | `canAccessPath()` gate in `proxy.ts` with role normalization |
| Schedule tenant scoping | Pass | `features/schedule/lib/scheduleData.ts` filters by `tenant_id` |
| Schedule role-aware filtering | Pass | `scheduleData.ts` role sets (`ADMIN_ROLES`, `PROVIDER_ROLES`, etc.) |
| Non-schedule admin domain RBAC verification | Pending | API/client migration not complete for patients/billing/documents/settings/analytics flows |

---

## Sign-Off

**Prepared By:** Subagent 01 - Admin Persona  
**Prepared On:** 2026-02-28  
**Execution Mode:** Code inspection evidence capture (no validation commands executed in this task)  
**Recommendation:** Keep Phase 23 Admin Persona status as `In Progress` until listed gaps are closed and validation commands are executed.

