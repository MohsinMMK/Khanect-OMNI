# Admin Screens

Verified against `apps/web/src/app/(dashboard)` and the shared admin shell files.

## Persona Scope

- route group: `(dashboard)`
- default shell: `apps/web/src/app/(dashboard)/layout.tsx`
- shell component: `apps/web/src/components/shared/layout/UniversalLayout.tsx`
- sidebar config: `apps/web/src/components/shared/layout/sidebar-config.ts`
- right drawer: `apps/web/src/components/shared/layout/RightSidebarDrawer.tsx`

## Route Inventory

| Route | Wrapper file | Primary screen entry | Owning feature | Right drawer | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | `apps/web/src/app/(dashboard)/dashboard/page.tsx` | `DashboardPageClient` + `StatsBentoCards` | dashboard | available | documented |
| `/staff` | `apps/web/src/app/(dashboard)/staff/page.tsx` | `apps/web/src/features/staff/components/StaffPageContent.tsx` | staff | available | documented |
| `/schedule` | `apps/web/src/app/(dashboard)/schedule/page.tsx` | `apps/web/src/features/schedule/pages/SchedulePageContent.tsx` | schedule | hidden for schedule route | documented |
| `/patients` | `apps/web/src/app/(dashboard)/patients/page.tsx` | `apps/web/src/features/patients/pages/PatientsIndexPageContent.tsx` | patients | available | documented |
| `/patients/new` | `apps/web/src/app/(dashboard)/patients/new/page.tsx` | `apps/web/src/features/patients/pages/NewPatientPageContent.tsx` | patients | available | documented |
| `/patients/[id]` | `apps/web/src/app/(dashboard)/patients/[id]/page.tsx` | `apps/web/src/features/patients/pages/PatientDetailsPageContent.tsx` | patients | available | documented |
| `/statistics` | `apps/web/src/app/(dashboard)/statistics/page.tsx` | route-level composition with `StatisticsControls` and `StatisticsActiveTab` | statistics | available | documented |
| `/billing` | `apps/web/src/app/(dashboard)/billing/page.tsx` | `apps/web/src/features/billing/components/BillingPage.tsx` | billing | available | documented |
| `/documents` | `apps/web/src/app/(dashboard)/documents/page.tsx` | `apps/web/src/features/documents/components/DocumentsPage.tsx` | documents | available | documented |
| `/settings` | `apps/web/src/app/(dashboard)/settings/page.tsx` | `apps/web/src/features/settings/pages/SettingsPageContent.tsx` | settings | available | documented |
| `/compliance` | `apps/web/src/app/(dashboard)/compliance/page.tsx` | `apps/web/src/features/compliance/components/ComplianceDashboard.tsx` | compliance | available, page wraps its own layout | documented |
| `/analytics` | `apps/web/src/app/(dashboard)/analytics/page.tsx` | inline analytics composition | dashboard | available | documented |
| `/api-docs` | `apps/web/src/app/(dashboard)/api-docs/page.tsx` | inline admin page | dashboard | page wraps its own layout | documented |
| `/ai-assistant` | `apps/web/src/app/(dashboard)/ai-assistant/page.tsx` | inline admin page | dashboard | page wraps its own layout | documented |

## Navigation Notes

- `adminSidebarConfig` currently defines navigation for `/dashboard`, `/staff`, `/schedule`, `/patients`, `/statistics`, `/education`, `/articles`, `/billing`, and `/documents`.
- `/education`, `/articles`, and `/chats` are in sidebar config but do not currently exist under `apps/web/src/app`.
- `/analytics`, `/api-docs`, and `/ai-assistant` exist as admin routes but are not part of the primary admin sidebar config.
- treat those entries as navigation drift, not as valid screen coverage.

## Shared Shell Notes

- `UniversalLayout` always renders the admin sidebar and top nav.
- the right drawer rail is present for the admin persona, but screen docs should call out when a page effectively uses the full width.
- `/compliance`, `/api-docs`, and `/ai-assistant` currently wrap `UniversalLayout` directly inside the page file rather than relying only on the route-group layout.

## Screen Docs

- [`dashboard.md`](./dashboard.md)
- [`patients.md`](./patients.md)
- [`schedule.md`](./schedule.md)
- [`statistics.md`](./statistics.md)
- [`billing.md`](./billing.md)
- [`documents.md`](./documents.md)
- [`staff.md`](./staff.md)
- [`settings.md`](./settings.md)
- [`compliance.md`](./compliance.md)
- [`analytics.md`](./analytics.md)
- [`api-docs.md`](./api-docs.md)
- [`ai-assistant.md`](./ai-assistant.md)
