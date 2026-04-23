# Admin Screens

Verified against `apps/web-vite/app/routes/` and the shared admin shell files.

## Persona Scope

- route group: `_authenticated/_admin`
- layout route: `apps/web-vite/app/routes/_authenticated._admin.tsx`
- shell component: `apps/web-vite/app/components/shell/AdminSidebar.tsx`
- sidebar config: `apps/web-vite/app/components/shell/admin-sidebar-config.ts`
- right drawer: `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`

## Route Inventory

| Route | Route File | Primary Component | Owning Feature | Right Drawer | Doc Status |
|-------|------------|-------------------|----------------|--------------|------------|
| `/dashboard` | `_authenticated._admin.dashboard.lazy.tsx` | Inline `DashboardPage` with widget grid | dashboard | available | documented |
| `/staff` | `_authenticated._admin.staff.lazy.tsx` | Inline `StaffPage` with staff management UI | staff | available | documented |
| `/schedule` | `_authenticated._admin.schedule.lazy.tsx` | `SchedulePageContent` | schedule | hidden for schedule route | documented |
| `/patients` | `_authenticated._admin.patients.lazy.tsx` | Inline `PatientsPage` with patient list UI | patients | available | documented |
| `/patients/new` | `_authenticated._admin.patients.new.tsx` | Inline `NewPatientPage` registration form | patients | available | documented |
| `/patients/$id` | `_authenticated._admin.patients.$id.lazy.tsx` | Inline `PatientDetailPage` with tabs | patients | available | documented |
| `/statistics` | `_authenticated._admin.statistics.lazy.tsx` | Inline `StatisticsPage` with reporting dashboard | statistics | available | documented |
| `/billing` | `_authenticated._admin.billing.lazy.tsx` | Inline `BillingPage` with tabs for bills/payments/claims | billing | available | documented |
| `/documents` | `_authenticated._admin.documents.lazy.tsx` | Inline `DocumentsPage` | documents | available | documented |
| `/settings` | `_authenticated._admin.settings.tsx` | Inline `SettingsPage` | settings | available | documented |
| `/compliance` | `_authenticated._admin.compliance.lazy.tsx` | Inline `CompliancePage` | compliance | available, page wraps own layout | documented |
| `/api-docs` | `_authenticated._admin.api-docs.lazy.tsx` | Inline `APIDocsPage` | dashboard | available, page wraps own layout | documented |
| `/ai-assistant` | `_authenticated._admin.ai-assistant.lazy.tsx` | Inline `AIAssistantPage` | dashboard | available, page wraps own layout | documented |

## Navigation Notes

- `adminSidebarConfig` defines navigation for: Dashboard, Staff, Schedule, Patients, Statistics, Billing, Documents, Compliance, AI Assistant, API Docs, and Settings
- All routes listed above exist and are implemented in the codebase
- Sidebar groups: General (Dashboard, Staff, Schedule, Patients, Statistics), Tools (Billing, Documents), System (Compliance, AI Assistant, API Docs, Settings)

## Shared Shell Notes

- `AdminSidebar` renders the navigation rail and account menu
- The right drawer rail is present for all admin routes via the `_authenticated._admin.tsx` layout
- Route-level components can choose to use or hide the right drawer
- `/compliance`, `/api-docs`, and `/ai-assistant` may wrap additional layout components internally

## Dashboard Widget Components

The dashboard route renders an editable widget grid. The following widget components are registered in `apps/web-vite/app/components/dashboard/widgets/registry.tsx`:

| Component | File | Description |
|-----------|------|-------------|
| `InpatientOverviewCard` | `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx` | 12-month bar chart with sorting, filtering, and detail sheet |
| `DepartmentOccupancyCard` | `apps/web-vite/app/components/dashboard/DepartmentOccupancyCard.tsx` | Semi-circular gauge with department occupancy list |
| `AverageWaitTimeCard` | `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx` | Area chart for wait time trends by period |
| `DepartmentRevenueCard` | `apps/web-vite/app/components/dashboard/DepartmentRevenueCard.tsx` | Concentric circles visualization for revenue |

These widgets are rendered inside `DashboardGrid` and managed via `useDashboardLayout`.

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
- [`api-docs.md`](./api-docs.md)
- [`ai-assistant.md`](./ai-assistant.md)
